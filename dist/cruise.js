'use strict';
// Both the introductory scene and the reward flight have one owner of the render loop.
function immersive(html,name){
 cleanup();modal.className='immersion '+name;panel.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function stillSky(){return state.still||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function skyLoop(canvas,paint,keys,onAway){
 if(!canvas.getContext)return;
 const art=skyPainter(canvas);let raf,previous=null;
 function render(ms){
  if(document.hidden){previous=null;raf=requestAnimationFrame(render);return}
  if(previous!==null&&ms-previous<1000/36){raf=requestAnimationFrame(render);return}
  const delta=previous===null?0:Math.min(.2,(ms-previous)/1000);
  previous=ms;
  paint(art,delta);
  raf=requestAnimationFrame(render)
 }
 const key=e=>{if(keys)keys(e)};
 const resize=()=>art.resize();
 const away=()=>{previous=null;onAway?.()};
 const visibility=()=>{if(document.hidden)away()};
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('blur',away);
 window.addEventListener('resize',resize);
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);
 releaseScreen=()=>{cancelAnimationFrame(raf);document.removeEventListener?.("visibilitychange",visibility);window.removeEventListener('blur',away);window.removeEventListener('resize',resize);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)};
 render(0)
}
function welcome(replay=false){
 immersive(`<div class="skyframe"><canvas id="harbour" aria-hidden="true"></canvas>
 <button class="skyexit" id="radioStart" data-go="prologue">回看序章</button>
 <button class="skyexit" id="mapSkip">前往地圖</button>
 <div id="mast"></div>
 <section class="letter" id="speechCard"><img src="pip.webp" alt="領航狐小帆">
 <div id="introText" aria-live="polite"></div><div id="introAct"></div></section></div>`,'onboarding');
 let step=replay?0:state.introStep||0,pos=[0,0,1,3][step]??0,t=0,flight=null;
 const speech=$('#introText'),act=$('#introAct');
 function quit(){state.welcomed=true;save();home()}
 $('#mapSkip').onclick=quit;
 function sail(to,next){
  for(const b of $$('#introAct button'))b.disabled=true;
  if(stillSky()||!$('#harbour').getContext){pos=to;step=next;sound('gem');draw();return}
  flight={from:pos,to,next,started:performance.now()}
 }
 function draw(){
  $('#radioStart').hidden=step!==0;
  state.introStep=step;save();
  const code=step===1||step===2;
  $('#mast').innerHTML=code?`<h1 id="heading" class="firstCode"><span>right</span>(<b>${step===1?'1':'?'}</b>)</h1>`:
   `<h1 id="heading" class="skyTitle">${step===0?'雲島航記':'抵達風車島'}</h1><div class="skyLatin">${step===0?'第六盞燈':'風 起 原 野'}</div>`;
  const [name,msg,label]=[
   ['領航狐小帆','我是小帆。要回應霧裡的小澄，得先替發報機接上電。看右邊的風車島，我陪你一步一步飛過去。','開始教學'],
   ['先看一行程式','程式是一串給電腦的指令。在這艘飛艇上，right 代表向右，括號裡的 1 代表一格。','執行 right(1)'],
   ['換你掌舵','看到前面兩個金色航點嗎？要往右飛兩格，括號裡應該放哪個數字？',''],
   ['你剛剛寫出了 right(2)','你改了距離，我們就飛到了！再收集三顆星晶，讓風車替電台供電。','學往上飛']
  ][step];
  speech.innerHTML=`<b>${name}</b><p>${msg}</p>`;
  act.innerHTML=step===2?[1,2,3].map(n=>`<button class="light" data-distance="${n}">${n}</button>`).join(''):`<button class="primary" id="introNext">${label}</button>`;
  if(step===2)$$('[data-distance]').forEach(b=>b.onclick=()=>{
   let n=+b.dataset.distance;
   if(n!==2){speech.innerHTML=`<b>right(${n}) 會飛 ${n} 格</b><p>${n===1?'會停在第一個金色航點，還差一格。':'會超過最後一個航點一格。'}數一數，從船頭到碼頭有幾個金色航點？</p>`;return}
   $('#mast b').textContent='2';speech.innerHTML='<b>right(2)</b><p>向右飛兩格，準備靠岸！</p>';sail(3,3)
  });
  else $('#introNext').onclick=()=>{
   if(step===0){step=1;draw()}
   else if(step===1)sail(1,2);
   else{state.welcomed=true;state.introStep=0;save();from='';basicTour=true;launch(course[0][0])}
  };
  act.querySelector('button')?.focus({preventScroll:true})
 }
 draw();
 skyLoop($('#harbour'),(a,dt)=>{
  if(!stillSky())t+=dt;
  if(flight){
   const u=Math.min(1,Math.max(0,performance.now()-flight.started)/(360*(flight.to-flight.from)+350));
   pos=flight.from+(flight.to-flight.from)*u*u*(3-2*u);
   if(u>=1){step=flight.next;flight=null;sound('gem');draw()}
  }
  const w=a.w,h=a.h;
  const cut=$('#speechCard').offsetTop/($('#harbour').clientHeight||1)*h;
  const available=Math.max(h*.36,cut),y=available*.67;
  const zx=Math.min(w*.00336,available*.0059,1.55),zs=Math.min(w*.0032,available*.006,1.55);
  a.drawSky(t,0,2);
  const land=w*.80;
  a.islandArt(land,y+15*zx,zx,0,0);
  const p=i=>w*.165+(land-67*zx-w*.165)*i/3;
  if(step<3){
   for(let x=p(0);x<p(3)-2;x+=5)a.rect(x,y,2,1,'#ffffffb3');
   for(let j=1;j<=3;j++)if(pos<j-.15){
    a.oval(p(j),y,4,4,'#16335a');a.oval(p(j),y,3,3,creamColor());
    a.oval(p(j),y,2,2,step===1&&j>1?'#8bb9d4':'#ffb321')
   }
  }
  a.airship(p(pos),y+Math.sin(t*1.65)*1.5,zs,t,flight?-.03:0)
 });
 function creamColor(){return '#fff6d9'}
}
// Normalized coordinates let touch, mouse and keyboard all steer the same airship.
function newCrossing(index=-1){
 const serial=Math.max(0,index);
 const stars=Array.from({length:6},(_,k)=>({u:.12+k*.115,
  y:[.43,.30,.43,.64,.54,.36,.55,.68][(k+serial*3)%8],taken:false}));
 return {u:0,y:.50,v:0,aim:.50,stars,score:0,elapsed:0,paused:true,duration:index<0?16:11,landed:false}
}
function advanceCrossing(f,dt,axis=0,speed=1,radius=.085){
 if(f.paused||f.landed)return;
 f.elapsed+=dt*speed;f.u=Math.min(1,f.elapsed/f.duration);
 if(f.u>.84)f.aim=.5;
 else if(axis)f.aim=Math.min(.78,Math.max(.22,f.aim+axis*dt*.68));
 f.v+=(84*(f.aim-f.y)-16*f.v)*dt;
 f.y=Math.max(.21,Math.min(.79,f.y+f.v*dt));
 for(let star of f.stars)if(!star.taken&&Math.abs(f.u-star.u)<.029&&Math.abs(f.y-star.y)<radius){
  star.taken=true;f.score++
 }
 bookPickup(f);
 if(f.u>=1)f.landed=true
}
function cruise(next=null,m=null,directIsland=null,lastMode=null,retryKind=null){
 const index=m?missions.indexOf(m):-1,kind=retryKind??directIsland??(next?.i<5?next.i:m?.i<5?m.i:Math.floor(Math.random()*5));
 const dest=next?(m.i===next.i?'下一站 · '+next.title:islands[kind][0]):m?'雲島港':islands[kind][0];
 let mode=lastMode??state.night.mode??0;
 let f=newCrossing(index);
 const k=m?.id||'sky';
 function init(mode){
  f=newCrossing(index);setWindGame(f,kind,index,mode);f.duration=mode===2?18:m&&m.i===next?.i?14:18
 }
 init(mode);
 immersive(`<div class="skyframe"><canvas id="skyRide" aria-label="飛艇會自動前進，按上下方向鍵或拖曳調整高度，追風賽與救援模式可以按空白鍵衝刺"></canvas>
 <div class="rideHud"><h2 id="heading">${dest}</h2><b id="caught">${pixel('star')} 0 / 6</b><button id="hold" hidden>暫停</button><button id="coast">${m?'直接抵達':directIsland!==null?'回信簿':'回到地圖'}</button></div>
 <div class="travelLine"><i id="travelBar"></i></div>
 <div id="windPing" role="status" hidden></div><div class="cruiseNote" id="rideCard"></div>
 <div id="rudder" hidden><button aria-label="往上飛" id="rise">上升</button><button id="boost">衝刺</button><button aria-label="往下飛" id="sink">下降</button></div>
 </div>`,'skyJourney');
 const canvas=$('#skyRide'),card=$('#rideCard'),boost=$('#boost'),ping=$('#windPing');
 function dash(){if(useDash(f))sound('gem')}
 boost.onclick=dash;
 let t=0,direction=0,dragging=false,done=false,sparks=[],old=0;
 function onward(){from='';if(next)return launch(next);if(m&&missions.every(passed))return examPage();if(directIsland!==null)return bookshelf();home()}
 function pause(){
  if(done)return;
  f.paused=true;direction=0;dragging=false;ping.hidden=true;
  $('#hold').hidden=true;$('#rudder').hidden=true;card.hidden=false;
  $('#caught').textContent=windStatus(f);
  card.innerHTML=`<h2>${f.elapsed?'暫停飛行':esc(state.night.name)+' · '+windCourses[kind]}</h2>
  ${!f.elapsed?'<div class="routeTabs">'+skyGames.map(([name],i)=>'<button id="skyMode'+i+'" aria-pressed="'+(mode===i)+'">'+name+'</button>').join('')+'</div>':''}
  <p>${skyGames[mode][1]}</p><p class="skyKeys">拖曳或按 ↑ ↓ 控制高度。${mode===2?'':'空白鍵或按鈕衝刺。'}</p>
  <details class="skyMore"><summary>拿勳章的方法</summary><p>${['穿過 2、4 個環各一枚。六環全過又沒被雷擊，再一枚。','救一隻、一對，各一枚。三隻到齊又沒被雷擊，再一枚。','接到 2、4 顆星各一枚。拿到全部星光和信件，再一枚。'][mode]}每座島每枚勳章首次取得加 5 星晶。${mode!==2?'岔路上方金環加 30 分，下方綠環補滿衝刺並獲護盾。看到「衝刺時機」再衝過雷雲可得 50 分。':''}</p></details>
  <button class="primary" id="beginRide">${f.elapsed?'繼續飛行':'起飛'}</button>`;
  if(!f.elapsed)skyGames.forEach((_,i)=>$('#skyMode'+i).onclick=()=>{mode=i;init(mode);pause();$('#skyMode'+i).focus({preventScroll:true})});
  $('#beginRide').onclick=()=>{state.night.mode=mode;save();card.hidden=true;$('#hold').hidden=false;$('#rudder').hidden=false;f.paused=false;$('#hold').focus({preventScroll:true})};
  $('#beginRide').focus({preventScroll:true})
 }
 function land(){
  done=true;ping.hidden=true;const tally=bankFlight(f,state.night);$('#hold').hidden=true;$('#rudder').hidden=true;card.hidden=false;
  if(f.book){state.shelf??={};state.shelf[kind]=true}
  state.skies??={};state.skies[k]=Math.max(f.score,state.skies[k]||0);save();sound('win');
  card.innerHTML=`<h2>${esc(state.night.name)}平安抵達！</h2>${f.book?`<p class="parcelText"><b class="letterTag">《${driftNotes[kind][0]}》</b><br>${driftNotes[kind][1]}</p>`:''}<p class="medalReport">${starsFor(tally.medals)}　${windScore(f)} 分　·　最佳 ${tally.best} 分<br>${['穿環 '+f.rings+' 次，最長連擊 '+f.longest,'救回 '+f.rescue+' 隻小雲鯨','接住 '+f.score+' / 6 顆星光'][mode]}　${tally.earned?'＋'+tally.earned+' 星晶':'共 '+balance()+' 星晶'}</p>${f.perfect?'<div class="aceLine">精準衝刺 × '+f.perfect+'</div>':''}<div><button class="link" id="againRide">再飛一次</button><button class="primary" id="disembark">${next?'進入下一關':m&&missions.every(passed)?'實作挑戰':directIsland!==null?'回漂流信簿':'回到地圖'}</button></div>`;
  $('#disembark').onclick=onward;$('#againRide').onclick=()=>cruise(next,m,directIsland,mode,kind);
  $('#coast').hidden=true;$('#disembark').focus({preventScroll:true})
 }
 $('#coast').onclick=onward;$('#hold').onclick=pause;pause();
 const aim=e=>{const r=canvas.getBoundingClientRect();f.aim=Math.max(.22,Math.min(.78,(e.clientY-r.top)/r.height))};
 canvas.onpointerdown=e=>{if(f.paused||done)return;canvas.setPointerCapture(e.pointerId);dragging=true;aim(e)};
 canvas.onpointermove=e=>{if(dragging)aim(e)};
 canvas.onpointerup=canvas.onpointercancel=()=>dragging=false;
 for(let [id,dir] of [['rise',-1],['sink',1]]){
  let el=$('#'+id);
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);direction=dir;f.aim=Math.max(.22,Math.min(.78,f.aim+dir*.075))};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>direction=0;
  el.onclick=e=>{if(e.detail===0)f.aim=Math.max(.22,Math.min(.78,f.aim+dir*.11))}
 }
 skyLoop(canvas,(a,dt)=>{
   if(document.hidden&&!done&&!f.paused)pause();
   if(!f.paused&&!done)t+=dt;
   const w=a.w,h=a.h,slow=stillSky();
   for(let left=dt;left>0;left-=.025)advanceWind(f,Math.min(left,.025),direction);
   if(!f.paused&&!done){
    const msg=closeToBolt(f)?'衝刺時機！':f.time<f.until?f.text:'';
    if(ping.textContent!==msg)ping.textContent=msg;ping.hidden=!msg;
    const status=windStatus(f);if($('#caught').textContent!==status)$('#caught').textContent=status
   }
   boost.hidden=mode===2;boost.disabled=!!f.dash||!f.power;
   const status=f.dash?'衝刺中':f.power?'衝刺 × '+f.power:'穿環充能';
   if(boost.textContent!==status)boost.textContent=status;
   a.drawSky(slow?0:t,slow?0:f.u*640,kind);
   const s=Math.min(w/310,h/188,1.4),z=Math.min(w/320,h/200,1.4);
   const end=Math.max(0,(f.u-.76)/.24),dock=w*(1.26-.48*end);
   const shipX=w*.20+end*(w*.58-70*z),shipY=h*f.y;
   if(f.flashed>0&&!slow){a.rect(0,0,3,h,'#ffb397');a.rect(w-3,0,3,h,'#ffb397')}
   if(f.u<.18)a.islandArt(w*(.02-2*f.u),h*.69,z*.8,m?.i??0,t);
   a.islandArt(dock,h*.5+17*z,z,kind,t);
   const horizon=w*(w/h<1?4.3:3.45);
   drawWindObjects(a,f,shipX,horizon,slow?0:t,slow,w*.20);
   for(let star of f.stars){
    let x=w*.20+(star.u-f.u)*horizon;
    if(x<-16||x>w+16)continue;
    if(!star.taken&&!f.pods.some(q=>q.u===star.u))a.star(x,h*star.y,slow?0:t);
    if(star.taken&&!star.twinkled){
     star.twinkled=true;
     for(let j=0;j<9;j++)sparks.push({x,y:h*star.y,a:j*.7,life:1})
    }
   }
   const letterX=w*.2+(.782-f.u)*horizon;
   if(!f.book&&letterX<w+22&&letterX>-22)drawParcel(a,letterX,h*.51,slow?0:t);
   if(f.book&&!f.chimed){f.chimed=true;sound('gem')}
   if(f.score>old){old=f.score;sound('gem')}
   if(!slow)for(let p of sparks){
    if(!f.paused)p.life-=dt*2.4;
    const q=(1-p.life)*32;
    a.rect(p.x+Math.cos(p.a)*q,p.y+Math.sin(p.a)*q,2,2,p.life>.45?'#ffcb44':'#fff')
   }
   sparks=sparks.filter(p=>p.life>0);
   if(state.post?.[0]!==undefined){a.oval(shipX,shipY+21*s,4,4,'#182755');a.oval(shipX,shipY+21*s,3,3,lightInk())}
   a.airship(shipX,shipY,s,t,slow?0:Math.min(.19,Math.max(-.19,f.v*.18)));
   $('#travelBar').style.width=f.u*100+'%';
   if(f.landed&&!done)land()
 },e=>{
  if(done||f.paused)return;
  if(e.key===' '&&mode!==2){e.preventDefault();if(e.type==='keydown'&&!e.repeat)dash();return}
  let dir=({ArrowUp:-1,ArrowDown:1,w:-1,s:1})[e.key];
  if(dir){e.preventDefault();direction=e.type==='keydown'?dir:0;if(direction&&!e.repeat)f.aim=Math.max(.22,Math.min(.78,f.aim+dir*.075))}
  if(e.key==='p'&&e.type==='keydown')pause()
 },()=>{if(!f.paused&&!done)pause()});
}
