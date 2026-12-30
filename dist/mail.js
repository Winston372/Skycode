'use strict';
// Night post is a side voyage. Its stamps never replace main course credit.
const paints=[
 ['曙光橘','#ffab50','#f36732','#ba4032'],
 ['晴空藍','#78e0ff','#2e93cf','#35479c'],
 ['海松綠','#97ffe1','#20bda2','#086474'],
 ['桑葚紫','#edbfff','#9b6aec','#553983'],
 ['櫻桃紅','#ffaaa2','#e84564','#9b2957'],
 ['夜航金','#ffe994','#ffbd28','#be6128']
];
const nightStops=[
 ['一封空白的信','寫四段短程式，讓郵局開門。','dispatch',1,'1-2','信封抖了一下，吐出一張收件條。「給每天第一個拉開窗簾的人。」沒有名字，只有一個舊網址。'],
 ['失蹤的地址','讀郵局的回覆，找回投遞路線。','relay',2,'2-1','舊檔案裡有半張曲譜。背面寫著「收到這封信，請點一下窗邊的燈。」雲谷裡，兩種光接連閃了起來。'],
 ['霧裡的回音','教分信機辨認燈光，找出漏接的回信。','signal',3,'3-6','你把漏掉的短訊補回來了。原來每天在山脊點燈的是一位夜班郵差，今晚是他退休前最後一次值班。'],
 ['黎明前的航線','用有限燃料越過山脊，把信交到他手上。','ridge',4,'5-3','老郵差翻到信紙的背面，笑出聲來。「這半首歌，我等了三十年。」他從口袋掏出另外半張。']
];
function emptyNight(){
 return {stamps:{},dispatch:{},draft:{},review:{},hull:0,medals:{},paint:0,flag:0,name:'風鈴號',signed:false}
}
function mergeNight(s,x){
 const n=s.night??=emptyNight();n.medals??={};if(!x||typeof x!=='object')return;
 for(let i=0;i<4;i++){
  if(x.stamps?.[i]===true)n.stamps[i]=true;
  if([1,2].includes(x.dispatch?.[i]))n.dispatch[i]=Math.max(n.dispatch[i]||0,x.dispatch[i])
 }
 for(const k of ['0','1','2','3','ridge'])if(typeof x.draft?.[k]==='string'&&x.draft[k].length<=6000)n.draft[k]??=x.draft[k];
 if(x.advanced===true)n.advanced=true;
 if(x.routed===true)n.routed=true;
 for(let j=0;j<3;j++)if(x.drops?.[j]===true){n.drops??={};n.drops[j]=true}
 if([1,2].includes(x.ending)&&nightCount(n)===4)n.ending??=x.ending;
 if([0,1,2].includes(x.mode))n.mode??=x.mode;
 for(let j=0;j<5;j++)for(let mode=0;mode<3;mode++){
  const k=j+'-'+mode,r=x.scores?.[k];
  if(Number.isInteger(r)&&r>=0&&r<=600){n.scores??={};n.scores[k]=Math.max(r,n.scores[k]||0)}
 }
 for(let j=0;j<5;j++)if([1,2,3].includes(x.medals?.[j]))n.medals[j]=Math.max(n.medals[j]||0,x.medals[j]);
 if(x.signed===true&&!n.signed){
  if(Number.isInteger(x.hull)&&fleet[x.hull]?.[1]<=totalCrystals(s))n.hull=x.hull;
  if(typeof x.name==='string'&&/^[\p{L}\p{N} ·]{1,12}$/u.test(x.name)&&x.name.trim())n.name=x.name.trim();
  if(Number.isInteger(x.paint)&&x.paint>=0&&x.paint<=nightCount(n)+1)n.paint=x.paint;
  if([0,1,2].includes(x.flag))n.flag=x.flag;
  n.signed=true
 }
 for(const id of Object.keys(berthCards))if([1,2].includes(x.review?.[id]))n.review[id]??=x.review[id];
}
function nightCount(n=state.night){return [0,1,2,3].filter(i=>n.stamps[i]===true).length}
function nightNext(){return nightStops.findIndex((_,i)=>!state.night.stamps[i])}
function nightHook(m){
 const i=nightStops.findIndex(s=>s[4]===m.id);
 return i===-1||state.night.stamps[i]?'':`<button class="sideInvite" data-go="${nightStops[i][2]}">${pixel('flag')} 夜航郵局　·　${nightStops[i][0]}</button>`
}
// Hand-painted pixel post office, airmail beacon, rotating mail and custom ship.
function postArt(canvas,theme=4,custom=null,delivered=false){
 let t=0;
 skyLoop(canvas,(a,dt)=>{
  if(!stillSky())t+=dt;
  const {w,h,rect,block,oval,line}=a,ink='#19284e',paper='#fff3cd',red='#c33940';
  a.drawSky(t,t*3,theme);
  const u=Math.min(h/91,w/242),x=w*.74,y=h*.67;
  const tile=(i,j,p,q,c)=>rect(x+u*i,y+u*j,Math.ceil(p*u),Math.ceil(q*u),c);
  const stroke=(i,j,k,l,c,n=1)=>line(x+u*i,y+u*j,x+u*k,y+u*l,c,Math.max(1,Math.round(n*u)));
  for(let d=0;d<29;d++){
   const b=Math.floor(40-d*1.36+Math.cos(d*1.6)*2);
   tile(-b,d,2*b,2,ink);tile(-b+2,d,Math.max(1,b*2-4),1,d<5?'#62b77d':d<13?'#4c5176':'#313b65')
  }
  tile(-58,-3,99,5,ink);tile(-57,-2,96,2,'#ffd286');
  for(let i=-55;i<-15;i+=8){tile(i,-7,2,10,ink);tile(i,-7,2,2,paper)}
  tile(-18,-26,43,24,ink);tile(-16,-26,39,22,paper);tile(-16,-9,39,5,'#d37d55');
  for(let i=0;i<15;i++){
   tile(-22+i,-25-i,51-i*2,2,ink);tile(-20+i,-25-i,47-i*2,1,i%4?'#e95f42':'#a83f4b')
  }
  tile(-21,-25,50,2,ink);tile(17,-45,6,12,ink);tile(18,-44,4,9,'#b75046');
  for(const i of [-12,11]){
   tile(i,-19,8,10,ink);tile(i+1,-18,6,8,delivered?'#ffce46':'#a4d9ef');tile(i+3,-18,1,8,ink);tile(i,-15,8,1,ink)
  }
  tile(-3,-16,11,13,ink);tile(-1,-14,7,10,'#197697');tile(0,-12,5,3,'#ffda77');
  tile(-5,-34,15,10,ink);tile(-4,-33,13,8,paper);stroke(-4,-33,2,-28,red);stroke(2,-28,8,-33,red);
  stroke(-25,-32,-25,-2,ink,2);
  for(let i=0;i<14;i++)tile(-24+i,-32+Math.sin(i*.48+t*2),1,8-i*.24,i===5||i===6?paper:red);
  for(let i=0;i<3;i++){
   let r=(t*.27+i/3)%1;oval(x+(20+r*14)*u,y-(48+r*10)*u,Math.ceil((2+r)*u),Math.ceil((2+r)*u),'#f6dded9e')
  }
  const sx=w*(delivered?.435:.255),sy=h*.45+Math.sin(t*1.8)*2;
  a.airship(sx,sy,u*1.25,t,0,custom||state.night);
  const tip=sx+37*u,landing=x-31*u;
  for(let j=tip;j<landing;j+=6)rect(j,sy,2,1,paper);
  if(landing>tip+10)drawParcel(a,tip+(landing-tip)*(.5+.42*Math.sin(t*1.3)),sy,t);
 })
}
function postalPage(title,subtitle,body,back='mail',wide=false){
 openPage(title,subtitle,`<div class="postal">${body}</div>`,wide,back)
}
function nightDesk(){
 const s=state.night,k=nightNext(),score=nightCount();
 postalPage('夜航郵局','外傳　·　收集的郵戳 '+score+' / 4',`
 <div class="postHero"><canvas id="postSky" aria-label="載著信件的飛艇停在雲端郵局旁"></canvas><button class="namePlate" data-go="dock">${pixel('ship')} ${esc(s.name)}　改裝</button></div>
 <div class="paperSlip"><b>${k===-1?'老郵差的回信':'小帆的值班簿'}</b>
 <p>${k===-1?'兩張曲譜終於拼在一起。最後一班飛艇起飛前，還能替他做一件事。':k===0?'一封空白的信在郵局躺了三十年。今夜風把它吹到你面前，信封上慢慢浮出一行字，寫著「天亮前送達」。':nightStops[k-1][5]}</p></div>
 <div class="postCTA">${k===3&&s.routed?btn('繼續送信','resumeDrop'):btn(k===-1?(s.ending?'重讀回信':'拆開回信'):'接信　'+nightStops[k][0],k===-1?'finalPost':nightStops[k][2])}</div>
 <details class="stops" ${score?'open':''}><summary>自由選站　·　不影響主線</summary><div class="list">${nightStops.map(([name,hint,go],i)=>`<button class="row ${s.stamps[i]?'done':''}" data-go="${go}"><b class="num">${s.stamps[i]?icon('check'):i+1}</b><span>${name}<small>${hint}</small></span></button>`).join('')}</div></details>
 <div class="learnerNav">${btn('投信兜風','drop','link')}${btn('繼續主線','start','link')}</div>`,'hangar');
 postArt($('#postSky'))
}
function sealNight(i){
 const n=state.night,first=!n.stamps[i];
 n.stamps[i]=true;save();sound('win');
 const k=nightNext();
 postalPage(nightStops[i][0],`夜航郵局　·　${nightCount()} / 4 枚郵戳`,`
 <canvas class="stampView" id="stampView" aria-label="郵局的窗戶亮了"></canvas>
 <div class="paperSlip sealSlip"><b>${first?'新郵戳　·　解鎖'+paints[nightCount()+1][0]+'塗裝':'收信回顧'}</b><p>${nightStops[i][5]}</p></div>
 <div class="postCTA">${btn(k<0?'拆開老郵差的回信':'下一站　'+nightStops[k][0],k<0?'finalPost':nightStops[k][2])}</div>
 <div class="learnerNav">${btn('改裝飛艇','dock','link')}${btn('回到夜航郵局','mail','link')}</div>`);
 postArt($('#stampView'),[4,2,1,3][i],null,true)
}
function lastPost(){
 if(nightCount()<4)return nightDesk();
 const n=state.night;
 function readEnd(choice){
  const line=choice===1?'你把信交給第一班船。晨霧散開，港口的孩子照著譜哼起來。郵差摘下帽子，悄悄唱完了最後一句。':'你在每扇窗邊留了半頁譜。夜班的人輪流接唱。最後一扇窗亮起時，郵差笑著向整座山道晚安。';
  postalPage('最後一班郵船','夜航郵局　·　終信',`<canvas class="stampView" id="dawnPort" aria-label="晨光裡的郵局"></canvas><div class="paperSlip"><b>給${esc(n.name)}的船長</b>
   <p>${choice?line:'「我剛當郵差的時候，有個朋友說要把日出寫成一首歌。後來我們去了不同的島，各寫了一半。謝謝你把天亮送回來。你想把這首歌送給誰？」'}</p></div>
   <div class="postCTA">${choice?btn('返回郵局','mail')+'<button class="light" id="againPost">換個選擇</button>':`<button id="firstBoat" class="primary">早班船上的孩子</button><button id="lastLight" class="alt">山裡的夜班夥伴</button>`}</div>`);
  postArt($('#dawnPort'),choice===2?4:3,null,true);
  if(choice)$('#againPost').onclick=()=>readEnd(0);
  if(!choice)for(const [j,id] of ['firstBoat','lastLight'].entries())$('#'+id).onclick=()=>{n.ending=j+1;save();readEnd(n.ending)}
 }
 readEnd(n.ending||0)
}
function paintShop(){
 const n=state.night,preview={...n};
 postalPage('我的飛艇',`船塢　·　${balance()} 星晶　·　${fleet.filter(x=>x[1]<=balance()).length} / 6 艘`,`
  <canvas class="stampView" id="hullScene" aria-label="飛艇外觀預覽"></canvas>
  ${fleetHTML(n)}<div class="postCTA"><button class="primary" id="setPaint">儲存改裝</button>${btn('回地圖','home','light')}</div><p id="shipNote" role="status"></p>
  <label class="shipLabel">船名<input maxLength="12" id="shipName" autocomplete="off" value="${esc(n.name)}" placeholder="幫飛艇取名字"></label>
  <b>氣囊塗裝</b><div class="swatches">${paints.map(([label,a,b,c],i)=>`<button aria-pressed="${n.paint===i}" data-dye="${i}" ${i>nightCount()+1?'disabled':''}><i style="background:linear-gradient(110deg,${a} 34%,${b} 34% 70%,${c} 70%)"></i>${label}<small>${i>nightCount()+1?(i-1)+' 枚郵戳':'可使用'}</small></button>`).join('')}</div>
  <b>尾旗</b><div class="postCTA flags">${['日落紅','海藍燕尾','金色長旗'].map((v,j)=>`<button aria-pressed="${n.flag===j}" data-wing="${j}">${v}</button>`).join('')}</div>
  <p>在夜航郵局收集郵戳，可以解鎖新塗裝。</p>
  <div class="postCTA"><button class="primary" id="saveLivery">儲存船名與外觀</button>${btn('回郵局','mail','light')}</div>`);
 postArt($('#hullScene'),1,preview);shipBay(preview);
 $('#saveLivery').onclick=()=>{$('#setPaint').onclick();$('#shipNote').scrollIntoView({block:'nearest'})};
 for(const [group,field] of [['dye','paint'],['wing','flag']]){
  const items=$$('[data-'+group+']');
  items.forEach(b=>b.onclick=()=>{if(b.disabled)return;preview[field]=+b.dataset[group];items.forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));$('#shipNote').textContent='預覽中　·　記得儲存改裝。'})
 }
 $('#setPaint').onclick=()=>{
  if(fleet[preview.hull]?.[1]>balance())return $('#shipNote').textContent='此船型尚未解鎖，請先選擇已解鎖的飛艇。';
  let name=$('#shipName').value.trim();
  if(!/^[\p{L}\p{N} ·]{1,12}$/u.test(name))return $('#shipNote').textContent='請輸入 1 至 12 個字，可使用文字、數字、空格或「·」。';
  Object.assign(n,{name,hull:preview.hull,flag:preview.flag,paint:preview.paint,signed:true});save();mapView();sound('gem');
  $('#shipNote').textContent=name+' 已準備好！';$('#shipNote').innerHTML=esc(name)+' 已準備好！ '+btn('開出去兜風','ride','link')
 }
}
