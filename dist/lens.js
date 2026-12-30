'use strict';
// These sandboxes are isolated from the navigation models used in missions.
function gradientStep(w,rate){
 const g=2*(w-3),next=w-rate*g;
 return {g,next,loss:(w-3)**2,after:(next-3)**2}
}
function slopeLab(returnTo='labs'){
 const m=missions.find(m=>m.id==='4-2');active=m;
 let w=0,rate=.25,n=0;
 openPage('把燈調到剛剛好','動力工坊　·　學習率',
 `<div class="tuning"><div class="fieldTalk"><img alt="小帆" src="pip.webp"><p>旋鈕調到 3，燈就最清楚。差距的平方叫做這次的「損失」。每轉一次，看看能不能讓它變小。</p></div>
 <div id="bowl"></div><div id="knobReport" aria-live="polite"></div>
 <div class="pills">${['小步 0.25','中步 0.5','大步 1.25'].map((x,i)=>`<button id="gap${i}">${x}</button>`).join('')}</div>
 <div class="choices"><button class="light" id="resetKnob">回到起點</button><button class="primary" id="turnKnob">轉一次</button></div>
 <details><summary>為什麼往這個方向走？</summary>想像沿著碗邊找最低點。位置叫權重 w。斜率代表往右一點時，損失變化有多快。這裡只有一個權重，斜率就是梯度。負值代表右邊較低，正值代表左邊較低。學習率決定每一步要用多少倍的梯度。<p id="slopeMath"></p></details>
 <div class="learnerNav">${btn('回實驗室','labs','link')}<button class="alt" id="slopeNext">換我算一步</button></div></div>`,false,returnTo);
 const fmt=x=>String(+x.toFixed(4));
 const rates=[.25,.5,1.25];
 function draw(note){
  const g=gradientStep(w,rate);
  const scale=Math.max(4,Math.abs(w-3)*1.12,Math.abs(g.next-3)*1.1);
  const X=x=>200+(x-3)/scale*164,Y=x=>125-(x-3)**2/scale**2*103;
  const point=x=>X(x)+','+Y(x);
  const curve=Array.from({length:81},(_,i)=>point(3-scale+i/40*scale)).join(' ');
  $('#bowl').innerHTML=`<svg viewBox="0 0 400 156" role="img" aria-label="權重 ${fmt(w)}，目標 3，下一步 ${fmt(g.next)}"><path d="M20 125H380 M200 16V130" stroke="#597195" stroke-dasharray="4 4"/><polyline points="${curve}" fill="none" stroke="#6fd9df" stroke-width="3"/><path d="M${point(w)} L${point(g.next)}" stroke="#ffdc8c" stroke-dasharray="4 3" stroke-width="2"/><circle cx="${X(g.next)}" cy="${Y(g.next)}" r="9" fill="none" stroke="white" stroke-width="2"/><circle cx="${X(w)}" cy="${Y(w)}" r="6" fill="#ffbd40"/><text x="200" y="147" fill="#fff2cd" text-anchor="middle" font-size="15">目標 3</text></svg>
  <div class="scopeKey">金點　${fmt(w)}　　白圈　下一步 ${fmt(g.next)}</div>`;
  $('#knobReport').innerHTML=`<b>第 ${n} 步　損失 ${fmt(g.loss)}</b><br>${note}`;
  $('#slopeMath').textContent=`損失 = (w − 3)²，梯度 = 2 × (w − 3) = ${fmt(g.g)}。下個位置 = ${fmt(w)} − ${rate} × (${fmt(g.g)}) = ${fmt(g.next)}。`;
  rates.forEach((r,i)=>{const el=$('#gap'+i);el.className=rate===r?'active':'';el.setAttribute('aria-pressed',String(rate===r))});
  $('#turnKnob').disabled=w===3||n>=6
 }
 rates.forEach((r,i)=>$('#gap'+i).onclick=()=>{rate=r;draw(w===3||n===6?'回到起點，再比較不同的步幅。':'試著先猜，白圈比金點更接近碗底嗎？')});
 $('#resetKnob').onclick=()=>{w=n=0;draw('從同一個起點出發，試試別的學習率。')};
 $('#turnKnob').onclick=()=>{
  const g=gradientStep(w,rate);w=g.next;n++;
  draw('剛才是 '+fmt(g.loss)+'。'+(w===3?'到達最低點！換一個步幅再試。':g.after>g.loss?'一步跨得太遠，反而更高了。調小學習率試試。':'更接近目標了。')+(n===6?' 本次六步已走完。':''))
 };
 $('#slopeNext').onclick=()=>sceneSteps(m);
 draw('金點是現在的位置，白圈是下一步會到的地方。')
}
function twinNets(){
 const a=network(0),b=network(4);
 return n=>[a,b].map(net=>net.train(n,.5))
}
function compareLab(){
 const m=missions.find(m=>m.id==='4-3');active=m;
 let run=twinNets(),data=run(0),pair=1;
 openPage('哪個引擎聽得懂暗號？','動力工坊　·　兩個模型一起練',
 `<div class="tuning">
 <div class="fieldTalk"><img alt="小帆" src="pip.webp"><p>霧中那艘船的暗號是只有一盞燈亮。左邊直接把兩個讀數加權，右邊多一層，先用四個小單元找線索。試著讓它們練一樣久。</p></div>
 <div class="switches">${[0,1].map(i=>`<button id="lamp${i}"></button>`).join('')}<b id="truthLamp"></b></div>
 <div id="compareEngines" aria-live="polite"></div>
 <div class="choices"><button id="freshPair" class="link">重來</button><button class="light" id="tryOne">練 1 輪</button><button id="tryMany" class="primary">練 100 輪</button></div>
 <p class="compareNote" id="pairTip"></p><details><summary>中間那一層做了什麼？</summary><p>每個小單元先把兩盞燈的讀數分別乘上權重，加起來再加偏差。接著用 tanh 把分數彎成介於 −1 和 1 的值。這個彎曲讓多層網路能組合出更複雜的規則。</p><div id="hiddenRow"></div><p>最後一層再加權，用 sigmoid 把分數轉成 0 到 1 之間的估計值。每輪都用四組答案計算平均損失，從輸出往回算每個參數的影響，再調整它們。</p></details>
 <div class="learnerNav">${btn('回實驗室','labs','link')}${btn('自己組一個模型','own4-3','alt')}</div></div>`,false,'labs');
 function draw(){
  const [x,y,truth]=xor[pair],n=data[0].epoch;
  [x,y].forEach((v,i)=>{
   const el=$('#lamp'+i);el.className=v?'isLit':'';el.setAttribute('aria-pressed',String(!!v));
   el.innerHTML=`<span></span>${i?'右':'左'}燈${v?'亮':'暗'}`
  });
  $('#truthLamp').textContent='應該'+(truth?'響鈴':'安靜');
  $('#compareEngines').innerHTML=data.map((r,k)=>{
   const p=r.rows[pair].p,yes=p>=.5;
   return `<div class="engine"><b>${k?'4 顆隱藏單元':'沒有隱藏層'}</b>
   <div class="pMeter"><span style="width:${100*p}%"></span></div>
   <strong>${(100*p).toFixed(1)}%　${yes?'響鈴':'安靜'}</strong>
   <div class="${yes===!!truth?'hit':'error'}">${yes===!!truth?'判斷正確':truth?'漏掉暗號':'誤響'}</div>
   <small>共答對 ${r.correct} / 4<br>損失 ${r.loss.toFixed(3)}</small></div>`
  }).join('');
  const r=data[1],h=r.rows[pair].h;
  $('#hiddenRow').innerHTML=`<b>這次輸入為 ${x}、${y}</b><div class="logicTrack">${h.map((z,i)=>`<div><small>單元 ${i+1}</small><strong>${z.toFixed(2)}</strong></div>`).join('')}</div>`;
  $('#pairTip').textContent='同樣練了 '+n+' 輪，學習率都是 0.5。'+(!n?'點兩盞燈切換輸入。預測達 50% 就響鈴。先猜誰能學會四種組合。':r.correct<4?'每輪看過四組資料。觀察兩邊的損失，再多練幾輪。':'左邊只能用一條直線分組，分不開對角的兩種亮燈組合。右邊學會了這四筆，換成真實感測器還得另外驗證。');
  $('#tryOne').disabled=n>=1000;$('#tryMany').disabled=n>900
 }
 for(let i=0;i<2;i++)$('#lamp'+i).onclick=()=>{pair^=(2>>i);draw()};
 $('#freshPair').onclick=()=>{run=twinNets();data=run(0);draw()};
 $('#tryOne').onclick=()=>{data=run(1);draw()};
 $('#tryMany').onclick=()=>{data=run(100);draw()};
 draw()
}

