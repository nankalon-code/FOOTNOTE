const {randomUUID}=require('node:crypto');
const {coverLine,japanFeatures}=require('../content.js');
const {transaction}=require('./postgres.cjs');
const {prepareEdit,validate}=require('./editor.cjs');

async function catalog(pool,editor){
  const {rows}=await pool.query(`SELECT kind,item,EXISTS(SELECT 1 FROM fn_media WHERE id='pdf') AS pdf
    FROM fn_content WHERE $1 OR kind IN ('issue','project') OR (kind='story' AND item->>'published'='true') ORDER BY seq`,[editor]);
  const list=kind=>rows.filter(r=>r.kind===kind).map(r=>r.item);
  const readers=(await pool.query('SELECT * FROM fn_letters WHERE $1 OR approved ORDER BY id DESC',[editor])).rows;
  const issue=list('issue')[0];
  issue.pdf=rows[0].pdf;
  issue.coverLine ||=coverLine;
  const stories=list('story'),projects=japanFeatures.map(p=>list('project').find(i=>i.id===p.id));
  if(editor)return {issue,projects,stories,readers,products:list('product'),chunkPDF:true};
  return {projects,readers,stories:stories.reverse(),note:issue.note,coverLine:issue.coverLine,
    magazine:issue.published&&issue.pdf?{title:issue.title,intro:issue.intro,number:issue.number}:null};
}

async function edit(pool,input){
  const {kind,id}=input;
  validate(['issue','project','story','product'].includes(kind)&&typeof id==='string'&&/^[a-z0-9-]{1,60}$/.test(id));
  await transaction(pool,async db=>{
    const row=(await db.query('SELECT item FROM fn_content WHERE kind=$1 AND id=$2 FOR UPDATE',[kind,id])).rows[0];
    validate(row||(id==='new'&&['story','product'].includes(kind)));
    const item=row?.item||{id:randomUUID()};
    const pdf=kind==='issue'&&(await db.query("SELECT 1 FROM fn_media WHERE id='pdf'")).rows.length>0;
    const ids=kind==='issue'?(await db.query("SELECT id FROM fn_content WHERE kind='story'")).rows.map(r=>r.id):[];
    const photo=prepareEdit(input,item,pdf,ids);
    if(photo)await db.query('INSERT INTO fn_media VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET mime=excluded.mime,data=excluded.data',[item.id,photo.mime,photo.bytes]);
    if(photo===null)await db.query('DELETE FROM fn_media WHERE id=$1',[item.id]);
    await db.query('INSERT INTO fn_content(kind,id,item) VALUES($1,$2,$3) ON CONFLICT(kind,id) DO UPDATE SET item=excluded.item',[kind,item.id||id,JSON.stringify(item)]);
  });
}

// A replacement stays private. Only swap in the new file once all its parts arrive.
async function pdf(pool,part){
  await transaction(pool,async db=>{
    let file;
    if(part){
      const {batch,index,count,bytes}=part;
      validate(typeof batch==='string'&&/^[0-9a-f-]{36}$/.test(batch)&&Number.isInteger(count)&&count>=1&&count<=8&&Number.isInteger(index)&&index>=0&&index<count);
      validate(typeof bytes==='string'&&bytes.length<=2800000);
      const chunk=Buffer.from(bytes,'base64');
      validate(chunk.length>0&&chunk.length<=2097152);
      await db.query("DELETE FROM fn_upload WHERE created<now()-interval '1 hour'");
      await db.query('INSERT INTO fn_upload(batch,part,data) VALUES($1,$2,$3) ON CONFLICT(batch,part) DO UPDATE SET data=excluded.data',[batch,index,chunk]);
      if(index!==count-1)return;
      const parts=(await db.query('SELECT part,data FROM fn_upload WHERE batch=$1 ORDER BY part',[batch])).rows;
      validate(parts.length===count&&parts.every((p,i)=>p.part===i));
      file=Buffer.concat(parts.map(p=>p.data));
      validate(file.subarray(0,5).toString()==='%PDF-');
      await db.query('DELETE FROM fn_upload WHERE batch=$1',[batch]);
    }
    await db.query("UPDATE fn_content SET item=item-'published' WHERE kind='issue'");
    if(file)await db.query("INSERT INTO fn_media VALUES('pdf','application/pdf',$1) ON CONFLICT(id) DO UPDATE SET data=excluded.data",[file]);
    else await db.query("DELETE FROM fn_media WHERE id='pdf'");
  });
}
module.exports={catalog,edit,pdf};
