'use strict';
const skyGames=[
 ['追風賽','穿過金環蓄能，連續穿環會加分。遇到紫色雷雲，繞過去或按「衝刺」穿過。'],
 ['救援雲鯨','靠近小鯨魚，帶牠們回港。按「衝刺」可以衝出雷雲，也能把附近的小鯨魚帶過來。'],
 ['悠遊','沿著星光飛行，最後接住有翅膀的漂流信。這條路沒有雷雲，可以慢慢飛。']
];
const windCourses=['原野順風','星圖雙岔路','晶谷迴旋','工坊逆風','城門衝刺'];
// Height and progress are relative to the viewport, independently of the canvas resolution.
function setWindGame(f,kind,index,game=0){
 const seed=Math.max(0,index)+kind*5,mirror=seed%2;
 f.game=game;f.kind=kind;f.power=1;f.dash=0;f.chain=0;f.longest=0;f.rescue=0;f.rings=0;f.hits=0;
 f.guard=false;f.perfect=0;f.target=null;f.flashed=0;f.text='';f.until=0;f.time=0;f.bonus=0;f.route='';
 f.gates=[];f.hazards=[];f.pods=[];
 if(game===2)return f;
 const levels=[[.36,.42,.65,.58,.32,.49],[.56,.31,.44,.68,.56,.38],[.35,.63,.52,.32,.46,.68],[.63,.5,.29,.56,.7,.42],[.52,.31,.63,.34,.65,.48]][kind];
 const y=j=>mirror?1-levels[j]:levels[j];
 f.stars.forEach((s,j)=>{s.y=y(j)});
 const fork=kind%2?1:2;
 for(let j=0;j<6;j++){
  const star=f.stars[j];
  if(j===fork){
   f.gates.push({u:star.u,y:.31,side:'星光捷徑'},{u:star.u,y:.69,side:'補給航道'});
   star.y=.31;continue
  }
  if(game===1&&[0,3,5].includes(j)){f.pods.push({u:star.u,y:star.y});continue}
  f.gates.push({u:star.u,y:star.y})
 }
 for(let j of [1,3,4]){
  const later=f.stars[j+1],at=f.stars[j];
  const path=(at.y+later.y)/2;
  const alternate=j===fork-1||j===fork;
  f.hazards.push({u:at.u+.057,y:alternate?.50:path<.5?.64:.36,phase:j+seed})
 }
 return f
}
// The last half-second before contact is a deliberate, optional risk.
function closeToBolt(f){
 if(f.game===2||f.paused||f.landed||f.dash||!f.power)return null;
 return f.hazards.find(c=>!c.done&&c.u>=f.u&&c.u-f.u<=.026+.54/f.duration&&Math.abs(cloudLevel(c,f)-f.y)<.10)||null
}
function useDash(f){
 if(f.game===2||f.landed||f.paused||f.dash>0||!f.power)return false;
 f.target=closeToBolt(f);f.power--;f.dash=.98;f.text='順風衝刺！';f.until=f.time+.65;
 return true
}
function chartEvent(f,label){f.text=label;f.until=f.time+.9}
function cloudLevel(h,f){return h.y+Math.sin(f.time*1.8+h.phase)*.033}
function advanceWind(f,dt,axis){
 if(f.paused||f.landed)return;
 f.time+=dt;
 const boosted=f.dash>0;
 f.dash=Math.max(0,f.dash-dt);f.flashed=Math.max(0,f.flashed-dt);
 const was=f.score,got=f.book;
 advanceCrossing(f,dt,axis,boosted?1.58:1,boosted?.23:.085);
 if(f.game!==2){
  for(const g of f.gates){
   if(g.done)continue;
   if(Math.abs(g.u-f.u)<.023&&Math.abs(g.y-f.y)<.105){
    g.done=g.taken=true;f.chain++;f.rings++;f.longest=Math.max(f.longest,f.chain);
    f.power=Math.min(2,f.power+1);f.bonus+=10+Math.min(4,f.chain-1)*5;
    if(g.side){
     f.route=g.side;
     for(const a of f.gates)if(a.u===g.u)a.done=true;
     if(g.y<.5)f.bonus+=30;else{f.power=2;f.guard=true}
     chartEvent(f,g.side+(g.y<.5?' ＋30':'　護盾就緒'))
    }else chartEvent(f,f.chain>1?'連穿 '+f.chain+' 環！':'風環充能！')
   }else if(f.u>g.u+.025){g.done=true;f.chain=0}
  }
  for(const cloud of f.hazards){
   if(cloud.done||Math.abs(cloud.u-f.u)>.026||Math.abs(cloudLevel(cloud,f)-f.y)>.074)continue;
   cloud.done=true;
   if(boosted&&cloud===f.target){
    f.perfect++;f.bonus+=50;chartEvent(f,'精準衝刺！ ＋50')
   }else if(boosted||f.guard){if(!boosted)f.guard=false;f.bonus+=25;chartEvent(f,'穿越雷雲 ＋25')}
   else{f.hits++;f.flashed=.48;f.chain=0;chartEvent(f,'連擊中斷，下一環再來！')}
  }
  for(const whale of f.pods){
   if(whale.saved||Math.abs(f.u-whale.u)>.03||Math.abs(f.y-whale.y)>(boosted?.29:.118))continue;
   whale.saved=true;f.rescue++;f.bonus+=40;chartEvent(f,'小雲鯨跟上了！ '+f.rescue+' / 3')
  }
 }
 if(got!==f.book)chartEvent(f,'收到漂流信！');
 if(was!==f.score&&f.score===6)chartEvent(f,'星光全收集！')
}
function windScore(f){return Math.max(0,f.score*10+f.bonus+(f.book?25:0)-f.hits*10)}
function medalsFor(f){
 if(f.game===2)return +(f.score>=2)+ +(f.score>=4)+ +(f.score===6&&!!f.book);
 if(f.game===1)return +(f.rescue>0)+ +(f.rescue>=2)+ +(f.rescue===3&&f.hits===0);
 return +(f.rings>=2)+ +(f.rings>=4)+ +(f.rings===6&&f.hits===0)
}
function bankFlight(f,n){
 const medals=medalsFor(f),k=f.kind+'-'+f.game;
 n.medals??={};n.scores??={};
 const old=n.medals[f.kind]||0;
 n.medals[f.kind]=Math.max(old,medals);n.scores[k]=Math.max(n.scores[k]||0,windScore(f));
 return {medals,earned:Math.max(0,medals-old)*5,best:n.scores[k]}
}
function windStatus(f){
 const main=f.game===0?'風環 '+f.rings+'/6':f.game===1?'小鯨 '+f.rescue+'/3':'星光 '+f.score+'/6';
 return main+'　'+windScore(f)+' 分'+(f.guard?'　盾':'')
}
function drawWindObjects(a,f,xShip,horizon,t,slow,origin=xShip){
 if(f.game===2)return;
 const {w,h,oval,rect,line}=a;
 const sx=u=>origin+(u-f.u)*horizon;
 const ink='#1c2146',gold='#ffbf3b',white='#fffbd8',cyan='#65ffdd';
 function whale(x,y,z){
  oval(x,y,11*z,6*z,ink);oval(x,y,9*z,5*z,'#46bae9');oval(x+z,y+3*z,6*z,2*z,white);
  rect(x+4*z,y-z,2*z,2*z,ink);rect(x-13*z,y-4*z,4*z,4*z,ink);rect(x-13*z,y,4*z,4*z,ink);
  rect(x-12*z,y-2*z,3*z,4*z,'#53d9ec');rect(x-5*z,y-4*z,6*z,z,white);
  rect(x+z,y-10*z,2*z,3*z,cyan);rect(x+3*z,y-11*z,2*z,2*z,white)
 }
 for(let g of f.gates){
  const x=sx(g.u),y=g.y*h;
  if(g.done||x>w+30||x<0)continue;
  const ring=g.side&&g.y>.5?cyan:gold,ry=Math.max(9,h*.096),rx=Math.min(ry*.56,14);
  for(let j=0;j<80;j++){
   const r=Math.PI*j/40,p=x+rx*Math.cos(r),q=y+ry*Math.sin(r);
   rect(p-2,q-2,5,5,ink)
  }
  for(let j=0;j<80;j++){
   const r=Math.PI*j/40,p=x+rx*Math.cos(r),q=y+ry*Math.sin(r);
   rect(p-1,q-1,3,3,((j+Math.floor(t*12))%20)<5?white:ring)
  }
  if(ring===cyan){for(let j=0;j<9;j++){const r=5-Math.max(0,j-4);rect(x-r,y+j-4,2*r,1,ink);rect(x-r+1,y+j-4,2*r-2,1,cyan)}}
 }
 for(let cloud of f.hazards){
  const x=sx(cloud.u),y=cloudLevel(cloud,f)*h;
  if(cloud.done||x>w+32||x<0)continue;
  a.cloud(x,y,.69,'#453968',ink,cloud.phase);
  for(let i=0;i<8;i++){rect(x-1+i%4,y+i,4,1,gold);rect(x+3-i*.75,y+6+i,3,1,white)}
 }
 for(let g of f.pods){
  const x=sx(g.u);
  if(!g.saved&&x<w+24&&x>0)whale(x,g.y*h+Math.sin(t*2)*1.4,1)
 }
 for(let k=0;k<f.rescue;k++)whale(xShip-18-k*12,h*f.y+17+Math.sin(t*2+k)*3,.63);
 if(f.guard||f.dash>0)for(let k=0;k<42;k++){
  let q=k*.15+t;rect(xShip+Math.cos(q)*32,h*f.y+Math.sin(q)*24,2,2,k%2?white:cyan)
 }
 if(f.dash>0&&!slow)for(let j=0;j<10;j++)line(xShip-48-10*Math.sin(t*4+j),h*f.y-14+3*j,xShip-18,h*f.y-14+3*j,j%2?cyan:white)
}
