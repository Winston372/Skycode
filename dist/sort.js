'use strict';
// All envelopes and connection results here are local, fictional records.
const relayJobs=[
 ['找出正確的郵局','每台郵局電腦都有地址。通訊錄可以把好記的站名換成機器使用的地址。先看郵袋上的站名，再查通訊錄。','郵袋上寫的是「雲谷郵局」。這張通訊錄的站名和地址要一起讀。','雲谷郵局　→　17 號站\n山腳郵局　→　71 號站',
  [['前往 71 號站','71 號是山腳，信會繞回來。請對照雲谷那一列。'],['前往 17 號站','找到了。網路上也有這樣的查詢，稱為 DNS。這裡用站號代表網路地址。']],1,0],
 ['一封有回音的信','連線就像撥通電話。對方如果已經接起來說「沒有這張圖」，你就知道電話有通。再看看自己問的是哪張圖。','我們連上雲谷郵局，也確認了對方的身分。對方的目錄寫著「今天的路線」。','我們　請給我「昨天的路線」\n郵局　404，找不到這份資料',
  [['改要「今天的路線」','對方傳回路線了。剛才收到的 404 是一種 HTTP 回覆，這次是問錯了檔名。'],['把同一段要求再送一次','郵局聽見了，還是找不到昨天那份。比一比目錄和要求裡的日期。'],['重新查一次站號','對方已經回信，這次地址沒有錯。下一步檢查要找的東西。']],0,2],
 ['替值班員配一把鑰匙','值班員只要讀路線。可以閱讀、可以修改和可以管理帳號，是三種不同的權限。先把工作列出來，只給需要的鑰匙。','沿路每座門都記錄了交接情形。這一次檔案已找到，輪到你選權限。','今日工作　查看路線\n不需　改動路線或管理帳號',
  [['給他整串鑰匙','他也能改別人的帳號了。找一把剛好完成工作的鑰匙。'],['只開放修改','值班員要看檔案，沒有改動的工作。'],['只開放閱讀路線','他可以核對山脊的路線了。只給工作所需的權限，這就是最小權限。']],2,3]
];
function relayPage(j=0,ready=false){
 const [title,lesson,task,receipt,options,correct,stop]=relayJobs[j];
 postalPage(title,`第 2 站　·　郵路追查 ${j+1} / 3`,`
 <div class="relayStrip" aria-label="本次處理的階段">${['查地址','接通','要檔案','交給人'].map((label,k)=>`<span class="${k===stop?'here':k<stop?'past':''}">${k<stop?'✓ ':''}${label}</span>`).join('')}</div>
 ${ready?`<p>${task}</p><pre class="receiptSlip">${receipt}</pre>
 <div class="list">${shuffle(options.map((_,k)=>k)).map(k=>`<button class="row" data-routepick="${k}"><span>${options[k][0]}</span></button>`).join('')}</div>
 <p id="relayReport" role="status"></p><div class="postCTA"><button class="link" id="seeRelay">重看說明</button><button class="primary" id="relayNext" hidden>${j===2?'蓋上郵戳':'繼續追查'}</button></div>`:
 `<canvas id="relaySky" class="stampView" aria-label="飛艇把信帶到下一站"></canvas><div class="paperSlip"><b>小帆的郵務課</b><p>${lesson}</p></div><div class="postCTA"><button id="tryRelay" class="primary">查這封信</button></div>`}`);
 if(!ready){postArt($('#relaySky'),j+1);$('#tryRelay').onclick=()=>relayPage(j,true);return}
 $('#seeRelay').onclick=()=>relayPage(j);
 const rows=$$('[data-routepick]'),note=$('#relayReport'),next=$('#relayNext');
 rows.forEach(b=>b.onclick=()=>{
  const k=+b.dataset.routepick,ok=k===correct;
  note.textContent=options[k][1];note.className=ok?'delivery':'dispatchMiss';
  if(!ok){sound('bad');return}
  rows.forEach(o=>o.disabled=true);b.classList.add('done');next.hidden=false;next.focus({preventScroll:true});
  next.onclick=()=>j===2?sealNight(1):relayPage(j+1);sound('gem')
 })
}
// Equal distances are resolved in the original recording order.
const signals={
 base:[[1,1],[2,1],[4,0],[6,0],[8,0],[9,0]],night:[[3.5,1],[4.5,1]],
 validation:[[1.5,1],[3.2,1],[4.1,1],[5.6,0],[7.5,0],[8.5,0]],
 test:[[2.1,1],[4.2,1],[4.9,1],[7,0],[7.8,0],[9.5,0]]
};
function sortSignal(x,k,mixed){
 const training=mixed?[...signals.base,...signals.night]:signals.base;
 const neighbors=training.map(([v,y],id)=>({id,v,y,d:Math.round(Math.abs(x-v)*10)/10})).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,k);
 const yes=neighbors.reduce((n,p)=>n+p.y,0);
 return {neighbors,yes,guess:Number(yes>k/2)}
}
function signalReport(k,mixed,test=false){
 const cases=test?signals.test:signals.validation;
 const rows=cases.map(([x,y])=>({x,y,...sortSignal(x,k,mixed)}));
 return {rows,correct:rows.filter(r=>r.guess===r.y).length,miss:rows.filter(r=>r.y&&!r.guess).length}
}
function signalIntro(){
 postalPage('霧裡的回音','第 3 站　·　光點分信機',`<canvas id="signalSky" class="stampView" aria-label="山脊上的郵局亮起了燈"></canvas>
 <div class="paperSlip"><b>這道光，是回信還是雲影？</b><p>小帆記錄了每次閃光有幾秒，也請郵差標出哪些是回信。遇到新閃光，先找時間最接近的舊紀錄，照它的標記猜。</p></div>
 <div class="neighborRow"><span>1 秒<br>回信</span><span class="nearest">2 秒<br>回信</span><span class="probeFlash">2.2 秒<br>？</span><span>4 秒<br>雲影</span></div>
 <p>2.2 和 2 只差 0.2 秒，所以先猜「回信」。如果改看最近的三筆，讓它們投票，結果會變嗎？</p>
 <div class="postCTA"><button id="trySortLight" class="primary">試著分信</button></div>`);
 postArt($('#signalSky'),4);$('#trySortLight').onclick=()=>signalLab()
}
function signalLab(){
 let k=1,mixed=false,index=2,test=false;
 const label=y=>y?'回信':'雲影';
 postalPage('分信機的盲點','第 3 站　·　從相近的例子學習',`
 <div id="signalTargets"></div><div id="signalControls" class="postCTA flags"><button id="oneVote" aria-pressed="true">最近 1 筆</button><button id="threeVote" aria-pressed="false">最近 3 筆</button><button id="nightData" aria-pressed="false">加入夜班紀錄</button></div>
 <div id="signalBody"></div><div class="postCTA"><button id="signalNext" class="primary">試未看過的信</button><button id="signalRestart" class="link">重來</button></div>`);
 function render(){
  const report=signalReport(k,mixed,test),r=report.rows[index];
  $('#signalTargets').innerHTML=`<p>${test?'現在是封存的六封信。設定已固定，點一封看它被送去哪裡。':'先挑一封看它怎麼猜。試著切換投票人數、補進 2 筆夜班回信，讓這六封練習信全都分對。'}</p>`;
  const controls=['oneVote','threeVote','nightData'];
  controls.forEach((id,i)=>{const b=$('#'+id);b.disabled=test;b.setAttribute('aria-pressed',String([k===1,k===3,mixed][i]))});
  $('#nightData').textContent=mixed?'移除夜班紀錄':'加入夜班紀錄';
  const allTraining=mixed?[...signals.base,...signals.night]:signals.base;
  const vote=allTraining.map(([v,y],id)=>({v,y,id})).sort((a,b)=>a.v-b.v);
  $('#signalBody').innerHTML=`
  <div class="scoreHead" role="status"><b>${test?'封存測試':'練習驗證'}　${report.correct} / 6 封正確</b><span>漏掉 ${report.miss} 封回信</span></div>
  <div class="pickSignals">${report.rows.map((p,j)=>`<button data-examine="${j}" aria-pressed="${index===j}" class="${p.guess===p.y?'rightBox':'wrongBox'}">${p.x} 秒<br>${p.guess===p.y?'送對':'錯送'}</button>`).join('')}</div>
  <b>舊紀錄　·　亮框是這次投票的 ${k} 筆</b>
  <div class="neighborRow training">${vote.map(p=>`<span class="${r.neighbors.some(q=>q.id===p.id)?'nearest':''}">${p.v} 秒<br>${label(p.y)}</span>`).join('')}</div>
  <div class="paperSlip"><b>${r.x} 秒　·　預測${label(r.guess)}，實際是${label(r.y)}</b>
  <p>${r.neighbors.map(p=>p.v+' 秒（差 '+p.d+'）').join('、')}。${r.yes} 票回信、${k-r.yes} 票雲影。</p>
  <p>${test?'剛才全對，現在卻漏掉了 4.9 秒的回信。只看長短，沒辦法分辨每一種光。未來換成全自動郵局，你想讓誰再看一次？':report.correct===6?'練習信都對了。你已經用它們調整過設定，還要用沒參與調整的信再試一次。':!mixed?'白天的紀錄裡，4 秒附近只有雲影。想想夜班郵差可能見過什麼。':k===1?'即使多了資料，一筆最接近的雲影仍可能把結果帶偏。試試多數決。':'比較亮框中的資料。'}</p></div>
  <details><summary>這台機器叫什麼？</summary><p>這是 k 近鄰分類。k 是投票的紀錄數，距離一樣時先取較早收錄的。這裡用閃光時間當唯一特徵，已標好的舊紀錄當訓練資料。練習信是驗證集，封存信是測試集。重玩後已知道測試答案，不能再當全新評估。</p></details>`;
  $$('[data-examine]').forEach(b=>b.onclick=()=>{index=+b.dataset.examine;render()});
  $('#signalNext').disabled=!test&&report.correct!==6;
  $('#signalNext').textContent=test?'決定誰覆核':'試未看過的信'
 }
 $('#oneVote').onclick=()=>{k=1;render()};$('#threeVote').onclick=()=>{k=3;render()};
 $('#nightData').onclick=()=>{mixed=!mixed;render()};
 $('#signalRestart').onclick=signalLab;
 $('#signalNext').onclick=()=>{if(test)return signOff();test=true;index=2;render()};
 render()
}
function signOff(){
 const rows=signalReport(3,true,true).rows;
 postalPage('誰來確認？','第 3 站　·　交還決定權',`
 <div class="paperSlip"><b>只剩兩次人工覆核的時間。</b><p>三票一致的信先照常送。找出兩封只差一票的信，交給夜班郵差。若排錯了，點一下就能收回。</p></div>
 <div class="pickSignals auditRows">${rows.map((r,j)=>`<button data-audit="${j}" aria-pressed="false">${r.x} 秒<br>${r.yes} 比 ${3-r.yes}</button>`).join('')}</div>
 <p id="auditNote" role="status">前面是回信票數，後面是雲影票數。</p>
 <div class="postCTA"><button class="primary" id="deliverAudit">請郵差覆核</button>${btn('重試模型','signal','link')}</div>`);
 const chosen=new Set(),note=$('#auditNote');
 $$('[data-audit]').forEach(b=>b.onclick=()=>{
  const j=+b.dataset.audit;
  if(chosen.has(j))chosen.delete(j);
  else if(chosen.size>=2){note.textContent='已經選了兩封，先點一下收回其中一封。';return}
  else chosen.add(j);
  b.setAttribute('aria-pressed',String(chosen.has(j)));note.textContent='待覆核　'+chosen.size+' / 2'
 });
 $('#deliverAudit').onclick=()=>{
  const check=rows.every((r,j)=>chosen.has(j)===(r.yes===1||r.yes===2));
  if(!check){note.textContent='請找出 2 比 1 或 1 比 2 的信。三票一致時先留在原位。';return}
  note.textContent='郵差確認 4.9 秒那封確實是回信。票數接近可以提醒我們先覆核，但全票一致也可能一起猜錯。';sound('gem');
  $$('[data-audit]').forEach(b=>b.disabled=true);
  $('#deliverAudit').textContent='蓋上郵戳';$('#deliverAudit').onclick=()=>sealNight(2)
 }
}
