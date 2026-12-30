'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const tasks=require('./night-exercises.cjs');
module.exports=async function testNight({scene,read,tap,el,html,state,runSample,offline,ctx,store,fresh,groups}){
 const n=state.night,prev=JSON.stringify(state.done);
 const choose=(id,val)=>groups.get('[data-'+id+']').find(o=>+o.dataset[id]===val).onclick();
 const edit=(id,val)=>{const e=el('#'+id);e.value=String(val);e.oninput?.()};
 const submit=id=>el('#'+id).onsubmit({preventDefault(){}});
 assert.equal(state.schema,7);
 scene.navigate('mail');assert(html().includes('一封空白的信'));
 const words=scene.glossKeys('if x >= 3:\n    print("= < if") # max(x)');
 assert.equal(words.join('|'),'if|>=|:|print|()|"…"');
 assert(Object.keys(read('glosses')).length>=40);
 const checks=[
 ['print（"開門"）',/全形/],['print(5',/括號/],['if n == 1\n    print(3)',/冒號/],
 ['if n = 1:\n    print(4)',/比較/],['if True:\nprint(1)',/縮排/],['print(hi)',/引號/],
 ['print("hi)',/引號/],['print([2][1])',/位置/],['print(3//0)',/分母/]
 ];
 for(let [code,re] of checks){
  const [r]=runSample({code,cases:['']});assert(r.error,code);
  assert.match(scene.scriptCoach(code,r.error).help,re,code)
 }
 for(const [i,t] of tasks.slice(0,4).entries()){
  scene.dispatchPage(i);await tap('sendSample');assert(el('#printSlip').textContent.length);
  tap('sendSample');assert(html().includes('dispatchSrc'));
  edit('dispatchSrc',i?'print("錯了")':'print（"開門"）');await tap('sendMail');
  assert.match(el('#dispatchLog').innerHTML,/dispatchMiss/);
  assert.equal(n.dispatch[i],undefined);
  if(i===1){
   edit('dispatchSrc','print(9)');await tap('sendMail');assert.match(el('#dispatchLog').innerHTML,/輸入換了/);
   const restored=JSON.parse(store['skycode.1']);assert.equal(restored.night.draft[1],'print(9)');
   scene.dispatchWork(1,true);edit('dispatchSrc','print(1)');assert.equal(n.draft[1],'print(9)')
  }
  edit('dispatchSrc',t.solution);await tap('sendMail');assert.match(el('#dispatchLog').innerHTML,/acceptMail/);
  assert.equal(n.dispatch[i],i===1?2:1);tap('acceptMail')
 }
 assert(n.stamps[0]);assert.equal(scene.nightCount(),1);
 scene.navigate('relay');
 for(const j of [0,1,2]){
  const idx=read('relayJobs['+j+'][5]');
  tap('tryRelay');choose('routepick',idx?0:1);assert.equal(el('#relayReport').className,'dispatchMiss');
  choose('routepick',idx);assert.equal(el('#relayReport').className,'delivery');tap('relayNext')
 }
 assert(n.stamps[1]);scene.navigate('signal');tap('trySortLight');
 assert(el('#signalNext').disabled);tap('threeVote');assert(el('#signalNext').disabled);
 tap('nightData');assert.equal(el('#signalNext').disabled,false);
 for(const mixed of [true,false])for(const k of [1,3]){
  const q=scene.signalReport(k,mixed);
  assert.equal(q.correct===6,k===3&&mixed);
  for(const r of q.rows)assert.equal(r.neighbors.length,k);
 }
 const test=scene.signalReport(3,true,true);
 assert.equal(test.miss,1);assert.equal(test.correct,5);assert.equal(test.rows.find(r=>r.guess!==r.y).x,4.9);
 tap('signalNext');assert(el('#nightData').disabled);tap('signalNext');
 choose('audit',0);tap('deliverAudit');assert.match(el('#auditNote').textContent,/請找出/);
 choose('audit',0);choose('audit',1);choose('audit',2);tap('deliverAudit');assert.match(el('#auditNote').textContent,/4.9/);tap('deliverAudit');assert(n.stamps[2]);
 scene.navigate('ridge');choose('hop',1);tap('undoHop');for(const i of [2,4,6])choose('hop',i);
 assert.match(el('#ridgeText').textContent,/剛好/);tap('howCheap');
 edit('guessCost',99);submit('calcForm');assert.match(el('#costReply').textContent,/第一條/);
 for(const val of [3,10,4,11,6]){edit('guessCost',val);submit('calcForm')}
 assert.match(el('#costReply').innerHTML,/動態規劃/);tap('ridgeSeal');assert(n.routed);assert.equal(scene.nightCount(),3);
 tap('dropNow');tap('dropNow');assert.match(el('#windRead').textContent,/左邊/);tap('dropNow');
 tap('dropNow');for(let j=0;j<10;j++)tap('dropStep');tap('dropNow');
 assert.match(el('#windRead').textContent,/送到了/);tap('dropNow');assert.equal(scene.nightCount(),4);
 for(let lane=0;lane<3;lane++){
  for(const dt of [.025,1/60,.1]){
   const f=scene.newMailFlight(lane);f.stage='flying';
   while(scene.parcelAt(f,1).x<f.goal)scene.flyMail(f,dt);
   f.dropX=f.x;f.stage='falling';const predicted=scene.parcelAt(f,1).x;
   for(let j=0;j<100;j++)scene.flyMail(f,dt);
   assert.equal(f.stage,'hit');assert.equal(f.landed,predicted)
  }
 }
 scene.navigate('drop');tap('dropNow');for(let j=0;j<17;j++)tap('dropStep');tap('dropNow');assert.match(el('#windRead').textContent,/右邊/);
 
 function brute(row,pos=0){
  if(pos===row.length-1)return row[pos];
  if(pos>=row.length)return Infinity;
  return row[pos]+Math.min(brute(row,pos+1),brute(row,pos+2))
 }
 for(let i=0;i<500;i++){
  const row=[0,...Array.from({length:i%11+1},()=>Math.floor(Math.random()*10))];
  const p=scene.ridgePlan(row);assert.equal(p.total,brute(row));assert.equal(p.path.reduce((a,b)=>a+row[b],0),p.total);
  assert(p.path.every((x,j)=>j===0||x>p.path[j-1]&&x-p.path[j-1]<=2))
 }
 scene.navigate('ridgeCode');edit('ridgeSrc','print(6)');await tap('checkDP');assert(!n.advanced);
 edit('ridgeSrc',tasks[4].solution);await tap('checkDP');assert(n.advanced);tap('finishRidge');
 scene.navigate('finalPost');tap('firstBoat');assert.equal(n.ending,1);tap('againPost');tap('lastLight');assert.equal(n.ending,2);
 scene.navigate('dock');choose('dye',5);choose('wing',2);
 edit('shipName','<b>bad</b>');tap('setPaint');assert(!n.signed);
 edit('shipName','風之旅人');tap('setPaint');assert.equal(n.name,'風之旅人');assert.equal(n.paint,5);assert.equal(n.flag,2);
 const cards=read('berthCards');
 for(const [id,card] of Object.entries(cards)){
  scene.tagRetry('V'+id);assert.equal(n.review[id],1);assert(scene.berthSuggest().length);
  for(let v=3;v<=9;v++){
   const [question,answer]=card[2](v);assert(question.length&&Number.isInteger(answer)&&answer>=0);
   scene.recall(id);assert(html().includes('recallForm'))
  }
  scene.recall(id);edit('recallAnswer','999');submit('recallForm');assert.equal(n.review[id],1);
  const right=Array.from({length:7},(_,k)=>card[2](3+k)).find(x=>html().includes(x[0]));
  assert(right);edit('recallAnswer',right[1]);submit('recallForm');assert.equal(n.review[id],2);tap('otherRecall')
 }
 assert.equal(scene.berthSuggest(),'');assert.equal(JSON.stringify(state.done),prev);
 const restored=scene.mergedSave(fresh(),{game:'Skycode',schema:6,progress:state});
 assert.equal(JSON.stringify(restored.night.draft),JSON.stringify(n.draft));
 assert.equal(restored.night.flag,2);assert.equal(restored.night.paint,5);assert.equal(restored.night.name,n.name);
 assert.equal(scene.nightCount(restored.night),4);assert.equal(restored.night.ending,2);
 const safe=fresh();scene.mergeNight(safe,{signed:true,name:'<b>bad</b>',flag:5,paint:5,stamps:{'0':1},draft:{'3':'X'.repeat(7000)}});
 assert.equal(safe.night.name,'風鈴號');assert.equal(safe.night.paint,0);assert.equal(safe.night.draft[3],undefined);
 for(const s of [2,3,4,5,6])assert.equal(scene.mergedSave(fresh(),{game:'Skycode',schema:s,progress:state}).schema,7);
 for(const name of ['mail','dock','dispatch','relay','signal','ridge','ridgeCode','drills','drop'])vm.runInContext('navigate("'+name+'")',offline);
 Object.assign(scene,{requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},performance:{now:()=>0}});
 scene.window.removeEventListener=()=>{};
 for(const [clientWidth,clientHeight] of [[290,156],[390,170],[640,218]])for(let paint=0;paint<6;paint++){
  scene.postArt({clientWidth,clientHeight,getContext:()=>ctx},paint%5,{paint,flag:paint%3},!!(paint%2));scene.cleanup()
 }
 console.log('V6 passed: full night-post story, 4 print jobs, 9 syntax diagnostics, 3 network choices, 4 kNN settings, 2 human reviews, 500 checked routes, 3 wind conditions, 10 DP cases, 2 endings, 18 paint scenes, 13 drills, v2–v6 import.');
};
