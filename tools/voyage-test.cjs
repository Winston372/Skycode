'use strict';
const assert=require('node:assert/strict');
module.exports=function voyageTest({scene,read,tap,el,html,state,ctx,fresh,groups}){
 const list=read('missions'),eps=read('novelEpisodes'),forks=read('forks');
 let checks=0,examples=0;
 for(const [id,pages] of Object.entries(read('briefs'))){
  for(let i=0;i<pages.length;i++){
   const tips=scene.lessonHints({id},i);
   assert(tips.every(Boolean)&&new Set(tips).size===3,id);
   assert(!tips[0].includes('遮住還沒執行的部分'),id);
   assert(!tips[1].includes(pages[i][1]),id);
   assert(tips[2].includes(pages[i][4][pages[i][5]]),id);
   examples++
  }
 }
 assert.equal(examples,46);
 for(const m of list){
  assert(read('wakeLines')[m.id],m.id);
  const rows=m.type==='quiz'?m.qs.map((_,k)=>scene.questionHints(m.id,k)):
    m.type==='story'?read('journeys')[m.id].task.map((_,k)=>scene.journeyHints(m.id,k)):[scene.missionHints(m)];
  for(const h of rows){
   assert(h.length===3&&h.every(Boolean)&&new Set(h).size===3,m.id);
   scene.giveHints(h);tap('askPip');assert.match(el('#pipHelp').innerHTML,/提示 1 \/ 3/);
   tap('nextHelp');assert.match(el('#pipHelp').innerHTML,/提示 2 \/ 3/);
   tap('nextHelp');assert.match(el('#pipHelp').innerHTML,/提示 3 \/ 3/);
   tap('prevHelp');tap('nextHelp');tap('endHelp');assert.equal(el('#pipHelp').innerHTML,'');checks++
  }
 }
 for(let i=0;i<10;i++)assert.equal(scene.playerRank(i*5).level,i+1);
 assert.equal(scene.playerRank(47).title,'雲島船長');
 const test=scene.upgradeProgress({schema:6,done:{'1-1':'2026-1-1'},welcomed:true});
 assert(test.novel.recap);
 const prior=JSON.parse(JSON.stringify(state.novel));
 state.novel=test.novel;scene.novelEntry();assert(html().includes('從序章看起'));
 scene.navigate('prologue');tap('readNext');assert.equal(state.novel.offset.dawn,1);
 scene.novelEntry();assert.equal(state.novel.offset.dawn,1);assert(!state.novel.recap);
 state.novel=prior;
 const base=fresh();
 assert.equal(scene.totalCrystals(base),0);
 assert(!scene.canReadScene('2-1',base));assert(!scene.canReadScene('end',base));
 const old=JSON.parse(JSON.stringify(state));
 Object.assign(state,fresh(),{welcomed:true,still:true,sound:false});state.novel.seen.dawn=true;
 state.night.name='春風';state.night.signed=true;
 state.night.hull=0;
 scene.navigate('dock');groups.get('[data-hull]')[5].onclick();assert(el('#setPaint').disabled);
 groups.get('[data-hull]')[1].onclick();assert(!el('#setPaint').disabled);el('#shipName').value='春風';tap('setPaint');assert.equal(state.night.hull,1);
 const day='2026-12-30';
 let dialogues=0,shots=0;
 function play(id){
  const pages=eps[id][1];
  for(const [j,[who,txt,act,pic,task]] of pages.entries()){
   assert.equal(el('#novelText').textContent,scene.storyWords(txt),id+' '+j);
   assert(!el('#novelText').textContent.includes('{'));
   if(j===1){
    const restore=scene.mergedSave(fresh(),{game:'Skycode',schema:7,progress:state});
    assert.equal(restore.novel.offset[id],j,'episode position '+id)
   }
   if(task==='lamps'){assert(el('#readNext').disabled);tap('beamRight');assert(!el('#readNext').disabled)}
   if(task==='line'){el('#storyLine').value='天亮了，換我來帶路。';el('#storyLine').oninput()}
   if(forks[task]){
    const k=forks[task][2]??1;
    if(forks[task][2]!=null){tap('reply'+(1-k));assert.equal(el('#storyNote').textContent,forks[task][3])}
    tap('reply'+k)
   }else tap('readNext');
   shots++
  }
  assert(state.novel.seen[id]);dialogues++
 }
 for(const m of list){
  assert.equal(read('current()').id,m.id);
  scene.navigate('start');
  if(eps[m.id]){assert(html().includes('omitStory'),m.id);play(m.id)}
  if(m.id==='5-7')state.idea[0]='迷路的讀者需要幫忙';
  scene.finish(m);
  if(m.type==='gate'){
   if(m.i===0||m.i===3)tap('letterOpt1');else tap('postTurn');
   tap('postTurn');
   if(m.i===4)play('end')
  }
  assert(html().includes('takeWheel'),m.id);
 }
 assert.equal(state.novel.mail,5);assert.equal(state.novel.line,'天亮了，換我來帶路。');
 assert.equal(dialogues,Object.keys(eps).length-1);
 scene.navigate('logbook');assert(html().includes('天亮了，換我來帶路。'));
 const before=JSON.stringify(state.novel);scene.navigate('replay-1-6');tap('readNext');tap('readNext');tap('reply0');tap('readNext');
 assert.equal(before,JSON.stringify(state.novel));
 const source={game:'Skycode',schema:7,progress:state};
 const transfer=scene.mergedSave(fresh(),source);
 assert.equal(transfer.novel.choice.trust,1);assert.equal(transfer.novel.line,state.novel.line);
 assert.equal(transfer.night.hull,1);assert.equal(transfer.novel.mail,5);
 const art=scene.skyPainter({clientWidth:1000,clientHeight:480,getContext:()=>ctx});
 for(const [id,[,pages]] of Object.entries(eps))for(const [j,row] of pages.entries())scene.drawNovelArt(art,2,row[3],!j,76,[true,false],scene.storyAct(id));
 for(let i=0;i<6;i++)for(let p=0;p<6;p++)for(let flag=0;flag<3;flag++)art.airship(92,80,1,1,.1,{hull:i,paint:p,flag});
 let routes=0;
 for(let game=0;game<3;game++)for(let kind=0;kind<5;kind++)for(let i=0;i<10;i++){
  const f=scene.newCrossing(i);scene.setWindGame(f,kind,i,game);
  assert(!scene.useDash(f));f.paused=false;
  const goal=f.stars.map(s=>({u:s.u,y:s.y}));goal.push({u:.782,y:.51});
  for(let j=0;j<1400&&!f.landed;j++){
   const a=goal.find(k=>k.u>f.u-.005);f.aim=a?.y??.5;
   if(f.game!==2&&f.hazards.some(x=>x.u>f.u&&x.u-f.u<.03))scene.useDash(f);
   scene.advanceWind(f,.016,0);
   if(!i&&j%140===0)scene.drawWindObjects(art,f,65,1200,1,false)
  }
  assert(f.landed&&f.book,'ship arrived with letter');
  assert.equal(scene.medalsFor(f),3,'game '+game+' island '+kind+' flight '+i);
  const bank=scene.emptyNight(),first=scene.bankFlight(f,bank),again=scene.bankFlight(f,bank);
  assert.equal(first.earned,15);assert.equal(again.earned,0);
  routes++
 }
 for(const g of [0,1,2]){
  scene.navigate('ride');tap('skyMode'+g);tap('beginRide');tap('boost');tap('hold');tap('coast')
 }
 const flight=scene.newCrossing(2);scene.setWindGame(flight,0,2,0);flight.paused=false;
 flight.u=.35;flight.elapsed=flight.u*flight.duration;flight.y=.69;scene.advanceWind(flight,.01,0);assert(flight.guard);
 flight.y=scene.cloudLevel(flight.hazards[1],flight);flight.elapsed=flight.hazards[1].u*flight.duration;scene.advanceWind(flight,.01,0);
 assert(!flight.guard);assert.equal(flight.hits,0);
 const ace=scene.newCrossing(3);scene.setWindGame(ace,3,3,0);ace.paused=false;
 const bolt=ace.hazards[0];ace.u=bolt.u-.04;ace.elapsed=ace.u*ace.duration;ace.y=ace.aim=scene.cloudLevel(bolt,ace);
 assert.equal(scene.closeToBolt(ace),bolt);assert(scene.useDash(ace));assert(!scene.useDash(ace));
 for(let j=0;j<10;j++)scene.advanceWind(ace,.016,0);
 assert.equal(ace.perfect,1);assert.equal(ace.hits,0);assert.equal(ace.bonus,50);
 const save=scene.mergedSave(fresh(),{game:'Skycode',schema:7,progress:{done:{},night:{hull:5,signed:true,name:'測試',medals:{1:600}},novel:{choice:{reply:5},seen:{end:true}}}});
 assert.equal(save.night.hull,0);assert.equal(scene.totalCrystals(save),0);assert(!save.novel.seen.end);
 Object.assign(state,old);
 console.log('V7 passed: '+(1+dialogues)+' episodes, '+(shots+eps.dawn[1].length)+' scenes, '+checks+' hint ladders, 46 fresh examples, 47 mission outcomes, 108 hull styles, '+routes+' flight runs, 10 ranks, saved choices, replay, precision dash, shields and medals.');
};
