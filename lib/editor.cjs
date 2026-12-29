const validate = (test,status=400) => { if(!test) throw Object.assign(new Error(),{status}); };
function field(input,name,max) {
  const v = input[name];
  validate(typeof v==='string' && v.trim() && v.length<=max);
  return v.trim();
}
function prepareEdit(input,item,hasPDF,storyIds){
  const {kind}=input;
  let photo;
  function optional(key,limit){
    if(input[key]===undefined)return;
    validate(typeof input[key]==='string' && input[key].length<=limit);
    item[key]=input[key].trim();
  }
  item.title=field(input,'title',140);
  if(kind==='story'||kind==='issue')item.published=input.published===true;
  if(kind==='project'){
    item.credit=field(input,'credit',180);
    item.intro=field(input,'intro',650);
  }else if(kind==='issue') {
    optional('coverLine',350);
    validate(!item.published||hasPDF);
    item.intro=field(input,'intro',650);
    item.note=field(input,'note',2500);
    optional('editorNote',400);
    optional('lead',60);
    validate(!item.lead || storyIds.includes(item.lead));
    item.number=field(input,'number',10);
  } else {
    item.desc=field(input,'desc',400);
    validate(['book','stereo','scissors','paper','camera','cup'].includes(input.art));
    item.art=input.art;
    if(kind==='story'){
      optional('author',100);
      optional('partner',180);
      if(input.pins!==undefined){
        validate(Array.isArray(input.pins)&&input.pins.length<=3&&input.pins.every(pair=>
          Array.isArray(pair)&&pair.length===2&&pair.every(n=>Number.isFinite(n)&&n>=0&&n<=100)));
        item.pins=input.pins;
      }
      optional('date',10);
      optional('notes',6000);
      optional('caption',250);
      item.desk=field(input,'desk',60);
      item.body=field(input,'body',30000).split(/\n\s*\n/);
    }
  }
  if(kind==='story' && item.image && !input.removePhoto)validate(item.caption);
  if(kind==='story' && input.upload){
    const match=typeof input.upload==='string' && input.upload.match(/^data:image\/(jpeg|png|webp);base64,([\w+/=]+)$/);
    validate(match && item.caption);
    const bytes=Buffer.from(match[2],'base64');
    const mime=match[1];
    validate(bytes.length>=12 && bytes.length<=3145728 && (mime==='jpeg'?bytes.readUInt16BE(0)===0xffd8:mime==='png'?bytes.toString('hex',0,8)==='89504e470d0a1a0a':bytes.toString('ascii',8,12)==='WEBP'));
    photo={mime:'image/'+mime,bytes};
    item.image=true;
    item.street=false;
  }else if(kind==='story' && input.removePhoto){
    photo=null;
    item.pins=[];
    item.image=false;
    item.street=false;
  }
  return photo;
}
module.exports={prepareEdit,field,validate};
