// A counterexample makes the hidden assumption in a broken strategy observable.
const reasoning={
 '1-2':['把故事變成算式','先把一直都在的能量和每轉才產生的能量分開。變數 n 是可以更換的輸入。','若有人寫成 3 * n，哪個測試能最直接把每轉的能量消掉，只留下固定值？',['0 轉','1 轉','3 轉'],'0 轉時發電量是 0，電池裡仍有 2。把一個因素設為零，就能單獨檢查另一個因素。'],
 '1-3':['找出規則改變的位置','把所有可能電量分成兩群。兩群的交界最容易寫錯。','若程式寫成 energy > 60，哪一筆會讓它和題意給出不同答案？',['60','59','61'],'59 和 61 都分不出兩個條件的差別。60 才能檢查「至少」是否包含相等。'],
 '1-5':['每次迴圈都要維持的事','處理完前 i 箱，total 應等於這 i 箱中所有合格電池的總和。這叫做迴圈不變量。','新手把 total = 0 放到迴圈內。哪一批電池會看出問題？',['6、8','1、8','2、3'],'例如 6、8 應得到 14，重設後只剩 8。檢查每一輪結束時 total 的意義。'],
 '2-3':['資料放哪裡，才容易取回？','到達次序和原始次序不同。把序號當位置，就能直接定位。','有人直接照收到的次序串接。哪組能揭露錯誤？',['1 B，0 A','0 A，1 B','0 A'],'正確答案為 AB。到達次序是 BA。改變輸入順序而保留相同內容，是好用的測試方式。'],
 '2-6':['分開處理值與位置','掃描時要同時記住目前最大值、它的列與欄。平手時是否覆寫，也要由規格決定。','若每遇到大於或等於目前最大值就更新，哪一列會答錯？',['8 2 8','1 2 3','9 8 7'],'題意要第一次。遇到相等值就更新，會把索引從 0 改成 2。'],
 '3-2':['組合兩個小函式','前半段把兩個輸入轉成分數，後半段用 ReLU 截去負值。分別測試兩段。','如果有人忘了 ReLU，哪一組 (x,y) 會暴露錯誤？',['(0, 1)','(1, 1)','(3, 1)'],'當分數是 −2 時，ReLU 要輸出 0。只測非負值無法發現這個錯誤。'],
 '3-5':['先計數，再轉換單位','先算答對幾個，再把比例轉成整數百分比。整數除法會捨去小數。','如果先算 hits // n 再乘 100，哪種情況會不正確？',['3 題對 2 題','3 題全對','3 題全錯'],'2 // 3 已經變成 0，後面再乘 100 也救不回丟掉的精度。'],
 '4-2':['把比例化成整數問題','輸出是新權重的 100 倍。將等式乘以 100，可在整數範圍內計算。','若只考慮正梯度，哪個測試能檢查負梯度時權重應增加？',['w=2，g=−3，k=10','w=2，g=3，k=10','w=2，g=0，k=10'],'減去負的更新量，結果從 200 變成 230。測正、零、負是常用的分組方式。'],
 '5-1':['讓資料結構符合操作','撤銷需要取回最近加入的字母。堆疊的頂端正好保存最近的選擇。','若誤刪最早輸入的字母，哪組測試能抓出錯誤？',['ab#','a#','aa#'],'ab# 應留下 a。兩個不同的字母才能分清從哪一端刪除。'],
 '5-2':['分清順序與成本','先到先服務。用 head 表示尚未處理的第一筆，能讓讀取位置前進，減少搬動資料。','若飛艇總是最後抵達的先走，哪組測試能看出問題？',['7 8 0','0 7 0','7 0 8 0'],'兩艘不同的飛艇要同時等候，才看得出堆疊和佇列的差異。'],
 '5-3':['證明範圍一定縮小','lo 左邊都小於目標，hi 起都不小於目標。每次比較都要縮小尚未決定的區間。','若 a[mid] < t 時只寫 lo = mid，哪種情況會卡住？',['a=[4]，t=5','a=[4]，t=4','a=[4]，t=3'],'lo=0、hi=1 時 mid 也是 0。若保留這個已知太小的值，就會無限重複。'],
 '5-4':['把大問題交給同一個函式','假設左右子樹都能回報高度，根只要選較高者再加一。空樹是讓遞迴停止的最小情形。','若誤把兩棵子樹高度相加再加 1，哪棵樹會答錯？',['根有兩個葉節點','只有根','根只接一個葉節點'],'兩個葉節點各高 1，但它們不在同一條向下的路徑上。樹高是 2，節點數才是 3。'],
 '5-5':['防止重複探索','抵達一格後，先標記再探索鄰格。不管從哪裡走回來，都不會重算這一格。','若完全沒有標記走過的位置，哪個地圖會讓搜尋在相鄰格之間往返？',['..','.#','#.'],'兩格都能走時會互相拜訪。在展開鄰居之前記錄已訪問狀態，才能保證終止。']
};
function challengeHTML(m){
 const r=reasoning[m.id];if(!r)return '';
 return `<section class="thinking"><small>解題思維</small><h3>${r[0]}</h3><p>${r[1]}</p><details><summary>測試設計挑戰 ${state.probes?.[m.id]?' · 已完成':''}</summary><p>${r[2]}</p><div class="list">${shuffle([0,1,2]).map(k=>`<button type="button" class="row" data-probe="${k}">${esc(r[3][k])}</button>`).join('')}</div><div id="probe-result" class="response" role="status"></div></details></section>`
}
function bindProbes(m){
 $$('[data-probe]').forEach(o=>o.onclick=()=>{
  let right=+o.dataset.probe===0;
  o.classList.add(right?'good':'bad');o.disabled=true;let log=$('#probe-result');
  log.textContent=right?reasoning[m.id][4]:'試著在紙上各跑一次題目的規則和錯誤版本，注意兩邊何時出現差別。';log.classList.toggle('ok',right);
  sound(right?'gem':'bad');
  if(right){state.probes??={};state.probes[m.id]=true;save();$$('[data-probe]').forEach(el=>el.disabled=true)}
 })
}
const drawCase=options=>options[Math.floor(Math.random()*options.length)];
const changes=[
 ['1-2','停機再啟動','讀入非負整數 n。風車停轉時沒有啟動費，產量為 0。轉動後每轉得 4 點，整次扣 1 點啟動費。印出實得能量。','把零和非零分開，再把兩部分的規則各自寫成算式。',['3','0','1','21'],()=>String(rand(200)),s=>s==='0'?0:4*Number(s)-1],
 ['1-3','限高區間','讀入整數高度 h。當 30 ≤ h < 80 時印出 GO，其他情形印出 WAIT。','兩個邊界的包含規則不同，請分別檢查。',['45','29','30','79','80'],()=>String(rand(100)),s=>+s>=30&&+s<80?'GO':'WAIT'],
 ['1-5','最長順風期','一行 1 到 60 個以空格分隔的風速值。連續大於或等於 5 的期間稱為順風期。印出最長順風期的長度。','記住目前連續長度和歷來最大長度。失去順風時只清空前者。',['5 6 0 8 7 5','1 0','5','5 5 1 6'],()=>numbers(9),s=>{let cur=0,high=0;for(let x of nums(s)){cur=x>=5?cur+1:0;high=Math.max(high,cur)}return high}],
 ['2-3','通訊去重','輸入一行大寫英文字母，移除相鄰的重複字元，每一段只留一個。印出結果。','連續重複的字元只保留一個。離開這一段後，相同字元仍能出現。',['AABBA','A','ZZZZ','ABC'],()=>letters('ABC'),s=>[...s].filter((c,i)=>s[i-1]!==c).join('')],
 ['2-6','平手的訊號','第一行 r 和 c（各 1 到 8），再輸入 r 列，每列 c 個整數。請印出最小值最後一次出現的列、欄索引，從 0 起算，逐列由左至右掃描。','更換比較方向，並且在相等時保留新位置。',['2 2\\n1 0\\n0 3','1 1\\n-4','1 3\\n-1 -2 -3'],()=>matrix(),s=>{let [r,c,...a]=nums(s),k=a.lastIndexOf(Math.min(...a));return Math.floor(k/c)+' '+k%c}],
 ['3-2','雙層能量閘','讀入一行整數 x 和 y。第一層產生兩個值 max(0,x−y) 與 max(0,y−x)，第二層將兩值相加。印出最終輸出。','兩個方向只會有一個正差。最後得到兩個數之差的絕對值。',['3 8','9 1','0 0','-1 -8'],()=>numbers(41,2,-20),s=>{let [a,b]=nums(s);return Math.abs(a-b)}],
 ['3-5','找出漏報','第一行是正確標籤，第二行是預測值。兩者為等長 01 字串。只有當標籤為 1、預測為 0 才算漏報。印出漏報數。','漏報與誤報方向相反，兩者不能一起計算。',['1101\\n0100','000\\n111','1\\n0','101\\n101'],()=>letters('01',12)+'\n'+letters('01',12),s=>{let [a,b]=s.split('\n');return [...a].filter((c,i)=>c==='1'&&b[i]==='0').length}],
 ['4-2','兩輪訓練','輸入一行四個整數 w、g1、g2、k。連續更新兩輪，兩輪的學習率都是 k/100，梯度依序為 g1、g2。印出最終權重的 100 倍。','第二輪從第一輪更新後的權重出發。',['2 3 -1 10','-1 0 0 1','1 -5 5 25'],()=>numbers(15,3,-7)+' '+(rand(50)+1),s=>{let [w,g,h,k]=nums(s);return w*100-(g+h)*k}],
 ['5-1','貨艙括號','非空字串只含 ( ) [ ]。檢查是否完全配對且巢狀正確。正確印 YES，否則印 NO。','右括號必須和堆疊頂端匹配。結束時堆疊應為空。',['([])','([)]','(((','()[]',')('],()=>drawCase(['([])','[()]','([','[[]]'])+drawCase(['()','[]','([)]',')']),s=>{let a=[];for(let c of s)if('(['.includes(c))a.push(c);else if(a.pop()!==(c===')'?'(': '['))return 'NO';return a.length?'NO':'YES'}],
 ['5-2','尖峰等候','輸入一行若干整數。正數代表加入一艘飛艇，0 代表讓等候最久的飛艇起飛，無人則忽略。印出同時等候的最大艘數。','只問長度，記錄當下數量就夠了。選資料結構時先想清楚必須保留哪些資訊。',['7 8 0 0 5','0 0','1 2 3 4'],()=>numbers(3),s=>{let a=0,b=0;for(let x of nums(s)){a=Math.max(0,a+(x?1:-1));b=Math.max(b,a)}return b}],
 ['5-3','最後的航標','第一行是非遞減的整數串列，第二行目標 t。印出最後一個小於或等於 t 的索引，從 0 開始。若不存在，印 −1。請試用二分搜尋。','可先找到第一個嚴格大於 t 的位置，再往前退一格。',['1 3 3 7\\n3','1 3\\n0','4 4\\n4'],()=>nums(numbers(10)).sort((a,b)=>a-b).join(' ')+'\n'+rand(11),s=>{let a=nums(s),t=a.pop();return a.findLastIndex(x=>x<=t)}],
 ['5-4','王城葉節點','第一行 n（1 到 50）。接著按節點順序輸入 n 行，各有左右孩子編號，−1 是空，保證為根在 0 的二元樹。輸出沒有任何孩子的節點數。','兩邊都空才算葉節點。也可以直接掃過每一筆輸入。',['3\\n1 2\\n-1 -1\\n-1 -1','1\\n-1 -1','3\\n1 -1\\n2 -1\\n-1 -1'],()=>{let n=1+rand(35);return [n,...Array.from({length:n},(_,i)=>[i*2+1,i*2+2].map(v=>v<n?v:-1).join(' '))].join('\n')},s=>s.split('\n').filter(x=>x==='-1 -1').length],
 ['5-5','斷聯群島','第一行 r、c（各 1 到 8）。接著 r 行，每行 c 個字元。相鄰的 . 組成一個群島，# 是海。只看上下左右，輸出群島數。','每遇到未走過的陸地就多一個群島，隨即走完並標記這整片陸地。',['2 3\\n.#.\\n..#','1 1\\n#','2 2\\n..\\n..','2 2\\n.#\\n#.'],()=>['6 6',...Array.from({length:6},()=>letters('.#.',6))].join('\n'),s=>{let a=s.split('\n').slice(1).map(x=>[...x]),n=0;function visit(i,j){if(a[i]?.[j]!=='.')return;a[i][j]='#';visit(i-1,j);visit(i+1,j);visit(i,j-1);visit(i,j+1)}a.forEach((r,i)=>r.forEach((c,j)=>{if(c==='.'){n++;visit(i,j)}}));return n}]
];
const rand=n=>Math.floor(Math.random()*n),nums=s=>s.trim().split(/\s+/).map(Number),numbers=(n,len=rand(25)+1,m=0)=>Array.from({length:len},()=>rand(n)+m).join(' '),letters=(alphabet,n=rand(23)+1)=>Array.from({length:n},()=>alphabet[rand(alphabet.length)]).join(''),matrix=()=>{let r=rand(7)+1,c=rand(7)+1;return [r+' '+c,...Array.from({length:r},()=>numbers(7,c,-3))].join('\n')};
const variations=changes.map(([id,title,desc,why,inputs,generate,expected])=>{
 let m=missions.find(x=>x.id===id);
 let build=()=>[...inputs.map(x=>x.replaceAll('\\n','\n')),...Array.from({length:6},generate)].map(s=>[s,String(expected(s))]);
 return {id:'V'+id,i:m.i,j:m.j,variant:true,type:'code',title,tag:'獨立實作',desc,why,start:'',tests:build(),build,original:m}
});
all.push(...variations);
function workshop(){
 from='skills';
 openPage('程式修練場','拆解、測試、除錯、獨立解題',speech('同一個觀念，改掉一條規則，你還能寫出來嗎？每題從空白開始，重開時會替換部分測資。')+`<div class="trio"><div class="box"><b>${count(missions.filter(x=>x.type==='code'))} / 13</b>主線實作</div><div class="box"><b>${Object.keys(state.probes||{}).length} / 13</b>測試設計</div><div class="box"><b>${count(variations)} / 13</b>獨立實作</div></div><p>左邊先找反例、逐行除錯，右邊從空白解題。寫完後，試著向小帆解釋，為什麼每一步都正確，資料多十倍時又會如何。</p><button class="row" data-go="ridgeCode" style="margin-bottom:12px"><span>黎明前的航線<small>動態規劃　·　${state.night.advanced?'已通過，可再練習':'用程式計算最少油費'}</small></span></button><button class="row selected" data-go="compare" style="margin-bottom:14px"><span>尋找失聯航標<small>動手比較逐一搜尋與二分搜尋，看看誰先找到目標。</small></span></button><div class="list">${variations.map(v=>`<div class="pair"><button class="row" data-id="${v.original.id}"><span>${v.original.id} ${v.original.title}<small>${state.probes?.[v.original.id]?'測試設計已完成':'練習找反例'}</small></span>${passed(v.original)?icon('check'):''}</button><button class="row ${passed(v)?'good':''}" data-id="${v.id}"><span>${v.title}<small>獨立實作</small></span>${passed(v)?icon('check'):icon('play')}</button></div>`).join('')}</div><div class="actions">${btn('航行日誌','journal','light')}${btn('三題限時挑戰','exam')}</div>`)
}
if(typeof module!=='undefined')module.exports=variations;
function consoleHTML(m){
 return `<div class="debug"><details id="debug"><summary>逐行追蹤與自訂測試</summary><small>先預測結果，再看變數如何改變。用最小的輸入找錯，換長一點的輸入比較步數。</small><label>自訂輸入<textarea id="stdin" rows="2" maxlength="3000" spellcheck="false">${esc(m.tests[0][0])}</textarea></label><label>預測輸出（可略）<input type="text" id="guess" maxlength="160" placeholder="你的程式現在會印出什麼？"></label><button id="walk" class="light">執行並追蹤</button><div id="report"></div></details></div>`
}
function bindConsole(m){
 const input=$('#stdin'),src=$('#src'),guess=$('#guess'),report=$('#report');
 const invalidate=()=>{report.innerHTML=''};
 input.oninput=invalidate;guess.oninput=invalidate;
 src.addEventListener('input',invalidate);$('#redo').addEventListener('click',invalidate);
 $('#walk').onclick=async()=>{
  let s=session,code=src.value,x=input.value,y=guess.value.trim();
  if(!code.trim())return feedback('請先寫幾行程式。');
  let buttons=[$('#go'),$('#sample'),$('#walk')];buttons.forEach(el=>el.disabled=true);
  let [r]=await execute(code,[x],true);if(session!==s)return;
  buttons.forEach(el=>el.disabled=false);
  if(src.value!==code||input.value!==x)return;
  feedback('');
  let frames=r.trace?.frames||[],len=frames.length,total=r.trace?.steps||0,lines=code.split('\n');
  report.innerHTML=`<div class="box">${r.error?'執行中斷':'實際輸出'}<pre>${esc(r.error||r.value||'（沒有輸出）')}</pre>${y&&!r.error?`<b>${y===r.value?'符合你的預測':'與預測不同，找找第一次出乎意料的地方。'}</b>`:''}</div>${len?`<div class="tracebox"><div class="line"><b id="stepno"></b><small>共 ${total} 步</small></div><input aria-label="追蹤步驟" id="seek" type="range" min="1" max="${len}" value="1"><div id="frame"></div><div class="line"><button id="prev" class="chip">上一步</button><button id="next" class="chip">下一步</button></div><small>顯示目前作用域，長值會截短。步數以執行敘述、分支判斷和進入迴圈次數計，僅供比較。${total>len?'本次只回放前 240 步。':''}</small></div>`:''}`;
  if(!len)return;
  let seek=$('#seek');
  function update(){
   let k=Number(seek.value)-1,frame=frames[k],old=Object.fromEntries(frames[k-1]?.vars||[]);
   $('#stepno').textContent='第 '+(k+1)+' 步 · 第 '+frame.line+' 行';
   $('#frame').innerHTML=`<pre class="dark">${esc(lines[frame.line-1])}</pre><small>${frame.depth?'函式深度 '+frame.depth+'　':''}${esc(frame.note)}</small><div class="vargrid">${frame.vars.map(([name,value])=>`<code class="${old[name]!==value?'changed':''}">${esc(name)} = ${esc(value)}</code>`).join('')||'<small>尚無區域變數</small>'}</div>${frame.output?`<pre>目前輸出　${esc(frame.output)}</pre>`:''}`;
   $('#prev').disabled=k===0;$('#next').disabled=k===len-1
  }
  seek.oninput=update;$('#prev').onclick=()=>{seek.value=+seek.value-1;update()};$('#next').onclick=()=>{seek.value=+seek.value+1;update()};update();report.scrollIntoView({block:'nearest'})
 }
}
function searchLab(){
 openPage('尋找失聯航標','演算法實驗　·　比較搜尋成本',speech('航標從 1 開始，依編號排好。兩個機器人都要找到同一座航標。先猜猜看，如果目標在最前面，誰比較快？')+
 `<div class="stack"><div class="pills">${[8,32,128,1024].map(n=>`<button data-size="${n}" class="${n===32?'active':''}">${n} 座</button>`).join('')}</div><label>目標編號　<b id="needle"></b><input id="which" type="range" min="1" max="32" value="29"></label><div id="cost"></div><div class="actions" style="margin-top:0"><button class="link" id="backtrack">從頭比較</button><button class="light" id="step">走一步</button><button class="alt" id="end">跑到終點</button></div><div class="box" id="costNote"></div><details><summary>為什麼能排除一半？</summary><p>資料已排序，若中間的編號比目標小，左半邊就不可能有答案。每一步只保留仍可能有答案的範圍，並保證範圍縮小。這就是演算法正確性的理由。</p><p>逐一搜尋最壞需要 O(n) 次探查，二分搜尋最壞為 O(log n)。若清單尚未排序，要把排序成本也算進去。這裡每檢查一座航標算一次。</p></details></div><div class="actions">${btn('回修練場','skills','light')}${btn('自己寫二分搜尋','5-3')}</div>`,false,'skills');
 let n=32,t=29,i=0,a=[];
 function draw(){
  let k=Math.min(i,t),j=Math.min(i,a.length),[lo,hi,mid]=a[j-1]||[1,n,null];
  $('#needle').textContent=t;
  const bar=(name,steps,l,h,pos,done)=>`<div class="costBox"><div class="line"><b>${name}</b><b>${steps} 次探查</b></div><div class="rail"><i style="left:${100*(l-1)/n}%;width:${100*(h-l+1)/n}%"></i><b style="left:${100*(t-.5)/n}%"></b>${pos?`<span style="left:${100*(pos-.5)/n}%"></span>`:''}</div><small>${done?'已找到第 '+t+' 座':pos?'本次檢查 '+pos+'，檢查前候選區間 '+l+' ~ '+h:'尚未開始'}</small></div>`;
  $('#cost').innerHTML=bar('逐一搜尋',k,k||1,n,k,k===t)+bar('二分搜尋',j,lo,hi,mid,j===a.length);
  let over=k===t&&j===a.length;$('#step').disabled=$('#end').disabled=over;
  $('#costNote').textContent=over?`這次逐一搜尋用了 ${t} 次，二分搜尋用了 ${a.length} 次。把目標移到第一座，再試最後一座，看看結果會怎麼變。`:'藍色是檢查前仍可能有答案的範圍，紅線是目標，黃色方塊是這一步檢查的位置。'
 }
 function reset(){t=+$('#which').value;i=0;a=[];let l=1,h=n;while(l<=h){let mid=Math.floor((l+h)/2);a.push([l,h,mid]);if(mid===t)break;if(mid<t)l=mid+1;else h=mid-1}draw()}
 $$('[data-size]').forEach(o=>o.onclick=()=>{n=+o.dataset.size;$('#which').max=n;$('#which').value=n;$$('[data-size]').forEach(z=>z.classList.toggle('active',o===z));reset()});
 $('#which').oninput=reset;$('#step').onclick=()=>{i++;draw()};$('#backtrack').onclick=reset;$('#end').onclick=()=>{i=n;draw()};reset()
}
