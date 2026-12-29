const {japanFeatures,photoStudy}=require('../content.js');
const seeds=[
  ['story',photoStudy.id,photoStudy],
  ['issue','current',{title:'First issue',number:'01',intro:'Our first issue is in the works.',note:'We started Footnote for the conversations that happen after someone says “one more thing.”',lead:photoStudy.id}],
  ...japanFeatures.map(({id,title,intro,credit})=>['project',id,{id,title,intro,credit}])
];

async function transaction(pool,work){
  const db=await pool.connect();
  try{
    await db.query('BEGIN');
    const result=await work(db);
    await db.query('COMMIT');
    return result;
  }catch(e){
    await db.query('ROLLBACK');
    throw e;
  }finally{db.release()}
}

async function initialize(pool){
  await transaction(pool,async db=>{
    await db.query('SELECT pg_advisory_xact_lock(75713977)');
    await db.query(`
      CREATE TABLE IF NOT EXISTS fn_content (
        seq bigserial UNIQUE,kind text,id text,item jsonb NOT NULL,PRIMARY KEY(kind,id)
      );
      CREATE TABLE IF NOT EXISTS fn_media (id text PRIMARY KEY,mime text,data bytea);
      CREATE TABLE IF NOT EXISTS fn_upload (batch uuid,part int,data bytea,created timestamptz DEFAULT now(),PRIMARY KEY(batch,part));
      CREATE TABLE IF NOT EXISTS fn_letters (
        id serial PRIMARY KEY,title text,author text,body text,received timestamp DEFAULT (now() AT TIME ZONE 'UTC'),approved boolean DEFAULT false
      );
      CREATE TABLE IF NOT EXISTS fn_accounts(id serial PRIMARY KEY,name text,salt text,hash bytea,zone text);
      CREATE UNIQUE INDEX IF NOT EXISTS fn_names ON fn_accounts(lower(name));
      CREATE TABLE IF NOT EXISTS fn_sessions(token text PRIMARY KEY,uid int REFERENCES fn_accounts(id),expires timestamptz);
      CREATE INDEX IF NOT EXISTS fn_expiry ON fn_sessions(expires);
      CREATE TABLE IF NOT EXISTS fn_activity(uid int REFERENCES fn_accounts(id),kind text,day int,item text,PRIMARY KEY(uid,kind,day,item));
      CREATE TABLE IF NOT EXISTS fn_saved(seq bigserial,uid int REFERENCES fn_accounts(id),item text,PRIMARY KEY(uid,item));
      CREATE TABLE IF NOT EXISTS fn_staff(id serial PRIMARY KEY,name text NOT NULL,role text NOT NULL CHECK(role IN ('editor','owner')),salt text,hash bytea,invite text,expires timestamptz);
      CREATE UNIQUE INDEX IF NOT EXISTS fn_staff_names ON fn_staff(lower(name));
      CREATE UNIQUE INDEX IF NOT EXISTS fn_one_owner ON fn_staff(role) WHERE role='owner';
      CREATE TABLE IF NOT EXISTS fn_staff_sessions(token text PRIMARY KEY,uid int REFERENCES fn_staff(id) ON DELETE CASCADE,expires timestamptz);
      CREATE TABLE IF NOT EXISTS fn_limits(bucket text PRIMARY KEY,attempts int,expires timestamptz);
    `);
    await db.query(`INSERT INTO fn_content(kind,id,item)
      SELECT r->>0,r->>1,r->2 FROM jsonb_array_elements($1::jsonb) r ON CONFLICT DO NOTHING`,[JSON.stringify(seeds)]);
  });
}
module.exports={initialize,transaction};
