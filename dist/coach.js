'use strict';
// After a mistake ask for a fresh, generated outcome. A successful prediction
// clears only this item. Coding credit still requires real program submission.
const berthCards={
 '1-2':['每份與固定費用','每封信要 2 張郵票，整袋再貼 3 張。先乘封數，整袋只加一次。',n=>[`一袋 ${n} 封信，總共要幾張？`,2*n+3,`${n} × 2 + 3`]],
 '1-3':['檢查邊界','只要「至少」就包含門檻本身。符合請填 1，不符合填 0。',n=>[`電量至少 ${n} 點才能出發。現有 ${n-n%2} 點，能出發嗎？填 1 或 0。`,1-n%2,`${n-n%2} >= ${n}`]],
 '1-5':['累加前先篩選','從 0 開始，符合條件就加進舊的總和。',n=>[`只收至少 ${n} 點的電池。手上有 ${n-1}、${n}、${n+2} 點，各一顆，能收幾點？`,2*n+2,`${n} + ${n+2}`]],
 '2-3':['位置與抵達順序','編號 0 是第一格。先照編號放好，再讀指定位置。',n=>[`依序收到「2 號放 ${n}、0 號放 ${n+3}、1 號放 ${n+1}」。第 ${n%3+1} 格的數字是？`,[n+3,n+1,n][n%3],`位置 0、1、2 依序是 ${n+3}、${n+1}、${n}`]],
 '2-6':['相同最大值','由左到右掃描，遇到更大值才更新位置。位置從 0 開始。',n=>{const b=n%2?[n-1,n,n]:[n,n-1,n];return [`資料 ${b.join('、')}，最大值第一次出現在哪個位置？`,n%2,'相同的最大值不更新，保留先看到的位置。']}],
 '3-2':['小於零的訊號','先算出原始訊號，再跟 0 取較大的值。',n=>[`訊號是 ${n} − 6，經過這道門後是多少？`,Math.max(n-6,0),`max(0, ${n} − 6)`]],
 '3-5':['預測正確率','先數答對幾次，再除以總次數。換成百分比，最後才捨去小數。',n=>[`10 筆裡猜錯 ${n} 筆，正確率是百分之幾？只填數字。`,(10-n)*10,`(10 − ${n}) ÷ 10 × 100`]],
 '4-2':['更新方向','新位置等於原位置減去「步幅乘梯度」。負的梯度會讓位置增加。',n=>[`從 ${n} 出發，步幅是 2，梯度是 −3。下一個位置？`,n+6,`${n} − 2 × (−3)`]],
 '5-1':['後進先出','堆疊就像一疊盤子，從上面放，也從上面拿。',n=>[`依序放進 ${n}、${n+2}、${n+4}。拿走一個，現在最上面是？`,n+2,`先取走 ${n+4}`]],
 '5-2':['先進先出','佇列像排隊，先到的人先離開。',n=>[`${n}、${n+3}、${n+1} 依序排隊。第一人離開，再排入 ${n+2}。隊首是誰？`,n+3,`隊伍順序是 ${n+3}、${n+1}、${n+2}`]],
 '5-3':['找第一個符合的位置','從 0 編號，遇到相同的目標還要往左檢查。',n=>{const b=[n-2,...(n%2?[n-1]:[]),n,n,n+1];return [`${b.join('、')} 裡，第一個至少 ${n} 的位置？`,b.indexOf(n),'數一數，比目標小的有幾個']}],
 '5-4':['最深的一條路','空樹高度是 0。父節點的高度是較高子樹再加一層。',n=>[`左右子樹高度分別是 ${n} 和 ${n+2}，整棵樹有幾層？`,n+3,`max(${n}, ${n+2}) + 1`]],
 '5-5':['走過就做記號','只能上下左右走。從起點算起，每一個能到的位置只算一次。',n=>[`一條走廊「${'·'.repeat(n)}牆··」。從最左邊的點出發，含起點能到幾個點？`,n,'直到第一面牆停止，回頭時不要重複計算。']]
};
function tagRetry(id){
 const name=id?.startsWith('V')?id.slice(1):id;
 if(berthCards[name]){state.night.review[name]=1;save()}
}
function berthSuggest(){
 const id=Object.keys(berthCards).find(k=>state.night.review[k]===1);
 if(!id)return '';
 return `<button class="row recommendation" data-go="drill-${id}"><b class="num">${pixel('bolt')}</b><span>換個例子再試一次<small>${berthCards[id][0]}　·　只填一個數字</small></span>練習</button>`
}
function drillMenu(){
 const ids=Object.keys(berthCards),n=state.night;
 postalPage('回航練習','預測結果　·　'+ids.filter(id=>n.review[id]===2).length+' / 13',
  speech('先用一個小問題確認自己想通了，再回去寫程式。標著「再試一次」的是上次卡住的觀念。')+
  `<div class="list">${ids.sort((a,b)=>Number(n.review[b]===1)-Number(n.review[a]===1)).map(id=>`<button class="row" data-go="drill-${id}"><b class="num">${id}</b><span>${berthCards[id][0]}</span><small>${['練習','再試一次','答對過'][n.review[id]||0]}</small></button>`).join('')}</div>`,'journal')
}
function recall(id,previous){
 if(!berthCards[id])return drillMenu();
 const [title,intro,make]=berthCards[id],n=previous===undefined?rand(7)+3:3+(previous-3+1+rand(6))%7;
 const [ask,answer,reason]=make(n);
 postalPage(title,'回航練習　·　'+id,`<div class="paperSlip"><b>想一想</b><p>${intro}</p></div>
 <form id="recallForm"><label for="recallAnswer">${ask}</label><div class="calcLine"><input id="recallAnswer" type="text" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="輸入數字"><button class="primary" id="submitRecall">驗證</button></div></form>
 <p id="recallNote" role="status"></p><div id="recallEnd" class="postCTA"></div>
 <div class="learnerNav">${btn('看逐步推演','walk-'+id,'link')}${btn('其他練習','drills','link')}</div>`,'drills');
 const note=$('#recallNote'),input=$('#recallAnswer');
 $('#recallForm').onsubmit=e=>{
  e.preventDefault();const v=input.value.normalize('NFKC').trim();
  if(!/^\d+$/.test(v)){note.textContent='只需要填一個整數。';return}
  if(Number(v)!==answer){
   tagRetry(id);note.className='dispatchMiss';note.textContent='先把這步寫在紙上，再算一次。'+reason;sound('bad');return
  }
  state.night.review[id]=2;save();sound('gem');input.disabled=true;$('#submitRecall').disabled=true;
  note.className='delivery';note.textContent='答對了！'+reason.replace(/。$/,'')+'。答案是 '+answer+'。換個數字還會嗎？';
  $('#recallEnd').innerHTML=`<button id="otherRecall" class="light">換一題</button>${btn('回去寫程式','own'+id)}`;
  $('#otherRecall').onclick=()=>recall(id,n)
 }
}

// Keep the wording next to the actual code. Never treat quoted text as an operator.
const glosses={
 'print':'把括號內的結果印在畫面上。print("雨") 只會印出雨這個字。',
 'input':'拿下一行輸入，拿到的是文字。遊戲會幫你送進測試資料。',
 'int':'將整數文字轉為能計算的整數，例如 int("12") 得到 12。',
 '=':'先算右邊，再把結果存到左邊的名字。n = 3 讓 n 暫時記住 3。',
 '==':'比較兩邊是否相等。例如 2 == 3 的結果是 False（不成立）。',
 '!=':'比較兩邊是否不同。2 != 3 的結果是 True（成立）。',
 '>=':'大於或等於，剛好相同也算。例如 5 >= 5 成立。',
 '<=':'小於或等於，剛好相同也算。例如 5 <= 5 成立。',
 '>':'嚴格大於，兩邊相等時不成立。','<':'嚴格小於，兩邊相等時不成立。',
 '+':'數字相加，或把兩段文字接在一起。','-':'減法或負號，例如 5 - 2 得到 3。',
 '*':'乘法，例如 3 * 4 得到 12。文字乘整數會重複，例如 "a" * 2 變成 "aa"。',
 '**':'次方。2 ** 3 表示 2 × 2 × 2。','/':'除法，例如 7 / 2 得到 3.5。',
 '//':'除完向下取整，例如 7 // 2 得到 3。','%':'求餘數，例如 7 % 2 得到 1。',
 '+=':'加進原本的值。x += 2 和 x = x + 2 在這道數字練習的效果相同。',
 '()':'函式名字後面用小括號包要交給它的資料。空括號代表這次不用交資料。在算式裡也能用括號指定先算的部分。',
 '[]':'可以裝成一個串列，也能依位置取值。a[0] 取出第一個。',
 '"…"':'一對引號包住一段文字。字串裡的符號也會被當成文字。',
 ':':'在條件、迴圈或函式的開頭用冒號收尾，後面的動作要縮排。切片裡的冒號則用來指定一段範圍。',
 'if':'如果條件成立，就執行下方縮排的那一組動作。',
 'else':'前面的條件都不成立時，才來執行這一組。',
 'for':'從一組資料中依序取值，每取一個，就做一次下面的動作。',
 'range':'建立一串整數，終點不包含在內。range(3) 會依序給 0、1、2。',
 'in':'在 for 裡表示從哪一組資料取值。單獨用時能檢查一個值有沒有在裡面。',
 'while':'每次先檢查條件，只要成立就再做一輪。記得讓條件有機會變成不成立。',
 'not':'把成立和不成立互換。','and':'兩邊都成立，整個條件才成立。','or':'只要至少一邊成立，整個條件就成立。',
 'split':'把文字切成幾段。沒有指定分隔符時，依空白切開。',
 'list':'把資料依序收成一個串列。','len':'數一數裡面有幾個元素。len([5, 9]) 是 2。',
 'append':'把一個新元素加到串列尾端。','pop':'拿走並回傳一個元素。沒有指定位置時會拿最後一個。',
 'map':'把同一個函式套到每個項目。例如 map(int, …) 逐個轉成整數。',
 'sorted':'產生新的已排序串列。','max':'拿出最大值。','min':'拿出最小值。',
 'def':'替一組可重用的動作取名字，建立自己的函式。','return':'把結果交還給呼叫函式的地方，結束這次呼叫。',
 'None':'代表目前沒有值。','right':'遊戲提供的指令。飛艇往右飛括號裡指定的格數。',
 'up':'遊戲提供的指令。飛艇向上飛括號裡指定的格數。'
};
function glossKeys(code){
 const keys=new Set();
 for(const line of code.split('\n')){
  for(const token of line.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#.*|[a-zA-Z_]\w*|>=|<=|==|!=|\+=|\/\/|\*\*|[+\-*\/%=><:\[(]/g)||[]){
   if(token.startsWith('#'))break;
   const key=token==='('?'()':token==='['?'[]':/^["']/.test(token)?'"…"':token;
   if(Object.hasOwn(glosses,key))keys.add(key)
  }
 }
 return [...keys]
}
function codeWords(code){
 const words=glossKeys(code);if(!words.length)return '';
 return `<details class="codeWords"><summary>看不懂符號？點開逐字看</summary><div>${words.map(w=>`<button class="wordChip" data-word="${esc(w)}">${esc(w)}</button>`).join('')}</div><p class="glossHere" role="status">選上面的字，看看它做了什麼。</p></details>`
}
function wireWords(){
 $$('[data-word]').forEach(b=>b.onclick=()=>{
  const panel=b.closest('.codeWords');
  for(const el of panel.querySelectorAll('button'))el.setAttribute('aria-pressed',String(b===el));
  panel.querySelector('.glossHere').textContent=glosses[b.dataset.word]
 })
}
function firstHint(m,at){
 const h={
  F01:['找一個把格數夾在左右括號中間的寫法。','先把 # 開頭的整行遮起來，再數向上的格數。'],
  '1-2':['找出引號裡的文字。引號本身會被印出來嗎？','先圈出要相乘的兩個數，再看還要加什麼。','先用第一行的數字代替第二行的 n。','這次只有讀進資料，有經過 int 嗎？','從最裡面的括號讀起。交給乘號的是文字還是整數？'],
  '1-3':['把左邊和右邊的值放在一起。剛好相等時，條件有包含嗎？','先決定 if 是否成立，再只讀那一組縮排行。'],
  F02:['列出從零開始、還沒到終點的所有數字。','哪些行有縮排？每一輪會執行幾次 up？'],
  '1-5':['每次加完都把新的 total 寫在紙上。','框出符合門檻的數，只把它們加入總和。'],
  '1-4':['用手指一次點一個動作。做完一組，飛艇經過了幾格？'],
  '1-7':['將電量放到數線上，看看它在門檻的哪一邊。'],
  '2-3':['第一格的編號是 0。把每個位置寫在每個值的下方。','先找空白，把它兩邊的字分別放進兩個名字。'],
  F03:['把第一行記住的字母，拿去跟引號裡的字母比較。','先遮住所有方向字母，找最小的序號。','誰負責把指令排好？把那段拿掉後，還有誰會改變順序？'],
  F04:['arrived 是「到了嗎」，前面加上 not 就把答案反過來。','比較兩盞燈，有沒有哪一盞沒亮？'],
  '2-6':['在三個數字底下依序標出 0、1、2。','先只讀第一組方括號，抽出那一列再選欄。'],
  '2-7':['通行證上有兩格。哪一格還沒蓋章？'],
  '3-1':['先算完兩個乘法，最後再扣掉固定的兩點。'],
  '3-2':['在數線標出兩個數。哪個在右邊？'],
  F05:['把兩倍的 x 算出來，先別管最外面的 max。'],
  '3-5':['把兩排數字對齊，逐列畫圈或打叉。'],
  F06:['找到呼叫 twice 的那一行。這次送進函式的 x 是多少？'],
  '3-7':['先算括號裡的乘法和減法。題目有包含「等於」嗎？'],
  '4-2':['注意乘號前面的減號。這一步要往哪一邊移動？'],
  '4-3':['每一個 1 都代表一盞亮燈。數一數亮了幾盞。'],
  F07:['在 0 到 1 之間找到正中央，再把預測值標上去。'],
  LAB2:['先看真實天氣。這時候原本應不應該響？'],
  F08:['只看故障指示燈。光這一個理由，夠不夠讓我們改道？'],
  '4-7':['找找看，這次有沒有拿正確答案回頭修改模型？'],
  '5-1':['先在紙上畫出加完 C 的一疊盤子。最後一個放在哪裡？'],
  '5-2':['把 head 當作指著隊首的手指。位置從 0 編號。'],
  '5-3':['中間這個值還不夠大。它左邊有可能更大嗎？'],
  '5-4':['找出哪一行會直接給答案，不需要再叫一次 steps。'],
  '5-5':['站在 B 往回看。怎麼知道 A 是剛才來過的地方？'],
  F09:['先在紙上畫一支往右的箭頭。怎麼回到箭尾？'],
  F10:['排隊的時候，新來的人應站在哪裡？'],
  '5-7':['想想看，做兩次實驗之後，哪個答案能拿來直接比較？'],
  '5-8':['觀察小於符號的旁邊，還多了什麼符號？']
 };
 return h[m.id]?.[at]||berthCards[m.id]?.[1]||'先讀例子，遮住還沒執行的部分，逐步追蹤每個動作。'
}
