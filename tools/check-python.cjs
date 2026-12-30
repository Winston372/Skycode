'use strict';
// Check bundled reference programs in a temporary directory without touching student work.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const {all}=require('../dist/course.js');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'skycode-'));
try{
 for(const name of ['cases.json','check.py'])fs.copyFileSync(path.join(__dirname,'../practice',name),path.join(temp,name));
 for(const m of [...all.filter(m=>m.type==='code'),...require('./night-exercises.cjs')])fs.writeFileSync(path.join(temp,m.id+'.py'),m.solution+'\n');
 const result=spawnSync(process.argv[2]||'python',['check.py','all'],{cwd:temp,stdio:'inherit'});
 if(result.error)throw result.error;
 process.exitCode=result.status??1;
}finally{fs.rmSync(temp,{recursive:true,force:true})}
