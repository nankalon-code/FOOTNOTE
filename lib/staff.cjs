const {timingSafeEqual}=require('node:crypto');
const {derive,digest,random}=require('../members.cjs');
const {limit}=require('./accounts.cjs');
const {validate}=require('./editor.cjs');

const cookieName='__Host-footnote-staff';
const session=req=>digest(req.headers.cookie?.match(/(?:^|;\s*)__Host-footnote-staff=([a-f0-9]{64})/)?.[1]||'');
const setSession=(res,token,seconds)=>res.setHeader('Set-Cookie',cookieName+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds);
const validName=name=>typeof name==='string'&&/^[a-z0-9_-]{3,30}$/i.test(name);
function ownerKey(env,provided){
  const key=env.FOOTNOTE_STUDIO_KEY;
  validate(key&&/^(?:[a-zA-Z0-9_-]{43,128}|[A-Za-z0-9+/]{43}=)$/.test(key),503);
  const a=Buffer.from(key),b=Buffer.from(typeof provided==='string'?provided:'');
  return a.length===b.length&&timingSafeEqual(a,b);
}
async function identity(pool,req,env){
  const {rows}=await pool.query(`SELECT u.id,u.name,u.role FROM fn_staff_sessions s JOIN fn_staff u ON s.uid=u.id
    WHERE token=$1 AND s.expires>now() AND u.hash IS NOT NULL`,[session(req)]);
  validate(rows.length,403);
  return rows[0];
}
async function access(pool,req,res,input,env){
  const {action,name,password,code}=input;
  if(action==='logout'){
    await pool.query('DELETE FROM fn_staff_sessions WHERE token=$1',[session(req)]);
    setSession(res,'',0);
    return {ok:true};
  }
  await limit(pool,req,'staff',10);
  validate(validName(name)&&typeof password==='string'&&password.length>=12&&password.length<=128);
  const salt=random();
  let user;
  if(action==='owner'){
    validate(ownerKey(env,code),403);
    const hash=await derive(password,salt,64,{N:32768,maxmem:64*1024*1024});
    user=(await pool.query("INSERT INTO fn_staff(name,role,salt,hash) VALUES($1,'owner',$2,$3) ON CONFLICT DO NOTHING RETURNING id",[name,salt,hash])).rows[0];
    validate(user,409);
  }else if(action==='activate'){
    validate(typeof code==='string'&&/^[a-f0-9]{64}$/.test(code),403);
    const hash=await derive(password,salt,64,{N:32768,maxmem:64*1024*1024});
    user=(await pool.query(`UPDATE fn_staff SET salt=$1,hash=$2,invite=NULL,expires=NULL
      WHERE lower(name)=lower($3) AND invite=$4 AND expires>now() AND role='editor' AND hash IS NULL RETURNING id`,[salt,hash,name,digest(code)])).rows[0];
    validate(user,403);
  }else{
    validate(action==='login');
    user=(await pool.query('SELECT id,salt,hash FROM fn_staff WHERE lower(name)=lower($1)',[name])).rows[0];
    const hash=await derive(password,user?.salt||salt,64,{N:32768,maxmem:64*1024*1024});
    validate(user?.hash&&timingSafeEqual(user.hash,hash),403);
  }
  const token=random();
  await pool.query('DELETE FROM fn_staff_sessions WHERE expires<=now() OR token=$1',[session(req)]);
  await pool.query("INSERT INTO fn_staff_sessions VALUES($1,$2,now()+interval '8 hours')",[digest(token),user.id]);
  setSession(res,token,28800);
  return {ok:true};
}
async function team(pool,user,input){
  validate(user.role==='owner',403);
  let code;
  if(input?.action==='invite'){
    validate(validName(input.name));
    code=random();
    const result=await pool.query(`INSERT INTO fn_staff(name,role,invite,expires)
      VALUES($1,'editor',$2,now()+interval '24 hours') ON CONFLICT DO NOTHING RETURNING id`,[input.name,digest(code)]);
    validate(result.rows.length,409);
  }else if(input?.action==='revoke'){
    validate(Number.isInteger(input.id));
    const result=await pool.query("DELETE FROM fn_staff WHERE id=$1 AND role='editor' RETURNING id",[input.id]);
    validate(result.rows.length,404);
  }else validate(!input);
  const {rows}=await pool.query(`SELECT id,name,CASE WHEN hash IS NOT NULL THEN 'Active' WHEN expires>now() THEN 'Invited' ELSE 'Expired' END AS status
    FROM fn_staff WHERE role='editor' ORDER BY id`);
  return {editors:rows,code};
}
module.exports={identity,access,team};
