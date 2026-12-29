const token=location.hostname==='127.0.0.1'?location.hash.slice(1):'';
if(token) sessionStorage.setItem('studio-key',token);
history.replaceState(null,'',location.pathname);
const main=document.querySelector('main'), statusLine=document.querySelector('#status');
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let data;
async function request(suffix='',input){
  if(input instanceof File && data?.chunkPDF){
    const batch=crypto.randomUUID(),size=2097152,count=Math.ceil(input.size/size);
    if(!count)throw Error('Choose a nonempty PDF.');
    for(let index=0;index<count;index++){
      statusLine.textContent='Uploading PDF · '+(index+1)+' of '+count;
      const bytes=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(Error('Could not read PDF.'));
        reader.readAsDataURL(input.slice(index*size,(index+1)*size));
      });
      await request(suffix,{batch,index,count,bytes});
    }
    return {ok:true};
  }
  const opts={headers:{Authorization:'Bearer '+sessionStorage.getItem('studio-key')}};
  if(input){
    opts.method='POST';
    const pdf=input instanceof File;
    opts.headers['Content-Type']=pdf?'application/pdf':'application/json';
    opts.body=pdf?input:JSON.stringify(input);
  }
  const response=await fetch('/api/editor'+suffix,opts);
  if(!response.ok)throw Error(response.status===503?'Studio is waiting for its database or editor key.':response.status===403?'Studio access denied. Check your key.':'Please check the fields and file size. Changes weren’t saved.');
  return response.json();
}
async function save(path,values,view,id){
  try{
    await request(path,values);
    data=await request();
    const added=values.id==='new'?(view==='story'?data.stories:data.products).at(-1):null;
    show(view,added?.id||id);
    statusLine.textContent='Saved. Refresh Footnote to see the change.';
  }catch(e){statusLine.textContent=e.message}
}
function show(view,id){
  if(!data)return;
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  statusLine.textContent=view==='reader'?'Only approved work appears on the reader pages.':'Home copy, project credits and the founders’ note appear on save. Tick Publish to share a story or PDF on this site.';
  if(view==='reader'){
    main.innerHTML=data.readers.map(r=>`<article><h2>${safe(r.title)}</h2>
      <small>${safe(r.author)} · ${safe(r.received)} UTC · ${r.approved?'Published':'Private'}</small>
      <pre>${safe(r.body)}</pre><button data-id="${r.id}">${r.approved?'Return to private':'Approve for reader pages'}</button></article>`).join('')||'<p>No submissions yet.</p>';
    main.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const r=data.readers.find(r=>r.id===Number(b.dataset.id));
      save('/review',{id:r.id,approved:!r.approved},view);
    });
    return;
  }
  const project=view==='project',issue=view==='issue', story=view==='story';
  const list=issue?[data.issue]:story?data.stories:project?data.projects:data.products;
  if(!list.length)id='new';
  const item=id==='new'?{}:list.find(i=>i.id===id)||list[0];
  function field(name,label,limit,rows){
    const v=name==='body'?item.body?.join('\n\n'):item[name];
    return '<label>'+label+(rows?`<textarea required rows="${rows}" name="${name}" maxlength="${limit}">${safe(v)}</textarea>`:`<input required name="${name}" maxlength="${limit}" value="${safe(v)}">`)+'</label>';
  }
  function extra(key,label,limit,rows=0){
    return field(key,label,limit,rows).replace(' required ',' ').replace('name="date"','name="date" type="date"');
  }
  main.innerHTML=(issue?'':`<label>Choose a ${story?'story':project?'project':'product'}<select id="items">
    ${list.map(i=>`<option value="${i.id}">${safe(i.title)}${story&&i.published?' · Published':''}</option>`).join('')}${project?'':'<option value="new">+ Add new</option>'}</select></label>`)+
    '<form>'+field('title','Title',140)+(project?field('credit','Collaborators and credit',180)+field('intro','Introduction',650,4):issue?
    field('coverLine','Homepage description',350,4)+field('number','Issue number',10)+field('intro','Introduction',650,3)+
    '<label>Cover story<select name="lead">'+data.stories.map(s=>`<option value="${s.id}" ${s.id===item.lead?'selected':''}>${safe(s.title)}</option>`).join('')+'</select></label>'+
    extra('editorNote','Handwritten editor’s note',400,3)+field('note','Founders’ note',2500,5):
    field('desc','Description',400,3)+'<label>Artwork<select name="art">'+
      ['camera','book','stereo','scissors','paper','cup'].map(a=>`<option ${a===item.art?'selected':''}>${a}</option>`).join('')+'</select></label>'+
      (story?field('desk','Section',60)+extra('partner','Collaborators and credit',180)+extra('author','Byline',100)+extra('date','Publication date',10)+
      '<label>Story photograph · JPEG, PNG or WebP up to 3 MB<input type="file" id="photo" accept="image/jpeg,image/png,image/webp"></label>'+
      '<div id="positioner" hidden><p>Tap up to three details in order. Each number jumps to a matching ## heading in your story.</p><div id="canvas"><img id="studioPhoto" alt="Story image"></div><button type="button" id="undo">Undo last pin</button></div>'+
      (item.image||item.street?'<label><input type="checkbox" name="removePhoto"> Remove image</label>':'')+
      extra('caption','Image description and credit · required with photo',250)+
      extra('notes','Footnotes · one per line. End with an optional https link. Cite with [1], [2] in the text.',6000,4)+
      field('body','Separate paragraphs with blank lines. Start a separate paragraph with ## for a heading, &gt; for a pull quote or ~ for a margin note, followed by a space.',30000,12):''))+
    (story||issue&&item.pdf?'<label><input type="checkbox" name="published" '+(item.published?'checked':'')+'> Publish '+(story?'story':'magazine PDF')+' on Footnote now</label>':'')+
    '<button type="submit">Save changes</button></form>'+
    (issue?'<h2>Magazine PDF</h2><form id="pdf"><input type="file" required accept="application/pdf"><button type="submit">'+(item.pdf?'Replace':'Attach')+' PDF (16 MB max)</button></form>'+(item.pdf?'<p><button id="download">Download current PDF</button> <button id="unlink">Detach PDF</button></p>':''):'');
  let pins=item.pins?.slice()||[];
  if(story){
    const image=document.querySelector('#studioPhoto'),canvas=image.parentElement;
    const file=document.querySelector('#photo');
    const remove=document.querySelector('[name=removePhoto]');
    const draw=()=>{
      canvas.querySelectorAll('span').forEach(pin=>pin.remove());
      pins.forEach(([x,y],i)=>canvas.insertAdjacentHTML('beforeend',`<span style="left:${x}%;top:${y}%">${i+1}</span>`));
    };
    image.onload=()=>{
      if(image.src.startsWith('blob:'))URL.revokeObjectURL(image.src);
      document.querySelector('#positioner').hidden=false;
      draw();
    };
    function preview(){
      const upload=file.files[0];
      pins=upload?[]:item.pins?.slice()||[];
      if(upload){
        if(remove)remove.checked=false;
        image.src=URL.createObjectURL(upload);
      }else if(item.street)image.src='assets/viewfinder-street.webp';
      else if(item.image)fetch('/api/editor/photo/'+item.id,{headers:{Authorization:'Bearer '+sessionStorage.getItem('studio-key')}})
        .then(r=>r.blob()).then(blob=>{if(!file.files.length)image.src=URL.createObjectURL(blob)});
      else document.querySelector('#positioner').hidden=true;
    }
    preview();
    file.onchange=preview;
    if(remove)remove.onchange=()=>{if(remove.checked){file.value='';document.querySelector('#positioner').hidden=true}else preview()};
    image.onclick=e=>{
      if(pins.length>=3)return;
      const box=image.getBoundingClientRect();
      const percent=n=>Math.max(6,Math.min(94,Math.round(n*100)));
      pins.push([percent((e.clientX-box.left)/box.width),percent((e.clientY-box.top)/box.height)]);
      draw();
    };
    document.querySelector('#undo').onclick=()=>{pins.pop();draw()};
  }
  if(!issue){
    const select=document.querySelector('#items');
    select.value=item.id||'new';
    select.onchange=()=>show(view,select.value);
  }
  main.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const values={kind:view,id:issue?'current':item.id||'new',...Object.fromEntries(new FormData(e.target))};
    if(story)values.pins=pins;
    values.published=values.published==='on';
    const submit=()=>save('/content',values,view,item.id);
    const file=e.target.querySelector('#photo')?.files[0];
    if(!file)return submit();
    if(file.size>3145728 || !values.caption.trim()){
      statusLine.textContent='Include an image description and use a file no larger than 3 MB.';
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{values.upload=reader.result;submit()};
    reader.onerror=()=>statusLine.textContent='Could not read the image.';
    reader.readAsDataURL(file);
  };
  if(issue){
    document.querySelector('#pdf').onsubmit=e=>{
      e.preventDefault();
      const file=e.target.querySelector('input').files[0];
      if(file.size>16777216){statusLine.textContent='Choose a PDF up to 16 MB.';return}
      save('/pdf',file,view);
    };
    if(item.pdf)document.querySelector('#download').onclick=async()=>{
      const response=await fetch('/api/editor/issue.pdf',{headers:{Authorization:'Bearer '+sessionStorage.getItem('studio-key')}});
      if(!response.ok){statusLine.textContent='Could not open PDF.';return}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(await response.blob());
      link.download='Footnote.pdf';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    if(item.pdf)document.querySelector('#unlink').onclick=()=>save('/unlink',{},view);
  }
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.view));
const lock=document.querySelector('#lock');
lock.onclick=()=>{sessionStorage.removeItem('studio-key');location.reload()};
async function unlock(){
  if(sessionStorage.getItem('studio-key')){
    try{
      data=await request();
      lock.hidden=false;
      document.querySelector('nav').hidden=false;
      show('issue');
      return;
    }catch(e){sessionStorage.removeItem('studio-key');statusLine.textContent=e.message}
  }else statusLine.textContent='Enter your private Studio key.';
  main.innerHTML='<form><label>Studio key<input type="password" required autocomplete="off"></label><button>Unlock Studio</button></form>';
  main.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    sessionStorage.setItem('studio-key',main.querySelector('input').value.trim());
    unlock();
  };
}
unlock();
