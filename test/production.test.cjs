const test=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const {initialize}=require('../lib/postgres.cjs');
const handler=require('../lib/handler.cjs');
const {randomUUID,randomBytes}=require('node:crypto');
test('Postgres publishing, moderation and reader isolation',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const pool={
    query:(sql,args)=>sql.includes('CREATE TABLE')?db.exec(sql):db.query(sql,args),
    connect:async()=>pool,release(){}
  };
  await initialize(pool);
  await initialize(pool);
  const key=randomBytes(32).toString('base64');
  const api=handler(async()=>pool,{FOOTNOTE_STUDIO_KEY:key});
  const host='footnote.example';
  let cookie='',staff='';
  async function call(route,body,status=200,headers={}){
    const chunks=[];
    const req={method:body?'POST':'GET',url:'/api/'+route,query:{route},body,
      headers:{host,origin:'https://'+host,'content-type':'application/json',cookie:cookie+'; '+staff,
        authorization:'Bearer '+key,...headers}};
    const res={statusCode:200,setHeader(k,v){if(k==='Set-Cookie'){if(v.startsWith('__Host-footnote-staff='))staff=v.split(';')[0];else cookie=v.split(';')[0]}},write:b=>chunks.push(b),end:b=>{if(b)chunks.push(Buffer.from(b))}};
    await api(req,res);
    assert.equal(res.statusCode,status,route);
    const data=Buffer.concat(chunks);
    return data[0]===123||data.toString()==='null'?JSON.parse(data):data;
  }
  await call('editor',null,403,{authorization:''});
  await call('member',{},403,{origin:'https://other.example'});
  const owner={name:'publisher',password:randomUUID()};
  await call('staff',{...owner,action:'owner',code:'invalid'},403);
  await call('staff',{...owner,action:'owner',code:key});
  await call('staff',{...owner,name:'another',action:'owner',code:key},409);
  const editor={name:'editor1',password:randomUUID()};
  const invite=await call('editor/team',{action:'invite',name:editor.name});
  await call('staff',{action:'logout'});
  await call('staff',{...editor,action:'activate',code:invite.code});
  await call('staff',{...editor,action:'activate',code:invite.code},403);
  await call('editor/team',null,403);
  assert.equal((await call('editor')).staff.role,'editor');
  const editorCookie=staff;
  await call('staff',{...owner,action:'login'});
  await call('editor/team',{action:'revoke',id:invite.editors[0].id});
  await call('editor',null,403,{cookie:editorCookie});
  await call('staff',{...editor,action:'login'},403);
  const site=await call('site');
  assert.equal(site.projects.length,3);
  assert.equal(site.stories.length,1);
  const story={kind:'story',id:'new',desk:'Photo',art:'camera',title:'Test story',desc:'Intro',body:'## Heading\n\nCopy',caption:'Sample',upload:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='};
  await call('editor/content',story);
  story.id=(await call('editor')).stories.at(-1).id;
  delete story.upload;
  await call('photo/'+story.id,null,404);
  assert.equal((await call('site')).stories.length,1);
  await call('editor/content',{...story,published:true});
  assert.equal((await call('site')).stories.length,2);
  await call('photo/'+story.id);
  const batch=randomUUID();
  for(const [index,text] of ['%PDF-1.4','%%EOF'].entries()){
    await call('editor/pdf',{batch,index,count:2,bytes:Buffer.from(text).toString('base64')});
  }
  await call('issue.pdf',null,404);
  const issue=(await call('editor')).issue;
  await call('editor/content',{...issue,id:'current',kind:'issue',published:true});
  assert.equal((await call('issue.pdf')).toString(),'%PDF-1.4%%EOF');
  await call('editor/unlink',{});
  await call('issue.pdf',null,404);
  await call('submit',{consent:true,author:'A',body:'Letter',title:'My note'});
  assert.equal((await call('site')).readers.length,0);
  await call('editor/review',{id:1,approved:true});
  assert.equal((await call('site')).readers.length,1);
  const reader={name:'TestReader',zone:'Asia/Kolkata',password:randomUUID()};
  await call('staff',{action:'logout'});
  await call('member',{...reader,action:'create'});
  await call('editor',null,403);
  await call('member',{action:'save',item:'article-awning'});
  await call('member',{action:'read',item:'japan-harajuku'});
  await call('member',{action:'game',item:'picture'});
  const old=cookie;
  await call('member',{action:'logout'});
  assert.equal(await call('member',null,200,{cookie:old}),null);
  const me=await call('member',{...reader,action:'login'});
  assert.equal(me.read.current,1);
  assert.equal(me.game.current,1);
  assert.deepEqual(me.saved,['article-awning']);
  await call('member',{...reader,name:'someone',action:'create'});
  assert.deepEqual((await call('member')).saved,[]);
});
