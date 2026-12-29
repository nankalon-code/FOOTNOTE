// Node 24. Local-only unless an HTTPS origin is configured.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {DatabaseSync} = require('node:sqlite');
const hosted=Boolean(process.env.FOOTNOTE_ORIGIN || process.env.RENDER_EXTERNAL_URL);
const localFile=name=>!hosted && fs.existsSync(path.join(__dirname,name));
const {PUBLICATION,FEATURES,CATALOG}=localFile('drafts.cjs')?require('./drafts.cjs'):{
  PUBLICATION:{title:'First issue',number:'01',intro:'Our first issue is in the works.',
    note:'We started Footnote for the conversations that happen after someone says “one more thing.”',lead:'awning'},
  FEATURES:[],CATALOG:[]
};
const port = Number(process.env.PORT || 4188);
const origin=hosted?new URL(process.env.FOOTNOTE_ORIGIN||process.env.RENDER_EXTERNAL_URL).origin:'http://127.0.0.1:'+port;
const host=new URL(origin).host;
if(hosted && (!origin.startsWith('https://') || !process.env.FOOTNOTE_DATA ||
   !path.isAbsolute(process.env.FOOTNOTE_DATA) || !fs.existsSync(process.env.FOOTNOTE_DATA) ||
   !/^(?:[a-zA-Z0-9_-]{43,128}|[A-Za-z0-9+/]{43}=)$/.test(process.env.FOOTNOTE_STUDIO_KEY||'')))
  throw Error('Configure HTTPS, a mounted data directory and a random Studio key. See README.md');
const dir = process.env.FOOTNOTE_DATA || path.join(__dirname, '..', '.footnote-local');
fs.mkdirSync(dir, {recursive:true, mode:0o700});
const db = new DatabaseSync(path.join(dir, 'editorial.sqlite'));
db.exec(`
  CREATE TABLE IF NOT EXISTS content (
    kind TEXT, id TEXT, item TEXT NOT NULL, PRIMARY KEY(kind,id)
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY, title TEXT, author TEXT, body TEXT,
    received TEXT DEFAULT CURRENT_TIMESTAMP, approved INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, mime TEXT, bytes BLOB);
  CREATE TABLE IF NOT EXISTS attachment (id INTEGER PRIMARY KEY, pdf BLOB);
`);
const seed = db.prepare('INSERT OR IGNORE INTO content VALUES(?,?,?)');
const {japanFeatures,coverLine,photoStudy}=require('./content.js');
seed.run('story',photoStudy.id,JSON.stringify(photoStudy));
for(const {id,title,intro,credit} of japanFeatures)
  seed.run('project',id,JSON.stringify({id,title,intro,credit}));
seed.run('issue','current',JSON.stringify(PUBLICATION));
for(const item of FEATURES) seed.run('story',item.id,JSON.stringify(item));
for(const item of CATALOG) seed.run('product',item.id,JSON.stringify(item));
const list = kind => db.prepare('SELECT item FROM content WHERE kind=? ORDER BY rowid').all(kind).map(r=>JSON.parse(r.item));
function data(editor) {
  const issue = list('issue')[0];
  issue.pdf = !!db.prepare('SELECT 1 FROM attachment WHERE id=1').get();
  const readers = db.prepare('SELECT * FROM submissions '+(editor?'':'WHERE approved=1 ')+'ORDER BY id DESC').all();
  const records=list('project');
  const projects=japanFeatures.map(p=>records.find(i=>i.id===p.id));
  issue.coverLine ??=coverLine;
  const stories=list('story');
  if(!editor)return {readers,note:issue.note,coverLine:issue.coverLine,projects,
    stories:stories.filter(s=>s.published===true).reverse(),
    magazine:issue.pdf && issue.published?{title:issue.title,number:issue.number,intro:issue.intro}:null};
  return {issue, projects, stories, products:list('product'), readers};
}
const keyPath = path.join(dir, 'key');
if(!hosted && !fs.existsSync(keyPath)) fs.writeFileSync(keyPath,crypto.randomBytes(32).toString('hex'),{mode:0o600});
const key = hosted?process.env.FOOTNOTE_STUDIO_KEY:fs.readFileSync(keyPath,'utf8');
if(!hosted)fs.writeFileSync(path.join(dir,'Open studio.html'),
  '<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Footnote</title><a href="'+origin+'/studio.html#'+key+'">Enter Footnote studio</a><script>location.replace(document.querySelector("a").href)</script>',{mode:0o600});

const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'};
const publicFiles = new Set(['/index.html','/content.js','/app.js','/puzzles.js','/style.css','/studio.html','/studio.js']);
const {prepareEdit,field,validate}=require('./lib/editor.cjs');
async function read(req,pdf=false) {
  const max = pdf ? 16*1024*1024 : req.url==="/api/editor/content" ? 4500000 : 160*1024;
  validate(req.headers['content-type']?.split(';')[0]===(pdf?'application/pdf':'application/json'),415);
  validate(Number(req.headers['content-length'] || 0)<=max,413);
  const chunks=[];
  let size=0;
  for await (const chunk of req) {
    size+=chunk.length;
    validate(size<=max,413);
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if(pdf) {
    validate(bytes.subarray(0,5).toString()==='%PDF-');
    return bytes;
  }
  let input;
  try {input = JSON.parse(bytes.toString())} catch {validate(false)}
  validate(input && typeof input==='object');
  return input;
}

function hidePDF(){
  db.exec("UPDATE content SET item=json_remove(item,'$.published') WHERE kind='issue'");
}
function edit(input) {
  const {kind,id} = input;
  validate(['issue','product','story','project'].includes(kind));
  validate(typeof id==='string' && /^[a-z0-9-]{1,60}$/.test(id));
  const record=db.prepare('SELECT item FROM content WHERE kind=? AND id=?').get(kind,id);
  validate(record || (['product','story'].includes(kind) && id==='new'));
  const item = record ? JSON.parse(record.item) : {id:crypto.randomUUID()};
  const photo=prepareEdit(input,item,kind==='issue'&&db.prepare('SELECT 1 FROM attachment WHERE id=1').get(),kind==='issue'?list('story').map(s=>s.id):[]);
  if(photo)db.prepare('INSERT OR REPLACE INTO photos VALUES(?,?,?)').run(item.id,photo.mime,photo.bytes);
  if(photo===null)db.prepare('DELETE FROM photos WHERE id=?').run(item.id);
  db.prepare('INSERT INTO content VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET item=excluded.item')
    .run(kind,item.id || 'current',JSON.stringify(item));
}
const member=require('./members.cjs')(db,validate,path=>{
  const site=data(false);
  return path==='reading'||site.projects.some(i=>'japan-'+i.id===path)||
    site.stories.some(i=>'article-'+i.id===path)||site.readers.some(i=>'reader-'+i.id===path);
});
const server = http.createServer(async (req,res)=>{
  const json = (value,status=200)=>{
    res.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});
    res.end(JSON.stringify(value));
  };
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  try {
    if(hosted && req.method==='GET' && req.url==='/health')return json({ok:true});
    validate(req.headers.host===host,403);
    if(hosted)validate(req.headers['x-forwarded-proto']==='https',403);
    const url = new URL(req.url,origin);
    const route=url.pathname==='/'?'/index.html':url.pathname;
    const editor=route.startsWith('/api/editor');
    if(editor) validate(req.headers.authorization==='Bearer '+key,403);
    if(req.method==='GET' || req.method==='HEAD'){
      if(route==='/api/site' || route==='/api/editor') return json(data(editor));
      if(route==='/api/member')return json(await member(req,res));
      if(route.startsWith('/api/editor/photo/')||route.startsWith('/api/photo/')){
        const id=route.slice(editor?18:11);
        validate(editor||data(false).stories.some(s=>s.id===id),404);
        const photo=db.prepare('SELECT * FROM photos WHERE id=?').get(id);
        validate(photo,404);
        res.setHeader('Content-Type',photo.mime);
        return res.end(photo.bytes);
      }
      if(route==='/api/editor/issue.pdf'||route==='/api/issue.pdf'){
        validate(editor||data(false).magazine,404);
        const row=db.prepare('SELECT pdf FROM attachment WHERE id=1').get();
        validate(row,404);
        res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Footnote.pdf"'});
        return res.end(row.pdf);
      }
      const type=types[path.extname(route)];
      validate(type && (publicFiles.has(route)||/^\/(assets|fixes)\/[\w./-]+$/.test(route)),404);
      const file = path.join(__dirname,route);
      validate(fs.existsSync(file) && fs.realpathSync(file).startsWith(__dirname+path.sep),404);
      res.setHeader('Content-Type',type);
      return fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    }
    validate(req.method==='POST',405);
    validate(req.headers.origin===origin,403);
    if(route==='/api/editor/pdf'){
      const pdf=await read(req,true);
      hidePDF();
      db.prepare('INSERT OR REPLACE INTO attachment VALUES(1,?)').run(pdf);
    } else {
      const input=await read(req);
      if(route==='/api/member')return json(await member(req,res,input));
      if(route==='/api/submit'){
        validate(input.consent===true);
        db.prepare('INSERT INTO submissions(title,author,body) VALUES(?,?,?)')
          .run(field(input,'title',140),field(input,'author',80),field(input,'body',10000));
      } else if(route==='/api/editor/review'){
        validate(Number.isInteger(input.id) && typeof input.approved==='boolean');
        validate(db.prepare('UPDATE submissions SET approved=? WHERE id=?').run(+input.approved,input.id).changes,404);
      } else if(route==='/api/editor/content') edit(input);
      else if(route==='/api/editor/unlink') {hidePDF();db.exec('DELETE FROM attachment WHERE id=1')}
      else validate(false,404);
    }
    json({ok:true});
  } catch(error) {
    if(!error.status) console.error(error.message);
    json({ok:false},error.status||500);
  }
});
server.listen(port,hosted?'0.0.0.0':'127.0.0.1',()=>console.log('Footnote preview',origin));
