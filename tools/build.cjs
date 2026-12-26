'use strict';
// Bundle all local images, sheets, classic scripts and worker dependencies for file://.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const app=path.resolve(__dirname,'../dist');
const read=name=>fs.readFileSync(path.join(app,name),'utf8');
const inline=name=>'data:image/webp;base64,'+fs.readFileSync(path.join(app,name)).toString('base64');
function build(){
 const tasks={
  'python.js':read('python.js'),
  'pilot-worker.js':read('pilot-worker.js').replace(/importScripts\(([^)]+)\);/,(_,items)=>
    items.split(',').map(n=>read(n.trim().slice(1,-1))).join('\n;\n'))
 };
 for(const [name,src] of Object.entries(tasks))new vm.Script(src,{filename:name});
 const portable=`const workerText=${JSON.stringify(tasks)},workerLinks=Object.create(null);
function workerURL(path){
  return workerLinks[path]??=URL.createObjectURL(new Blob([workerText[path]],{type:'text/javascript'}))
}`;
 let html=read('index.html').replace(/<link rel="preload"[^>]*>/g,'');
 html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+read(name)+'\n</style>');
 html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
   let src=read(name);
   if(name==='game.js'){
    if(!src.includes('function workerURL(path){return path}'))throw Error('Missing worker URL hook');
    src=src.replace('function workerURL(path){return path}',()=>portable);
   }
   return '<script>\n'+src.replace(/<\/script/gi,'<\\/script')+'\n</script>';
 });
 for(const name of ['pip.webp','isles.webp']){
   const url=inline(name);html=html.replaceAll(name,()=>url);
 }
 const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
 if(scripts.length<10||/<script src=|<link rel="stylesheet"|importScripts\(/.test(html))throw Error('Incomplete offline build');
 new vm.Script(scripts.join('\n;\n'),{filename:'Play.html'});
 return html;
}
if(require.main===module){
 const out=path.resolve(__dirname,'../Play.html');
 fs.writeFileSync(out,build(),'utf8');
 console.log('已重建 '+out);
}
module.exports=build;
