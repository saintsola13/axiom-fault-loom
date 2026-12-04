import {readFile,writeFile,mkdir} from 'node:fs/promises';
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
const [template,style,engine,app]=await Promise.all(['template.html','style.css','engine.mjs','app.mjs'].map(read));
const js=engine.replace(/^export /gm,'')+'\n'+app.replace(/^import .*;\n/,'');
if(/<\/script/i.test(js)||/<\/style/i.test(style))throw Error('Unsafe bundle delimiters');
const html=template.replace('/*STYLE*/',()=>style).replace('/*APP*/',()=>js);
await mkdir(new URL('dist/',import.meta.url),{recursive:true});
await writeFile(new URL('dist/index.html',import.meta.url),html);
