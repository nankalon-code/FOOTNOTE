const {timingSafeEqual}=require('node:crypto');
const {streak,today,random,digest,derive}=require('../members.cjs');
const {validate}=require('./editor.cjs');

async function limit(pool,req,scope,max){
  const address=req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'local';
  const bucket=digest(scope+':'+address);
  await pool.query('DELETE FROM fn_limits WHERE expires < now()');
  const result=await pool.query(`INSERT INTO fn_limits VALUES($1,1,now()+interval '1 minute')
    ON CONFLICT(bucket) DO UPDATE SET attempts=fn_limits.attempts+1 RETURNING attempts`,[bucket]);
  validate(result.rows[0].attempts<=max,429);
}

async function member(pool,req,res,input){
  const token=req.headers.cookie?.match(/(?:^|;\s*)__Host-fn=([a-f0-9]{64})/)?.[1];
  const action=input?.action;
  const one=async(sql,...values)=>(await pool.query(sql,values)).rows[0];
  const cookie=(value,age)=>res.setHeader('Set-Cookie','__Host-fn='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict');
  if(action==='logout'){
    if(token)await one('DELETE FROM fn_sessions WHERE token=$1',digest(token));
    cookie('',0);
    return null;
  }
  let user;
  if(action==='login'||action==='create'){
    await limit(pool,req,'auth',12);
    const {name,password,zone}=input;
    validate(typeof name==='string'&&/^[a-z0-9_-]{3,30}$/i.test(name)&&typeof password==='string'&&password.length>=10&&password.length<=128);
    user=await one('SELECT * FROM fn_accounts WHERE lower(name)=lower($1)',name);
    const salt=user?.salt||random();
    const hash=await derive(password,salt,64,{N:32768,maxmem:64*1024*1024});
    if(action==='create'){
      validate(typeof zone==='string'&&zone.length<=80);
      try{today(zone)}catch{validate(false)}
      user=await one('INSERT INTO fn_accounts(name,salt,hash,zone) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING *',name,salt,hash,zone);
      validate(user,409);
    }else validate(user&&timingSafeEqual(user.hash,hash),401);
    const fresh=random();
    await one('DELETE FROM fn_sessions WHERE expires<=now() OR token=$1',digest(token||''));
    await one("INSERT INTO fn_sessions VALUES($1,$2,now()+interval '30 days')",digest(fresh),user.id);
    cookie(fresh,2592000);
  }else{
    if(token)user=await one('SELECT id,name,zone FROM fn_accounts JOIN fn_sessions ON id=uid WHERE token=$1 AND expires>now()',digest(token));
    if(!user){validate(!input,401);return null}
  }
  const {id,name,zone}=user,day=today(zone);
  if(input&&!['login','create'].includes(action)){
    const {item}=input;
    validate(typeof item==='string'&&item.length<=100&&['read','game','save','remove'].includes(action));
    if(action==='game')validate(['scramble','picture','crossword'].includes(item));
    else if(action!=='remove'&&item!=='reading'){
      validate(await one(`SELECT 1 FROM fn_content WHERE (kind='story' AND 'article-'||id=$1 AND item->>'published'='true')
        OR (kind='project' AND 'japan-'||id=$1) UNION ALL SELECT 1 FROM fn_letters WHERE approved AND 'reader-'||id=$1`,item));
    }
    if(action==='remove')await one('DELETE FROM fn_saved WHERE uid=$1 AND item=$2',id,item);
    else if(action==='save')await one('INSERT INTO fn_saved(uid,item) VALUES($1,$2) ON CONFLICT DO NOTHING',id,item);
    else await one('INSERT INTO fn_activity VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',id,action,day,item);
  }
  const stats=await one(`SELECT
    ARRAY(SELECT DISTINCT day FROM fn_activity WHERE uid=$1 AND kind='read' ORDER BY day) AS reads,
    ARRAY(SELECT DISTINCT day FROM fn_activity WHERE uid=$1 AND kind='game' ORDER BY day) AS games,
    ARRAY(SELECT item FROM fn_activity WHERE uid=$1 AND day=$2) AS finished,
    ARRAY(SELECT item FROM fn_saved WHERE uid=$1 ORDER BY seq DESC) AS saved`,id,day);
  return {name,zone,read:streak(stats.reads,day),game:streak(stats.games,day),saved:stats.saved,finished:stats.finished};
}
module.exports={member,limit};
