'use strict';
// Each arrival has a toll, and a jump may advance by exactly one or two stops.
const firstRidge=[0,1,3,9,1,7,2];
function ridgePlan(tolls){
 const cost=[0],via=[-1];
 for(let j=1;j<tolls.length;j++){
  via[j]=j===1||cost[j-1]<=cost[j-2]?j-1:j-2;
  cost[j]=tolls[j]+cost[via[j]]
 }
 const path=[];
 for(let k=tolls.length-1;k>=0;k=via[k])path.unshift(k);
 return {cost,path,total:cost.at(-1)}
}
function ridgeBoard(a,path,values=[],cursor=-1){
 const last=path.at(-1),learning=cursor>=0;
 return `<div class="ridgeSea" style="--cells:${a.length}">${a.map((v,i)=>{
  const possible=!learning&&i>last&&i<=last+2;
  const title=i===0?'起點':i===a.length-1?'終點':'站 '+i;
  return `<div class="buoy ${path.includes(i)?'visited':''} ${i===cursor?'calculating':''}"><span>${last===i?pixel('ship'):title}</span>
    <button data-hop="${i}" aria-label="${title}，耗油 ${v}" ${possible?'':'disabled'}>${v}</button>
    <b>${values[i]??(i===cursor?'？':possible?'可飛':'·')}</b></div>`
 }).join('')}</div>`
}
function launchDelivery(){mailDrop(true)}
function ridgeGame(){
 const a=firstRidge,path=[0],record=ridgePlan(a);
 postalPage('黎明前的航線','第 4 站　·　先飛一次',`<p>郵差還在終點等。飛艇每次能向右飛 <b>1 或 2 站</b>。只付落腳那一站的油費，方格裡就是費用。用 ${record.total} 點油飛到終點，先試試看。</p>
 <div id="ridgeBoard"></div><div class="scoreHead" id="ridgeMeter" role="status"></div><p id="ridgeText"></p>
 <div class="postCTA"><button class="light" id="undoHop">退一站</button><button class="primary" id="howCheap">找最省油的路</button></div>`);
 function render(){
  const spent=path.reduce((s,j)=>s+a[j],0),arrived=path.at(-1)===a.length-1;
  $('#ridgeBoard').innerHTML=ridgeBoard(a,path);
  $('#ridgeMeter').textContent=`用掉 ${spent} / ${record.total} 點油　·　${path.map(p=>p===0?'起點':p===a.length-1?'終點':p).join(' › ')}`;
  $('#undoHop').disabled=path.length===1;
  $('#ridgeText').textContent=arrived&&spent===record.total?'剛好到了！這條路最省油。試著用一張表證明它。':spent>record.total?'油用完了。起點先花 1 看似划算，卻還得經過 3 或 9。退一步，或看看怎麼算。':path.length===1?'點亮框選落腳點。先選眼前便宜的那站，最後也會最便宜嗎？':'可以飛過一站，不用付跳過的費用。';
  $$('[data-hop]').forEach(b=>b.onclick=()=>{if(b.disabled)return;path.push(+b.dataset.hop);render()})
 }
 $('#undoHop').onclick=()=>{if(path.length>1)path.pop();render()};
 $('#howCheap').onclick=()=>ridgeTable(a);
 render()
}
function ridgeTable(a=firstRidge){
 const plan=ridgePlan(a),filled=[0,a[1]];
 postalPage('替每一站留下答案','第 4 站　·　小帆的油費表',`
 <div class="paperSlip"><b>最後一跳，只能從前兩站飛過來。</b><p>先看下排，挑比較省的累計油費，再加上這一站的費用。起點花 0，第一站只能從起點飛，已幫你填好。</p></div>
 <div id="costBoard"></div>
 <div class="tableKey">上排　本站油費　／　下排　到站最少總費用</div>
 <form id="calcForm"><div id="calcAsk"></div><div class="calcLine"><input aria-label="到站最少總費用" id="guessCost" type="text" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="總費用"><button class="primary">記進表格</button></div></form>
 <div id="costReply" role="status"></div><div id="ridgeDone" class="postCTA"></div>`);
 const input=$('#guessCost'),note=$('#costReply');
 function render(){
  const j=filled.length,done=j===a.length;
  $('#costBoard').innerHTML=ridgeBoard(a,done?plan.path:[],filled,j);
  if(done){
   state.night.routed=true;save();
   $('#calcForm').hidden=true;
   note.className='delivery';note.innerHTML=`<b>最少 ${plan.total} 點　·　${plan.path.join(' › ')}</b><p>每站只記到這裡最省的費用。將來的費用只看從哪一站出發，先前怎麼到這裡不影響下一跳。把小問題的答案存起來再用，叫做動態規劃。</p>`;
   $('#ridgeDone').innerHTML=`<button class="primary" id="ridgeSeal">駕駛飛艇去送信</button>${btn('加練　用 Python 算','ridgeCode','light')}<button class="link" id="rollRoute">換一條山脊</button>`;
   $('#ridgeSeal').onclick=launchDelivery;
   $('#rollRoute').onclick=()=>ridgeTable([0,...Array.from({length:6},()=>1+Math.floor(Math.random()*9))]);
   return
  }
  $('#calcAsk').innerHTML=`<b>${j===a.length-1?'終點':'第 '+j+' 站'}　·　本站要 ${a[j]} 點</b><p>從前兩站過來，先前最少各花了 ${filled[j-2]} 和 ${filled[j-1]} 點。加上本站要多少？</p>`;
  input.value=''
 }
 $('#calcForm').onsubmit=e=>{
  e.preventDefault();const j=filled.length;if(j>=a.length)return;
  const answer=input.value.trim().normalize('NFKC'),left=filled[j-2],right=filled[j-1];
  if(!/^\d+$/.test(answer)||Number(answer)!==plan.cost[j]){
   note.className='dispatchMiss';
   note.textContent=`走第一條花 ${left} + ${a[j]}，第二條花 ${right} + ${a[j]}。比一比，填比較小的總數。`;return
  }
  sound('gem');note.className='delivery';note.textContent=`記住這一站　${Math.min(left,right)} + ${a[j]} = ${+answer}。下一跳就能用它。`;
  filled.push(+answer);render()
 };
 render()
}
function ridgeCases(){
 return [firstRidge,[0,4],[0,6,2],[0,0,0,0],[0,3,3,3],[0,1,8,2,4,1,9,2],...[10,25,80,200].map(size=>[0,...Array.from({length:size-1},()=>Math.floor(Math.random()*30))])].map(a=>[a.join(' '),String(ridgePlan(a).total)])
}
const ridgeAnswer='a = list(map(int, input().split()))\ndp = [0, a[1]]\nfor i in range(2, len(a)):\n    dp.append(min(dp[i-1], dp[i-2]) + a[i])\nprint(dp[-1])';
function ridgeCode(){
 const n=state.night;
 postalPage('整條航線交給程式','動態規劃　·　自由加練',`<div class="cols"><div class="stack">
 <p>每次從第 0 站出發，向右飛 1 或 2 站，印出抵達最後一站的最小總費用。輸入一行 2 至 200 個整數，每個值在 0 到 29 之間，第一個固定是 0。</p>
 <pre class="receiptSlip">輸入　0 1 3 9 1 7 2\n輸出　6</pre>
 <details><summary>讀懂這幾行</summary><p>split() 依空白切開一行，map(int, …) 逐個轉成整數，list 收進串列。dp[i] 是飛到第 i 站的最少費用。range(2, len(a)) 會從 2 跑到最後一格。</p><p>min 找較小者，append 把算好的新費用加在串列末端。dp[-1] 讀最後一格。</p></details>
 ${helpButton}<details><summary>卡住了？看參考寫法</summary><pre class="dark">${esc(ridgeAnswer)}</pre><p>每一站只計算一次。若有 n 站，時間和這份表的空間都是 O(n)。只留下前兩格，就能把額外空間降到 O(1)。</p></details>
 <button class="link" id="returnTable">回去手算</button></div>
 <div class="stack"><textarea id="ridgeSrc" class="mailSrc" maxlength="6000" rows="9" spellcheck="false" autocapitalize="off" aria-label="山脊的 Python 程式">${esc(n.draft.ridge??'a = list(map(int, input().split()))\n# 先記錄前兩站\n')}</textarea>
 <div class="postCTA"><button id="checkDP" class="primary">試飛 10 條路</button><button class="link" id="getDP">下載 .py</button></div>
 <div id="dpNote" role="status"></div></div></div>`,'mail',true);
 const el=$('#ridgeSrc'),log=$('#dpNote'),run=$('#checkDP'),stamp=session;
 giveHints(['每一站都只能從前一站或前兩站抵達。想想從哪裡出發比較便宜。','假如到前兩站分別花了 3、5 點，這站再收 2 點，最少只要 3 + 2 點。','先存好第 0 站和第 1 站的費用。之後每一格都用 min 比較前兩格，再加上這一站的費用。']);
 $('#returnTable').onclick=()=>ridgeTable();
 wireEdit(el,()=>{log.innerHTML='';n.draft.ridge=el.value;save()});
 $('#getDP').onclick=()=>downloadText('skycode-ridge.py',el.value+'\n');
 run.onclick=async()=>{
  const cases=ridgeCases(),src=el.value;
  run.disabled=true;const out=await execute(src,cases.map(t=>t[0]));if(session!==stamp)return;run.disabled=false;
  if(el.value!==src)return;
  const bad=out.findIndex((r,j)=>r.error||r.value!==cases[j][1]);
  if(bad!==-1){
   const r=out[bad],coach=scriptCoach(src,r.error);
   log.className='dispatchMiss';log.textContent=(r.error||`第 ${bad+1} 條航線　${cases[bad][0]}\n預期 ${cases[bad][1]}，實際 ${(r.value||'沒有輸出').slice(0,100)}`)+'\n'+(coach.help||'只有兩站時，不需要進入迴圈。仔細檢查初始化和最後一格。');return
  }
  n.advanced=true;n.routed=true;save();sound('win');log.className='delivery';log.innerHTML='<p>全部通過！想再省空間，試著只記住最近兩站。</p><button class="primary" id="finishRidge">駕駛飛艇去送信</button>';$('#finishRidge').onclick=launchDelivery
 }
}
