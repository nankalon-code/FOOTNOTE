// Node 24. Local-only unless an HTTPS origin is configured.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
async function start(){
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
if(hosted && (!origin.startsWith('https://') || !process.env.DATABASE_URL ||
   !/^[a-zA-Z0-9_+\/-]{43,128}={0,2}$/.test(process.env.FOOTNOTE_STUDIO_KEY||'')))
  throw Error('Configure HTTPS, DATABASE_URL and a random Studio key. See README.md');
const dir = process.env.FOOTNOTE_DATA || path.join(__dirname, '..', '.footnote-local');
if(!hosted)fs.mkdirSync(dir, {recursive:true, mode:0o700});
const db=await require('./database.cjs')(dir,hosted);
const blob=db.postgres?'BYTEA':'BLOB';
const identity=db.postgres?'SERIAL':'INTEGER';
await db.exec(`
  CREATE TABLE IF NOT EXISTS content (
    kind TEXT, id TEXT, item TEXT NOT NULL, ${db.postgres?"rowid BIGSERIAL,":""} PRIMARY KEY(kind,id)
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id ${identity} PRIMARY KEY, title TEXT, author TEXT, body TEXT,
    received TEXT DEFAULT CURRENT_TIMESTAMP, approved INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS messages (
    id ${identity} PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
    body TEXT NOT NULL, received TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, mime TEXT, bytes ${blob});
  CREATE TABLE IF NOT EXISTS attachment (id INTEGER PRIMARY KEY, pdf ${blob});
`);
const seed = db.prepare('INSERT INTO content(kind,id,item) VALUES(?,?,?) ON CONFLICT DO NOTHING');
const {japanFeatures,coverLine,photoStudy}=require('./content.js');
await seed.run('story',photoStudy.id,JSON.stringify(photoStudy));
for(const {id,title,intro,credit} of japanFeatures)
  await seed.run('project',id,JSON.stringify({id,title,intro,credit}));
await seed.run('issue','current',JSON.stringify(PUBLICATION));
for(const item of FEATURES) await seed.run('story',item.id,JSON.stringify(item));
for(const item of CATALOG) await seed.run('product',item.id,JSON.stringify(item));
const list = async kind => (await db.prepare('SELECT item FROM content WHERE kind=? ORDER BY rowid').all(kind)).map(r=>JSON.parse(r.item));
async function data(editor) {
  const issue = (await list('issue'))[0];
  issue.pdf = !!await db.prepare('SELECT 1 FROM attachment WHERE id=1').get();
  const readers = await db.prepare('SELECT * FROM submissions '+(editor?'':'WHERE approved=1 ')+'ORDER BY id DESC').all();
  const records=(await list('project'));
  const projects=japanFeatures.map(p=>records.find(i=>i.id===p.id));
  issue.coverLine ??=coverLine;
  const stories=(await list('story'));
  if(!editor)return {readers,note:issue.note,coverLine:issue.coverLine,projects,
    stories:stories.filter(s=>s.published===true).reverse(),
    magazine:issue.pdf && issue.published?{title:issue.title,number:issue.number,intro:issue.intro}:null};
  return {issue, projects, stories, products:(await list('product')), readers};
}
const keyPath = path.join(dir, 'key');
if(!hosted && !fs.existsSync(keyPath)) fs.writeFileSync(keyPath,crypto.randomBytes(32).toString('hex'),{mode:0o600});
const key = hosted?process.env.FOOTNOTE_STUDIO_KEY:fs.readFileSync(keyPath,'utf8');
if(!hosted)fs.writeFileSync(path.join(dir,'Open studio.html'),
  '<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Footnote</title><a href="'+origin+'/studio.html#'+key+'">Enter Footnote studio</a><script>location.replace(document.querySelector("a").href)</script>',{mode:0o600});

const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'};
const publicFiles = new Set(['/index.html','/content.js','/app.js','/puzzles.js','/style.css','/studio.html','/studio.js']);
const validate = (test,status=400) => { if(!test) throw Object.assign(new Error(),{status}); };
function field(input,name,max) {
  const v = input[name];
  validate(typeof v==='string' && v.trim() && v.length<=max);
  return v.trim();
}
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

async function hidePDF(){
  await db.exec(db.postgres?"UPDATE content SET item=(item::jsonb - 'published')::text WHERE kind='issue'":"UPDATE content SET item=json_remove(item,'$.published') WHERE kind='issue'");
}
async function edit(input) {
  const {kind,id} = input;
  validate(['issue','product','story','project'].includes(kind));
  validate(typeof id==='string' && /^[a-z0-9-]{1,60}$/.test(id));
  const record=await db.prepare('SELECT item FROM content WHERE kind=? AND id=?').get(kind,id);
  validate(record || (['product','story'].includes(kind) && id==='new'));
  const item = record ? JSON.parse(record.item) : {id:crypto.randomUUID()};
  function optional(key,limit){
    if(input[key]===undefined)return;
    validate(typeof input[key]==='string' && input[key].length<=limit);
    item[key]=input[key].trim();
  }
  item.title=field(input,'title',140);
  if(kind==='story'||kind==='issue')item.published=input.published===true;
  if(kind==='project'){
    item.credit=field(input,'credit',180);
    item.intro=field(input,'intro',650);
  }else if(kind==='issue') {
    optional('coverLine',350);
    validate(!item.published||await db.prepare('SELECT 1 FROM attachment WHERE id=1').get());
    item.intro=field(input,'intro',650);
    item.note=field(input,'note',2500);
    optional('editorNote',400);
    optional('lead',60);
    validate(!item.lead || (await list('story')).some(s=>s.id===item.lead));
    item.number=field(input,'number',10);
  } else {
    item.desc=field(input,'desc',400);
    validate(['book','stereo','scissors','paper','camera','cup'].includes(input.art));
    item.art=input.art;
    if(kind==='story'){
      optional('author',100);
      optional('partner',180);
      if(input.pins!==undefined){
        validate(Array.isArray(input.pins)&&input.pins.length<=3&&input.pins.every(pair=>
          Array.isArray(pair)&&pair.length===2&&pair.every(n=>Number.isFinite(n)&&n>=0&&n<=100)));
        item.pins=input.pins;
      }
      optional('date',10);
      optional('notes',6000);
      optional('caption',250);
      item.desk=field(input,'desk',60);
      item.body=field(input,'body',30000).split(/\n\s*\n/);
    }
  }
  if(kind==='story' && item.image && !input.removePhoto)validate(item.caption);
  if(kind==='story' && input.upload){
    const match=typeof input.upload==='string' && input.upload.match(/^data:image\/(jpeg|png|webp);base64,([\w+/=]+)$/);
    validate(match && item.caption);
    const bytes=Buffer.from(match[2],'base64');
    const mime=match[1];
    validate(bytes.length<=3145728 && (mime==='jpeg'?bytes.readUInt16BE(0)===0xffd8:mime==='png'?bytes.toString('hex',0,8)==='89504e470d0a1a0a':bytes.toString('ascii',8,12)==='WEBP'));
    await db.prepare('INSERT INTO photos VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET mime=excluded.mime,bytes=excluded.bytes').run(item.id,'image/'+mime,bytes);
    item.image=true;
    item.street=false;
  }else if(kind==='story' && input.removePhoto){
    await db.prepare('DELETE FROM photos WHERE id=?').run(item.id);
    item.pins=[];
    item.image=false;
    item.street=false;
  }
  await db.prepare('INSERT INTO content(kind,id,item) VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET item=excluded.item')
    .run(kind,item.id || 'current',JSON.stringify(item));
}
const member=await require('./members.cjs')(db,validate,async path=>{
  const site=(await data(false));
  return path==='reading'||site.projects.some(i=>'japan-'+i.id===path)||
    site.stories.some(i=>'article-'+i.id===path)||site.readers.some(i=>'reader-'+i.id===path);
});
let messageTimes=[];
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
      if(route==='/api/editor/messages')
        return json(await db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 100').all());
      if(route==='/api/site' || route==='/api/editor') return json(await data(editor));
      if(route==='/api/member')return json(await member(req,res));
      if(route.startsWith('/api/editor/photo/')||route.startsWith('/api/photo/')){
        const id=route.slice(editor?18:11);
        validate(editor||(await data(false)).stories.some(s=>s.id===id),404);
        const photo=await db.prepare('SELECT * FROM photos WHERE id=?').get(id);
        validate(photo,404);
        res.setHeader('Content-Type',photo.mime);
        return res.end(photo.bytes);
      }
      if(route==='/api/editor/issue.pdf'||route==='/api/issue.pdf'){
        validate(editor||(await data(false)).magazine,404);
        const row=await db.prepare('SELECT pdf FROM attachment WHERE id=1').get();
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
      await hidePDF();
      await db.prepare('INSERT INTO attachment VALUES(1,?) ON CONFLICT(id) DO UPDATE SET pdf=excluded.pdf').run(pdf);
    } else {
      const input=await read(req);
      if(route==='/api/member')return json(await member(req,res,input));
      if(route==='/api/contact'){
        const email=field(input,'email',254);
        validate(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
        const name=field(input,'name',80), body=field(input,'body',4000);
        messageTimes=messageTimes.filter(t=>Date.now()-t<60000);
        validate(messageTimes.length<20,429);
        await db.prepare('INSERT INTO messages(name,email,body) VALUES(?,?,?)').run(name,email,body);
        messageTimes.push(Date.now());
      } else if(route==='/api/submit'){
        validate(input.consent===true);
        await db.prepare('INSERT INTO submissions(title,author,body) VALUES(?,?,?)')
          .run(field(input,'title',140),field(input,'author',80),field(input,'body',10000));
      } else if(route==='/api/editor/review'){
        validate(Number.isInteger(input.id) && typeof input.approved==='boolean');
        validate((await db.prepare('UPDATE submissions SET approved=? WHERE id=?').run(+input.approved,input.id)).changes,404);
      } else if(route==='/api/editor/content') await edit(input);
      else if(route==='/api/editor/unlink') {await hidePDF();await db.exec('DELETE FROM attachment WHERE id=1')}
      else validate(false,404);
    }
    json({ok:true});
  } catch(error) {
    if(!error.status) console.error(error.message);
    json({ok:false},error.status||500);
  }
});
server.listen(port,hosted?'0.0.0.0':'127.0.0.1',()=>console.log('Footnote preview',origin));

}
start().catch(error=>{console.error('Startup failed',error.code||error.name,'Check DATABASE_URL, HTTPS and Studio key settings.');process.exit(1)});
