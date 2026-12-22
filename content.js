// Change activeCountry and add a country entry to rotate the theme.
const CONFIG = {activeCountry:'japan', instagramUrl:'', shopUrl:'', countries:{japan:{name:'Japan',script:'日本',title:'Curiosity<br>has no<br><em>genre</em>',intro:'A world of ideas, culture, sound, art and the things in between. Our first editorial lens: Japan.',colors:{accent:'#40566b',blue:'#a4b6c0',olive:'#87949a',paper:'#f6eded',sakura:'#c7d0d1',petal:'#e2e5e2'}}}};
const STORIES=[
{id:'culture',desk:'CULTURE & TRADITION',title:'The art of noticing',desc:'An editorial exploration of daily rituals, spaces and the meaning of attention.',symbol:'花',color:'blue',prompt:'How do ordinary objects and repeated gestures carry meaning? This concept invites an exploration of specific traditions without treating a diverse country as a single aesthetic.'},
{id:'history',desk:'HISTORY',title:'Between past and present',desc:'A possible journey through the layers of memory in Japanese cities.',symbol:'時',color:'olive',prompt:'A future piece could look at one neighbourhood at a time, comparing archival sources, architecture and the experiences of people who live there.'},
{id:'food',desk:'FOOD',title:'At the table',desc:'From everyday meals to the stories ingredients can tell.',symbol:'食',color:'red',prompt:'What can a meal reveal about place, season, labour and migration? We would approach the topic through carefully sourced regional examples.'},
{id:'sound',desk:'SOUND',title:'Listen a little closer',desc:'A planned feature on soundscapes, music and the spaces between them.',symbol:'音',color:'blue',prompt:'A future audio-led feature could investigate the sounds of one place and the people who create its musical culture.'},
{id:'policy',desk:'POLITICS & POLICY',title:'Power, people & the everyday',desc:'Ideas for informed coverage of public institutions and collective decisions.',symbol:'政',color:'red',prompt:'This desk will prioritise primary documents, verifiable evidence, multiple perspectives and clearly distinguished analysis. No current political claims are presented in this sample.'}];
const DESKS=[['Science & tech','How things work, and what they change.',''],['Philosophy & literature','Questions worth sitting with.',''],['Fashion & art','The world through creative eyes.',''],['Politics & policy','The decisions that shape shared life.',''],['Playground','A little room to think and play.','']];
const SOCIAL=[['REEL','A minute of curiosity','Short video explainers on the theme.'],['CAROUSEL','The little details','Visual stories and editorial notes.'],['STORY','Ask Footnote','Questions, polls and reader participation.']];

// Add real, permission-cleared profiles when they are confirmed.
// Example shape: {name:"",role:"",category:"featured" or "collaborator",bio:"",image:"assets/...",link:""}
const PEOPLE=[];

// Add confirmed public posts here, newest first.
// Each entry has title, format, description and url. Optional: image (approved local asset) and date (YYYY-MM-DD).
const PUBLISHED_POSTS = [
  {
    title: 'Who decides whether a garment can be repaired?',
    format: 'Essay · Fashion & design',
    description: 'A missing button can be a five-minute fix. A broken zipper can send a coat to the back of the wardrobe. What makes the difference?',
    url: '#repair-essay',
    cutout: 'scissors'
  },
  {
    title: 'Who underlined this?',
    format: 'Reading · Books & ideas',
    description: 'A second-hand paperback comes with a stranger’s choice of sentences.',
    url: '#margins',
    cutout: 'book'
  },
  {
    title: 'The photo just before the good one',
    format: 'Notebook · Technology & memory',
    description: 'What disappears when a phone chooses the best frame for you?',
    url: '#frames',
    cutout: 'camera'
  },
  {
    title: 'The art of slowing down',
    format: 'Japan edition · 8 illustrated pages',
    description: 'Tea, calligraphy and textiles tell a story of Kyoto through the care that goes into everyday things.',
    image: 'assets/japan-edition/page-1.webp',
    url: '#japan-edition'
  }
];

const JAPAN_EDITION_PAGES = [
  ['Japan edition', 'The art of slowing down. Three traditions that tell the story of Kyoto.'],
  ['Chadō', 'All this for a cup of tea? Tea-drinking customs travelled to Japan from China.'],
  ['Philosophy', 'More than matcha. The four guiding principles shown here are harmony (wa), respect (kei), purity (sei) and tranquility (jaku).'],
  ['Shodō', 'When words become art. Japanese calligraphy developed from Chinese writing traditions.'],
  ['Tools and scripts', 'Fude is a writing brush, sumi an ink stick, suzuri an inkstone and washi Japanese paper.'],
  ['Nishijin weaving', 'History, woven into fabric. Kyoto’s Nishijin weaving tradition is known for intricate silk textiles and elaborate patterns.'],
  ['Kimono construction', 'One timeless garment. A traditional kimono is assembled from straight panels cut from a bolt of fabric.'],
  ['Closing thought', 'Not everything needs to be rushed. Three different traditions, each finding beauty in the care we give to everyday things.']
];
