const http=require('node:http');
const api=require('./api/backend.js');
if(!process.env.DATABASE_URL||!/^(?:[a-zA-Z0-9_-]{43,128}|[A-Za-z0-9+/]{43}=)$/.test(process.env.FOOTNOTE_STUDIO_KEY||'')){
  throw Error('Set DATABASE_URL and FOOTNOTE_STUDIO_KEY on Render.');
}
http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/health'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end('{"ok":true}');
  }
  if(!path.startsWith('/api/')){res.writeHead(404);return res.end()}
  return api(req,res);
}).listen(Number(process.env.PORT||10000),'0.0.0.0');
