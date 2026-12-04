'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
let html=read('shell.html');
for(const [mark,file] of [['/* ENGINE_INSERT */','engine.js'],['/* APP_INSERT */','app.js']]){
  const src=read(file);
  if(/<\/script[\s>]/i.test(src))throw Error('Script contains a literal closing tag: '+file);
  if(html.split(mark).length!==2)throw Error('Build marker missing or duplicated: '+mark);
  html=html.replace(mark,()=>src);
}
const dest=path.join(__dirname,'fault-loom.html');
if(process.argv.includes('--check')){
  if(fs.readFileSync(dest,'utf8')!==html)throw Error('Generated HTML differs from sources');
  console.log('Generated HTML is byte-for-byte reproducible.');
}else fs.writeFileSync(dest,html);
