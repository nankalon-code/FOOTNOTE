const {randomBytes,createHash,timingSafeEqual,scrypt}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const random=()=>randomBytes(32).toString('hex');
const digest=s=>createHash('sha256').update(s).digest('hex');
const lifetime=30*86400;
function today(zone){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
  const {year,month,day}=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  return Date.UTC(year,month-1,day)/86400000;
}
function streak(days,now){
  let best=0,run=0,last;
  for(const day of days){
    run=day===last+1?run+1:1;
    last=day;
    best=Math.max(best,run);
  }
  return {best,current:last>=now-1?run:0,week:Array.from({length:7},(_,i)=>days.includes(now-6+i))};
}
module.exports=async function members(db,validate,available){
  await db.exec(`
    CREATE TABLE IF NOT EXISTS accounts(id ${db.postgres?"SERIAL":"INTEGER"} PRIMARY KEY,name TEXT UNIQUE ${db.postgres?"":"COLLATE NOCASE"},salt TEXT,hash ${db.postgres?"BYTEA":"BLOB"},zone TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS account_names ON accounts(lower(name));
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires BIGINT);
    CREATE TABLE IF NOT EXISTS activity(uid INTEGER,kind TEXT,day INTEGER,item TEXT,PRIMARY KEY(uid,kind,day,item));
    CREATE TABLE IF NOT EXISTS saved(${db.postgres?"rowid BIGSERIAL,":""}uid INTEGER,item TEXT,PRIMARY KEY(uid,item));
  `);
  let attempts=[];
  return async(req,res,input)=>{
    const cookie=digest(req.headers.cookie?.match(/(?:^|;\s*)fn_session=([a-f0-9]{64})/)?.[1]||'');
    const action=input?.action;
    await db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
    let user=await db.prepare('SELECT a.* FROM accounts a JOIN sessions s ON s.uid=a.id WHERE token=?').get(cookie);
    async function setCookie(value,age){
      await db.prepare('DELETE FROM sessions WHERE token=?').run(cookie);
      res.setHeader('Set-Cookie','fn_session='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+((process.env.FOOTNOTE_ORIGIN||process.env.RENDER_EXTERNAL_URL)?'; Secure':''));
    }
    if(action==='logout'){await setCookie('',0);return null}
    if(action==='login'||action==='create'){
      attempts=attempts.filter(t=>Date.now()-t<60000);
      validate(attempts.length<12,429);
      attempts.push(Date.now());
      const {name,password,zone}=input;
      validate(typeof name==='string' && /^[a-z0-9_-]{3,30}$/i.test(name) && typeof password==='string' && password.length>=10 && password.length<=128);
      user=await db.prepare('SELECT * FROM accounts WHERE lower(name)=lower(?)').get(name);
      const salt=user?.salt||random();
      const hash=await derive(password,salt,64,{N:32768,maxmem:64*1024*1024});
      if(action==='create'){
        validate(typeof zone==='string' && zone.length<=80);
        try{today(zone)}catch{validate(false)}
        validate((await db.prepare('INSERT INTO accounts(name,salt,hash,zone) VALUES(?,?,?,?) ON CONFLICT DO NOTHING').run(name,salt,hash,zone)).changes,409);
        user=await db.prepare('SELECT * FROM accounts WHERE lower(name)=lower(?)').get(name);
      }else validate(user && timingSafeEqual(user.hash,hash),401);
      const token=random();
      await db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),user.id,Date.now()+lifetime*1000);
      await setCookie(token,lifetime);
    }
    if(!user){validate(!input,401);return null}
    const {id,name,zone}=user,day=today(zone);
    if(input && !['create','login'].includes(action)){
      const {item}=input;
      validate(typeof item==='string' && item.length<100);
      if(action==='remove')await db.prepare('DELETE FROM saved WHERE uid=? AND item=?').run(id,item);
      else{
        validate(action==='game'?['picture','crossword','scramble'].includes(item):['read','save'].includes(action)&&await available(item));
        if(action==='save')await db.prepare('INSERT INTO saved(uid,item) VALUES(?,?) ON CONFLICT DO NOTHING').run(id,item);
        else await db.prepare('INSERT INTO activity VALUES(?,?,?,?) ON CONFLICT DO NOTHING').run(id,action,day,item);
      }
    }
    const stats=async kind=>streak((await db.prepare('SELECT DISTINCT day FROM activity WHERE uid=? AND kind=? ORDER BY day').all(id,kind)).map(r=>r.day),day);
    return {name,zone,read:await stats('read'),game:await stats('game'),
      finished:(await db.prepare('SELECT item FROM activity WHERE uid=? AND day=?').all(id,day)).map(r=>r.item),
      saved:(await db.prepare('SELECT item FROM saved WHERE uid=? ORDER BY rowid DESC').all(id)).map(r=>r.item)};
  };
};
module.exports.streak=streak;
