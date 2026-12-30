'use strict';
// Training and holdout are kept separate. Replays are clearly identified.
function weatherUI(m,b,setup){
 const batches=weatherData();
 const first=trainWeather('morning',0,180);
 let sample='morning',width=0,rounds=180,cutoff=.5,trained=first,frozen=false;
 let val=scoreWeather(first,batches.validation,.5),changed=false;
 let history=[];
 function controls(title,k,items,init){
   return `<b>${title}</b><div class="pills">${items.map(([value,label])=>`<button class="${value===init?'active':''}" data-param="${k}" data-value="${value}">${label}</button>`).join('')}</div>`
 }
 b.innerHTML=`<div class="cols weather">
  <div class="stack"><div class="box"><b>任務 1 · 比較兩種資料來源</b><p>輸入為兩個 0～1 的模擬讀數，標籤是有霧或無霧。第一個模型只看過晨間資料。試著改用全天資料，觀察漏報數。</p>
   ${controls('訓練集 · 每組 64 筆','sample',[['morning','晨間'],['mixed','全天']],sample)}
   ${controls('模型架構','width',[[0,'無隱藏層'],[4,'4 顆隱藏神經元']],width)}
   ${controls('訓練輪數','rounds',[[20,'20 輪'],[180,'180 輪'],[500,'500 輪']],rounds)}
   <button id="retrain" class="alt">依設定重新訓練</button>
  </div>
  <div class="box"><label>任務 2 · 預警門檻　<b id="cutValue">0.50</b><input id="cut" type="range" min="15" max="85" step="5" value="50"></label>
  <small>預測機率達門檻就發出濃霧警報。降低門檻可能減少漏報，也可能增加誤報。移動滑桿不會重新訓練。</small></div></div>
  <div class="stack">
  <div class="weatherPlot" id="labPlot"></div>
  <div id="metrics" aria-live="polite"></div>
  <div id="compareRuns"></div>
  <details><summary>為什麼要留 40 筆最後才看？</summary>訓練集用來調整權重，32 筆驗證資料用來挑架構和門檻。最後 40 筆測試資料只在設定固定後評估。重玩會使用相同資料，結果只能作教學比較。不同資料集的分布可能不同。</details>
  </div>
 </div>`;
 const names=net=>`${net.sample==='morning'?'晨間':'全天'} · ${net.width?'4 顆':'線性'} · ${net.rounds} 輪`;
 function plot(stats,title){
   const colors={miss:'#fa623b',falseAlarm:'#fbc147',hit:'#82ead3',correct:'#64799f'};
   const dots=stats.points.map(q=>{
     let key=q.target?(q.yes?'hit':'miss'):(q.yes?'falseAlarm':'correct');
     let x=43+q.x*310,y=188-q.y*163;
     return `<${q.target?'circle':'rect'} ${q.target?`cx="${x}" cy="${y}" r="5.8"`:`x="${x-4.5}" y="${y-4.5}" width="9" height="9"`} stroke="#111d40" stroke-width="1.4" fill="${colors[key]}"><title>輸入 ${q.x}、${q.y}，預測 ${q.p.toFixed(2)}</title></${q.target?'circle':'rect'}>`
   }).join('');
   let bins='';
   for(let i=0;i<28;i++)for(let j=0;j<16;j++){
    if(inference(trained,(i+.5)/28,(j+.5)/16)>=cutoff)bins+=`<rect x="${43+i*310/28}" y="${188-(j+1)*163/16}" width="11.2" height="10.4" fill="#295e76"/>`
   }
   $('#labPlot').innerHTML=`<div class="line"><b>${title}</b><small>${names(trained)}</small></div><svg viewBox="0 0 395 223" class="chart" role="img" aria-label="藍綠區表示模型預測有霧。圓形為真的有霧，方形為真的無霧。">${bins}<path d="M42 20V189H365" stroke="#b2c5d4" fill="none"/>${dots}<g fill="#d9f0ff" font-size="13"><text x="6" y="17">濕度</text><text x="307" y="211">雲量</text><text x="27" y="34">1</text><text x="25" y="191">0</text><text x="349" y="211">1</text></g></svg><small>藍綠底是預警區。圓點有霧，方塊無霧。紅點是漏報，黃方塊是誤報。</small>`;
   $('#metrics').innerHTML=`<div class="trio"><div class="box"><b>${stats.accuracy}%</b>準確率</div><div class="box"><b>${stats.fn}</b>漏報</div><div class="box"><b>${stats.fp}</b>誤報</div></div><b>抓到 ${stats.tp} / ${stats.fn+stats.tp} 次濃霧</b> · 召回率 ${stats.recall}%`
 }
 function validate(){
  $('#cutValue').textContent=cutoff.toFixed(2);
  val=scoreWeather(trained,batches.validation,cutoff);
  plot(val,'驗證集 · 32 筆');
  $('#compareRuns').innerHTML=`<div class="box"><b>實驗紀錄</b>${history.slice(-3).map(x=>`<div class="logitem">${x}</div>`).join('')}</div>`;
  $('#go').disabled=changed;
  const ready=val.fn<=1&&val.fp<=2;
  feedback(changed?'設定已變更。請先重新訓練，右側仍是上一個模型。':ready?'驗證達標。固定設定後，才能查看未參與選擇的測試資料。':`目前漏報 ${val.fn} 次，誤報 ${val.fp} 次。${trained.sample==='morning'?'先換成全天資料，其他條件保持不變。':'比較不同模型或移動預警門檻。'}`,ready&&!changed)
 }
 function record(){
  let score=scoreWeather(trained,batches.validation,cutoff);
  history.push(names(trained)+' · 門檻 '+cutoff.toFixed(2)+' · 漏 '+score.fn+' / 誤 '+score.fp)
 }
 $$('[data-param]').forEach(el=>el.onclick=()=>{
  if(frozen)return;
  const {param,value}=el.dataset;
  if(param==='sample')sample=value;if(param==='width')width=Number(value);if(param==='rounds')rounds=Number(value);
  $$('[data-param]').filter(x=>x.dataset.param===param).forEach(x=>x.classList.toggle('active',x===el));
  changed=sample!==trained.sample||width!==trained.width||rounds!==trained.rounds;validate()
 });
 $('#cut').oninput=()=>{cutoff=+$('#cut').value/100;validate()};
 $('#cut').onchange=()=>{record();validate()};
 $('#retrain').onclick=()=>{trained=trainWeather(sample,width,rounds);changed=false;record();validate();sound('gem')};
 setup('固定模型並測試',()=>{
  if(frozen){state.weather={...trained,cutoff};return finish(m)}
  if(changed||val.fn>1||val.fp>2)return miss('先讓驗證結果符合兩個目標。試著控制其他條件，每次只調一個參數。');
  const test=scoreWeather(trained,batches.test,cutoff);
  frozen=true;
  for(const el of $$('.weather button,.weather input'))el.disabled=true;
  plot(test,'測試集 · 40 筆');
  $('#go').textContent='儲存並裝上飛艇';
  state.lastTest={accuracy:test.accuracy,recall:test.recall,fp:test.fp,fn:test.fn};
  feedback(`最後測試的準確率是 ${test.accuracy}%，漏報 ${test.fn} 次，誤報 ${test.fp} 次。${state.testSeen?'你已看過這批測試資料，不能再當作獨立評估。':'這是第一次檢查保留的測試資料。請將結果與驗證集比較。'}`,true);
  state.testSeen=true;save();
 });
 record();validate();modal.scrollTop=0;
}
function laboratory(){
 from='labs';
 openPage('AI 實驗室','訓練、驗證與試飛',speech('把你訓練的模型接到飛艇上。這些實驗都在這台裝置裡計算，可以反覆換架構、重新訓練。')+
 `<div class="journalWays">${btn('試調學習率','slope','light')}${btn('兩個模型一起練','twins','alt')}</div><button class="row" data-go="signal"><span>霧裡的回音<small>用近鄰投票分信，決定什麼時候請人接手。</small></span></button><div class="list">${[['雙感測器試飛','XOR · 隱藏層與學習率','4-3','F07',state.model],['霧海預警站','模擬資料 · 漏報、誤報與測試集','LAB2','F08',state.weather]].map(([title,detail,lesson,level,model],i)=>`<section class="box labtile"><h3>${title}</h3><small>${detail}</small><p>${!model?'尚未儲存模型，可用展示模型試飛。':i===0?`已裝載 · ${model.width} 顆隱藏神經元 · ${model.epoch} 輪`:`已裝載 · ${model.rounds} 輪 · 預警門檻 ${Number(model.cutoff).toFixed(2)}`}</p><div class="actions">${btn('程式試飛',level,'light')}${btn(model?'再做實驗':'進入實驗',lesson)}</div></section>`).join('')}</div><div class="actions">${btn('2035 雲島提案','5-7','link')}${btn('AI 知識航線','catAI','alt')}</div>`)
}
