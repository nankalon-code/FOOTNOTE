const q=s=>document.querySelector(s), country=CONFIG.countries[CONFIG.activeCountry];

const storyCard=s=>`<a class="story" href="#story-${s.id}"><div class="story-art ${s.color}" data-art="${s.id}"><img src="assets/${s.id}.svg" alt=""></div><div class="story-text"><span class="eyebrow">${s.desk}</span><h3>${s.title}</h3><p>${s.desc}</p><b>Coming soon</b></div></a>`;
const deskCards=()=>DESKS.map(([title,desc,symbol],i)=>`<a class="desk folder-desk" href="${i===3?'#story-policy':i===4?'#play':'#desk-'+i}"><div class="folder-visual" aria-hidden="true"><div class="folder-back"></div><div class="folder-insert"><span class="object-cutout obj-${["camera","book","scissors","newspaper","pieces"][i]}"></span></div><div class="folder-front"><span class="folder-index">FILE 0${i+1}</span><span class="folder-line"></span></div></div><div class="folder-detail"><h3>${title}</h3><p>${desc}</p></div></a>`).join('');
const mobile='<svg class="hanging" viewBox="-10 0 296 157" aria-hidden="true"><use href="#mobile"/></svg>';
const head=(label,title,desc)=>`<div class="pagehead">${mobile}<span class="eyebrow">${label}</span><h1>${title}</h1><p>${desc}</p></div>`;
function render(){let path=location.hash.slice(1)||'home';document.body.dataset.page=path.split('-')[0];q('#home').hidden=path!=='home';q('#route').hidden=path==='home';document.querySelectorAll('.pressnav a').forEach(a=>a.hash==='#'+sectionFor(path)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));let html='';if(path==='shop'||path==='archive')html=shop();else if(path==='country')html=countryEdition();else if(path==='desks')html=head('THE EDITORIAL DESKS','The desks','Open a file to see what we’re working on.')+'<div class="desk-grid">'+deskCards()+'</div>';else if(path.startsWith('desk-')){let d=DESKS[Number(path.slice(5))];if(d){
  const story=PUBLISHED_POSTS.find(post=>post.url===['#frames','#margins','#repair-essay'][Number(path.slice(5))]);
  html=head('THE DESKS',d[0],d[1])+(story?`<p><a class="button" href="${story.url}">${story.title} →</a></p>`:'<p>Articles coming soon.</p>')+'<a href="#desks">All desks</a>';
}}else if(path.startsWith('story-')){let s=STORIES.find(x=>x.id===path.slice(6));if(s)html=head(s.desk+' · COMING SOON',s.title,s.desc)+`<article class="article"><div class="story-art ${s.color}" data-art="${s.id}"><img src="assets/${s.id}.svg" alt=""></div><p class="notice">Coming soon. This preview includes illustrative imagery.</p><p>${s.prompt}</p><a href="#desks">Back to the desks</a></article>`;}
else if(path==='japan-edition')html=japanEdition();
else if(path==='margins'||path==='frames')html=notebook(path);
else if(path==='repair-essay')html=repairEssay();
else if(path==='social')html=head('THE READING ROOM','Stories','Essays and visual features from the Footnote desks.')+'<div id="published-archive" class="published-grid"></div>';
else if(path==='people'){
  html=head('FOOTNOTE COMMUNITY','A place for everyone.','Footnote is a place to meet people with different interests, ask questions together, and share what we’re learning. You don’t need to work in media or know the subject to take part.')+
    `<div class="community-noticeboard">
      <section class="community-programme">
        <h2>Workshops and talks</h2>
        <p>We’re planning hands-on workshops, talks and conversations that bring the subjects we cover into the same room. We’ll share dates here as they’re confirmed.</p>
      </section>
      <aside class="community-sticky" aria-labelledby="community-sticky-title">
        <h2 id="community-sticky-title">Question of the month</h2>
        <p class="community-sticky-question">What everyday object would you like Footnote to investigate?</p>
        <p>Send us your object and a question on LinkedIn. What would you love to find out?</p>
        <a class="text-link" href="https://www.linkedin.com/company/footnoteofficial">Find us on LinkedIn</a>
      </aside>
    </div>`;
}
else if(path==='about')html=aboutFootnote();
else if(path==='play')html=head('THE GAMES DESK','Puzzle break','Choose a game and take five.')+
  '<div class="game-tabs"><button data-game="0">Mini crossword</button><button data-game="1">Photo swap</button><button data-game="2">Word jumble</button></div>'+puzzleMarkup()+'<div class="quiz"><span class="eyebrow">WORD SCRAMBLE · 1 OF 1</span><h2 class="scramble">N I R P T</h2><p>Unscramble what a press does.</p><form id="quiz"><label for="answer">Your answer</label><div class="formrow"><input id="answer" required autocomplete="off"><button>Check</button></div></form><p id="feedback" role="status"></p><button id="reset" class="outline">Reset puzzle</button></div>';
if(path!=='home')q('#route').innerHTML=html||head('NOT FOUND','A missing footnote.','<a href="#home">Return home</a>');
if(country.name==='Japan' && ['country','japan-edition'].includes(path)){
  const banner=q('#route .pagehead');
  banner.classList.add('kyoto');
  banner.insertAdjacentHTML('beforeend',spring()+'<aside class="letter">'+(path==='country'?'Dear reader, <br>Save a little time for Kyoto.':'My favourite detail? <br>The threads on page six.')+'</aside>');
}
if (path === 'social' && PUBLISHED_POSTS.length) renderPublishedPosts(q('#published-archive'), PUBLISHED_POSTS);if(path==='play'){initPuzzles();const tabs=q('.game-tabs').querySelectorAll('button');
const panels=document.querySelectorAll('#route .puzzle-workshop,#route .quiz');
tabs.forEach((tab,i)=>tab.onclick=()=>{
  panels.forEach((p,j)=>p.hidden=i!==j);
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
});
tabs[0].click();q('#quiz').onsubmit=e=>{e.preventDefault();q('#feedback').textContent=q('#answer').value.trim().toLowerCase()==='print'?'Correct! PRINT.':'Not quite. Try rearranging the five letters.'};q('#reset').onclick=()=>{q('#quiz').reset();q('#feedback').textContent='';q('#answer').focus()}}document.title=(path==='home'?'Independent magazine & community':q('#route h1')?.textContent||'Stories')+' · Footnote';
window.scrollTo({top:0,behavior:'instant'});}
function shop(){
  const products=[['Digital magazines','A whole issue to read offline.','mascots.webp'],['Stickers','Little pieces of Footnote for your notebook.','retro-camera.svg'],['Postcards','Small prints with space for a handwritten note.','viewfinder-street.webp']];
  return head('FOOTNOTE SHOP','Coming soon','Our first collection is in the works.')+
    '<div class="goods">'+products.map(([name,desc,image])=>`<article><div><img src="assets/${image}" alt=""></div><small>COMING SOON</small><h2>${name}</h2><p>${desc}</p></article>`).join('')+'</div>';
}

function sectionFor(path){
  if(path==='japan-edition')return 'country';
  if(path.startsWith('desk-')||path.startsWith('story-'))return 'desks';
  if(PUBLISHED_POSTS.some(post=>post.url==='#'+path))return 'social';
  return path==='archive'?'shop':path;
}
function notebook(path){
  const post=PUBLISHED_POSTS.find(entry=>entry.url==='#'+path);
  const paragraphs=path==='margins'?[
    'You buy a used novel. On page nine, someone has drawn a wavering pencil line under a sentence about a woman putting away the good plates. You read it twice. You would have gone straight past it.',
    'For the next fifty pages you’re reading two things at once. There’s the story, and there’s the faint outline of a person who seems especially interested in kitchens. A chipped cup earns a tick. A family argument goes unmarked.',
    'Then the pencil stops. Did they finish the book? Did they lose the pencil? You turn back to the plates. By now you’ve spent longer on that sentence than on the ending.',
    'The next time you lend someone a book, try leaving a strip of paper beside a line you love. Ask them to move it.'
  ]:[
    'There are five versions of the birthday photo. In the sharpest one, everyone faces the camera. In the one before it, your sister is halfway out of her chair, one hand reaching across the cake.',
    'A second later the candles go out. It takes the whole sequence to remember that she was trying to save a sleeve from catching fire.',
    'When a camera offers a best shot, it makes a tiny editorial decision. Open eyes and a steady hand make for a good portrait. The frame you want to keep might depend on what happened a second later.',
    'Try sending someone the picture just before the one you posted. Ask what they remember about it.'
  ];
  return `<article class="repair-essay"><a class="edition-back" href="#social">← All stories</a>
    ${head(post.format,post.title,post.description)}
    <div class="repair-essay-body">${paragraphs.map(line=>'<p>'+line+'</p>').join('')}</div>
    ${path==='margins'?footnoteBox('A pencil singles out one line. A camera singles out one instant. Who gets to choose what survives?', 'Read the photography notebook','#frames'):footnoteBox('What happens when someone else marks a favourite moment in a book you just bought?', 'Read about second-hand books','#margins')}</article>`;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let turn, previous=location.hash||'#home';
function changeSection(){
  if(turn){
    turn.skipTransition();
    turn=null;
    previous=location.hash||'#home';
    render();
    return;
  }
  const next=location.hash||'#home';
  const order=['home','social','desks','country','play','people','about','shop'];
  const rank=hash=>order.indexOf(sectionFor(hash.slice(1)));
  document.documentElement.classList.toggle('turn-back',rank(next)<rank(previous));
  previous=next;
  if(reduced.matches || !document.startViewTransition){render();return}
  const active=document.startViewTransition(render);
  turn=active;
  active.ready.catch(()=>{}); // A second navigation can skip the snapshot.
  active.finished.finally(()=>{if(turn===active)turn=null});

}
window.addEventListener('hashchange',changeSection);
render();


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
    } else if (post.cutout) {
      const art = document.createElement('span');
      art.className = 'post-cutout object-cutout obj-' + post.cutout;
      art.setAttribute('aria-hidden', 'true');
      card.append(art);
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
    <a class="edition-back" href="#social">← All stories</a>
    ${head('JAPAN EDITION', 'The art of slowing down', 'Three traditions that tell the story of Kyoto.')}
    <div class="edition-pages">${pages}</div>
    ${footnoteBox('In the kimono pages, the cloth helps determine the shape of the garment. Change the question from how a garment is made to how it comes apart, and you can see how much of its future is already decided at the cutting table.', 'Read the garment repair essay', '#repair-essay')}
  </article>`;
}

function aboutFootnote() {
  return `<article class="about-footnote">
    ${head('ABOUT FOOTNOTE', 'How Footnote works', 'Footnote covers the connections that tend to fall between beats. We follow questions across disciplines and make room for readers to bring their own interests and experiences into the conversation.')}
    <div class="about-scrapbook">
      <section class="about-paper">
        <h2>What we cover</h2>
        <p>Our desks span science and technology, philosophy and literature, fashion and art, and politics and policy. Those subjects often meet. A story about a garment can also be about who made it, what they were paid, and how the material was developed.</p>
        <a href="#social">Browse our stories</a>
      </section>
      <section class="about-paper">
        <h2>Who it’s for</h2>
        <p>Anyone who wants to learn across subjects is welcome here. We’re building a community around the publication, with workshops and talks where people can meet, exchange ideas, and try something new together.</p>
        <a href="#people">Explore the community</a>
      </section>
      <section class="about-paper">
        <h2>Country of the Month</h2><p>Once a month we pick a place and trace a few of its traditions through objects, people and everyday rituals.</p><a href="#country">Explore this month’s country</a>
      </section>
      <figure class="about-print">
        <img src="assets/mascots.webp" alt="Footnote’s illustrated readers and their cat" loading="lazy">
        <figcaption>Footnote’s illustrated companions</figcaption>
      </figure>
    </div>
  </article>`;
}

function spring(){
  return `<div class="spring" aria-hidden="true"><svg class="bough" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 330" fill="none"><defs><g id="blossom"><g fill="#ffcade" stroke="#b4516b" stroke-width="1.2"><path d="M0 0C-16-9-21-25-9-31-3-35 0-28 0-24 3-32 9-34 15-27 21-18 13-8 0 0Z"/><path d="M0 0C-16-9-21-25-9-31-3-35 0-28 0-24 3-32 9-34 15-27 21-18 13-8 0 0Z" transform="rotate(72)"/><path d="M0 0C-16-9-21-25-9-31-3-35 0-28 0-24 3-32 9-34 15-27 21-18 13-8 0 0Z" transform="rotate(144)"/><path d="M0 0C-16-9-21-25-9-31-3-35 0-28 0-24 3-32 9-34 15-27 21-18 13-8 0 0Z" transform="rotate(216)"/><path d="M0 0C-16-9-21-25-9-31-3-35 0-28 0-24 3-32 9-34 15-27 21-18 13-8 0 0Z" transform="rotate(288)"/></g><circle r="8" fill="#f4d681"/><g stroke="#9d4c63" stroke-width="1.2"><path d="M-9 0H9M0-9V9M-7-7L7 7M7-7L-7 7"/></g></g></defs><g stroke="#69474b" stroke-linecap="round"><path d="M505 9Q366 36 297 123T101 223Q53 251 5 309" stroke-width="12"/><path d="M367 71Q276 52 219 16M311 113Q206 100 126 135M262 157Q268 215 217 276M183 195Q106 175 69 111M115 219Q107 270 114 313M413 40Q399 79 425 137" stroke-width="5"/></g><g fill="#778252"><path d="M275 96Q220 68 220 89Q238 104 275 96M197 181Q189 140 207 143Q219 165 197 181M73 175Q29 163 33 186Q48 192 73 175M393 64Q372 20 390 30Q408 43 393 64"/></g><g transform="translate(219 18) scale(.85)"><use href="#blossom"/></g><g transform="translate(126 137) scale(.85) rotate(20)"><use href="#blossom"/></g><g transform="translate(217 276) scale(.95)"><use href="#blossom"/></g><g transform="translate(69 111) scale(.7)"><use href="#blossom"/></g><g transform="translate(114 313) scale(.6)"><use href="#blossom"/></g><g transform="translate(425 137) scale(.8)"><use href="#blossom"/></g><g transform="translate(312 105) scale(.88)"><use href="#blossom"/></g><g transform="translate(359 58) scale(.55)"><use href="#blossom"/></g><g transform="translate(168 200) scale(.58)"><use href="#blossom"/></g><g transform="translate(41 264) scale(.63)"><use href="#blossom"/></g></svg>
  ${Array.from({length:16},(_,i)=>`<i style="--x:${5+i*5.8}%;--delay:${(i*7%16)*105}ms;--fall:${2600+(i%5)*240}ms"></i>`).join('')}</div>`;
}
function countryEdition() {
  const postcards = [
    ['Street life', 'street-contact'],
    ['In the studio', 'studio-contact'],
    ['At the table', 'food-photo'],
    ['Sounds of a city', 'sound-photo']
  ];
  return `${head('COUNTRY OF THE MONTH', country.name + ' / ' + country.script, 'A bamboo whisk, an ink brush and a loom. Three ways to spend a slow afternoon in Kyoto.')}
    <p><a class="button" href="#japan-edition">Read the Japan edition</a></p>
    <section class="edition-postcards" aria-labelledby="edition-postcard-title">
      <h2 id="edition-postcard-title">Postcards from Japan</h2>
      <div class="edition-postcard-grid">${postcards.map(([title, art]) => `<figure class="edition-postcard"><div class="postcard-image ${art}" aria-hidden="true"></div><figcaption>${title}</figcaption></figure>`).join('')}</div>
      <small>Illustrative imagery</small>
    </section>
    <section aria-labelledby="edition-in-progress"><h2 id="edition-in-progress">In development</h2>
      <div class="story-grid">${STORIES.filter(story => story.id !== 'policy').map(storyCard).join('')}</div>
    </section>`;
}

function initDeskCollage() {
  const collage = document.querySelector('.curiosity-collage');
  if (!collage) return;
  let touchTimer;
  function lift(part) {
    collage.querySelectorAll('.frieze-lift').forEach(layer => {
      layer.classList.toggle('is-lifted', layer.dataset.part === part);
    });
  }
  collage.querySelectorAll('.frieze-touch, [data-feature]').forEach(control => {
    const part = control.dataset.part || control.dataset.feature;
    const show = () => {
      clearTimeout(touchTimer);
      lift(part);
    };
    control.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show();
    });
    control.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && !control.matches(':focus-visible')) lift();
    });
    control.addEventListener('focus', () => {
      if (control.matches(':focus-visible')) show();
    });
    control.addEventListener('blur', () => lift());
    if (control.classList.contains('frieze-touch')) {
      control.addEventListener('click', () => {
        show();
        touchTimer = setTimeout(() => lift(), 700);
      });
    }
  });
}
initDeskCollage();

function footnoteBox(connection, label, destination) {
  return `<aside class="reader-footnote" aria-label="The Footnote">
    <h2>The Footnote</h2>
    <p>${connection}</p>
    <a class="text-link" href="${destination}">${label}</a>
  </aside>`;
}

function repairEssay() {
  return `<article class="repair-essay">
    <a class="edition-back" href="#social">← All stories</a>
    ${head('ESSAY · FASHION & DESIGN', 'Who decides whether a garment can be repaired?', 'A missing button can be a five-minute fix. A broken zipper can send a coat to the back of the wardrobe. What makes the difference?')}
    <div class="repair-essay-body">
      <p>Imagine two coats with broken zippers. On one, you can see the stitching that holds the zipper in. On the other, it disappears underneath the lining. Both coats have the same problem, but opening the second one up takes more work. A choice made when the coat was assembled has become part of the repair bill.</p>
      <h2>Look at the inside</h2>
      <p>Fashion asks us to look at a garment from the outside. A repair starts on the wrong side of the fabric. Is there enough cloth inside the seam to let it out? Can you reach the damaged part without undoing something that still works? If a clasp breaks, can you fit an ordinary replacement?</p>
      <p>Those are design questions, even if they only become visible years after the garment leaves the shop. They’re also questions about who has access to tools, time, and someone nearby who knows how to sew.</p>
      <h2>Who gets to keep wearing it?</h2>
      <p>Picture a coat you were given and have worn for years. You might pay to save it even if a replacement costs less. That calculation changes if you need the coat tomorrow, if you don’t have money for the repair, or if it’s the only coat you own that fits. The decision depends as much on the wearer’s circumstances as it does on the coat.</p>
      <p>Try turning a garment you wear often inside out. Pick one part that might wear out first and trace how it’s attached. Could you replace it? What would you need? The answers tell you a surprising amount about who the garment was designed for, and how long its designer imagined you might keep it.</p>
    </div>
    ${footnoteBox('Repair asks what a garment lets you take apart. Kyoto’s kimono pages ask what a length of cloth lets you put together. Both questions begin with the material, before the outfit ever reaches a wearer.', 'Read the Kyoto edition', '#japan-edition')}
  </article>`;
}
