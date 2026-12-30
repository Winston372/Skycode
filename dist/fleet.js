'use strict';
const fleet=[
 ['風鈴艇',0,'經典條紋氣囊，老港口的第一艘飛艇。'],
 ['雲鯨艇',0,'一頭小鯨魚，背著整片天空旅行。'],
 ['赤耳狐',30,'照著小帆的耳朵打造，連護目鏡都配齊了。'],
 ['雙子星',120,'兩顆並排的氣囊，為看星星的人升空。'],
 ['逐風翼',280,'一對長翼，滑過晶谷的山脊。'],
 ['星燈船',500,'掛滿星燈的帆船，替晚歸的人帶路。']
];
const guildRanks=['見習駕駛','風車學徒','雲海信使','星圖觀測員','晶谷探路者','訊號分析師','引擎技師','遠洋導航員','王城領航員','雲島船長'];
function totalCrystals(s){
 return all.reduce((n,m)=>n+(s.done[m.id]?gems(m):0),s.daily.length*15)+[0,1,2,3,4].reduce((n,i)=>n+5*(s.night?.medals?.[i]||0),0)
}
function playerRank(n=count(missions)){
 const level=1+Math.floor(n/5);
 return {level,title:guildRanks[level-1],xp:20*n,step:level===10?100:(n%5)*20}
}
function rankBlock(){
 const r=playerRank();
 return `<span class="rankWords"><b>Lv.${r.level}　${r.title}</b><span class="xpMeter"><i style="width:${r.step}%"></i></span><small>${r.level===10?'最高等級　'+r.xp+' XP':r.step+' / 100 XP'}</small></span>`
}
function drawStatus(){
 const bar=$('#pilotStatus');
 bar.innerHTML=`<button data-go="collection" class="myLevel">${rankBlock()}<span class="myGems">${pixel('gem')}<b>${balance()}</b> 星晶</span></button>
 <button data-go="dock" class="myVessel" title="改裝飛艇"><canvas id="fleetMark" aria-hidden="true"></canvas><span>換飛艇</span></button>`;
 const canvas=$('#fleetMark');
 if(canvas?.getContext){
  const a=skyPainter(canvas);a.drawSky(1,0,1);a.airship(a.w*.51,a.h*.57,Math.min(a.w/71,a.h/60),1)
 }
}
function rewardsLine(m,first){
 const n=count(missions),r=playerRank(n),sum=balance();
 const fresh=first?fleet.filter(([,cost])=>cost>sum-gems(m)&&cost<=sum):[];
 const change=first&&n%5===0?'升級！Lv.'+r.level+'　'+r.title:'Lv.'+r.level+'　'+(r.level===10?r.title:r.step+' / 100 XP');
 return `<div class="winWallet"><span>${change}</span><b>${pixel('gem')} ${sum} 星晶</b></div>`+(fresh.length?btn('新船型解鎖　'+fresh[0][0],'dock','sideInvite'):'')
}
function shipBay(preview){
 const label=$('#hullInfo'),buttons=$$('[data-hull]');
 function choose(i){
  const [name,cost,info]=fleet[i];
  preview.hull=i;
  const locked=balance()<cost;
  buttons.forEach(o=>o.setAttribute('aria-pressed',+o.dataset.hull===i?'true':'false'));
  label.textContent=name+'　'+(locked?'還差 '+(cost-balance())+' 星晶。':info);
  $('#saveLivery').disabled=locked;$('#setPaint').disabled=locked;$('#setPaint').textContent=locked?'尚未解鎖':'儲存改裝';
  $('#shipNote').textContent=locked?'可以先看外觀，換回已解鎖的船型即可儲存。':'外觀不影響飛行能力。累積星晶自動解鎖，換船不扣星晶。'
 }
 buttons.forEach(b=>b.onclick=()=>choose(+b.dataset.hull));
 choose(preview.hull||0)
}
function fleetHTML(n){
 return `<div class="vesselTabs">${fleet.map(([name,cost],i)=>`<button type="button" data-hull="${i}" aria-pressed="${(n.hull||0)===i}">${name}<small>${cost>balance()?icon('lock')+' '+cost+' 星晶':(n.hull||0)===i?'使用中':'已解鎖'}</small></button>`).join('')}</div>
 <div id="hullInfo" aria-live="polite"></div>`
}
// Draw five alternate silhouettes in the ship coordinate system, including animated parts.
function drawHull(kind,t,c,{rect,line,block,oval}){
 const ink='#14204b',snow='#fff6d0',gold='#ffc959',base='#ae5035',glass='#8befff';
 function body(x,y,w,h){oval(x,y,w,h,ink);oval(x,y,w-2,h-2,c[1]);oval(x-1,y-3,w-5,Math.max(1,h-5),c[0]);rect(x-7,y-h+3,8,2,snow)}
 function cabin(){
  block(-12,10,25,7,base);block(-8,17,17,2,c[2]);for(let i=-9;i<11;i+=6)block(i,12,3,3,glass);
  block(-14,8,30,2,gold)
 }
 if(kind===1){
  for(let s of [-1,1])for(let j=0;j<10;j++){
   const y=-4+s*(j+Math.sin(t*3)*1.6);block(-18-j,y-2,2,5,ink);rect(-18-j,y-1,2,4,c[0])
  }
  body(1,-4,24,15);oval(4,2,17,6,snow);rect(9,-5,4,5,ink);rect(10,-5,1,2,'white');rect(14,0,4,2,'#ff9280');
  block(-9,0,9,4,c[2]);block(-10,4,6,2,c[1]);cabin();
  for(let j=0;j<4;j++){let f=(j*.25+t*.58)%1;rect(-6+Math.sin(8*f)*3,-18-f*9,2,2,glass)}
 }else if(kind===2){
  for(let s of [-1,1])for(let j=0;j<15;j++){
   const w=Math.floor(j*.59);rect(16*s-w,-26+j,w*2+1,2,ink);if(w>1)rect(16*s-w+1,-26+j,w*2-1,1,snow);if(w>3)rect(16*s-w+3,-26+j,w*2-5,1,'#fc8c60')
  }
  body(0,-3,22,14);oval(0,3,16,6,snow);
  for(let s of [-1,1]){oval(s*9,-8,7,5,ink);oval(s*9,-8,5,4,gold);oval(s*9,-8,4,3,'#198da6');rect(s*9-2,-10,2,2,snow);rect(s*8,0,2,3,ink)}
  rect(-1,3,3,2,ink);cabin();block(-15,7,28,3,'#de3b43');rect(-26,6,11,3,'#fb5652')
 }else if(kind===3){
  for(let s of [-1,1]){line(s*20,-2,s*9,10,ink,2);body(s*13,-7,12,14);rect(s*13-9,-6,18,2,c[2]);rect(s*13-1,-10,3,10,gold)}
  block(-3,-18,6,4,c[2]);cabin();
  for(let j=0;j<3;j++)rect(-1,1+3*j,2,2,snow)
 }else if(kind===4){
  for(let i=0;i<25;i++){
   const h=Math.floor(Math.sin(i/25*Math.PI)*7);rect(-28+i,-14-h,h+3,2*h+3,ink);rect(-27+i,-13-h,h+1,2*h+1,i%6<2?snow:c[1])
  }
  body(1,0,23,11);block(19,-2,9,4,gold);block(9,-9,7,4,glass);
  for(let j=0;j<15;j++){const d=29-j;block(-12-j*.8,j*.9,d,2,ink);rect(-11-j*.8,j*.9,d-2,2,j%5===0?gold:c[2])}
  rect(-23,13,10,2,glass);rect(5,8,11,2,gold)
 }else{
  for(let i=0;i<27;i++){let d=i*.7;rect(1,-21+i,d+1,1,ink);rect(-d,-21+i,d,1,ink);if(i>4){rect(3,-21+i,d-3,1,i%8<3?snow:c[1]);rect(-d+2,-21+i,d-2,1,c[0])}}
  for(let i=0;i<10;i++)block(-24+i,6+i,48-2*i,1,i<2?gold:c[2]);
  for(let j=-15;j<=15;j+=6)rect(j,9,3,3,gold);
  for(let s of [-1,1]){line(1,-20,s*23,7,ink);const x=s*22+Math.cos(t*2)*2;line(s*22,6,x,16,ink);block(x-2,14,5,6,gold);rect(x,15,1,4,snow)}
 }
}
