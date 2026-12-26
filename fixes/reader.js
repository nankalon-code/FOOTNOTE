let profile=null;
async function membership(payload){
  const response=await fetch('/api/member',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{});
  if(!response.ok){
    if(response.status===401)profile=null;
    throw Error(({401:'Please check your username and password and sign in again.',409:'That username is taken.',429:'Please wait a minute before trying again.'})[response.status]||'Couldn’t save. Refresh and try again.');
  }
  profile=await response.json();
  q('#member-link').textContent=profile?'My page':'Sign in';
}
function library(){
  return Object.fromEntries([
    ...catalog.stories.map(s=>['article-'+s.id,s.title]),
    ...japanFeatures.map(s=>['japan-'+s.id,s.title]),
    ...catalog.readers.map(s=>['reader-'+s.id,s.title]),
    ['reading','The Pillow Book']
  ]);
}
function account(){
  if(!connected)return head('MY FOOTNOTE','Offline','Open the local server to use your reader account.');
  if(!profile)return `<section class="my-page"><small>MY FOOTNOTE / READER PASS</small><h1>Keep your place.</h1>
    <p>Save stories and collect a stamp for each day you read or solve a puzzle. You can also explore without an account.</p>
    <form id="member-form"><label>Username<input autocomplete="username" name="name" pattern="[a-zA-Z0-9_\\-]{3,30}" title="3–30 letters, digits, underscores or hyphens" required maxlength="30"></label>
    <label>Password · at least 10 characters<input type="password" name="password" minlength="10" maxlength="128" autocomplete="current-password" required></label>
    <button class="button">Sign in</button> <button type="button" data-toggle>New here? Create an account</button>
    <p role="status"></p></form><small>Use a unique password. Password recovery is not available yet.</small></section>`;
  function stamps(kind,label,path){
    const {current,best,week}=profile[kind];
    return `<div><h2>${label}</h2><b>${current} day${current===1?'':'s'} · Best ${best}</b>
      <div class="stamps">${week.map((on,i)=>`<span aria-label="${6-i} days ago, ${on?'completed':'empty'}">${on?'✓':'·'}</span>`).join('')}</div><a href="#${path}">${kind==='game'?'Solve a puzzle':'Choose a story'} ↗</a></div>`;
  }
  const titles=library();
  return `<section class="my-page"><small>MY FOOTNOTE / READER PASS</small><h1>Hi, ${escapeText(profile.name)}!</h1>
    <p>Last seven days, ending today · ${escapeText(profile.zone)}. Finish a story or solve a game to stamp the day.</p>
    <div class="runs">${stamps('read','Reading streak','archive')}${stamps('game','Game streak','play')}</div>
    <h2>My saved pages</h2>${profile.saved.map(path=>`<div class="saved-row">${titles[path]?`<a href="#${path}">${escapeText(titles[path])}</a>`:'Unavailable'} <button data-remove="${path}">Remove</button></div>`).join('')||'<p>Use “Save for later” at the end of a story.</p>'}
    <button id="logout">Sign out</button><p role="status"></p></section>`;
}
function bindAccount(){
  const form=q('#member-form');
  let create=false;
  if(form){
    form.querySelector('[data-toggle]').onclick=e=>{
      create=!create;
      form.querySelector('button').textContent=create?'Create account':'Sign in';
      form.elements.password.autocomplete=create?'new-password':'current-password';
      e.target.textContent=create?'Already registered? Sign in':'New here? Create an account';
      form.querySelector('[role=status]').textContent='';
    };
    form.onsubmit=e=>{
      e.preventDefault();
      update({action:create?'create':'login',...Object.fromEntries(new FormData(form)),zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
    };
  }
  if(q('#logout'))q('#logout').onclick=()=>update({action:'logout'});
  document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>update({action:'remove',item:b.dataset.remove}));
  async function update(payload){
    const status=q('.my-page [role=status]');
    try{
      await membership(payload);
      if(status.isConnected)render();
    }catch(e){status.textContent=e.message}
  }
}
function readingActions(path){
  if(!connected||!Object.hasOwn(library(),path))return;
  const bar=document.createElement('div');
  bar.className='bookmark-row';
  const end=q('#route .afterword');
  if(end)end.before(bar);else q('#route').append(bar);
  function paint(){
    if(!profile){bar.innerHTML='<a href="#account">Sign in to save this page and track your reading ↗</a>';return}
    const saved=profile.saved.includes(path),done=profile.finished.includes(path);
    bar.innerHTML=`<button data-action="${saved?'remove':'save'}">${saved?'Remove from saved':'Save for later'}</button>
      <button data-action="read" ${done?'disabled':''}>${done?'✓ Read today':'Mark as read'}</button><a href="#account">Reading streak · ${profile.read.current}d ↗</a><span role="status"></span>`;
    bar.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      try{await membership({action:b.dataset.action,item:path});paint()}
      catch(e){b.disabled=false;bar.querySelector('span').textContent=e.message}
    });
  }
  paint();
}
async function gameStamp(item,selector){
  const el=q(selector);
  if(!profile){el.insertAdjacentHTML('beforeend',' <a href="#account">Sign in before playing to keep a streak ↗</a>');return}
  const message=document.createElement('span');
  el.append(message);
  try{await membership({action:'game',item});message.textContent=' ✓ Game streak · '+profile.game.current+' days'}
  catch{message.textContent=' Streak not saved. Check your connection.'}
}
function pressIndex(){
  const m=catalog.magazine;
  return `<div class="press-list">${m?`<a href="/api/issue.pdf"><small>ISSUE ${escapeText(m.number)} · DOWNLOAD PDF</small><strong>${escapeText(m.title)}</strong>${escapeText(m.intro)}</a>`:''}
  ${catalog.stories.map(s=>`<a href="#article-${s.id}"><small>${escapeText(s.desk)} · ${escapeText(s.partner||s.author||'Footnote')}</small><strong>${escapeText(s.title)} ↗</strong>${escapeText(s.desc)}</a>`).join('')}</div>`;
}
function photoArticle(s){
  if(!s)return '';
  const esc=escapeText,photo=s.street?'assets/viewfinder-street.webp':s.image?'/api/photo/'+s.id:'';
  const pins=s.pins||(s.street?photoStudy.pins:[]);
  const blocks=s.body.map(t=>{
    const prefix=t.match(/^(##|>|~) /)?.[0]||'';
    const tag=({'## ':'h2','> ':'blockquote','~ ':'aside'})[prefix]||'p';
    return {tag,text:esc(t.slice(prefix.length))};
  });
  const headings=blocks.filter(b=>b.tag==='h2').slice(0,3);
  return `<article class="lens"><div class="running">${returnLink('archive')}<span>${esc(s.desk)}</span></div>
    <div class="exposure ${pins.some(([x])=>x>55)?'wide-photo':''}"><div class="photo-frame">${photo?`<img src="${photo}" alt="${esc(s.caption)}">`:`<img class="drawing" src="assets/ink/${s.art}.svg" alt="">`}
    ${photo?headings.slice(0,pins.length).map((b,i)=>`<button class="pin" style="left:${pins[i][0]}%;top:${pins[i][1]}%" data-stop="${i}" aria-label="Go to ${b.text}">${i+1}</button>`).join(''):''}
    </div><header><small>FOOTNOTE / ${esc(s.desk)}</small><h1>${esc(s.title)}</h1><p>${esc(s.desc)}</p>
    ${headings.map((b,i)=>`<button data-stop="${i}">${digits(i+1)} &nbsp; ${b.text} ↘</button>`).join('')}</header></div>
    <div class="folio-credit">${esc(s.caption)}</div>
    <div class="prose"><b>${[s.author,s.partner,s.date].filter(Boolean).map(esc).join(' · ')}</b>
    ${blocks.map(({tag,text})=>`<${tag}>${text}</${tag}>`).join('')}
    ${s.notes?`<hr><h3>Footnotes</h3><ol>${s.notes.split('\n').map(line=>`<li>${esc(line).replace(/https:\/\/[^\s]+$/,url=>`<a href="${url}" rel="noopener noreferrer">Source ↗</a>`)}</li>`).join('')}</ol>`:''}</div>
    <div class="afterword"><a href="#archive">More stories ↗</a><a href="#readers">Write back ↗</a></div></article>`;
}
function applyEdition(){
  japanFeatures.unshift(...(catalog.extraProjects||[]));
  for(const project of catalog.projects||[]){
    const item=japanFeatures.find(i=>i.id===project.id);
    if(!item)continue;
    if(item.notes)readingNotes[item.id]=item.notes;
    for(const key of ['credit','title','intro'])item[key]=escapeText(project[key]);
  }
  const [lead,...rest]=japanFeatures;
  const title=lead.title==='Who do you dress for?'?'Who do you<br><em>dress for?</em>':lead.title;
  q('.spotlight').innerHTML=`<div class="running"><span>FOOTNOTE / SELECTED WORK</span><span>${lead.label}</span></div>
    <a class="fashion-lead" href="#japan-${lead.id}">
      <div class="pinups"><img src="${imagePath(lead,3)}" alt=""><img src="${imagePath(lead,1)}" alt=""></div>
      <div class="headline"><span class="eyebrow">${lead.credit}</span><h2>${title}</h2>
      <p>${lead.intro}</p><b>See all ${lead.pages.length} pages ↗</b></div></a>
    <div class="next-stop">${rest.map((item,i)=>`<a href="#japan-${item.id}"><i>${digits(i+2)}</i> ${item.title} <span>${item.label} ↗</span></a>`).join('')}</div>`;
  q('#cover-line').textContent=catalog.coverLine||coverLine;
  const feature=catalog.stories[0];
  if(feature){
    q('#cover-read').href='#article-'+feature.id;
    q('#cover-read').textContent=feature.street?'Open photo notebook':'Read the latest';
  }
  if(catalog.magazine)q('#cover-read').insertAdjacentHTML('afterend','<a href="/api/issue.pdf">Issue '+escapeText(catalog.magazine.number)+' ↓ PDF</a>');
}
