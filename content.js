// Change activeCountry and add a country entry to rotate the theme.
const CONFIG = {activeCountry:'japan', instagramUrl:'', shopUrl:'', countries:{japan:{name:'Japan',script:'日本',title:'Curiosity<br>has no<br><em>genre</em>',intro:'A world of ideas, culture, sound, art and the things in between. Our first editorial lens: Japan.',colors:{accent:'#40566b',blue:'#a4b6c0',olive:'#87949a',paper:'#f6eded',sakura:'#c7d0d1',petal:'#e2e5e2'}}}};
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

const japanFeatures = [
  {id:'harajuku', title:'Who do you dress for?', label:'Harajuku',
   credit:'With @_imarebelle_ and @sasrtcpg',
   intro:'Instant noodles on a skirt, a dozen hair clips and a jacket built like a toolkit. A walk through Tokyo street style, from Decora to techwear.',
   pages:['Harajuku street style','The instant noodle skirt','Layering hair clips in Decora fashion','Ribbons and rebellion in Lolita fashion','The engineering of techwear','Getting dressed and personal identity','Beyond the circuit']},
  {id:'elsewhere',title:'The things we carry',label:'Elsewhere',
   credit:'Footnote × Elsewhere · In conversation with Akash',
   intro:'What would you ask someone to bring back from Japan? Akash, founder of Elsewhere, takes us from an airport cheesecake to a gift of four mangoes.',
   pages:['From Japan to India','Cheesecake from Haneda','The ten moves of a Hakone puzzle box','A love of manga','A Kanjivaram in Tokyo','A snowy inn in Hokkaido','Four mangoes for Ikeda-san','What would you bring back?']},
  {id:'edition',title:'The art of slowing down',label:'Kyoto',credit:'Footnote · Field notes',intro:'Three traditions that tell the story of Kyoto.',pages:JAPAN_EDITION_PAGES.map(page=>page[0])}
];
const coverLine='Footnote is an independent magazine in the making. We tell stories about art, style and everyday life through photographs, interviews and games.';
const photoStudy={
  id:'awning',title:'Under the red awning',desk:'Photo notebook',art:'camera',
  desc:'One corner, three small clues. What gives a street its personality?',
  caption:'A sunlit street corner with a red awning, a bicycle and a crossing.',
  published:true,street:true,pins:[[29,48],[17,79],[48,28]],author:'Footnote',
  body:[
    'Cover the left half of the photograph with your hand. There’s still a perfectly good street here. A row of windows, a few walkers, a tangle of wires going somewhere. Now take your hand away. Suddenly there’s a place to meet.',
    '## A roof for two',
    'The red awning sticks out just far enough to make a little room on the pavement. Stand under it in the rain and you’d have to decide whether to shuffle over for a stranger. Try arranging to meet someone here. Would you even bother with the street number?',
    '## The accidental garden',
    'The pots have escaped the shop. One is almost in the road. Between them and the bicycle there’s barely a straight line left to walk, which might be why this feels like the front of somebody’s house. The plants have turned a public corner into a doorstep.',
    '> How far does a room extend beyond its walls?',
    '## A second crossing',
    'Start at the white stripes and let your eyes travel up. Another set of lines crosses the street overhead. The cables sag a little between buildings, like the lines in a notebook after the paper gets wet.',
    '~ Your turn. Take two pictures of the same place, one with its most colourful detail and one without. Give each a different address.'
  ]
};
if(typeof module!=='undefined')module.exports={japanFeatures,coverLine,photoStudy};
