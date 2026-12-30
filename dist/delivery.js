'use strict';
// A moving craft releases a parcel at its current velocity. Constant vertical
// acceleration and a gentle lateral gust are evaluated at real elapsed time.
function newMailFlight(lane=0){
 return {x:.12,dropX:null,age:0,wind:[0,.068,-.065][lane],goal:[.68,.75,.58][lane],speed:.143,stage:'ready',landed:null}
}
function parcelAt(f,age=f.age){
 const start=f.dropX??f.x;
 return {x:start+f.speed*age+.5*f.wind*age*age,y:.315+.415*age*age}
}
function flyMail(f,dt){
 if(!['flying','falling'].includes(f.stage))return;
 f.x+=dt*f.speed;
 if(f.x>1.06)f.x=-.08;
 if(f.stage!=='falling')return;
 f.age=Math.min(1,f.age+dt);
 if(f.age<1)return;
 f.landed=parcelAt(f).x;
 f.stage=Math.abs(f.landed-f.goal)<=.057?'hit':f.landed>f.goal?'far':'near'
}
function mailDrop(delivering=false,lane=0){
 const f=newMailFlight(lane),n=state.night;
 const collect=delivering&&n.routed&&!n.stamps[3];
 postalPage('把信送進郵袋','自由飛行　·　'+['靜風','順風','逆風'][lane],`
 <canvas id="dropSky" aria-label="飛艇由左向右移動，落點以白色十字標出。金色框就是郵袋。"></canvas>
 <p class="dropGuide">信離開飛艇後還會往前飄。讓白色十字進入金框，再按「投信」。錯過會繞回來。</p>
 <div class="scoreHead"><b id="windRead" role="status">${['風很小','風把信往前推','風把信往後吹'][lane]}</b><span>已送達 <span id="deliveryCount">${[0,1,2].filter(j=>n.drops?.[j]).length}</span> / 3</span></div>
 <div class="postCTA"><button class="primary" id="dropNow">起飛</button><button class="light" id="dropStep">慢慢飛</button></div>
 <div id="flightChoice" class="postCTA">${collect?'<button class="link" id="saveDrop">請小帆代送，直接收信</button>':btn('回到夜航郵局','mail','link')}</div>`);
 const go=$('#dropNow'),step=$('#dropStep'),note=$('#windRead'),choices=$('#flightChoice');
 let t=0,manual=stillSky(),last='',done=false;
 const action=()=>{
  if(f.stage==='ready'){
   f.stage='flying';go.textContent='投信';step.textContent=manual?'前進一格':'暫停移動';
   if(manual)note.textContent='按「前進一格」調整位置，再投信。'
  }else if(f.stage==='flying'){
   f.dropX=f.x;f.stage='falling';go.disabled=true;step.disabled=true;
   if(manual){flyMail(f,1);update()}
  }
 };
 function move(){
  if(f.stage==='ready'){manual=true;action()}
  if(f.stage!=='flying')return;
  if(!manual){manual=true;step.textContent='前進一格'}
  else flyMail(f,.28);
  update()
 }
 go.onclick=action;step.onclick=move;
 if(collect)$('#saveDrop').onclick=()=>sealNight(3);
 function update(){
  if(done)return;
  if(f.stage==='flying'){
   const gap=parcelAt(f,1).x-f.goal;
   const msg=Math.abs(gap)<=.057?'對準了！現在投信。':gap<0?'還沒到，繼續往右。':'飛過了，下一圈再試。';
   if(msg!==last){last=msg;note.textContent=msg}
  }
  if(f.landed===null)return;
  done=true;const hit=f.stage==='hit';
  if(hit){n.drops??={};n.drops[lane]=true;save();sound('gem')}
  note.textContent=hit?'送到了！信穩穩落進郵袋。':f.stage==='far'?'落在右邊了，下次早一點放。':'落在左邊了，下次晚一點放。';
  go.disabled=false;step.hidden=true;
  go.textContent=hit&&collect?'收下郵差的回信':hit?'換個風向':'再飛一趟';
  go.onclick=()=>hit&&collect?sealNight(3):mailDrop(delivering,hit?(lane+1)%3:lane);
  if(hit&&collect)choices.innerHTML='';
  if(hit)$('#deliveryCount').textContent=[0,1,2].filter(j=>n.drops?.[j]).length;
  go.focus({preventScroll:true})
 }
 skyLoop($('#dropSky'),(a,dt)=>{
  if(!manual&&!done&&!document.hidden){t+=dt;flyMail(f,dt);update()}
  const w=a.w,h=a.h,u=Math.min(w/290,h/156,1.5),x=f.goal*w,y=h*.73,dx=w*.057,ink='#182c50';
  a.drawSky(t,t*4,[4,3,1][lane]);
  a.islandArt(x+43*u,y+16*u,.86*u,0,t);
  a.block(x-dx,y,2*dx,13*u,'#bb5434');a.rect(x-dx,y,2*dx,4,'#ffd248');
  for(const side of [-1,1])a.rect(x+side*dx,y-10,2,14,'#ffdf55');
  a.rect(x-dx,y-10,2*dx,2,'#ffdf55');
  a.airship(f.x*w,h*.19,u*.91,t,0,n);
  if(f.dropX===null){
   for(let j=0;j<9;j++){
    const p=parcelAt(f,j/9);a.rect(p.x*w,p.y*h,2,2,'#fff6db')
   }
   const target=parcelAt(f,1).x*w;
   a.rect(target-6,y-6,14,4,ink);a.rect(target-1,y-11,4,14,ink);a.rect(target-5,y-5,12,2,'white');a.rect(target,y-10,2,12,'white')
  }else{
   const p=parcelAt(f);drawParcel(a,p.x*w,p.y*h-4,t);
   if(f.stage==='hit')a.star(x,y-22,t,true)
  }
 },null,()=>{if(f.stage==='flying'&&!manual){manual=true;step.textContent='前進一格'}})
}
