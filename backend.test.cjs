const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');

test('reader accounts, private messages and Studio uploads survive restart',async t=>{
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'footnote-test-'));
  const port=20000+Math.floor(Math.random()*30000);
  const origin='http://127.0.0.1:'+port;
  let child;
  async function stop(){
    if(child?.exitCode===null && !child.signalCode){
      const done=once(child,'exit');
      child.kill();
      await done;
    }
  }
  t.after(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});
  async function start(){
    child=spawn(process.execPath,['server.cjs'],{cwd:__dirname,stdio:['ignore','pipe','inherit'],
      env:{...process.env,DATABASE_URL:'',PORT:String(port),FOOTNOTE_DATA:dir,RENDER_EXTERNAL_URL:'',FOOTNOTE_ORIGIN:''}});
    assert.ok(await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>false)]));
  }
  await start();
  const auth={Authorization:'Bearer '+fs.readFileSync(path.join(dir,'key'),'utf8')};
  async function api(route,input,headers={},status=200){
    const pdf=Buffer.isBuffer(input);
    const res=await fetch(origin+'/api/'+route,{method:input?'POST':'GET',
      headers:{origin,'Content-Type':pdf?'application/pdf':'application/json',...headers},
      body:!input?undefined:pdf?input:JSON.stringify(input)});
    assert.equal(res.status,status,route);
    return res;
  }
  const user={name:'reader1',password:'test-only-password',zone:'UTC'};
  const created=await api('member',{...user,action:'create'});
  const cookie=created.headers.get('set-cookie').split(';')[0];
  assert.equal((await (await api('member',null,{cookie})).json()).name,user.name);
  await api('member',{action:'save',item:'reading'},{cookie});
  await api('member',{action:'game',item:'picture'},{cookie});
  await api('member',{action:'logout'},{cookie});
  assert.equal(await (await api('member',null,{cookie})).json(),null);
  const msg={name:'Reader',email:'private@example.org',body:'Private feedback'};
  await api('contact',{...msg,email:'bad'}, {},400);
  await api('contact',msg,{origin:'https://example.org'},403);
  await api('contact',msg);
  await api('editor/messages',null,{},403);
  assert.ok(!(await (await api('site')).text()).includes(msg.email));
  const pdf=Buffer.from('%PDF-1.4\n%%EOF');
  await api('editor/pdf',pdf,{},403);
  await api('editor/pdf',pdf,auth);
  await api('issue.pdf',null,{},404);
  const upload='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  await api('editor/content',{kind:'story',id:'new',title:'Test',body:'Draft',desc:'Example',desk:'Test',art:'camera',caption:'Pixel',upload},auth);
  await stop();
  await start();
  await api('member',{...user,action:'login',password:'incorrect-password'},{},401);
  const login=await (await api('member',{...user,action:'login',name:'READER1'})).json();
  assert.deepEqual(login.saved,['reading']);
  assert.equal(login.game.best,1);
  const messages=await (await api('editor/messages',null,auth)).json();
  assert.equal(messages.length,1);
  assert.equal(messages[0].body,msg.body);
  assert.equal(await (await api('editor/issue.pdf',null,auth)).text(),pdf.toString());
  const id=(await (await api('editor',null,auth)).json()).stories.at(-1).id;
  await api('photo/'+id,null,{},404);
  await api('editor/photo/'+id,null,auth);
});
