const {timingSafeEqual}=require('node:crypto');
const {field,validate}=require('./editor.cjs');
const {catalog,edit,pdf}=require('./publishing.cjs');
const {member,limit}=require('./accounts.cjs');

async function body(req,max){
  validate(req.headers['content-type']?.split(';')[0]==='application/json',415);
  validate(Number(req.headers['content-length']||0)<=max,413);
  let input=req.body;
  if(input===undefined){
    const chunks=[];
    let length=0;
    for await(const chunk of req){
      length+=chunk.length;
      validate(length<=max,413);
      chunks.push(chunk);
    }
    input=Buffer.concat(chunks);
  }
  if(typeof input==='string'||Buffer.isBuffer(input)){
    try{input=JSON.parse(input.toString())}catch{validate(false)}
  }
  validate(input&&typeof input==='object'&&!Array.isArray(input));
  return input;
}
module.exports=function handler(database,env){
  return async(req,res)=>{
    const json=(value,status=200)=>{
      res.statusCode=status;
      res.setHeader('Content-Type','application/json;charset=utf-8');
      res.end(JSON.stringify(value));
    };
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    try{
      const url=new URL(req.url,'https://localhost');
      const route=req.query?.route||url.searchParams.get('route')||url.pathname.slice(5);
      validate(typeof route==='string'&&/^[a-z0-9./-]+$/.test(route),404);
      const editor=route==='editor'||route.startsWith('editor/');
      if(editor){
        const key=env.FOOTNOTE_STUDIO_KEY;
        validate(key&&/^[a-zA-Z0-9_-]{43,128}$/.test(key),503);
        const expected=Buffer.from('Bearer '+key),provided=Buffer.from(req.headers.authorization||'');
        validate(provided.length===expected.length&&timingSafeEqual(expected,provided),403);
      }
      const post=req.method==='POST';
      validate(post||req.method==='GET'||req.method==='HEAD',405);
      if(post)validate(req.headers.origin===(env.FOOTNOTE_ORIGIN||'https://'+req.headers.host),403);
      const pool=await database();
      if(!post){
        if(route==='site'||route==='editor')return json(await catalog(pool,editor));
        if(route==='member')return json(await member(pool,req,res));
        const media=route.match(/^(?:editor\/)?(?:photo\/([a-z0-9-]+)|issue\.pdf)$/);
        validate(media&&media[1]!=='pdf',404);
        const id=media[1]||'pdf';
        const file=(await pool.query(`SELECT mime,data FROM fn_media WHERE id=$1 AND ($2 OR EXISTS(
          SELECT 1 FROM fn_content WHERE kind=$3 AND id=$4 AND item->>'published'='true'))`,
          [id,editor,media[1]?'story':'issue',media[1]||'current'])).rows[0];
        validate(file,404);
        res.setHeader('Content-Type',file.mime);
        if(id==='pdf')res.setHeader('Content-Disposition','attachment; filename="Footnote.pdf"');
        if(req.method!=='HEAD'){
          for(let pos=0;pos<file.data.length;pos+=65536)res.write(file.data.subarray(pos,pos+65536));
        }
        return res.end();
      }
      const input=await body(req,editor?4450000:160000);
      if(route==='member')return json(await member(pool,req,res,input));
      if(route==='submit'){
        await limit(pool,req,'letters',5);
        validate(input.consent===true);
        await pool.query('INSERT INTO fn_letters(title,author,body) VALUES($1,$2,$3)',[field(input,'title',140),field(input,'author',80),field(input,'body',10000)]);
      }else if(route==='editor/review'){
        validate(Number.isInteger(input.id)&&typeof input.approved==='boolean');
        validate((await pool.query('UPDATE fn_letters SET approved=$1 WHERE id=$2 RETURNING id',[input.approved,input.id])).rows.length,404);
      }else if(route==='editor/content')await edit(pool,input);
      else if(route==='editor/pdf')await pdf(pool,input);
      else if(route==='editor/unlink')await pdf(pool,null);
      else validate(false,404);
      return json({ok:true});
    }catch(e){
      if(!e.status)console.error('Footnote database request failed',e.code||'unknown');
      return json({ok:false},e.status||503);
    }
  };
};
