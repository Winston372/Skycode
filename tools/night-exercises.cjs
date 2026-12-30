'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const env=vm.createContext({});
for(const file of ['dispatch','ridge'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file+'.js'),'utf8'),env);
const simple=vm.runInContext('mailCode',env);
const solution=['print("開門")','n = int(input())\nprint(n * 2 + 1)','w = int(input())\nif w <= 5:\n    print("輕")\nelse:\n    print("重")','n = int(input())\nfor i in range(n):\n    print("亮")'];
const tasks=simple.map((d,j)=>({
 id:'N'+(j+1),type:'code',title:d.title,desc:d.task,solution:solution[j],start:d.starter,
 tests:d.tests.map(pair=>pair.map(String))
}));
const samples=[[0,1,3,9,1,7,2],[0,4],[0,6,2],[0,0,0,0],[0,3,3,3],[0,1,8,2,4,1,9,2],[0,1,1,8,2,3,5,7],[0,2,1,0,1,2,3,0],[0,...Array(24).fill(29)],[0,...Array(199).fill(1)]];
tasks.push({id:'N5',type:'code',title:'黎明前的航線',desc:'一行 2 至 200 個空白分隔的整數，第一站為 0，其他站油費從 0 到 29。從第 0 站起每次前進 1 或 2 站，只支付落腳處的油費。印出到最後一站的最低總費用。',solution:vm.runInContext('ridgeAnswer',env),start:'a = list(map(int, input().split()))\n# 先記錄前兩站',tests:samples.map(row=>[row.join(' '),String(env.ridgePlan(row).total)])});
module.exports=tasks;
