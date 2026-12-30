'use strict';
const {all}=require('../dist/course.js');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'../practice');
fs.mkdirSync(root,{recursive:true});
const cases={};
for(const m of [...all.filter(m=>m.type==='code'),...require('./night-exercises.cjs')]){
 const file=path.join(root,m.id+'.py');
 const [input,output]=m.tests[0];
 const comment=t=>t.split('\n').map(x=>'# '+x).join('\n');
 const template=[
   '# 雲島航記  '+m.id+'  '+m.title,comment(m.desc),'#',
   '# 範例輸入',comment(input),'# 預期輸出',comment(output),'#',
   '# 練習前先想想，資料最少、剛好達標、全部相同時，答案是什麼？',
   '# 寫完後從專案根目錄執行 python practice/check.py '+m.id,
   '',m.start||'# 請自行讀取輸入、設計演算法並印出結果。',''
 ].join('\n');
 if(!fs.existsSync(file))fs.writeFileSync(file,template,'utf8');
 cases[m.id]={title:m.title,tests:m.tests};
}
fs.writeFileSync(path.join(root,'cases.json'),JSON.stringify(cases,null,2)+'\n');
