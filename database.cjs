const path=require('node:path');

module.exports=async function connect(dir,hosted){
  const url=process.env.DATABASE_URL;
  if(!url && !hosted && process.env.FOOTNOTE_TEST_PG!=='1'){
    const {DatabaseSync}=require('node:sqlite');
    return new DatabaseSync(path.join(dir,'editorial.sqlite'));
  }
  let client;
  if(url){
    const {Pool}=require('pg');
    const connection=new URL(url);
    connection.searchParams.set('sslmode','verify-full');
    client=new Pool({connectionString:connection.href,max:4,connectionTimeoutMillis:15000});
    client.on('error',()=>console.error('Idle database connection closed'));
  }else if(!hosted){
    const {PGlite}=require('@electric-sql/pglite');
    client=new PGlite(path.join(dir,'test-pg'));
  }else throw Error('Missing DATABASE_URL');

  return {
    postgres:true,
    exec:sql=>url?client.query(sql):client.exec(sql),
    prepare(sql){
      let n=0;
      const query=sql.replace(/\?/g,()=>'$'+(++n));
      return {
        async all(...args){return (await client.query(query,args)).rows},
        async get(...args){return (await this.all(...args))[0]},
        async run(...args){
          const result=await client.query(query,args);
          return {changes:result.rowCount??result.affectedRows};
        }
      };
    }
  };
};
