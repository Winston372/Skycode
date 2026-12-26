'use strict';
// A dependency-free, loopback-only server for the extracted development project.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname, '../dist');
const port = Number(process.env.PORT || 5173);
const media = {'.html':'text/html; charset=utf-8','.webp':'image/webp',
  '.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
function handle(req,res){
  const send=(status,text)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});res.end(text)};
  if(!['GET','HEAD'].includes(req.method))return send(405,'Method not allowed');
  let name=req.url.split('?')[0];
  if(name==='/')name='/index.html';
  if(!/^\/[A-Za-z0-9_-]+\.(?:js|css|html|webp)$/.test(name))return send(404,'Not found');
  const file=path.join(root,name.slice(1));
  fs.readFile(file,(err,body)=>{
    if(err)return send(404,'Not found');
    res.writeHead(200, {'Content-Type':media[path.extname(file)],'Cache-Control':'no-store',
      'Content-Length':body.length,'X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:body);
  });
}
if(require.main===module){
 const server=http.createServer(handle);
 server.on('error',e=>{
  console.error(e.code==='EADDRINUSE'?'此通訊埠正在使用中。請先關閉其他預覽，或另設 PORT。':e.message);
  process.exitCode=1;
 });
 server.listen(port,'127.0.0.1',()=>console.log('Skycode http://127.0.0.1:'+server.address().port+'/'));
}
module.exports=handle;
