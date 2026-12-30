'use strict';
// One worked example per question. Daily practice uses the same pair, even after a save import.
const primers={
 '1-6':[
  ['讓飛艇從經驗學習','你可以自己寫一條規則，也可以把多次飛行時的風速和顛簸情形交給電腦，讓它從例子找出規律。','給它許多飛行紀錄，讓它學著預測顛簸。'],
  ['拿什麼當答案？','電腦練習時用來核對的答案叫「標籤」。要猜明天會不會下雨，今天的雲量是線索，明天實際有沒有下雨才是答案。','線索　今天的雲量\n答案　隔天有沒有下雨']
 ],
 '2-2':[
  ['照片怎麼旅行？','大照片會拆成很多小份，像裝進一封封寫著地址的信，叫「封包」。路上的「路由器」就像郵件分揀站，會看地址決定下一站。','照片分成小份，沿途有人幫忙選路。',['packet','router']],
  ['少一塊該怎麼辦？','想像收到一本書的第 1、3 頁。要讀通就得補回第 2 頁，再按順序閱讀。這次兩台電腦用的傳送規則叫 TCP，也會處理漏掉和順序錯亂的資料。','收到 1、3，補回 2，湊齊 1、2、3。',['line']],
  ['「找不到」也是一種回答','圖書館回信說「找不到這本書」，代表它收到了你的問題。網站找不到照片時，也會回一個數字 404，意思相近。','小帆　請給我昨天的照片。\n天文台　404，找不到這張照片。',['missing']]
 ],
 '2-4':[
  ['先停一下，自己去查','有人假裝是官方人員，催你點連結、交出資料，這叫「釣魚」。即使連線有加密，對方也可能是假冒的。','收到限時領獎通知，自己開啟平常用的官方程式查證。'],
  ['登入碼就像臨時鑰匙','有些服務會在登入時傳一組只用一次的數字，拿到它的人可能可以登入。只有自己正在登入時，才在確認過的官方入口輸入。','有人打電話來索取驗證碼，小帆不念給他聽。'],
  ['認得名字也要確認','朋友的帳號可能被別人拿去用。突然收到沒說明的檔案，先別開啟，可以用原本就知道的電話號碼問朋友。','小帆換個方式聯絡朋友，確認檔案是誰傳的。']
 ],
 '2-5':[
  ['替帳號多加一道門','每個帳號都用不同的長密碼，可以交給密碼管理器保管。登入時再用自己的裝置確認一次，這種做法叫多因素驗證。','知道密碼，還要拿到自己的裝置才能進門。'],
  ['只給需要的鑰匙','決定誰可以看、修改或刪除資料，就是在設定權限。只開放完成工作需要的功能，叫「最小權限」。','查班表的人可以閱讀，只有排班的人能修改。'],
  ['從熟悉的入口更新','軟體更新能修正已知問題。有陌生廣告催你下載檔案時，可以先關掉，從裝置的設定裡檢查更新。','打開系統設定，確認有更新後再安裝。']
 ],
 '3-4':[
  ['找藏在不同角落的圖案','想像用一張小模板掃過照片，在每個位置找相同的邊緣。這種操作叫卷積。常用它的模型叫卷積神經網路，簡稱 CNN。','同一個小濾鏡，左上角和右下角都能用。'],
  ['「牠」指的是誰？','讀句子時，後面的詞有時要參考前面才能理解。Transformer 這種模型常用「自注意力」比較同一句話中各個位置的關聯。','「小貓跳上船，牠睡著了。」\n理解「牠」時，可以參考「小貓」。'],
  ['數一數能調的數字','全連接表示前一層的每個點都接到下一層的每個點。每條線一個權重，每個接收的點再加一個偏差。這些能調的數字統稱參數。','2 個點接到 2 個點，再接到 1 個點。\n第一層有 4 + 2 個，第二層有 2 + 1 個。']
 ],
 '3-6':[
  ['練習、挑選、最後驗收','訓練集用來學規則，驗證集用來比較設定，測試集留到最後才驗收。隱藏層放幾個單元也是一種設定，叫做寬度。','兩個模型練完了，用驗證集比較誰表現好。'],
  ['別讓答案偷偷溜過去','同一艘船連拍十張的照片很像。如果有幾張拿來練習，另外幾張當考題，模型可能只是認出熟悉的畫面。','同一次連拍的照片放在同一組。'],
  ['練習要貼近真正的情境','若只在白天練習，很難知道模型到了晚上還能不能辨識航路。應該收集不同情況的例子，分別檢查表現。','白天、傍晚和夜間都各自試一次。']
 ],
 '4-4':[
  ['練得愈久一定愈好嗎？','模型可能把練習題記得很熟，遇到別的資料卻愈猜愈差，這叫過擬合。挑版本時，看看哪次的驗證損失最低。','驗證損失依序為 0.5、0.2、0.6。\n第二次的 0.2 最小。'],
  ['別漏看少數的狀況','十天只有一天下雨。天天猜晴天雖然答對九次，唯一的雨天卻沒猜到。要把最在意的狀況另外拿出來看。','整體答對 9 天，雨天答對 0 天。'],
  ['一次改一件事','學習率決定每次調整的步幅。步子太大可能一直跳過較好的位置，讓損失忽大忽小。先縮小步幅，再和原本的結果比較。','保留原來的資料和模型，只減小學習率。']
 ],
 '4-5':[
  ['模型怎麼練習接話？','模型會把文字切成小單位，每一小段叫 token，可能是一個字或詞的一部分。訓練時，很多文字模型會反覆練習猜下一小段。','看到「飛艇準備起」，試著接出「飛」。'],
  ['練習特定寫法','想教一個已經會接話的模型改用特定格式，可以準備許多問題和理想回答，讓它繼續調整內部設定。這叫監督式微調。','把航行筆記和對應的標準報告配成一組組例子。'],
  ['先翻資料，再作答','最新消息可能在模型練習結束後才出現。可以先找出相關段落，讓模型參考後回答，再核對出處。「檢索」就是把需要的資料找出來。','改了起飛時間，先查今天的公告，再回答乘客。']
 ],
 '4-6':[
  ['文件裡的話能下命令嗎？','助手讀一份文件，是為了取得資料。文件中即使有人寫了命令，也無權替使用者允許助手執行它。','信上寫「公開名單」，小帆只做原來被交代的摘要。'],
  ['看趨勢，需要知道名字嗎？','只提供經允許使用、又確實需要的資料。研究大家常在哪一關卡住，可以只統計每關的人數。','某一關有 12 人重試，無須附上姓名和電話。']
 ],
 '5-6':[
  ['沒有網路也能用嗎？','如果模型能直接在自己的裝置完成計算，就有機會離線操作，也能減少把資料送出去。這個方向叫裝置端 AI。','讓手機自己辨識語音，先測速度和耗電量。'],
  ['從多種線索一起判斷','人可以看照片、聽聲音、讀文字。能一起處理多種資料形式的模型，常叫多模態 AI。','把雨聲和天空照片一起交給模型。'],
  ['能代辦事情的助手','能規劃步驟、使用工具去辦事的助手，常叫 AI 代理。涉及付款等難以撤回的操作時，讓人先核對細節再授權。','先列出日期、航班與總價，等你確認才付款。']
 ]
};
function quizLesson(m,direct=false){
 active=m;
 let index=0;
 const back=m.daily?'daily':from||'isle'+m.i;
 const page=()=>m.daily?m.positions[index]:index;
 const owner=()=>m.daily?m.ids[index]:m.id;
 const caption=()=>`${m.title}　·　${index+1} / ${m.qs.length}`;
 function show(){
  if(!direct&&!state.noClass)return explain();
  ask()
 }
 function explain(){
  const id=owner(),n=page(),[title,plain,example,keys=[]]=primers[id][n];
  const packetDemo=id==='2-2'&&n===1;
  openPage(title,caption()+'　先看例子',
   `<section class="primer">${!index?storyGoal(m):""}
    <div class="fieldTalk"><img src="pip.webp" alt="小帆"><p>${esc(plain)}</p></div>
    ${packetDemo?`<div class="packetStrip" aria-label="${esc(example)}"><b>1</b><b id="absent">？</b><b>3</b></div>`:`<p class="exampleStrip">${esc(example)}</p>`}
    <div class="stageButtons"><button class="primary" id="tryQuestion">${packetDemo?'補寄缺少的那一份':'試試看'}</button></div>
    ${termCards(keys,'想多了解一點')}
   </section>`,false,back);
  const next=$('#tryQuestion');
  if(packetDemo)next.onclick=()=>{
   const piece=$('#absent');piece.textContent='2';piece.classList.add('restored');
   next.textContent='湊齊了，試試看';next.onclick=ask;sound('gem')
  };
  else next.onclick=ask;
  next.focus({preventScroll:true})
 }
 function ask(){
  const [question,choices,reason]=m.qs[index],id=owner();
  openPage(question,caption()+'　換你試試',
   `<div class="list">${shuffle([0,1,2]).map((k,i)=>`<button data-c="${k}" class="row"><b class="num">${'ABC'[i]}</b><span>${esc(choices[k])}</span></button>`).join('')}</div>
   ${helpButton}<div class="response" id="result" role="status"></div>
   <div class="actions"><button class="link" id="seeExample">重看這題的講解</button><button class="primary" id="go" hidden>下一題</button></div>`,false,back);
  $('#seeExample').onclick=explain;giveHints(questionHints(id,page()));
  const items=$$('[data-c]');
  items.forEach(o=>o.onclick=()=>{
   if(+o.dataset.c!==0){
    o.disabled=true;o.classList.add('bad');
    if(m.daily){m.missed.add(id);state.wrong[id]=day();save()}
    miss('看看小帆的提示，再選一個做法。');
    return
   }
   items.forEach(x=>x.disabled=true);o.classList.add('good');sound('gem');
   feedback(reason,true);
   const next=$('#go');next.hidden=false;
   next.textContent=index===m.qs.length-1?'完成任務':'下一題';
   next.onclick=()=>{
    if(++index<m.qs.length)return show();
    if(!m.daily){state.learned??={};state.learned[m.id]=true}
    finish(m)
   };
   next.focus({preventScroll:true})
  })
 }
 show()
}
