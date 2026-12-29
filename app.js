const q=s=>document.querySelector(s), country=CONFIG.countries[CONFIG.activeCountry];
Object.entries(country.colors).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));
const head=(label,title,desc)=>`<div class="pagehead"><span class="eyebrow">${label}</span><h1>${title}</h1><p>${desc}</p></div>`;
const escapeText = v => String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const spread = key => q('#spread-'+key).innerHTML;
const digits = n => String(n).padStart(2,'0');
const art = key => `<span class="artifact art-${escapeText(key)}" aria-hidden="true"><i></i></span>`;
let catalog={stories:[photoStudy],readers:[],note:'We started Footnote for the conversations that happen after someone says “one more thing.” A question about a pair of jeans can turn into a conversation about colour, work or the music you loved when you bought them.'};
let connected=false;
const routes={article:'archive',japan:'archive',country:'archive',readers:'community',reader:'community',reading:'play',founders:'about'};
const detours=[
  ['Your turn behind the lens','Find something you see every day. Photograph it from knee height. What changes?','community','Share what you noticed'],
  ['A list worth keeping','Three sounds that mean somebody’s home. Can you name yours?','reading','Visit the Reading Room'],
  ['A five-song challenge','Make a mix for a walk. Put the destination in the middle and leave two songs for the way back.','readers','Write about the walk'],
  ['A detail in plain sight','Find a corner that feels like a room. What makes it feel that way?','archive','Explore our stories'],
  ['Piece it together','A scrambled picture, a crossword and a six-letter mystery.','play','Take a puzzle break']
];
function projects(){
  return `<section class="projects"><div class="running"><span>PROJECT INDEX</span><span>STORIES & COLLABORATIONS</span></div>
    ${pressIndex()}<h1>Japan, <em>up close.</em></h1>
    <p>Visual stories about the things we wear, the objects we keep and the time it takes to make something by hand.</p>
    ${japanFeatures.map((item,i)=>`<a class="project-row" href="#japan-${item.id}">
      <i>${digits(i+1)}</i><div><small>${item.credit}</small><h2>${item.title}</h2><p>${item.intro}</p>
      <b>Open ${item.pages.length} pages ↗</b></div>
      <span>${[2,1].map(n=>`<img loading="lazy" src="${imagePath(item,n)}" width="1080" height="1350" alt="">`).join('')}</span></a>`).join('')}
    <div class="afterword"><a href="#country">Kyoto postcards ↗</a><a href="#community">Add your perspective ↗</a></div></section>`;
}
function community(){
  const published=catalog.readers.map(r=>`<a href="#reader-${r.id}"><strong>${escapeText(r.title)}</strong> by ${escapeText(r.author)} ↗</a>`).join('');
  return `<div class="letters"><span class="eyebrow">LETTERS TO FOOTNOTE</span><h1>Dear <em>reader,</em></h1>
  <p>What could you never throw away? A bus ticket from a first date, the key to a flat you left, a chipped mug that still fits your hand?</p>
  <p>Start with the last time you held it. Send a few lines, a poem or a personal essay. You can sign with a pen name.</p>
  <a class="button" href="#readers">Write a letter →</a>${art('paper')}</div>
  ${published?'<section class="reader-index"><h2>From our readers</h2>'+published+'</section>':''}
  <section class="partners"><h2>Creative partners</h2>
    ${japanFeatures.filter(p=>p.id!=='edition').map(p=>`<p><a href="#japan-${p.id}">${p.title}</a> · ${p.credit}</p>`).join('')}
    ${catalog.stories.filter(s=>s.partner).map(s=>`<p><a href="#article-${s.id}">${escapeText(s.title)}</a> · ${escapeText(s.partner)}</p>`).join('')}
    <a href="#readers">Share your work ↗</a></section>`;
}
let spinIndex=0;
q('.wheel').innerHTML=['paper','scissors','cup','stereo','book'].map((icon,i)=>`<i style="transform:rotate(${i*72}deg);background-image:url(assets/ink/${icon}.svg)"></i>`).join('');
function showDetour(){
  const [title,copy,path,label]=detours[spinIndex%detours.length];
  q('#detour').innerHTML=`<h3>${title}</h3><p>${copy}</p><a href="#${path}">${label} ↗</a>`;
}
q('#give-spin').onclick=()=>{
  spinIndex++;
  q('.wheel').style.transform='rotate('+spinIndex*432+'deg)';
  showDetour();
};
function paintCover(){
  const piece=catalog.readers[0];
  q('#reader-pick').innerHTML=piece?`<h2><a href="#reader-${piece.id}">${escapeText(piece.title)}</a></h2><p>By ${escapeText(piece.author)}</p><p>${escapeText(piece.body.slice(0,125))}${piece.body.length>125?'…':''}</p>`:'<h2>What could you never throw away?</h2><p>Tell us about an object you kept and the person or place it brings back.</p>';
  showDetour();
}
function readLetter(item){
  if(!item)return community();
  const next=catalog.readers[catalog.readers.indexOf(item)+1];
  return `<article class="feature-read"><div class="magazine-folio">${returnLink('community')}<span>READER LETTERS</span></div>
    <div class="read-spread"><div class="article-intro">${art('paper')}<h1>${escapeText(item.title)}</h1><p>By ${escapeText(item.author)}</p></div>
    <div class="reading-copy">${item.body.split(/\n\s*\n/).map(p=>'<p>'+escapeText(p)+'</p>').join('')}
    <div class="afterword"><a href="#readers">Write a letter ↗</a>${next?`<a href="#reader-${next.id}">Next letter →</a>`:'<a href="#community">Community →</a>'}</div></div></div></article>`;
}
function founders() {
  return `<section class="founder-slip"><span class="eyebrow">A note from the founders</span>
    <h2>Why Footnote?</h2><p>${escapeText(catalog.note.replace("We made a magazine where those conversations can sit together.","We’re building a magazine where those conversations can sit together."))}</p>
    <a href="#readers">Write for the reader pages ↗</a></section>`;
}
function contact(){
  return head('CONTACT','Write to the editors','Your message and email address go to the Footnote team and will stay private.')+
    `<div class="read-spread reader-work"><div>${art('paper')}<p>Writing for publication? <a href="#readers">Send a reader letter ↗</a></p></div>
    <form class="writing" id="contact-form">
      <label>Name<input name="name" required maxlength="80" autocomplete="name"></label>
      <label>Email<input type="email" name="email" required maxlength="254" autocomplete="email"></label>
      <label>Message<textarea name="body" rows="7" required maxlength="4000"></textarea></label>
      <button type="submit" class="button" ${connected?'':'disabled'}>Send message</button>
      <p role="status" class="status">${connected?'':'Offline. Reconnect and refresh to send.'}</p>
    </form></div>`;
}
async function sendContact(event){
  event.preventDefault();
  const form=event.currentTarget, button=form.querySelector('button'), status=form.querySelector('.status');
  button.disabled=true;
  status.textContent='Sending…';
  try{
    const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    if(response.status===429){status.textContent='Please try again in a minute.';return}
    if(!response.ok||!(await response.json()).ok)throw Error();
    form.reset();
    status.textContent='Your message reached the editors. Thank you!';
  }catch{status.textContent='Could not send. Check your details and try again.'}
  finally{button.disabled=false}
}
function readers() {
  return returnLink('community')+head('LETTERS TO FOOTNOTE','Write a letter','We review every piece before sharing it. You can also save a draft on this device.')+
    `<div class="read-spread reader-work">
      <div>${art('paper')}<span class="eyebrow">Writing prompt</span><h2>What do you keep?</h2>
        <p>What could you never throw away? Tell us about the last time you used it, or the day you decided to keep it. You can also send a piece inspired by the Reading Room.</p></div>
      <form id="submission" class="writing">
        <label>Pen name<input name="author" required maxlength="80"></label>
        <label>Title<input name="title" required maxlength="140"></label>
        <label>Your piece<textarea name="body" rows="9" required maxlength="10000"></textarea></label>
        <button type="button" id="save-copy">Save draft in this browser</button>
        <label class="permission"><input type="checkbox" name="consent" required> I wrote this piece and agree to publication under my pen name if selected.</label>
        <button class="button" type="submit" ${connected?'':'disabled'}>Send for review</button>
        <p class="status" role="status">${connected?'Your writing stays private until approved.':'Offline. You can still save a draft here.'}</p>
      </form>
    </div>`;
}
let unsaved;
function setupSubmission() {
  const f=q('#submission'), status=f.querySelector('.status'), send=f.querySelector('[type=submit]');
  const fields=['title','author','body'];
  const current=()=>Object.fromEntries(fields.map(k=>[k,f.elements[k].value]));
  const storageKey='footnote-reader-draft';
  try {unsaved??=JSON.parse(localStorage.getItem(storageKey))} catch {}
  for(const k of fields) f.elements[k].value=unsaved?.[k]||'';
  f.oninput=()=>{unsaved=current()};
  q('#save-copy').onclick=()=>{
    try{localStorage.setItem(storageKey,JSON.stringify(current()));status.textContent='Draft saved in this browser.'}
    catch{status.textContent='Saving is unavailable. Please copy your text before leaving.'}
  };
  f.onsubmit=async event=>{
    event.preventDefault();
    const piece=current();
    if(!fields.every(k=>piece[k].trim())){status.textContent='Please fill in each field.';return}
    send.disabled=true;
    try{
      const response=await fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...piece,consent:f.elements.consent.checked})});
      if(!response.ok || !(await response.json()).ok) throw Error();
      f.reset();unsaved=null;
      try{localStorage.removeItem(storageKey)}catch{}
      status.textContent='Received for review. Your piece stays private until approved.';
    }catch{status.textContent='Unable to submit. Save your draft and try again.'}
    finally{send.disabled=false}
  };
}
function japanNotes() {
  return head('FIELD NOTES / JAPAN','A closer look at Kyoto','A cup of tea, a calligraphy brush and a bolt of silk. Our first country special follows three crafts through the tools used to make them.')+
    '<a class="button" href="#japan-edition">Read the Kyoto story →</a>'+spread('country');
}

function render(){
  const requested=location.hash.slice(1)||'home';
  const path=/^(shop$|product-|feature-|story-|desk|social$)/.test(requested)?'archive':requested;
  const type=path.split('-')[0];
  document.body.dataset.page=type;
  q('#home').hidden=path!=='home';
  q('#route').hidden=path==='home';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+(routes[type]||type))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  let html='';
  if(path==='account')html=account();
  else if(type==='article')html=photoArticle(catalog.stories.find(s=>'article-'+s.id===path));
  else if(path==='country') html=japanNotes();
  else if(path==='archive') html=projects();
  else if(path==='contact') html=contact();
  else if(path==='readers') html=readers();
  else if(type==='reader') html=readLetter(catalog.readers.find(r=>'reader-'+r.id===path));
  else if(path==='reading')html=returnLink('play')+head('THE READING ROOM','The Pillow Book','Sei Shōnagon · A reading exercise')+
    `<div class="read-spread">${art('book')}<div class="reading-copy"><p>Try opening this book somewhere in the middle. A list of things that quicken the heart sits as comfortably here as an observation about the way dawn looks in spring. How much of a life can you tell through the things you notice?</p><h2>In your notebook</h2><p>Give yourself five minutes. Write down three sounds that mean someone is home. Choose the quietest one and tell us who makes it.</p><a class="button" href="#readers">Send your list →</a></div></div>`;
  else if(path==='community'||path==='people')html=community();
else if(japanFeatures.some(item=>path==='japan-'+item.id))html=japanEdition(path);
else if(path==='about'||path==='founders')html=aboutFootnote()+founders();
else if(path==='play')html=head('THE PLAYGROUND','Curiosity comes in pieces.','Crosswords, picture puzzles and little brain breaks.')+puzzleMarkup()+'<div class="quiz"><span class="eyebrow">WORD SCRAMBLE · 1 OF 1</span><h2 class="scramble">T R O E I D</h2><p>Who gets a story ready for print?</p><form id="quiz"><label for="answer">Your answer</label><div class="formrow"><input id="answer" required autocomplete="off"><button>Check</button></div></form><p id="feedback" role="status"></p><button id="reset" class="outline">Reset puzzle</button></div>';
if(path==='play')html+=spread('journal')+'<div class="afterword"><a href="#reading">Visit the Reading Room ↗</a><a href="#community">Share an observation ↗</a></div>';


if(path==='home')q('#route').replaceChildren();
if(path!=='home')q('#route').innerHTML=html||head('NOT FOUND','A missing footnote.','<a href="#home">Return home</a>');
if(path==='account')bindAccount();
readingActions(path);
document.querySelectorAll('[data-stop]').forEach(button=>button.onclick=()=>{
  const target=document.querySelectorAll('.prose h2')[button.dataset.stop];
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'center',behavior:motionPreference.matches?'instant':'smooth'});
});
clearInterval(journalTimer);
if(path==='contact')q('#contact-form').onsubmit=sendContact;
if(path==='readers')setupSubmission();
if(q('#read-mode'))q('#read-mode').onclick=e=>{
  const text=q('.edition-pages').classList.toggle('text-mode');
  e.currentTarget.setAttribute('aria-pressed',String(text));
  e.currentTarget.textContent=text?'Show the artwork':'Read as text';
};
if(path==='play'||path==='country')setupNotes();
if(path==='country'||type==='japan')bloom();
document.title=(path==='home'?'An independent culture magazine':q('#route h1')?.textContent || 'Projects')+' — Footnote';
if(path==='play'){initPuzzles();q('#quiz').onsubmit=e=>{e.preventDefault();q('#feedback').textContent=q('#answer').value.trim().toLowerCase()==='editor'?'Correct! An editor.':'Not quite. Try rearranging the six letters.';if(q('#answer').value.trim().toLowerCase()==='editor')gameStamp('scramble','#feedback')};q('#reset').onclick=()=>{q('#quiz').reset();q('#feedback').textContent='';q('#answer').focus()}}window.scrollTo({top:0, left:0, behavior:"instant"});}
// Animate navigation without adding a magazine reader or intercepting browser history.
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let journalTimer;
let currentPath=location.hash.slice(1)||'home', observer;
function revealContent(){
  observer?.disconnect();
  const active=q('#home').hidden?q('#route'):q('#home');
  if(motionPreference.matches||!('IntersectionObserver' in window)){document.body.classList.remove('motion-ready');return;}
  document.body.classList.add('motion-ready');
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}}),{threshold:.10});
  active.querySelectorAll('.section,.policy,.social-band,.story,.desk,.social-card,.archive,.quiz,.article,.people-teaser,.people-group').forEach((el,i)=>{el.classList.add('reveal');if(el.classList.contains('story')){el.classList.add('throw-in');el.style.setProperty('--arrival-x',(i%2?75:-75)+'px');el.style.setProperty('--arrival-angle',(i%2?13:-13)+'deg');el.style.setProperty('--arrival-delay',(i%3)*55+'ms');}el.style.setProperty('--reveal-delay',(i%4)*45+'ms');observer.observe(el)});
}
// Each history entry keeps its own reading position, even on repeated visits.
history.scrollRestoration='manual';
let entry=history.state?.pageId||crypto.randomUUID();
history.replaceState({...history.state,pageId:entry},'');
const positions=new Map();
let turn, pageOrder=0;
function cancelTurn(){turn?.skipTransition();turn=null}
function remember(){
  positions.set(entry,{y:scrollY,order:pageOrder,text:!!q('.text-mode')});
}
function go(path,restore=false){
  const next=path||'home';
  const prior=currentPath;
  const backward=restore && positions.has(history.state?.pageId) && positions.get(history.state.pageId).order<pageOrder;
  if(!restore && next===prior){scrollTo({top:0,behavior:'instant'});return}
  remember();
  if(!restore){
    history.pushState({pageId:crypto.randomUUID(),from:prior,parent:entry},'','#'+next);
  }else if(!history.state?.pageId)history.replaceState({pageId:crypto.randomUUID()},'');
  entry=history.state.pageId;
  pageOrder=positions.get(entry)?.order??(pageOrder+1);
  currentPath=next;
  cancelTurn();
  const id=entry;
  const paint=()=>{
    if(id!==entry)return;
    render();
    const saved=positions.get(id);
    if(saved?.text)q('#read-mode')?.click();
    revealContent();
    q('#main').tabIndex=-1;q('#main').focus({preventScroll:true});
    scrollTo({top:saved?.y||0,behavior:'instant'});
    paintPostcards();
  };
  // Only turn paper on a reading path. Everyday navigation stays immediate.
  const reading=/^(article-|japan-|reader-|country|reading)/;
  if(!motionPreference.matches && document.startViewTransition && (reading.test(prior)||reading.test(next))){
    document.documentElement.classList.toggle('turn-back',backward);
    turn=document.startViewTransition(paint);
  }else paint();
}
function returnLink(fallback){
  const from=history.state?.from;
  const names={account:'My page',home:'Home',archive:'Projects',community:'Community',country:'Postcards',play:'Playground',about:'About',readers:'Letters'};
  return from && names[from] && positions.has(history.state.parent)
    ?`<a href="#${from}" data-return>← ${names[from]}</a>`
    :`<a href="#${fallback}">← ${names[fallback]}</a>`;
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(link.hash==='#main'){q('#main').tabIndex=-1;q('#main').focus();q('#main').scrollIntoView({behavior:'instant'});return}
  if(link.hasAttribute('data-return'))history.back();
  else go(link.hash.slice(1));
});
window.addEventListener('popstate',()=>go(location.hash.slice(1),true));
motionPreference.addEventListener('change',()=>{cancelTurn();revealContent()});
// Scroll-led editorial scene. Motion is derived from actual reader position, not a timer.
const clamp01=n=>Math.max(0,Math.min(1,n));
let scrollFrame=0;
const trajectories=[
  {x:-270,y:180,angle:-68,final:-3},
  {x:260,y:-225,angle:72,final:3},
  {x:-240,y:250,angle:56,final:2},
  {x:310,y:170,angle:-65,final:-2}
];
function paintPostcards(){
  scrollFrame=0;
  paintEditorialCollages();
  const postcardScene=q('.postcard-sequence');
  if(!postcardScene)return;
  const postcardCards=postcardScene.querySelectorAll('.throw-card');
  const postcardBars=postcardScene.querySelectorAll('.postcard-progress span');
  const viewport=window.innerHeight, rect=postcardScene.getBoundingClientRect();
  const stage=postcardScene.querySelector('.postcard-stage');
  const stickyTop=parseFloat(getComputedStyle(stage).top)||0;
  const start=viewport*.62;
  const end=stickyTop-Math.max(0,rect.height-stage.getBoundingClientRect().height);
  const progress=motionPreference.matches?1:clamp01((start-rect.top)/Math.max(1,start-end));
  const small=window.innerWidth<650?.62:1;
  postcardCards.forEach((card,i)=>{
    const t=clamp01((progress-i*.175)/.36);
    const ease=1-Math.pow(1-t,3);
    const bounce=Math.sin(t*Math.PI*2)*Math.pow(1-t,2);
    const route=trajectories[i];
    card.style.setProperty('--tx',((1-ease)*route.x*small)+'px');
    card.style.setProperty('--ty',((1-ease)*route.y*small-bounce*16)+'px');
    card.style.setProperty('--r',(route.final+(route.angle-route.final)*(1-ease)+bounce*8)+'deg');
    card.style.setProperty('--s',(.66+.34*ease+bounce*.05));
    card.style.setProperty('--a',clamp01(t*5));
    postcardBars[i].style.setProperty('--fill',t);
  });
  const seal=clamp01((progress-.72)/.23);
  postcardScene.style.setProperty('--seal-scale',.6+seal*.4);
  postcardScene.style.setProperty('--seal-opacity',seal);
  postcardScene.style.setProperty('--sun-drift',(progress*-25)+'px');
  postcardScene.style.setProperty('--glyph-drift',(progress*30)+'px');
  postcardScene.style.setProperty('--star-drift',(progress*70)+'deg');
  postcardScene.style.setProperty('--petal-shift',(progress*70-25)+'px');
}
function paintEditorialCollages(){
  const height=window.innerHeight, width=window.innerWidth, small=width<700?.6:1;
  const inventory=document.querySelector('.object-map');if(inventory){const p=motionPreference.matches?1:clamp01((height*.95-inventory.getBoundingClientRect().top)/(height*.72));inventory.querySelectorAll('.object-link').forEach((el,i)=>{const t=clamp01((p-i*.065)/.5),e=1-Math.pow(1-t,3);el.style.setProperty('--obj-opacity',clamp01(t*4));el.style.setProperty('--obj-y',((1-e)*(i%2?50:-34))+'px');el.style.setProperty('--obj-angle',((1-e)*(i%2?20:-17))+'deg')});}
  document.querySelectorAll('.editorial-motion').forEach(collage=>{
    const rect=collage.getBoundingClientRect();
    const progress=motionPreference.matches?1:clamp01((height*.95-rect.top)/(height*.76));
    const tickets=[...collage.querySelectorAll('.motion-ticket')];
    const start=[[-185,95,-60],[30,-170,40],[190,145,75]];
    const settled=[-15,5,14];
    tickets.forEach((card,i)=>{
      const t=clamp01((progress-i*.12)/.55);
      const ease=1-Math.pow(1-t,3);
      const settleBounce=Math.sin(t*Math.PI*2)*Math.pow(1-t,2);
      const [x,y,angle]=start[i];
      card.style.setProperty('--x',((1-ease)*x*small)+'px');
      card.style.setProperty('--y',((1-ease)*y*small-settleBounce*18)+'px');
      card.style.setProperty('--z',((1-ease)*-70)+'px');
      card.style.setProperty('--angle',(settled[i]+(angle-settled[i])*(1-ease)+settleBounce*10)+'deg');
      card.style.setProperty('--card-scale',.76+.24*ease);
      card.style.setProperty('--alpha',clamp01(t*5));
    });
    const stamp=clamp01((progress-.52)/.45);
    collage.style.setProperty('--stamp-alpha',stamp);
    collage.style.setProperty('--stamp-scale',.4+.60*stamp);
    collage.style.setProperty('--float-y',((progress-.5)*30)+'px');
    collage.style.setProperty('--decor-angle',(-24+progress*42)+'deg');
  });
}
function schedulePostcards(){if(!scrollFrame)scrollFrame=requestAnimationFrame(paintPostcards);}
window.addEventListener('scroll',schedulePostcards,{passive:true});
window.addEventListener('resize',schedulePostcards,{passive:true});
window.addEventListener('hashchange',schedulePostcards);
motionPreference.addEventListener('change',schedulePostcards);
function setupNotes(){
document.querySelectorAll('#route .piece-reveal').forEach(button=>{
  const answer=document.getElementById(button.dataset.reveal), label=button.textContent;
  button.setAttribute('aria-controls',answer.id);button.setAttribute('aria-expanded','false');
  button.addEventListener('click',()=>{answer.hidden=!answer.hidden;button.setAttribute('aria-expanded',String(!answer.hidden));button.textContent=answer.hidden?label:'Hide answer';});
});

document.querySelectorAll('#route .imported-journal .note-reveal').forEach(btn=>{const answer=q('#'+btn.dataset.answer),title=btn.textContent;btn.setAttribute('aria-controls',answer.id);btn.setAttribute('aria-expanded','false');btn.onclick=()=>{answer.hidden=!answer.hidden;btn.setAttribute('aria-expanded',String(!answer.hidden));btn.textContent=answer.hidden?title:'Hide answer'}});
if(q('#listen-timer'))q('#listen-timer').onclick=()=>{clearInterval(journalTimer);let left=10;const button=q('#listen-timer'),status=q('.listen-status');button.disabled=true;q('.margin-sound').classList.add('is-listening');status.textContent=left+' seconds remaining';journalTimer=setInterval(()=>{left--;status.textContent=left?left+' seconds remaining':'What did you notice?';if(!left){clearInterval(journalTimer);button.disabled=false;q('.margin-sound').classList.remove('is-listening')}},1000)};

}
// Phone-friendly reading notes drawn from the supplied carousel pages.
const readingNotes={
  harajuku:[
    'Would you choose the same outfit if nobody else could see you? Two looks from Harajuku open the question.',
    'Look again at the skirt. Those orange swirls are instant noodles. In Harajuku, a familiar food becomes a pattern you can wear.',
    'Decora builds an outfit layer by layer. Hair clips, toys and bright colours turn getting dressed into an exercise in collecting and arranging.',
    'Lolita fashion brings Victorian silhouettes, lace and elaborate skirts into a contemporary Japanese street style. What happens when looking old-fashioned becomes a form of rebellion?',
    'Water-resistant fabric, modular pockets and adjustable shapes give techwear its distinctive silhouette. Each detail has a job to do.',
    'Clothes can signal who we are, who we want to become and where we feel at home. How much of your own outfit did you choose for someone else?',
    'Imagine a garment that could adapt as you moved. Where would you draw the line between fashion and technology?'
  ],
  elsewhere:[
    'Akash, founder of Elsewhere, tells Footnote about six objects and memories that connect Japan and India.',
    'A friend wanted a slice of Japanese cheesecake. At Haneda, Akash found an entire cake in a shock-absorbing box, insulated and packed with ice. “Honestly, that cake travelled better than I did.”',
    'A wooden box from Hakone had almost invisible seams and no obvious way in. Its handmade pattern hid a sequence of ten moves. A friend called at two in the morning to announce that he had opened it.',
    'Manga came first. At fourteen or fifteen, Akash was already following stories from Japan. Years later in Tokyo, he recognised the same curiosity in himself as a shopper looking for surprising objects.',
    'His mother wore a Kanjivaram sari to a dinner in Tokyo with his father’s colleagues. The vegetarian dish was brinjal in sugar water. Six-year-old Akash quietly moved it into a plate shared with his mother.',
    'A flight, a train and a bus took the family to a ryokan outside Sapporo. Past the snow and the paper doors, a hot spring fed directly into the bath in their room.',
    'For Ikeda-san, who had found the inn, Akash brought four varieties of Indian mango. His favourite is Kesar from Gujarat. One fruit could carry four different ideas of home.',
    'What would you ask someone coming back from Japan to bring you?'
  ],
  edition:JAPAN_EDITION_PAGES.map(page=>page[1])
};
function imagePath(item,n){return 'assets/japan-edition/'+(item.id==='edition'?'page-'+n+'.webp':item.id+'/'+n+'.png')}
function japanEdition(path){
  const selected=japanFeatures.find(f=>path==='japan-'+f.id);
  const index=japanFeatures.indexOf(selected);
  const link=item=>'#japan-'+item.id;
  const menu=japanFeatures.map(item=>`<a href="${link(item)}" ${item===selected?'aria-current="page"':''}>
    <img src="${imagePath(item,1)}" width="80" height="100" alt="">
    <span>${item.label}<small>${item.pages.length} pages</small></span></a>`).join('');
  const pages=selected.pages.map((title,i)=>{
    const src=imagePath(selected,i+1);
    const summary=readingNotes[selected.id][i];
    return `<figure class="edition-page">
      <a href="${src}" target="_blank" rel="noopener" aria-label="Open page ${i+1} at full size in a new tab">
      <img src="${src}" width="1080" height="1350" alt="${escapeText(title)}" loading="${i<2?'eager':'lazy'}"></a>
      <figcaption><span>${digits(i+1)} / ${digits(selected.pages.length)}</span><div><h2>${escapeText(title)}</h2><p>${escapeText(summary)}</p></div></figcaption>
    </figure>`;
  }).join('');
  const next=japanFeatures[(index+1)%japanFeatures.length];
  return `<article class="edition-reader">
    <div class="magazine-folio">${returnLink('archive')}<b>JAPAN / VISUAL SERIES</b></div>
    <div class="jp-index" role="navigation" aria-label="Japan features">${menu}</div>
    ${head(selected.credit,selected.title,selected.intro)}
    ${selected.id==='edition'?'<a class="field-link" href="#country">Explore the Kyoto postcards ↗</a>':''}
    <div class="mode-line"><button id="read-mode" aria-pressed="false">Read as text</button><span>Adapted notes · ${selected.pages.length} pages</span></div>
    <div class="edition-pages">${pages}</div>
    <div class="afterword">${returnLink('archive')}${next!==selected?`<a href="${link(next)}">Read next → ${next.title}</a>`:'<a href="#archive">Explore more stories →</a>'}</div>
  </article>`;
}

function aboutFootnote(){
  return `<article class="about-footnote">${head('ABOUT FOOTNOTE','Curiosity has no genre.',escapeText(catalog.coverLine||coverLine))}
    <div class="about-duo"><figure class="journal-print"><img src="assets/mascots.webp" alt="Two illustrated readers and their cat"><span>One more thing…</span></figure>
    <div><h2>What catches our eye?</h2><p>A packet of noodles on a skirt. The seam that gives away a puzzle box. A single brushstroke that took years of practice.</p><p>We follow details like these through pictures, interviews and short experiments. Our Japan series brings together street style, travel and craft.</p><a href="#archive">See our projects →</a></div></div></article>`;
}

function bloom(){
  if(motionPreference.matches)return;
  const petals=document.createElement('div');
  petals.className='petal-flight';
  petals.setAttribute('aria-hidden','true');
  for(let i=0;i<18;i++){
    const petal=document.createElement('i');
    petal.style.left=((i*37)%100)+'%';
    petal.style.animationDelay=(i%7)*.22+'s';
    petals.append(petal);
  }
  q('#route').append(petals);
  setTimeout(()=>petals.remove(),6200);
}

async function start(){
  if(location.protocol!=='file:'){
    try{
      const response=await fetch('/api/site',{signal:AbortSignal.timeout(20000)});
      if(response.ok){
        const data=await response.json();
        if(Array.isArray(data.readers)){catalog={...catalog,...data,note:data.note||catalog.note};connected=true}
      }
    }catch{ /* The packaged preview also works without a local server. */ }
  }
  applyEdition();
  if(connected)await membership().catch(()=>{});
  paintCover();
  render();
  revealContent();
  paintPostcards();
}
start();

document.addEventListener('click', event => {
  if(event.target.closest('#jump-crossword'))q('.puzzle-workshop').scrollIntoView({behavior:motionPreference.matches?'instant':'smooth'});
  if(event.target.closest('#surprise')){
    const paths=[...japanFeatures.map(p=>'japan-'+p.id),'reading','country','community'];
    go(paths[Math.floor(Math.random()*paths.length)]);
  }
});
