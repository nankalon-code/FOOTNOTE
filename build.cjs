const fs=require('node:fs');
fs.mkdirSync('public',{recursive:true});
for(const file of ['index.html','studio.html','studio.js','app.js','content.js','puzzles.js','style.css','assets','fixes']){
  fs.cpSync(file,'public/'+file,{recursive:true,filter:path=>!path.endsWith('.DS_Store')});
}
