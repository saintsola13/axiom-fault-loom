'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let html=read('shell.html');
for(const [marker,file] of [['/* MEADOW_ENGINE */','engine.js'],['/* MEADOW_APP */','app.js']]){
 const text=read(file);if(/<\/script[\s>]/i.test(text)||html.split(marker).length!==2)throw Error('Unsafe or invalid build marker');
 html=html.replace(marker,()=>text);
}
const dest=path.join(__dirname,'index.html');
if(process.argv.includes('--check')){if(read('index.html')!==html)throw Error('Build drift');console.log('Generated entry is byte-identical.')}
else fs.writeFileSync(dest,html);

