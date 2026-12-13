const q=s=>document.querySelector(s), country=CONFIG.countries[CONFIG.activeCountry];
Object.entries(country.colors).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));
const storyCard=s=>`<a class="story" href="#story-${s.id}"><div class="story-art ${s.color}" data-art="${s.id}"><img src="assets/${s.id}.svg" alt=""></div><div class="story-text"><span class="eyebrow">${s.desk}</span><h3>${s.title}</h3><p>${s.desc}</p><b>Coming soon</b></div></a>`;
const deskCards=()=>DESKS.map(([title,desc,symbol],i)=>`<a class="desk folder-desk" href="${i===3?'#story-policy':i===4?'#play':'#desk-'+i}"><div class="folder-visual" aria-hidden="true"><div class="folder-back"></div><div class="folder-insert"><span class="object-cutout obj-${["camera","book","scissors","newspaper","pieces"][i]}"></span></div><div class="folder-front"><span class="folder-index">FILE 0${i+1}</span><span class="folder-line"></span></div></div><div class="folder-detail"><h3>${title}</h3><p>${desc}</p></div></a>`).join('');
q('#stories').innerHTML=STORIES.slice(0,4).map(storyCard).join('');q('#desk-preview').innerHTML=deskCards();
const head=(label,title,desc)=>`<div class="pagehead"><span class="eyebrow">${label}</span><h1>${title}</h1><p>${desc}</p></div>`;
function render(){let path=location.hash.slice(1)||'home';document.body.dataset.page=path.split('-')[0];q('#home').hidden=path!=='home';q('#route').hidden=path==='home';document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+path));let html='';if(path==='country')html=head('MONTHLY THEME · PRE-LAUNCH',country.name+' / '+country.script,country.intro)+'<div class="story-grid">'+STORIES.map(storyCard).join('')+'</div>';else if(path==='desks')html=head('THE EDITORIAL DESKS','No single genre.','Our planned coverage spans disciplines. Explore each desk.')+'<div class="desk-grid">'+deskCards()+'</div>';else if(path.startsWith('desk-')){let d=DESKS[Number(path.slice(5))];if(d)html=head('PLANNED DESK',d[0],d[1])+'<p>Articles coming soon.</p><a href="#desks">All desks</a>';}else if(path.startsWith('story-')){let s=STORIES.find(x=>x.id===path.slice(6));if(s)html=head(s.desk+' · COMING SOON',s.title,s.desc)+`<article class="article"><div class="story-art ${s.color}" data-art="${s.id}"><img src="assets/${s.id}.svg" alt=""></div><p class="notice">Coming soon. This preview includes illustrative imagery.</p><p>${s.prompt}</p><h2>What we would investigate</h2><p>Relevant sources, context, and voices that help explain this topic. This outline demonstrates the future article layout without inventing a story or byline.</p><a href="#country">Back to the monthly theme</a></article>`;}
else if(path==='japan-edition')html=japanEdition();
else if(path==='social' && PUBLISHED_POSTS.length)html=head('FROM FOOTNOTE','Published work','Read, watch and explore our latest posts.')+'<div id="published-archive" class="published-grid"></div><p><a class="button" href="https://www.linkedin.com/company/footnoteofficial">Follow Footnote on LinkedIn</a></p>';
else if(path==='social')html=head('THE SOCIAL EDIT','Footnote in motion.','A home for the reels, carousels and conversations we plan to share.')+`<div class="social-grid">${SOCIAL.map(([type,title,desc],i)=>`<div class="social-card"><div class="social-art color-${i}"><span class="social-photo-preview social-preview-${i}" aria-hidden="true"></span></div><span class="eyebrow">${type} · FORMAT PREVIEW</span><h2>${title}</h2><p>${desc}</p></div>`).join('')}</div>${CONFIG.instagramUrl?`<a class="button" href="${CONFIG.instagramUrl}" target="_blank" rel="noopener">Visit Instagram</a>`:'<p class="notice">Instagram link not connected yet. No real posts are represented here.</p>'}`;
else if(path==='people'){
  const groups=[['featured','Featured voices','People we plan to write about, interview or profile.',''],['collaborator','The creative circle','People we work with, commission or collaborate with.','']];
  const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validLink=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:''}catch{return ''}};
  html=head('THE PEOPLE OF FOOTNOTE','Curious company.','A space for extraordinary perspectives, creative work, and the people behind the stories.')+groups.map(([category,title,desc,symbol])=>{
    const profiles=PEOPLE.filter(p=>p.category===category);
    return '<section class="people-group"><div class="people-group-heading"><span class="object-cutout obj-'+(category==='featured'?'book':'camera')+'" aria-hidden="true"></span><div><h2>'+title+'</h2><p>'+desc+'</p></div></div>'+ (profiles.length?'<div class="profile-grid">'+profiles.map(p=>'<article class="profile-card">'+(p.image?'<img src="'+safe(p.image)+'" alt="'+safe(p.name)+'" loading="lazy">':'<div class="profile-placeholder"><span class="object-cutout obj-camera" aria-hidden="true"></span></div>')+'<div><span class="eyebrow">'+safe(p.role)+'</span><h3>'+safe(p.name)+'</h3><p>'+safe(p.bio)+'</p>'+(validLink(p.link)?'<a href="'+safe(validLink(p.link))+'" target="_blank" rel="noopener noreferrer">Their work</a>':'')+'</div></article>').join('')+'</div>':'<div class="people-empty"><span class="object-cutout obj-'+(category==='featured'?'book':'camera')+'" aria-hidden="true"></span><p>Profiles coming soon. We’ll add confirmed people here as our editorial and creative work develops.</p></div>')+'</section>';
  }).join('');
}
else if(path==='archive')html=head('PRINT & DIGITAL ISSUES','Coming soon','Future print and digital issues will be announced here.')+'<p>In the meantime, explore our illustrated story about tea, calligraphy and textiles in Kyoto.</p><a class="button" href="#japan-edition">Read the Japan edition</a>';
else if(path==='about')html=aboutFootnote();
else if(path==='play')html=head('THE PLAYGROUND','Curiosity comes in pieces.','Crosswords, picture puzzles and little brain breaks.')+puzzleMarkup()+'<div class="quiz"><span class="eyebrow">WORD SCRAMBLE · 1 OF 1</span><h2 class="scramble">A P J N A</h2><p>Unscramble the name of our first country theme.</p><form id="quiz"><label for="answer">Your answer</label><div class="formrow"><input id="answer" required autocomplete="off"><button>Check</button></div></form><p id="feedback" role="status"></p><button id="reset" class="outline">Reset puzzle</button></div>';
if(path!=='home')q('#route').innerHTML=html||head('NOT FOUND','A missing footnote.','<a href="#home">Return home</a>');
if (path === 'social' && PUBLISHED_POSTS.length) renderPublishedPosts(q('#published-archive'), PUBLISHED_POSTS);if(path==='play'){initPuzzles();q('#quiz').onsubmit=e=>{e.preventDefault();q('#feedback').textContent=q('#answer').value.trim().toLowerCase()==='japan'?'Correct! Japan is our first theme.':'Not quite. Try rearranging the five letters.'};q('#reset').onclick=()=>{q('#quiz').reset();q('#feedback').textContent='';q('#answer').focus()}}window.scrollTo(0,0);}
// Animate navigation without adding a magazine reader or intercepting browser history.
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let currentPath=location.hash.slice(1)||'home', transitionTimer, cleanTimer, observer;
function revealContent(){
  observer?.disconnect();
  const active=q('#home').hidden?q('#route'):q('#home');
  if(motionPreference.matches||!('IntersectionObserver' in window)){document.body.classList.remove('motion-ready');return;}
  document.body.classList.add('motion-ready');
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}}),{threshold:.10});
  active.querySelectorAll('.section,.policy,.social-band,.story,.desk,.social-card,.archive,.quiz,.article,.people-teaser,.people-group').forEach((el,i)=>{el.classList.add('reveal');if(el.classList.contains('story')){el.classList.add('throw-in');el.style.setProperty('--arrival-x',(i%2?75:-75)+'px');el.style.setProperty('--arrival-angle',(i%2?13:-13)+'deg');el.style.setProperty('--arrival-delay',(i%3)*55+'ms');}el.style.setProperty('--reveal-delay',(i%4)*45+'ms');observer.observe(el)});
}
// A segmented paper leaf: each strip follows the spine, exposing its printed reverse.
let turningLeaf, turnFrame;
function cancelTurn(){cancelAnimationFrame(turnFrame);turningLeaf?.remove();turningLeaf=null;}
function animateLeaf(outgoing){
  cancelTurn();
  const bounds=outgoing.getBoundingClientRect(), top=Math.max(0,bounds.top),
    height=Math.min(bounds.bottom,window.innerHeight)-top, width=bounds.width;
  if(height<64||width<80)return;
  const layer=document.createElement('div');layer.className='paper-turn-layer';layer.setAttribute('aria-hidden','true');layer.inert=true;
  Object.assign(layer.style,{left:bounds.left+'px',top:top+'px',width:width+'px',height:height+'px'});
  const leaf=document.createElement('div');leaf.className='paper-leaf';layer.appendChild(leaf);
  const count=18, stripWidth=width/count, strips=[];
  // Every narrow panel carries the corresponding slice of the actual old page.
  for(let i=0;i<count;i++){
    const strip=document.createElement('div');strip.className='paper-strip';
    Object.assign(strip.style,{width:(stripWidth+.7)+'px',height:height+'px'});
    const front=document.createElement('div');front.className='paper-front';
    const copy=outgoing.cloneNode(true);copy.removeAttribute('id');copy.className='paper-copy';const idMap=new Map();copy.querySelectorAll('[id]').forEach(n=>{const original=n.id;const unique='turn-'+i+'-'+original;idMap.set(original,unique);n.id=unique});copy.querySelectorAll('*').forEach(n=>{for(const attr of ['clip-path','fill','filter','mask','href','aria-labelledby']){const value=n.getAttribute(attr);if(!value)continue;let updated=value;idMap.forEach((next,old)=>{updated=updated.replaceAll('url(#'+old+')','url(#'+next+')');if(updated==='#'+old)updated='#'+next});if(updated!==value)n.setAttribute(attr,updated)}});
    copy.querySelectorAll('.reveal').forEach(n=>n.classList.add('revealed'));
    Object.assign(copy.style,{width:width+'px',left:-i*stripWidth+'px',top:(bounds.top-top)+'px'});
    front.appendChild(copy);
    const back=document.createElement('div');back.className='paper-back';
    const ink=document.createElement('div');ink.className='paper-back-ink';
    Object.assign(ink.style,{width:width+'px',left:-(count-1-i)*stripWidth+'px'});
    ink.innerHTML='<div class="reverse-word">Footnote<span></span></div><div class="reverse-rule"></div><div class="reverse-note">THE INTERESTING THINGS IN BETWEEN.</div><div class="reverse-mark"><span class="object-cutout obj-book" aria-hidden="true"></span></div>';
    back.appendChild(ink);strip.append(front,back);leaf.appendChild(strip);strips.push({strip,front,back});
  }
  document.body.appendChild(layer);turningLeaf=layer;
  const begin=performance.now();
  function draw(now){
    const elapsed=Math.min(1,(now-begin)/1050), progress=elapsed*elapsed*(3-2*elapsed);
    let x=0,z=0;
    for(let i=0;i<count;i++){
      const u=(i+.5)/count, angle=-(Math.PI*progress+Math.sin(Math.PI*progress)*(.25+1.02*u));
      const {strip,front,back}=strips[i];
      strip.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+angle+'rad)';
      const shade=Math.abs(Math.sin(angle))*.19;
      front.style.setProperty('--fold-shade',shade);back.style.setProperty('--fold-shade',shade*.7);
      x+=Math.cos(angle)*stripWidth;z-=Math.sin(angle)*stripWidth;
    }
    layer.style.setProperty('--cast-shadow',Math.sin(Math.PI*progress)*.42);
    if(elapsed<1)turnFrame=requestAnimationFrame(draw);else cancelTurn();
  }
  draw(begin);
}
function showPage(){
  const next=location.hash.slice(1)||'home';
  if(next===currentPath)return;
  cancelTurn();
  const outgoing=q('#home').hidden?q('#route'):q('#home');
  if(!motionPreference.matches)animateLeaf(outgoing);
  render();currentPath=next;revealContent();
}
window.addEventListener('hashchange',showPage);
motionPreference.addEventListener('change',()=>{cancelTurn();render();currentPath=location.hash.slice(1)||'home';revealContent()});
render();revealContent();q('#newsletter').onsubmit=e=>{e.preventDefault();q('#newsletter-result').textContent='Demo complete! No email was collected or sent.';e.target.reset()};


// Scroll-led editorial scene. Motion is derived from actual reader position, not a timer.
const postcardScene=q('.postcard-sequence');
const postcardCards=[...postcardScene.querySelectorAll('.throw-card')];
const postcardBars=[...postcardScene.querySelectorAll('.postcard-progress span')];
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
  if(q('#home').hidden)return;
  paintEditorialCollages();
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
paintPostcards();

// Tiny interactive editorial pieces: answers are local, no tracking or backend.
document.querySelectorAll('.piece-reveal').forEach(button=>{
  const answer=document.getElementById(button.dataset.reveal), label=button.textContent;
  button.setAttribute('aria-controls',answer.id);button.setAttribute('aria-expanded','false');
  button.addEventListener('click',()=>{answer.hidden=!answer.hidden;button.setAttribute('aria-expanded',String(!answer.hidden));button.textContent=answer.hidden?label:'Hide answer';});
});

document.querySelectorAll('.imported-journal .note-reveal').forEach(btn=>{const answer=q('#'+btn.dataset.answer),title=btn.textContent;btn.setAttribute('aria-controls',answer.id);btn.setAttribute('aria-expanded','false');btn.onclick=()=>{answer.hidden=!answer.hidden;btn.setAttribute('aria-expanded',String(!answer.hidden));btn.textContent=answer.hidden?title:'Hide answer'}});
let journalTimer;q('#listen-timer').onclick=()=>{clearInterval(journalTimer);let left=10;const button=q('#listen-timer'),status=q('.listen-status');button.disabled=true;q('.margin-sound').classList.add('is-listening');status.textContent=left+' seconds remaining';journalTimer=setInterval(()=>{left--;status.textContent=left?left+' seconds remaining':'What did you notice?';if(!left){clearInterval(journalTimer);button.disabled=false;q('.margin-sound').classList.remove('is-listening')}},1000)};

function renderPublishedPosts(container, posts) {
  const cards = posts.map(post => {
    const card = document.createElement('a');
    card.className = 'published-card';
    card.href = post.url;
    if (post.image) {
      const image = document.createElement('img');
      image.src = post.image;
      image.alt = '';
      image.loading = 'lazy';
      card.append(image);
    }
    const label = document.createElement('small');
    label.textContent = post.format;
    const title = document.createElement('h3');
    title.textContent = post.title;
    const description = document.createElement('p');
    description.textContent = post.description;
    card.append(label, title, description);
    if (post.date) {
      const date = document.createElement('time');
      date.dateTime = post.date;
      date.textContent = post.date;
      card.append(date);
    }
    return card;
  });
  container.replaceChildren(...cards);
}

if (PUBLISHED_POSTS.length) {
  q('#published-work').hidden = false;
  renderPublishedPosts(q('#published-home'), PUBLISHED_POSTS.slice(0, 4));
}

document.querySelectorAll('#surprise, [data-surprise]').forEach(button => {
  button.addEventListener('click', () => {
    const destinations = STORIES.map(story => 'story-' + story.id).concat('play', 'desks', 'social');
    location.hash = destinations[Math.floor(Math.random() * destinations.length)];
  });
});

function japanEdition() {
  const pages = JAPAN_EDITION_PAGES.map(([title, summary], index) => {
    const page = index + 1;
    return `<figure class="edition-page">
      <img src="assets/japan-edition/page-${page}.webp" width="1122" height="1402"
        alt="Illustrated page ${page}: ${title}" loading="${index === 0 ? 'eager' : 'lazy'}">
      <figcaption><span>${page} / ${JAPAN_EDITION_PAGES.length}</span><div><h2>${title}</h2><p>${summary}</p></div></figcaption>
    </figure>`;
  }).join('');
  return `<article class="edition-reader">
    <a class="edition-back" href="#social">← Back to posts</a>
    ${head('JAPAN EDITION', 'The art of slowing down', 'Three traditions that tell the story of Kyoto.')}
    <div class="edition-pages">${pages}</div>
  </article>`;
}

function aboutFootnote() {
  return `<article class="about-footnote">
    ${head('ABOUT FOOTNOTE', 'Curiosity has no genre.', 'Footnote is an independent editorial magazine. We explore art, culture and ideas through the details people often pass by: the gestures in a daily ritual, the work behind a textile, or the sounds that make a place familiar.')}
    <div class="about-scrapbook">
      <section class="about-paper">
        <h2>What we make</h2>
        <p>We make illustrated editorial stories, visual explainers and small interactive pieces. A story might bring together photography, collage, illustrations and short notes. The Playground carries that curiosity into crosswords, observation prompts and puzzles.</p>
        <a href="#social">Browse our posts</a>
      </section>
      <section class="about-paper">
        <h2>How we choose stories</h2>
        <p>We start with a place, object or question and follow it across disciplines. Our desks span science and technology, philosophy and literature, fashion and art, and politics and policy. We aim to make sources easy to find and label work that is still in development.</p>
        <a href="#desks">Explore the editorial desks</a>
      </section>
      <section class="about-paper">
        <h2>Our first editorial theme</h2>
        <p>The Japan edition begins in Kyoto with <em>The Art of Slowing Down</em>. Across eight illustrated pages, we look at tea, calligraphy and textiles through the tools, materials and gestures that give each practice its character.</p>
        <a href="#japan-edition">Read the Japan edition</a>
      </section>
      <figure class="about-print">
        <img src="assets/mascots.webp" alt="Footnote’s illustrated readers and their cat" loading="lazy">
        <figcaption>Footnote’s illustrated companions</figcaption>
      </figure>
    </div>
  </article>`;
}
