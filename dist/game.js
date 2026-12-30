'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),modal=$('#modal'),panel=$('#panel');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={
 code:'<path d="M7 7l-5 5 5 5M17 7l5 5-5 5M14 3l-4 18"/>',
 map:'<path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2Z M9 3v15 M15 6v15"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14"/>',
 lab:'<path d="M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15q3-2 5 0t5 0"/><circle cx="18" cy="6" r=".5"/>',
 gear:'<path d="M10 2h4l.6 2.6 2.1 1.2 2.6-.6 2 3.5-2.1 2v2.6l2.1 2-2 3.5-2.6-.6-2.1 1.2L14 22h-4l-.6-2.6-2.1-1.2-2.6.6-2-3.5 2.1-2v-2.6l-2.1-2 2-3.5 2.6.6 2.1-1.2Z"/><circle cx="12" cy="12" r="3.5"/>',
 lock:'<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor" stroke="none"/><path stroke="#193350" d="M12 15v3"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="3"/>',
 play:'<path d="M5 4Q5 1 8 3L21 11Q22 12 21 13L8 21Q5 23 5 20Z" fill="currentColor" stroke="none"/>',
 close:'<path d="M5 5l14 14M19 5L5 19"/>',
 flag:'<path d="M5 22V3q4-2 8 0t7 0v11q-4 2-7 0t-8 0" fill="#f39326"/>',
 gem:'<g stroke-width="1.3" stroke="#0567a6"><path d="M1 9L6 3H18L23 9 12 22Z" fill="#19d5ff"/><path d="M2 9H22L12 21Z" fill="#0095ed"/><path d="M6 3L8 9 12 21 16 9 18 3M12 3l4 6H8Z" stroke="white" stroke-width=".92" fill="#55f4ff"/><path d="M8 9L12 21 16 9Z" stroke="none" fill="#0ee2ff"/></g>',
 fire:'<path stroke="#db5412" stroke-width="1.2" fill="#ff7821" d="M11 1Q12 6 7 10L5 7Q-2 19 10 22Q22 24 21 12L18 14Q19 5 11 1Z"/><path stroke="none" fill="#ffe24a" d="M12 10C13 14 20 18 13 22C8 23 5 18 12 10"/>',
 star:'<path d="M12 1L15.5 8.2 23 9 17.3 14.6 19 22 12 18.3 5 22 6.6 14.4 1 9 8.5 8Z" stroke="#bc6217" fill="#ffcf39" stroke-width="1.2"/><path d="M12 4L10 10 5 10" stroke="#fff6b5"/>',
 cloud:'<path fill="#626b91" stroke="#404a70" d="M7 18C0 18 0 9 5 9C7 1 17 1 18 8C25 9 24 18 18 18Z"/><path d="M12 10L8 16H13L11 22 18 14H13L15 10" stroke="#ffe462" fill="#fff2a5"/>',
 bulb:'<path d="M9 18h6c0-5 4-5 4-10A7 7 0 0 0 5 8c0 5 4 5 4 10Zm1 3h4"/>',
 undo:'<path d="M4 10h10a6 6 0 0 1 0 12h-4M4 10l6-6M4 10l6 6"/>'
};
function icon(k){if(sprites[k])return pixel(k);return `<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${iconPaths[k]}</svg>`}
$$('i[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));

document.querySelector('.mark').innerHTML=pixel('ship');
const key='skycode.1';
let state={done:{},draft:{},wrong:{},dates:[],daily:[],sound:true,still:false,idea:{},model:null},available=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{available=false}
upgradeProgress(state);
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{available=false;notice('此瀏覽器無法儲存進度，請勿關閉分頁。')}}
function day(d=0){let t=new Date();t.setDate(t.getDate()-d);return t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()}
function streak(){let n=0,i=+(!state.dates.includes(day()));while(state.dates.includes(day(i++)))n++;return n}
const gems=m=>['gate','pilot'].includes(m.type)?30:['code','weather'].includes(m.type)?20:10;
const balance=()=>totalCrystals(state);
const passed=m=>!!state.done[m.id],count=ch=>ch.filter(passed).length;
const current=()=>nextRequired(state);
const pick=(a)=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const delay=ms=>new Promise(r=>setTimeout(r,state.still?10:ms));
let timer,actx,session=0,worker=null,from='',active=null;
function notice(t){$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',3600)}
function sound(type='tap'){
 if(!state.sound)return;
 try{
 actx??=new AudioContext();if(actx.state==='suspended')actx.resume();
 const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;
 let [a,b,d]=({tap:[500,680,.065],gem:[760,1320,.15],win:[550,1600,.32],bad:[240,130,.18]})[type];o.type='sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.00001,t+d);o.connect(g);g.connect(actx.destination);o.start();o.stop(t+d)
 }catch{}
}
function mapView(scroll=false){
 drawStatus();
 $('.mark').innerHTML=pixel('ship',state.night.paint);
 let m=current(),n=count(missions),win=n===missions.length;
 document.body.classList.toggle('still',state.still);
 $('#nodes').innerHTML=islands.map(([name,tag,info,x,y],i)=>{
 let cur=i===m.i&&!win,open=i<=m.i,cleared=count(chapters[i])===chapters[i].length;
 return `<button style="top:${y}%;left:${x}%" class="isle ${cur?'current':open||cleared?'open':''}" data-isle="${i}" aria-label="${name}，${tag}，${cur?'目前島嶼':open?'查看任務':'查看航線'}">${cur?`<span class="pin">${pixel("arrow")}</span>`:''}<span class="sign">${cur?'':cleared?icon('check'):''}${name}</span></button>`
 }).join('');
 $('#quest').innerHTML=`<button class="fox" data-go="help" aria-label="小帆的航行指南"><img src="pip.webp" alt=""></button><div class="ticket"><div class="line"><span class="kicker">${islands[m.i][0]}　${count(chapters[m.i])} / ${chapters[m.i].length}</span></div><h2>${win?'雲島已全數復航':m.title}</h2><p>${win?'在故事簿重溫回家的那一刻。':lighthouseGoals[m.id]||m.tag}</p><button class="primary" data-go="${win?'logbook':'start'}">${icon('play')}${win?'主線故事':n?'繼續冒險':'開始冒險'}</button></div>`;
 if(scroll)centre(m.i);
}
function centre(i){let s=$('#sea');s.scrollLeft=s.scrollWidth*islands[i][3]/100-s.clientWidth/2}
$('#sparkles').innerHTML=Array.from({length:34},()=>`<b style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${8+Math.random()*13}px;aspect-ratio:1;animation-delay:-${Math.random()*9}s"></b>`).join('');
let releaseScreen=()=>{};
function cleanup(){hintNudge=null;releaseScreen();releaseScreen=()=>{};session++;if(worker){worker.terminate();worker=null}clearInterval(clock)}
let clock;
function home(){basicTour=false;cleanup();modal.close();mapView(true)}
modal.addEventListener('cancel',e=>{e.preventDefault();home()});
function openPage(title,sub,html,wide=false,back=''){
 cleanup();modal.className=wide?'wide':'';
 panel.innerHTML=`<div class="bar">${back?`<button class="round" aria-label="返回" data-go="${back}">${icon('undo')}</button>`:''}<h2 id="heading"><small>${sub}</small>${title}</h2><button aria-label="返回地圖" class="round" data-go="home">${icon('close')}</button></div><div class="inside">${html}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;panel.querySelector('.bar button:last-child').focus({preventScroll:true})
}
const btn=(label,go,cl='primary')=>`<button class="${cl}" data-go="${go}">${label}</button>`;
const speech=t=>`<div class="speech"><img src="pip.webp" alt="小帆"><div>${esc(t)}</div></div>`;
const row=m=>`<button class="row ${passed(m)?'done':m===current()?'selected':''}" data-id="${m.id}"><b class="num">${passed(m)?icon('check'):m.id}</b><span>${m.title}<small>${m.type==='gate'?'島嶼試飛':({pilot:'程式試飛',weather:'AI 實驗',code:'寫程式',quiz:'情境判斷',story:'跟著做',neuron:'動手調整',idea:'寫提案',route:'航線挑戰',lab:'模型實驗'})[m.type]} · ${m.tag}</small></span>${passed(m)?(guidedOnly(state,m)?'<small>引導完成</small>':'<small>重玩</small>'):`<b class="gems">${icon('gem')}${gems(m)}</b>`}</button>`;
function island(i){
 from='isle'+i;let [name,tag,info]=islands[i],ch=chapters[i];
 openPage(name,`第 ${i+1} 島　·　${tag}　·　${count(ch)} / ${ch.length}`,speech(lighthouseGoals[ch.find(x=>!passed(x))?.id]||info)+(current().i<i?`<p class="muted">主航線尚未抵達，可以先試玩任一關。試玩也會保留進度。</p>`:'')+`<div class="list">${ch.map(row).join('')}</div><div class="actions">${btn('所有航線','journal','light')}${btn(count(ch)===ch.length?'重玩本島':'接續這座島',(ch.find(x=>!passed(x))||ch[0]).id)}</div>`)
}
function journal(section='全部'){
 from='journal';
 let cats={'全部':missions,'試飛':missions.filter(x=>['route','gate','pilot'].includes(x.type)),'Python':missions.filter(x=>['code','pilot'].includes(x.type)),'AI':missions.filter(x=>x.i===2||x.i===3||x.i===4&&['quiz','idea'].includes(x.type)),'網路與資安':missions.filter(x=>x.i===1&&x.type!=='code'||x.title==='守護飛行紀錄'),'未來發想':missions.filter(x=>x.i===4&&['quiz','idea'].includes(x.type))};
 openPage('航行日誌',`等級 ${1+Math.floor(count(missions)/5)}　·　${20*count(missions)} XP　·　${balance()} 星晶`,`<div class="trio"><div class="box"><b>${count(missions)} / ${missions.length}</b>主線任務</div><div class="box"><b>${count(cats.Python)} / ${cats.Python.length}</b>程式實作</div><div class="box"><b>${count(missions.filter(x=>x.type==='gate'))} / 5</b>島嶼試飛</div></div>
 <div class="journalWays">${btn('第六盞燈　'+letterCount()+' / 5','logbook','light')}${btn('動手推演','charts','alt')}</div>${berthSuggest()||reviewCard()}<button class="row selected" data-go="skills"><b class="num">&lt;/&gt;</b><span>程式修練場<small>找反例、逐行除錯、空白起步</small></span>${count(variations)} / 13</button><div class="pills" style="margin-top:15px">${Object.keys(cats).map(x=>btn(x,'cat'+x,x===section?'active':'')).join('')}</div>
 <div class="list">${section==='全部'?islands.map(([name,tag,info],i)=>`<button class="row" data-isle="${i}"><b class="num">${i+1}</b><span>${name}<small>${tag}</small></span>${count(chapters[i])} / ${chapters[i].length}</button>`).join(''):cats[section].map(row).join('')}</div><div class="actions">${btn('自由試飛','arcade','link')}${btn('實作挑戰','exam','alt')}${btn('繼續主線','start')}</div>`)
}
function guide(){
 openPage('小帆的航行指南','雲島航記 · SKYCODE',speech('我是小帆，你的領航狐。每次試飛前，先猜我會走哪條路。碰到雷雲，就從回放找出第一個出錯的步驟！')+`<div class="stack"><div class="box"><b>設計航線，試飛，再修正</b><br>點指令排路徑，避開雷雲收集星晶。接著設計能判讀不同訊號的規則，最後由你訓練的模型或程式接手駕駛。</div><div class="box"><b>五座島，十次程式試飛</b><br>每島都有兩次程式試飛和一次島嶼考驗。通過任務可獲星晶和 20 XP，每 100 XP 升一級。日誌能自由選關，主線依序前進。</div><div class="box"><b>想先試玩 AI 或資安？</b><br>從飛艇港開啟 AI 實驗室或雲海兜風，或在航行日誌進入程式修練場、依主題選關。答錯可以無限重試。日誌會推薦卡住的題目，並在通關一天後提醒複習。再度完成後，複習間隔會延長到三天、七天。每日挑戰會優先安排曾經卡關的觀念。</div></div><div class="actions">${btn('新手教學','welcome','light')}${btn('登上飛艇','start')}</div>`)
}
function settings(){
 openPage('遊戲設定','領航員偏好',`<div class="list">${[['sound','操作音效'],['still','減少動態效果'],['noClass','略過關前教學，直接挑戰']].map(([k,t])=>`<button class="row" data-go="toggle${k}"><span>${t}</span><b class="chip">${state[k]?'開啟':'關閉'}</b></button>`).join('')}<p class="muted">${available?'進度、程式草稿和提案存在此瀏覽器。清除網站資料會移除存檔。':'無法寫入本機儲存空間，關閉後進度會遺失。'}</p><div class="box transfer"><b>移動學習進度</b><p>匯出的 JSON 會包含故事選擇、結尾、外傳進度、船名、程式草稿、提案文字與模型，請妥善保管。匯入會保留現有草稿及模型，合併通關與星數。限時測驗計時與分數只留在原裝置。</p><div class="actions"><button class="light" id="saveOut">匯出進度</button><button class="alt" id="saveIn">匯入進度</button></div><input hidden type="file" id="saveFile" accept=".json,application/json"><p id="transferStatus" role="status"></p><button class="primary" id="acceptSave" hidden>確認合併</button></div><details><summary>學習資料與適用範圍</summary><p>課程為原創練習。APCS 實作參考中高級資料結構範圍，未經官方認證。程式題使用教學版 Python 子集。</p><ul><li><a href="https://apcs.csie.ntnu.edu.tw/" target="_blank" rel="noopener">APCS 官方網站</a></li><li><a href="https://developer.mozilla.org/zh-TW/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works" target="_blank" rel="noopener">MDN 網路如何運作</a></li><li><a href="https://www.cisa.gov/secure-our-world" target="_blank" rel="noopener">CISA 網路安全</a></li><li><a href="https://developers.google.com/machine-learning/crash-course" target="_blank" rel="noopener">Google 機器學習速成課程</a></li></ul></details></div><div class="actions">${btn('玩法說明','help','light')}${btn('回到地圖','home')}</div>`)
 setupTransfer()
}
function collection(){
 openPage('星晶收藏','領航員等級與收藏',`<h2 class="gems">${icon('gem')} ${balance()} 顆星晶</h2><div class="xpPanel">${rankBlock()}${btn('查看船型','dock','light')}</div><p>主線每過一個新關卡加 20 XP，五關升一級。飛行每座島最多三枚勳章，每枚 5 星晶。首次過關與每日挑戰也會給星晶。</p><p>${fleet.find(x=>x[1]>balance())?'下一艘船　'+fleet.find(x=>x[1]>balance())[0]+'，還差 '+(fleet.find(x=>x[1]>balance())[1]-balance())+' 星晶。':'所有船型已解鎖！'}</p><details><summary>各島飛行勳章</summary>${islands.map(([name],i)=>'<button class="row" data-go="sail-'+i+'"><span>'+name+'</span>'+starsFor(state.night.medals?.[i])+'</button>').join('')}</details><div class="list">${['風之羽','星光鏡','神經水晶','飛行引擎','王城徽記'].map((name,i)=>{let n=[10,100,220,360,500][i],ok=balance()>=n;return `<div class="row ${ok?'done':''}"><b class="num">${icon(ok?'star':'lock')}</b><span>${name}<small>${n} 顆星晶</small></span>${ok?'已收藏':'還差 '+(n-balance())+' 顆'}</div>`}).join('')}</div><div class="actions">${btn('每日挑戰','daily','light')}${btn('繼續冒險','start')}</div>`)
}
function feedback(t,ok=false){let f=$('#result');if(!f)return;f.textContent=t;f.classList.toggle('ok',ok);if(t&&f.getBoundingClientRect().bottom>modal.getBoundingClientRect().bottom-25)f.scrollIntoView({block:'nearest'})}
function miss(t){hintNudge?.();sound('bad');feedback(t);if(active&&!active.free&&!active.daily){state.wrong[active.id]=day();tagRetry(active.id);save()}}
function launch(m,direct=false){
 if(!m)return;
 if(!direct&&atStoryPoint(m)){
  const v=state.novel;
  if(!v.seen.dawn&&!state.welcomed)return openFirst();
  if(v.mail<letterCount())return catchMail(()=>launch(m));
  if(novelEpisodes[m.id]&&!v.seen[m.id])return readNovel(m.id,()=>launch(m));
 }
 if(m.type==='story')return storyPage(m,direct||!!state.noClass);
 if(m.type==='quiz')return quizLesson(m,direct);
 if(!direct){
  if(m.id==='1-1')return firstLesson(m);
  if(basicTour&&m.i===0&&lessonFor(m))return learn(m);
  if(lessonFor(m)&&!passed(m)&&!state.noClass){
   if(!state.learned?.[m.id])return learn(m);
   if(blocks[m.id]&&!state.own?.[m.id])return assemble(m);
   if(planes[m.id]&&!state.draft[m.id]&&!state.own?.[m.id])return patchBay(m)
  }
 }
 if(m.variant)m.tests=m.build();active=m;if(!m.free&&from==='arcade')from='';
 let mock=m.i===5,back=m.variant?'skills':mock?'exam':from||'isle'+m.i;
 openPage(m.title,`${mock?'實作挑戰':m.variant?'程式修練場':m.free?'自由試飛':m.daily?'每日挑戰':islands[m.i][0]+'　'+m.id}　·　${m.tag}`,
 `${mock?'<div id="timer"></div>':''}${speech(m.desc)}<div id="body"></div>${!mock||!timed()?helpButton:""}<div class="actions" id="actions"></div><div class="response" id="result" role="status"></div>`,['route','gate','code','lab','pilot','weather'].includes(m.type),back);
 if(mock)runClock();
 if(!mock||!timed())giveHints(missionHints(m));
 const body=$('#body'),actions=$('#actions');
 if(lessonFor(m)){
  $('#actions').insertAdjacentHTML?.('beforebegin',`<div class="relearn">${btn('重看教學','teach'+m.id,'link')}${blocks[m.id]?btn('引導練習','build'+m.id,'link'):''}${planes[m.id]?btn('動手推演','walk-'+m.id,'link'):''}${m.id==='4-3'?btn('對照實驗','twins','link'):''}</div>`);
 }
 function setup(label,click,more=''){
  actions.innerHTML=`${more}<button id="go" class="primary">${label}</button>`;
  $('#go').onclick=click;
 }
 ({pilot:pilotUI,weather:weatherUI,code:editorUI,route:flyUI,gate:gateUI,neuron:neuronUI,lab:labUI,idea:ideaUI})[m.type](m,body,setup)
}
function finish(m,coached=false){
 if(m.free)return freeWin(m);
 const before=letterCount(),daily=m.daily,first=daily?!state.daily.includes(day()):!passed(m);
 if(!state.dates.includes(day()))state.dates.push(day());
 if(daily){if(first)state.daily.push(day());for(let id of m.ids)if(!m.missed?.has(id))delete state.wrong[id]}
 else {
  if(blocks[m.id]||planes[m.id]){
   if(coached){state.coached??={};state.coached[m.id]=true}
   else {state.solo??={};state.solo[m.id]=true}
   delete state.own?.[m.id]
  }
  state.done[m.id]=day();markReview(state,m)
 }
 save();mapView();sound('win');
 const mock=m.i===5,won=missions.every(passed),next=mock?exam.find(x=>!passed(x)):daily||m.variant?current():nextAfter(m);
 if(!mock&&!m.variant&&!daily){
  if(basicTour&&m.i===0&&m!==chapters[0].at(-1)&&!won)return mailReward(m,before,()=>voyageWin(m,missions[missions.indexOf(m)+1],false,first));
  basicTour=false;
  return mailReward(m,before,()=>voyageWin(m,next,won,first))
 }
 let label=mock?'程式通過測試':daily?'今日挑戰完成':['gate','pilot'].includes(m.type)?'試飛成功！':m.type==='idea'?'提案已存入日誌':'任務完成！';
 openPage(label,daily?'每日挑戰':m.id+'　·　'+m.title,`<section class="win"><img src="pip.webp" alt="小帆"><h2>${first?`${icon('gem')} +${daily?15:gems(m)} 星晶${mock||daily||m.variant?'':'　＋20 XP'}`:'再一次成功！'}</h2>${m.report?`<div class="flightReport">${starsFor(m.report.stars)}<br>用 ${m.report.lines} 行程式通過 ${m.report.legs} 條航線　·　最佳 ${state.stars[m.id]} 星</div>`:''}<p>${m.why}</p>${!mock&&!daily&&!won&&!m.variant?`<p class="muted">接下來　${next.title} · ${next.tag}</p>`:''}${won&&!mock&&!daily?'<div class="box">五座島嶼全數復航！你的下一步是獨立完成三題實作。</div>':''}<div class="actions">${btn('回到地圖','home','light')}${reasoning[m.id]?btn('挑戰變化題','V'+m.id,'alt'):''}${m.type==='pilot'?btn('所有試飛','deck','alt'):m.type==='lab'&&next?.id!=='F07'?btn('模型試飛','F07','alt'):m.type==='weather'&&next?.id!=='F08'?btn('霧海試飛','F08','alt'):''}${m.type==='idea'?btn('查看提案','5-7','alt'):''}${m.variant?btn('回修練場','skills'):mock?btn('挑戰紀錄','exam'):won?btn('實作挑戰','exam'):btn(next.type==='gate'?'進入試飛':daily||m.type==='gate'?'繼續主線':'下一關',next.id)}</div></section>`);
 if(!state.still)for(let i=0;i<24;i++){let b=document.createElement('span');b.className='ball';b.style.cssText=`--tx:${Math.random()*520-260}px;--ty:${Math.random()*450-155}px;color:${pick(['#feb012','#0ac0bf','#ff7545'])}`;b.textContent='✦';panel.append(b);setTimeout(()=>b.remove(),1200)}
}
const pyhelp=`<details><summary>教學版 Python 支援範圍</summary>可用 input、print、int、float、str、list、map、range、enumerate、len、min、max、sum、sorted、字串 split 和 join、串列 append 和 pop、一般切片、連鎖比較、if、while、for、def 與遞迴。每行一個敘述。未支援套件、字典、推導式、關鍵字參數。採瀏覽器數值與小型測資，與正式 Python 的部分語意、精度及速度有差異。</details>`;
function editor(m,height=250){
 return `<div class="editor"><div class="line">Python · 練習環境${m.type==='code'?'<button id="savePy" title="下載目前的程式碼">下載 .py</button>':''}<button id="redo">重設程式</button></div><textarea autocapitalize="off" autocomplete="off" spellcheck="false" id="src" aria-label="Python 程式碼" class="program" maxlength="10000" style="min-height:${height}px" placeholder="在這裡輸入你的程式">${esc(state.draft[m.id]??m.start??'')}</textarea></div>`
}
function bindEditor(m){
 let el=$('#src'),back=null;
 if(m.type==='code')$('#savePy').onclick=()=>{if(!el.value.trim())return feedback('請先輸入程式碼。');downloadText('Skycode-'+m.id+'.py',el.value+'\n')}
 el.oninput=()=>{state.draft[m.id]=el.value;save();feedback('');if($('#log'))$('#log').innerHTML=''};
 el.onkeydown=e=>{if(!e.isComposing&&(e.key==='Tab'&&!e.shiftKey||e.key==='Enter'&&!e.ctrlKey)){
  e.preventDefault();let line=el.value.slice(0,el.selectionStart).split('\n').at(-1);
  el.setRangeText(e.key==='Tab'?'    ':'\n'+line.match(/^\s*/)[0]+(line.trimEnd().endsWith(':')?'    ':''),el.selectionStart,el.selectionEnd,'end');el.oninput()
 }};
 $('#redo').onclick=()=>{if(back!==null){el.value=back;back=null;$('#redo').textContent='重設程式'}else{back=el.value;el.value=m.start||'';$('#redo').textContent='復原重設'}el.oninput()}
}
function workerURL(path){return path}
function execute(code,cases,tracing=false){return sendJob('python.js',{code,cases,tracing})}
function sendJob(path,payload){
 return new Promise(resolve=>{
  if(worker)worker.terminate();
  let w;try{w=worker=new Worker(workerURL(path))}catch{return resolve([{error:'無法啟動執行器。離線遊玩請開啟專案內的 Play.html。'}])}
  const done=v=>{clearTimeout(t);w.terminate();if(worker===w)worker=null;resolve(v)};
  let t=setTimeout(()=>done([{error:'運算逾時，請檢查迴圈或遞迴。'}]),3500);
  w.onmessage=e=>done(e.data);w.onerror=()=>done([{error:'執行器無法完成，請重新嘗試。'}]);
  w.postMessage(payload)
 })
}
function editorUI(m,b,setup){
 let mock=m.i===5,live=mock&&timed(),[input,output]=m.tests[0];
 b.innerHTML=`<div class="cols"><div class="stack"><div class="io"><div class="box"><b>範例輸入</b><pre>${esc(input)}</pre></div><div class="box"><b>預期輸出</b><pre>${esc(output)}</pre></div></div>
 ${!live&&reasoning[m.id]?`<details><summary>解題思維與找錯練習</summary>${challengeHTML(m)}</details>`:''}<p class="muted">輸入由測試系統提供。送出時會檢查 ${m.tests.length+Number(!!planes[m.id])} 組資料，包含未顯示的情境。</p>${!live&&!m.variant?`<details><summary>解題筆記與參考解法</summary><p>${m.hint}</p><pre class="dark">${esc(m.solution)}</pre></details>`:''}${m.variant?`<div class="box">變化題沒有預填解法。卡住時，可回到 ${btn(m.original.title,m.original.id,'link')}，比較兩題的差異。</div>`:''}${pyhelp}</div><div class="stack">${editor(m)}<div id="log"></div>${!live?consoleHTML(m):''}</div></div>`;
 bindEditor(m);if(!live){bindConsole(m);bindProbes(m)}
 async function run(submit){
  let s=session,src=$('#src').value;if(!src.trim())return feedback('先寫幾行程式，再執行測試。');
  if(live&&!timed())return examPage();
  $('#go').disabled=$('#sample').disabled=true;if(!live)$('#walk').disabled=true;
  let cases=submit?cargoTests(m):m.tests.slice(0,1);
  let results=await execute(src,cases.map(x=>x[0]));if(session!==s)return;
  $('#go').disabled=$('#sample').disabled=false;if(!live)$('#walk').disabled=false;
  if(src!==$('#src').value)return feedback('程式已更新，請再跑一次。');
  if(live&&!timed())return examPage();
  let bad=results.findIndex((r,i)=>r.error||r.value!==cases[i][1]),n=bad===-1?0:bad;
  let r=results[n];if(!live&&bad!==-1){$('#stdin').value=cases[n][0];$('#report').innerHTML='';$('#guess').value=''}
  if(submit&&bad===-1){if(live)state.attempt.scores[m.id]=true;return finish(m)}
  $('#log').innerHTML=`<div class="box"><b>測試 ${n+1} · 執行結果</b><pre>${esc(r.error||r.value||'（沒有輸出）')}</pre></div>`;
  if(bad!==-1&&!live&&r.error){
   const coach=scriptCoach(src,r.error);
   if(coach.help)$('#log').innerHTML+=`<div class="quickHelp"><b>檢查第 ${coach.n} 行</b><p>${esc(coach.help)}</p><button class="light" id="focusLine">定位這一行</button></div>`;
   if(coach.help)$('#focusLine').onclick=()=>goLine($('#src'),coach.n)
  }else if(bad!==-1&&!live&&planes[m.id]){
   $('#log').innerHTML+=`<div class="quickHelp"><b>卡住時先檢查這裡</b><p>${esc(planes[m.id][4])}</p>${btn('用小例子推演','walk-'+m.id,'light')}${berthCards[m.id]?btn('換個數字試試','drill-'+m.id,'link'):''}</div>`
  }
  if(bad===-1)feedback('範例正確！再送出程式，檢查其他輸入。',true);
  else miss(r.error||`第 ${n+1} 組未通過。${live?'':'已把這組輸入放進逐行追蹤。'}${live&&n?'請檢查邊界狀況。':'\n輸入\n'+cases[n][0].slice(0,160)+(cases[n][0].length>160?'…':'')+'\n預期輸出　'+cases[n][1]+'\n你的輸出　'+(r.value||'（空白）').slice(0,160)}`)
 }
 setup('送出程式',()=>run(true),'<button id="sample" class="alt">執行範例</button>');$('#sample').onclick=()=>run(false)
}
function board(b,grid,x,y,lit=new Set()){
 b.style.gridTemplateColumns=`repeat(${grid[0].length},1fr)`;
 const pilot=b.id==='littleRoute';
 b.innerHTML=grid.map((r,j)=>[...r].map((v,i)=>{
  const here=x===i&&y===j,gem=v==='*'||(v==='E'&&!pilot);
  const tile=v==='#'?icon('cloud'):gem?icon('gem'):v==='F'||v==='E'?icon('flag'):'';
  const sprite=pilot?pixel('ship'):'<img src="pip.webp" alt="小帆的位置">';
  return `<div class="cell ${v==='#'?'block':''} ${lit.has(i+','+j)?'lit':''} ${here?'here':''}">${here?sprite:tile}</div>`
 }).join('')).join('')
}
function flyUI(m,b,setup){
 let queue=[],s=session,grid=m.grid,h=grid.length,w=grid[0].length,need=(grid.join('').match(/[E*]/g)||[]).length;
 b.innerHTML=`<div class="cols"><div class="stack"><div class="board" id="board"></div><div class="line"><b id="flight">小帆在左下角</b><span class="gems">${icon('gem')}<b id="cargo">0 / ${need}</b></span></div></div><div class="stack"><h3>編排航線 · 最多 ${m.max} 行</h3><div class="cmdline" id="queue"></div><div class="cmds">${m.cmd.map(([name,x,y,t],i)=>`<button class="light" data-cmd="${i}">${name}　${t?'右上 × '+t:x?'右 '+x:'上 '+(-y)}</button>`).join('')}</div><small>點選指令加入，點已加入的指令可移除。避開雷雲，最後停在最右側的星晶。這裡使用遊戲專用函式。</small></div></div>`;
 let ship=$('#board'),log=$('#flight'),cargo=$('#cargo');
 function draw(){
  board(ship,grid,0,h-1);log.textContent='等待試飛';cargo.textContent='0 / '+need;
  $('#queue').innerHTML=queue.map((k,i)=>`<button class="chip" data-remove="${i}">${m.cmd[k][0]} ×</button>`).join('')||'點下方指令開始';
  $$('[data-remove]').forEach(o=>o.onclick=()=>{queue.splice(+o.dataset.remove,1);draw()});
  $$('[data-cmd]').forEach(o=>o.disabled=queue.length>=m.max);
  $('#go').disabled=!queue.length;feedback('')
 }
 async function fly(){
  const controls=$$('#body button,#actions button');controls.forEach(o=>o.disabled=true);
  let x=0,y=h-1,lit=new Set(),problem='';
  const unlock=()=>{controls.forEach(o=>o.disabled=false);$$('[data-cmd]').forEach(o=>o.disabled=queue.length>=m.max)};
  board(ship,grid,x,y);cargo.textContent='0 / '+need;feedback('');
  outer:for(let [j,k] of queue.entries()){
   let [name,dx,dy,t]=m.cmd[k],steps=t?Array(t).fill([[1,0],[0,-1]]).flat():Array(Math.abs(dx||dy)).fill([Math.sign(dx),Math.sign(dy)]);
   for(let [a,c] of steps){
    log.textContent=`第 ${j+1} 行　${name}`;await delay(300);if(s!==session)return;
    let z=grid[y+c]?.[x+a];if(!z||z==='#'){problem='第 '+(j+1)+' 行'+(!z?'飛出航道。':'會撞上雷雲。')+'試著換掉這一行。';break outer}
    x+=a;y+=c;lit.add(x+','+y);board(ship,grid,x,y,lit);
    if(z==='*'||z==='E'){sound('gem');cargo.textContent=[...lit].filter(key=>{let [i,j]=key.split(',');return '*E'.includes(grid[j][i])}).length+' / '+need}
   }
  }
  unlock();
  if(!problem&&grid[y][x]==='E'&&+cargo.textContent.split(' ')[0]===need){log.textContent='星晶收集完成！';m.used=queue.length;$('#go').textContent=m.free?'完成試飛':'領取獎勵';$('#go').onclick=()=>finish(m);controls.filter(x=>x.id!=='go').forEach(o=>o.disabled=true);feedback('航線正確，小帆安全抵達！',true)}
  else miss(problem||'還有星晶沒拿到。查看最後停靠的位置，調整指令再試。')
 }
 setup(icon('play')+'試飛',fly,'<button class="light" id="clear">清空</button>');
 $('#clear').onclick=()=>{queue=[];draw()};
 $$('[data-cmd]').forEach(o=>o.onclick=()=>{queue.push(+o.dataset.cmd);draw()});draw()
}
function gateUI(m,b,setup){
 let flightModel=state.model;
 if(m.i===3&&flightModel)flightModel.probs=xor.map(([a,b])=>inference(flightModel,a,b));
 let s=session,choice=-1,upper=1,ai=m.i===3,py=m.i===4,solved=false;
 if(py)m.start='a, b = map(int, input().split())\n# 印出 1 或 0\n';
 b.innerHTML=`<div class="cols"><div class="stack"><div class="line"><b id="segment">航段 1 / 2</b><small>每段三道閘門</small></div><div id="signal" class="signals"></div><div class="board" id="board"></div><div class="box" id="trace">星晶標示安全位置。回放會逐步顯示每次決策。</div></div><div class="stack">${py?editor(m,150)+pyhelp:`<h3>若符合這個條件⋯</h3>${m.options.map((o,k)=>`<button class="row" data-rule="${k}"><b class="num">${'ABC'[k]}</b>${o}</button>`).join('')}<div class="pills"><button data-lane="1" class="active">走上層，否則走下層</button><button data-lane="0">走下層，否則走上層</button></div>`}${ai?`<div class="box">${state.model?'已載入模型 · '+state.model.epoch+' 輪，答對 '+state.model.correct+' / 4':'尚未載入模型，先訓練並儲存一次。'}<br>${btn('前往 AI 實驗室','lab','link')}</div>`:''}</div></div>`;
 const trace=$('#trace'),ship=$('#board');
 if(py)bindEditor(m);
 function terrain(n){
  let a=m.values.slice(n*3,n*3+3);
  $('#segment').textContent='航段 '+(n+1)+' / 2';
  $('#signal').innerHTML=a.map(x=>`<b>${m.display(x)}</b>`).join('');
  let rows=['.','.','.'];for(let x of a){rows[0]+=m.target(x)?'*.':'#.';rows[1]+='#.';rows[2]+=m.target(x)?'#.':'*.'}
  rows[1]='S#.#.#F';board(ship,rows,0,1);return rows
 }
 terrain(0);
 $$('[data-rule]').forEach(o=>o.onclick=()=>{choice=+o.dataset.rule;$$('[data-rule]').forEach(x=>x.classList.toggle('selected',x===o));feedback('')});
 $$('[data-lane]').forEach(o=>o.onclick=()=>{upper=+o.dataset.lane;$$('[data-lane]').forEach(x=>x.classList.toggle('active',x===o));feedback('')});
 setup('試飛兩個航段',async()=>{
  if(solved)return finish(m);
  if(!py&&choice<0)return feedback('請先選擇判斷條件。');
  if(ai&&!state.model)return feedback('先到 AI 實驗室訓練模型，儲存後就能試飛。');
  let controls=$$('#body button,#body textarea,#actions button'),busy=v=>controls.forEach(o=>o.disabled=v);busy(true);feedback('');
  let pred;
  if(py){
   let result=await execute($('#src').value,m.values.map(x=>x.join(' ')));if(s!==session)return;
   let bad=result.find(x=>x.error||!['0','1'].includes(x.value));
   if(bad){busy(false);return miss(bad.error||'每組輸入只要印一行 1 或 0。')}pred=result.map(x=>+x.value)
  }else pred=m.values.map(x=>m.decide(x,choice,state.model?.probs)?upper:1-upper);
  for(let n=0;n<2;n++){
   let grid=terrain(n),lit=new Set(),lines=[];
   for(let j=0;j<3;j++){
    const k=n*3+j,v=m.values[k],dir=pred[k],y=dir?0:2,x=2*j+1;
    let info=m.display(v)+(ai?'（p = '+state.model.probs[2*v[0]+v[1]].toFixed(2)+'）':'')+'　'+(dir?'上層':'下層');
    for(let [a,c] of [[x-1,y],[x,y],[x+1,y],[x+1,1]]){
     await delay(145);if(s!==session)return;
     if(grid[c][a]==='#'){busy(false);lines.push(info+'　遇到雷雲');trace.textContent=lines.join('\n');return miss(`第 ${n+1} 段，第 ${j+1} 道閘門。這筆訊號應走${dir?'下':'上'}層。`)}
     lit.add(a+','+c);board(ship,grid,a,c,lit);if(a===x){sound('gem');lines.push(info+'　通過');trace.textContent=lines.join('\n')}
    }
   }
   await delay(350);if(s!==session)return
  }
  solved=true;$('#go').disabled=false;$('#go').textContent='完成試飛';feedback('6 道閘門全部通過！兩段航路都已安全抵達。',true)
 })
}
function neuronUI(m,b,setup){
 let v=[0,0,0],ok=false;
 b.innerHTML=`<div class="cols"><div class="stack">${['權重 w₁','權重 w₂','偏差 b'].map((t,i)=>`<label><div class="line">${t}<b id="w${i}">0</b></div><input type="range" aria-label="${t}" min="-3" max="3" step=".5" value="0" data-weight="${i}"></label>`).join('')}<div class="box">分數 = x₁ × w₁ + x₂ × w₂ + b<br>分數 ≥ 0 時輸出 1，否則輸出 0。</div></div><div class="stack" id="pred"></div></div>`;
 const draw=()=>{
  let hits=0;
  $('#pred').innerHTML=xor.map(([x,y])=>{let z=x*v[0]+y*v[1]+v[2],t=x*y,right=+(z>=0)===t;if(right)hits++;return `<div class="row ${right?'good':'bad'}"><b>${x} · ${y}</b><span>${x} × ${v[0]} + ${y} × ${v[1]} + (${v[2]}) = ${z}<small>輸出 ${+(z>=0)}　目標 ${t}</small></span>${icon(right?'check':'close')}</div>`}).join('')+`<b>已符合 ${hits} / 4</b>`;ok=hits===4
 };
 $$('[data-weight]').forEach(o=>o.oninput=()=>{let i=+o.dataset.weight;v[i]=+o.value;$('#w'+i).textContent=o.value;draw();feedback('')});
 setup('測試神經元',()=>ok?finish(m):miss('還有不符合目標的輸入。試著先讓 0、0 的分數小於零。'));draw()
}
function labUI(m,b,setup){
 let width=0,rate=.5,net=network(width),r=net.read();
 b.innerHTML=`<div class="labgrid"><div class="stack"><div class="line"><b>神經網路</b><small>深淺顯示權重大小</small></div><div id="net"></div><div class="line"><b>訓練損失</b><b id="loss"></b></div><div id="curve"></div></div><div><label>隱藏層</label><div class="pills">${[0,2,4].map(n=>`<button data-width="${n}" class="${n===0?'active':''}">${n?n+' 顆':'無隱藏層'}</button>`).join('')}</div><label>學習率</label><div class="pills">${[.05,.5,3].map(n=>`<button data-rate="${n}" class="${n===rate?'active':''}">${n}</button>`).join('')}</div><div id="probs"></div><div class="actions"><button id="reset" class="link">重置</button><button id="one" class="light">跑 1 輪</button><button class="alt" id="train">訓練 100 輪</button></div></div></div><details style="margin-top:18px"><summary>模型怎麼學？切換架構會重新開始</summary>輸入為兩個 0 或 1，目標是恰好一個為 1 時輸出 1。無隱藏層時為邏輯斯迴歸，有隱藏層時採 tanh 啟動。輸出端用 sigmoid 估算機率，達 0.5 預測為 1。每輪用四筆資料計算平均二元交叉熵，以反向傳播求梯度，再做一次整批梯度下降。藍色連線為正權重，橘色為負。切換架構會重設參數，已儲存的導航模型會保留至下一次儲存。</details>`;
 function draw(){
  let nodes=[[[50,74],[50,144]],...(width?[Array.from({length:width},(_,i)=>[213,109+((i+.5)-width/2)*45])]:[]),[[376,109]]],links='',balls='';
  nodes.forEach((layer,j)=>layer.forEach(([x,y],i)=>{
   if(j)nodes[j-1].forEach(([a,c],k)=>{let w=j===nodes.length-1?r.W[k]:r.H[i][k];links+=`<line x1="${a}" x2="${x}" y1="${c}" y2="${y}" stroke="${w>0?'#5ae5ff':'#ffb04e'}" opacity="${.3+Math.min(Math.abs(w)/3,.7)}" stroke-width="${1+Math.min(4,Math.abs(w))}"/>`});
   balls+=`<circle cx="${x}" cy="${y}" r="16" fill="${j===0?'#95edff':x===376?'#ffc553':'#c8b8ff'}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y+5}" font-size="14" text-anchor="middle" fill="#16395a" font-weight="bold">${j===0?'x'+(i+1):x===376?'p':'h'+(i+1)}</text>`
  }));
  $('#net').innerHTML=`<svg viewBox="0 0 426 238" class="chart">${links+balls}<g fill="white" font-size="15" text-anchor="middle"><text x="50" y="221">輸入</text><text x="213" y="221">${width?'隱藏層 · tanh':'線性加權'}</text><text x="376" y="221">輸出</text></g></svg>`;
  $('#loss').textContent=r.loss.toFixed(4)+'　·　'+r.epoch+' 輪';
  let top=Math.max(1,...r.history),pts=r.history.map((v,i)=>i%Math.ceil(r.history.length/400)===0||i===r.epoch?`${14+396*i/(r.epoch||1)},${95-78*v/top}`:'').join(' ');
  $('#curve').innerHTML=`<svg class="chart" viewBox="0 0 426 111"><path d="M14 16h397M14 56h397M14 96h397" stroke="#4b7192" stroke-dasharray="4 5"/><polyline points="${pts}" stroke="#ffc656" stroke-width="3" fill="none"/><circle cx="${r.epoch?410:14}" cy="${95-78*r.loss/top}" r="4" fill="#fff"/></svg>`;
  $('#probs').innerHTML=`<div class="line"><b>輸入</b><b>預測機率</b><b>目標</b></div>${r.rows.map(({x,y,p,t})=>`<div class="line" style="border-bottom:1px solid #e4d9c4;padding:4px 0"><b>${x} · ${y}</b><span>${p.toFixed(3)}</span><b style="color:${+(p>=.5)===t?'#077951':'#b34618'}">${t} ${icon(+(p>=.5)===t?'check':'close')}</b></div>`).join('')}<b>正確 ${r.correct} / 4</b>`;
 }
 function reset(){net=network(width);r=net.read();draw();feedback('')}
 $$('[data-width]').forEach(o=>o.onclick=()=>{width=+o.dataset.width;$$('[data-width]').forEach(x=>x.classList.toggle('active',o===x));reset()});
 $$('[data-rate]').forEach(o=>o.onclick=()=>{rate=+o.dataset.rate;$$('[data-rate]').forEach(x=>x.classList.toggle('active',o===x))});
 $('#reset').onclick=reset;
 const train=n=>{if(r.epoch>=5000)return feedback('已訓練 5000 輪。請儲存，或重置比較另一種架構。');r=net.train(Math.min(n,5000-r.epoch),rate);draw();feedback(width===0?'單一線性邊界無法分開 XOR。切換隱藏層，觀察相同的四筆資料。':r.correct===4&&r.loss<.15?'訓練達標！現在可以儲存這個模型並用來導航。':'繼續訓練，觀察平均損失的變化。',true)};
 $('#train').onclick=()=>train(100);$('#one').onclick=()=>train(1);
 setup('儲存導航模型',()=>{if(r.correct<4||r.loss>=.15)return miss('對照四組預測，看看答對的數量和損失是否都已達標。');state.model={width,rate,epoch:r.epoch,correct:r.correct,probs:r.rows.map(x=>x.p),W:r.W,H:r.H,b:r.b};finish(m)},state.model?btn('使用已存模型試飛','4-7','light'):'');draw()
}
function ideaUI(m,b,setup){
 const fields=['誰遇到了什麼問題？','AI 要使用哪些資料，如何取得同意？','哪種錯誤最危險？何時請人接手？','小規模試驗怎麼做？用什麼指標判斷成效？'];
 const prompts=['偏鄉停電時，救援隊需要離線辨識道路障礙。','提供聽障旅客結合影像、聲音和地圖的轉乘提示。','由 AI 協助學生規劃複習，每次修改行事曆前先取得同意。'];
 const paths=['裝置端 AI','多模態 AI','AI 代理'];
 let v=state.idea;
 b.innerHTML=`<div class="stack"><label>探索方向<select id="trend">${paths.map((t,i)=>`<option value="${i}" ${i===(v.k||0)?'selected':''}>${t}</option>`).join('')}</select></label><div class="tip" id="inspire"></div>${fields.map((x,i)=>`<label>${x}<textarea rows="2" maxlength="600" data-field="${i}" placeholder="請用自己的話寫下想法">${esc(v[i])}</textarea></label>`).join('')}<small>自動儲存在這台裝置。請勿填寫真實個資。此關只檢查欄位是否填寫，提案品質留給你與同伴討論。</small></div>`;
 $('#trend').onchange=()=>{v.k=+$('#trend').value;$('#inspire').textContent='靈感　'+prompts[v.k];save()};$('#trend').onchange();
 $$('[data-field]').forEach(x=>x.oninput=()=>{v[x.dataset.field]=x.value;save()});
 setup('完成提案',()=>{if(fields.some((x,i)=>!v[i]?.trim()))return feedback('請填寫四個欄位，讓夥伴看得懂你的構想。');finish(m)},'<button id="export" class="light">下載文字檔</button>');
 $('#export').onclick=()=>{let url=URL.createObjectURL(new Blob(['2035 雲島提案｜'+paths[v.k]+'\n\n'+fields.map((x,i)=>x+'\n'+(v[i]||'')).join('\n\n')],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='Skycode-2035.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
}
function daily(){
 let today=day(),done=state.daily.includes(today);
 // Don't give first-time players advanced quizzes before the early islands.
 let pool=missions.filter(m=>m.type==='quiz'&&(passed(m)||state.wrong[m.id]||['1-6','2-4','2-5'].includes(m.id)));
 if(!state.practice||state.practice.date!==today||!state.practice.ids.every(([id,k])=>pool.some(m=>m.id===id&&m.qs[k]))){
  let seed=Math.floor(Date.now()/86400000);
  let shift=seed%pool.length;
  let ids=[...pool.slice(shift),...pool.slice(0,shift)].sort((a,b)=>(!!state.wrong[b.id])-(!!state.wrong[a.id])||(+passed(b))-(+passed(a))).slice(0,3).map((m,i)=>[m.id,(seed+i)%m.qs.length]);
  state.practice={date:today,ids};save()
 }
 let batch=state.practice.ids.map(([id,k])=>[all.find(m=>m.id===id),k]);
 openPage('每日挑戰',`已連續學習 ${streak()} 天　·　累計 ${state.dates.length} 天`,speech(done?'今天的星晶已經領取。可以再練一次，也可以休息，明天再出發！':'先看一個例子，再回答一題。今天只要完成一次，就有 15 顆星晶。')+`<div class="list">${batch.map(([x],i)=>`<div class="row"><b class="num">${i+1}</b>${x.tag}</div>`).join('')}</div><div class="actions">${btn('回到地圖','home','light')}${btn(done?'再練一次':'開始挑戰','practice')}</div>`);
}
function practice(){
 let batch=state.practice.ids.map(([id,k])=>[all.find(m=>m.id===id),k]);
 from='daily';launch({id:'今日複習',daily:true,title:'每日挑戰',tag:'觀念複習',desc:'選擇最合適的回答，答對之後看看原因。',why:'今天的三題完成了。下次遇到類似情境，試著先說出自己的理由。',type:'quiz',qs:batch.map(([x,k])=>x.qs[k]),ids:batch.map(([x])=>x.id),positions:batch.map(([,k])=>k),missed:new Set()})
}
function timed(){return !!state.attempt&&state.attempt.until>Date.now()}
function runClock(){
 if(!timed())return;
 function update(){
  if(!timed())return examPage();let sec=Math.ceil((state.attempt.until-Date.now())/1000);
  if($('#timer'))$('#timer').textContent=`限時練習　剩餘 ${Math.floor(sec/60)} 分 ${sec%60} 秒　·　通過 ${Object.keys(state.attempt.scores).length} / 3`
 }clock=setInterval(update,1000);update()
}
function examPage(){
 from='exam';let a=state.attempt;
 openPage('三題程式實作','APCS 中高級方向　·　自編練習',`<div class="stack"><div class="box">${a?`<b id="timer">上次限時練習已結束，通過 ${Object.keys(a.scores).length} / 3</b><br>`:''}練習模式可看解法。限時模式共 120 分鐘，從空白程式開始，期間關閉提示與參考解法。離開頁面也會計時。<br><small>下列勾號代表歷來通過。限時紀錄獨立計算。這裡只檢查測資，並非官方成績或能力認證。</small></div>${exam.map(row).join('')}${timed()?'':`<details><summary>開始新的限時練習</summary><p>這會清空三題現有的程式草稿，並重新計時。主線進度會保留。</p>${btn('確認開始 120 分鐘','startExam')}</details>`}</div><div class="actions">${btn('航行日誌','journal','light')}</div>`);
 runClock()
}
function navigate(g){
 if(!g)return;
 if(g.startsWith('replay-'))return readNovel(g.slice(7),logbook,true);
 if(g==='prologue')return openFirst(true);
 if(g==='rewrite'&&letterCount()===5){state.novel.offset.end=3;return readNovel('end',logbook)}
 if(g==='resumeOld'){state.novel.recap=false;state.novel.seen.dawn=true;save();return storyHome()}
 if(g.startsWith('drill-'))return recall(g.slice(6));
 if(g.startsWith('random'))return flight(+g.slice(-1));
 if(g.startsWith('isle'))return island(+g.slice(4));
 if(g.startsWith('cat'))return journal(g.slice(3));
 if(g.startsWith('toggle')){let k=g.slice(6);state[k]=!state[k];save();mapView();return settings()}
 if(g==='hint')return $('#askPip')?.click();
 if(g==='startExam'){
  for(let m of exam)delete state.draft[m.id];state.attempt={until:Date.now()+7200000,scores:{}};save();return launch(exam[0])
 }
 if(g.startsWith('teach'))return learn(all.find(x=>x.id===g.slice(5)));
 if(g.startsWith('build'))return assemble(all.find(x=>x.id===g.slice(5)));
 if(g.startsWith('walk-'))return sceneSteps(missions.find(m=>m.id===g.slice(5)));
 if(g.startsWith('letter'))return letterPage(Number(g.slice(6)));
 if(g.startsWith('own')){
  const m=all.find(x=>x.id===g.slice(3));
  if(m&&planes[m.id]){state.own??={};state.own[m.id]=true;save()}
  return launch(m,true)
 }
 if(g.startsWith('sail-'))return cruise(null,null,+g.slice(5));
 if(g.startsWith('fault-'))return faultHunt(g.slice(6));
 const funcs={drop:()=>mailDrop(),resumeDrop:()=>mailDrop(true),drills:drillMenu,mail:nightDesk,dock:paintShop,dispatch:()=>dispatchPage(),relay:()=>relayPage(),signal:signalIntro,ridge:ridgeGame,ridgeCode,finalPost:lastPost,tune:tuneRadio,cases:faultBoard,books:bookshelf,charts:chartRoom,logbook,twins:compareLab,slope:()=>slopeLab(),welcome:()=>!state.novel.seen.dawn&&!state.welcomed?openFirst():welcome(true),hangar,ride:()=>cruise(),deck,labs:laboratory,compare:searchLab,skills:workshop,arcade,journal,settings,help:guide,collection,daily,practice,exam:examPage,home,lab:()=>{from='';launch(course[3][2])},start:storyHome};
 if(funcs[g])funcs[g]();else launch(all.find(m=>m.id===g))
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el||el.disabled)return;if(!['go','train'].includes(el.id))sound();
 if(el.dataset.isle!==undefined)return island(+el.dataset.isle);
 navigate(el.dataset.go||el.dataset.id)
});
window.addEventListener('resize',()=>centre(current().i));
mapView(true);
// Direct lesson link, including for players with a V3 save or skip preference.
function openWebLesson(){from='isle1';storyPage(course[1][0])}
function enterDemo(){
 const entry=({'#drop':()=>mailDrop(),'#mail':nightDesk,'#dock':paintShop,'#print':()=>dispatchPage(),'#network':()=>relayPage(),'#signals':signalIntro,'#ridge':ridgeGame,'#dp':ridgeCode,'#drills':drillMenu,'#web':openWebLesson,'#code':chartRoom,'#detective':faultBoard,'#fly':()=>cruise(),'#flight':bookshelf,'#ai':compareLab,'#story':()=>openFirst(state.novel.seen.dawn===true),'#chapters':logbook,'#radio':tuneRadio,'#learn':()=>welcome(true),'#slope':()=>slopeLab(),'#try':()=>sceneSteps(course[0][1])})[window.location?.hash];
 if(!entry)return false;
 basicTour=false;from='';entry();return true
}
window.addEventListener('hashchange',()=>{if(!enterDemo())home()});
if(!enterDemo())novelEntry();
