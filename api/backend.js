const {Pool}=require('pg');
const {initialize}=require('../lib/postgres.cjs');
const handler=require('../lib/handler.cjs');
let pool,ready;
async function database(){
  if(!pool){
    const connectionString=process.env.DATABASE_URL||process.env.POSTGRES_URL;
    if(!connectionString)throw Object.assign(new Error(),{status:503});
    const url=new URL(connectionString);
    for(const key of ['sslmode','sslcert','sslkey','sslrootcert','ssl'])url.searchParams.delete(key);
    pool=new Pool({connectionString:url.href,ssl:{rejectUnauthorized:true},max:3,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});
    pool.on('error',err=>console.error('Idle connection failed',err.code));
  }
  ready??=initialize(pool).catch(e=>{ready=null;throw e});
  await ready;
  return pool;
}
module.exports=handler(database,process.env);
