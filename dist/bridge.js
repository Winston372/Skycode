'use strict';
// A small, hand-traceable input comes first. A second, unseen input is
// used when the player runs their own repair in the same Python worker.
const planes={
 '1-2':[
  '從一圈到任意圈','n * 3 + 2','n + 3 + 2','風車轉了 n 圈，每圈發 3 點電，電池原有 2 點。改好算式，讓它能算出總電量。','n 是轉數，* 是乘法。先把一轉的 3 點乘上轉數。',['n','*','3','+','2'],
  [['轉數|每圈|原有','2|3|2',0,'n = int(input())','風車轉了兩圈。input() 讀到文字「2」，int 把它變成能計算的 2。'],
   ['第 1 圈|第 2 圈|原有','3|3|2',1,'n * 3','每圈產生 3 點，兩圈是 3 加 3。乘法讓我們不用一直寫加號。'],
   ['新電量|原有|合計','6|2|8',2,'print(n * 3 + 2)','不管風車轉幾圈，原有的 2 點都只加一次。試想沒風的時候，還剩多少？']]],
 '1-3':[
  '哪一格才開門？','energy >= 60','energy > 60','只改 if 後面的條件，讓電量剛好 60 也能出發。','先看 60 等不等於門檻。比較時要同時接納較大和相等。',['energy','>=','60','>'],
  [['電量|門檻|訊號','59|60|WAIT',0,'if energy >= 60:','59 比門檻小，條件不成立。跳過 GO，跑到 else。'],
   ['電量|門檻|訊號','60|60|GO',1,'60 >= 60','兩邊相等也能通過，這正是「至少」的意思。'],
   ['電量|門檻|訊號','61|60|GO',2,'print("GO")','61 大於 60。不管多多少，符合條件就只印一次 GO。']]],
 '1-5':[
  '總數會跟著走','total += x','total = x','每次收到合格電池時，讓 total 保留之前的能量，再加上這一箱。','用 total = total + x 也可以。只有一個等號時，右邊得先取出舊值。',['total','+=','x','=','+'],
  [['箱 1|箱 2|箱 3|總量','3|5|7|0',0,'if x >= 5:','第一箱只有 3 點。條件不成立，跳過縮排的累加動作。'],
   ['箱 1|箱 2|箱 3|總量','3|5|7|5',1,'total += x','第二箱剛好 5 點，總量從 0 變成 5。'],
   ['箱 1|箱 2|箱 3|總量','3|5|7|12',2,'total = 5 + 7','第三箱有 7 點。只寫 total = x 會忘掉前兩箱，結果就只剩下 7。']]],
 '2-3':[
  '序號決定位置','int(pos)','i','收到的序號 pos 是文字。把它轉成能指定位置的整數。','i 只記得第幾次收到資料。用 int 把信上的 pos 變成位置。',['int','(','pos',')','i'],
  [['位置 0|位置 1|位置 2','·|·|T',2,'parts[2] = "T"','先收到「2 T」。位置從 0 開始數，T 去第三格。'],
   ['位置 0|位置 1|位置 2','C|·|T',0,'parts[0] = "C"','第二封「0 C」寫進第一格。已經放好的 T 不動。'],
   ['位置 0|位置 1|位置 2','C|A|T',1,'print("".join(parts))','最後收到「1 A」，補上中間的空格。join 把三個字母依位置接成 CAT。']]],
 '2-6':[
  '留下第一個最強訊號','row[j] > best','row[j] >= best','兩格同分，保留先看到的位置。調整內層 if 的比較式。','best 是目前最強的值。第一次沒有紀錄時用 None，之後只有更強才換。',['row[j]','>','best','>='],
  [['第 0 欄|第 1 欄|紀錄位置','−4|8|0,0',0,'best == None','先看第 0 列。沒有紀錄時，連負數也要先收下。i 是列，j 是欄。'],
   ['第 0 欄|第 1 欄|紀錄位置','−4|8|0,1',1,'best = row[j]','內層迴圈換到下一欄。8 比 −4 大，同時更新數字和它的位置。'],
   ['第 0 欄|第 1 欄|紀錄位置','8|3|0,1',0,'8 > 8','外層迴圈換到第 1 列，從第 0 欄再看一次。平手不更新，才會留下第一個 8。'],
   ['第 0 欄|第 1 欄|紀錄位置','8|3|0,1',1,'print(x, y)','最後的 3 也沒有超過 8。兩個迴圈都結束後，印出 0 1。']]],
 '3-2':[
  '訊號變成負值時','max(0, z)','z','把 z 中的負數截成 0，其他值照原樣輸出。','max(a, b) 會留下較大的那個數。把 0 當成下限。',['max','(','0',', ','z',')'],
  [['x|y|固定加分','1|2|1',0,'z = 2 * x - 3 * y + 1','兩個感測器影響不同。第一個讀數乘 2，第二個乘 −3，最後再加 1。'],
   ['加權|偏差|總分','−4|1|−3',2,'max(0, -3)','2 − 6 再加 1，得到 −3。和 0 比大小，較大的 0 留下來。'],
   ['換成 x|換成 y|輸出','3|1|4',2,'max(0, 4)','換一組讀數得到 4。這次不必改動。這種保留正值的規則叫 ReLU。']]],
 '3-5':[
  '先計數，再換成百分比','hits * 100 // len(truth)','hits // len(truth) * 100','算出答對率的整數百分比。先乘 100，再用 // 捨去小數。','如果先算 2 // 3 會得到 0。把分子放大再除，才留得住百分比。',['hits',' * 100',' // ','len(truth)'],
  [['真值|預測|答對','1|1|1',2,'hits += 1','讀取兩份資料的第 0 個位置。兩邊都是 1，答對一次。'],
   ['真值|預測|答對','0|1|1',1,'if truth[i] == pred[i]:','第 1 個位置不同，計數不變。== 是比較，沒有改動原值。'],
   ['真值|預測|答對','1|1|2',2,'2 * 100 // 3','最後又對了一次。三次有兩次正確，200 除以 3 捨去小數後是 66。']]],
 '4-2':[
  '往損失較小的方向走','100 * w - k * g','100 * w + k * g','試著調整算式。輸出更新後權重的 100 倍，梯度可能是負數。','原本每一步要減去學習率乘梯度。整條式子乘 100，k 就不用再除以 100。',['100',' * ','w',' - ','k','g'],
  [['權重 w|斜率 g|百分數 k','3|2|10',1,'step = 0.1 * 2','把損失想成山坡高度。這裡向右走會變高，往左走一小步才容易變低。'],
   ['原本|減掉|新權重','3|0.2|2.8',2,'w = 3 - 0.2','10% 就是 0.1。往左走 0.2，權重從 3 降到 2.8。'],
   ['原本 ×100|步幅 ×100|輸出','300|20|280',2,'100 * 3 - 10 * 2','題目要放大 100 倍的結果。換成負斜率時，減掉負數就會往右走。']]],
 '5-1':[
  '撤銷最後一筆','stack.pop()','stack.pop(0)','讀到 # 時，拿掉最後加入的字母。空串列由前面的 if stack 保護。','pop(0) 取出最前面。省略位置，pop 會取出尾端。',['stack','.pop','(',')','0'],
  [['底層|頂層','a|·',0,'stack.append("a")','像疊一本書。append 會把新東西放在尾端。空串列寫作 []。'],
   ['底層|頂層','a|b',1,'stack.append("b")','接著疊上 b。現在最後放上去的是 b。'],
   ['底層|頂層','a|·',1,'stack.pop()','遇到 # 就撤銷最後一次加入。若原本已空，直接略過，避免取出不存在的資料。'],
   ['底層|頂層','a|c',1,'print("".join(stack))','再加入 c。把剩下的字母相接，就能從 ab#c 得到 ac。']]],
 '5-2':[
  '排隊的人不必搬家','head += 1','head = 0','每放行一艘船，將下一位等候者的位置往右移一格。','head 是下次該讀的位置。永遠設成 0，隊伍就會卡在第一艘。',['head',' += ','1',' = ',' + '],
  [['第 0 格|第 1 格|下一位位置','7|4|0',0,'queue.append(x)','編號 7 和 4 先後抵達。head 從 0 開始，指向最先到的 7。'],
   ['第 0 格|第 1 格|下一位位置','已起飛|4|1',1,'last = queue[head]','收到 0，放行 7，然後 head 前進一格。清單內的 7 還留著，之後不再讀它。'],
   ['第 0 格|第 1 格|下一位位置','已起飛|已起飛|2',2,'head < len(queue)','4 也起飛了。head 等於清單長度，代表沒人在等。再收到 0 就略過。']]],
 '5-3':[
  '找到第一個達標的位置','a[mid] < t','a[mid] <= t','只排除確定低於目標的值。遇到一樣高的航標還要往左找。','lo 是可能的起點，hi 是右邊界。中間達標就保留它的位置，用 hi = mid 縮小區間。',['a[mid]',' < ','t',' <= '],
  [['0|1|2|3','1|3|3|7',2,'lo, hi = 0, 4','找第一個至少 3 的位置。右邊界 4 不包含在內。把兩端相加，用 // 2 得中間位置 2。'],
   ['0|1|2|3','1|3|3|7',1,'hi = 2','第 2 格達標，先把它留作候選。左邊仍可能有更早的 3。檢查 0 到 2 之間的第 1 格。'],
   ['0|1|2|3','1|3|3|7',0,'hi = 1','第 1 格也達標。把右邊界移到 1，再檢查第 0 格。'],
   ['0|1|2|3','1|3|3|7',1,'lo = mid + 1','1 太小。跳過這一格後，左右邊界都在 1，答案是位置 1。如果全部太小，答案就是清單長度。']]],
 '5-4':[
  '一層一層問回來','1 + max(height(left), height(right))','1 + height(left)','每座站都要問兩邊的高度，取較高的一邊，再加上自己這層。','呼叫 height(編號) 會回報那一支的高度。max 能從兩個回報挑出較大值。',['1 + ','max(','height(left)',', ','height(right)',')'],
  [['根 0|左 1|右 2','？|？|？',0,'height(0)','根節點有兩個孩子。先把兩邊當成小一點的問題，分別詢問。'],
   ['根 0|左 1|右 2','？|1|？',1,'if u == -1:\n    return 0','左邊的兩個孩子都是 −1，代表空位，高度為 0。加上自己，左邊高 1。'],
   ['根 0|左 1|右 2','？|1|2',2,'height(2)','右邊下面還有一層，底層回報 1，右邊再加上自己，回報 2。'],
   ['根 0|左 1|右 2','3|1|2',0,'1 + max(1, 2)','兩個呼叫都回來了。樹高看最長的那條路，所以根回報 3。']]],
 '5-5':[
  '先做記號，再問鄰居','grid[x][y] = "#"','pass','用 # 封住走過的格子，再去找鄰居，避免繞回原地。','兩組方括號先選列再選欄。把這一格改成牆，下一次再來就會回傳 0。',['grid[x][y]',' = ','"#"',' == '],
  [['A|B|C','起點|通路|通路',0,'dfs(0, 0)','想像只有一排三格。每到一個新位置，就請它去找還沒走過的鄰居。'],
   ['A|B|C','已訪|所在|通路',1,'grid[x][y] = "#"','先標記 A 才去 B。B 向左看見記號，知道 A 已經算過。'],
   ['A|B|C','已訪|已訪|所在',2,'return 1 + 0 + 0 + 0 + 0','C 已經沒有新鄰居，回報自己這一格。越界、牆和已經走過的格子都回傳 0。'],
   ['A|B|C','3|2|1',0,'1 + dfs(x, y+1)','沿原路回報。B 算上自己得到 2，A 收到 2 再加 1，共 3 格。換成整張地圖，就要看上下左右。']]],
 F09:['退回上一個岔路','go(opposite(d))','go(d)','探索完一條支線後，往剛才的反方向退一格。','用 opposite 取得反方向，go 負責移動。這兩個都是飛艇提供的函式。',['go(','opposite(','d',')'],
  [['岔路|右邊|前方','起點|通路|牆',0,'go(d)','方向 d 是向右。探索前先確認不是牆，而且沒有去過。'],
   ['岔路|右邊|前方','已訪|所在|牆',1,'explore()','在下一格再次呼叫相同的探索函式。沒有可走的鄰居就結束這次呼叫。'],
   ['岔路|右邊|前方','所在|已訪|牆',0,'go(opposite(d))','函式結束時，飛艇還在右邊。需要真的飛回來，才能從原本的岔路去試別的方向。']]],
 F10:['最近的路先排隊','q.append([v, path + [d]])','q.append([v, [d]])','將新位置 v 和完整路線一起排進隊尾。保留走到這裡的 path，再接上方向 d。','[d] 是只放一個新方向的串列。用 + 把它接在原本的 path 後面。',['q.append([','v, ','path',' + ','[d]','])'],
  [['等待 1|等待 2|等待 3','起點|·|·',0,'q = [[origin(), []]]','先規劃，不移動飛艇。每筆等候資料包括位置和走到那裡的方向，起點的方向清單是空的。'],
   ['等待 1|等待 2|等待 3','右|上|·',0,'seen.append(v)','起點能向右或向上走。兩個位置一排進來就做記號，避免同一位置重複排隊。'],
   ['等待 1|等待 2|等待 3','上|右右|右上',1,'path + [d]','先處理右邊。「右」再加「右」就是「右右」。兩步遠的都排在一步遠的「上」後面。'],
   ['等待 1|等待 2|等待 3','右右|右上|上上',0,'follow(path)','每一步成本相同，先排進來的距離不會更遠。輪到終點時，再讓飛艇沿著記下的完整路線飛。']]]
};


// Fresh examples supplement the fixed regression cases. No random answers
// are read from a learner's source. Each expected value uses the task rule.
function newCargo(id){
 const a=rand(15)+2,b=a+1,c=a+2;
 switch(id){
  case '1-2':return [String(a),String(3*a+2)];
  case '1-3':{const x=rand(5)+58;return [String(x),x>=60?'GO':'WAIT']}
  case '1-5':return [`4\n3\n5\n${b}\n${c}`,String(5+(b>=5?b:0)+(c>=5?c:0))];
  case '2-3':{const v=letters('ABCDE',4);return ['4\n'+[2,1,3,0].map(k=>k+' '+v[k]).join('\n'),v]}
  case '2-6':return [`2 2\n-${b} -${a}\n-${a} -${c}`,'0 1'];
  case '3-2':return [a+' '+b,String(Math.max(0,2*a-3*b+1))];
  case '3-5':{const x=letters('01',7),y=letters('01',7);return [x+'\n'+y,String(Math.floor(100*[...x].filter((v,k)=>v===y[k]).length/7))]}
  case '4-2':return [a+' -3 '+b,String(100*a+3*b)];
  case '5-1':{const x=letters('abc',3);return ['#'+x+'##k',x[0]+'k']}
  case '5-2':return [`0 ${b} ${a} ${c} 0 0 0`,String(c)];
  case '5-3':return [`${a} ${b} ${b} ${c}\n${b}`,'1'];
  case '5-4':return ['3\n-1 1\n-1 2\n-1 -1','3'];
  case '5-5':return ['2 3\n..#\n...','5']
 }
}
function cargoTests(m){
 const more=!m.variant&&m.type==='code'&&m.i<5&&newCargo(m.id);
 return more?[...m.tests,more]:m.tests
}
function benchSource(m,value){
 const t=planes[m.id][1];
 if(!m.solution.includes(t))throw Error('Missing segment '+m.id);
 return m.solution.replace(t,()=>value.trim())
}
function sceneSteps(m,start=0){
 active=m;
 const [title,,,,,,frames]=planes[m.id];
 let at=start;
 openPage(title,m.title+'　·　動手推演',`<div class="blueprint"><div id="lens" aria-live="polite"></div>
 <div class="choices"><button id="prevTile" class="light">上一步</button><button id="moveTile" class="primary"></button></div>
 <div class="learnerNav"><button id="fastPatch" class="link">略過推演</button>${btn('直接寫完整程式','own'+m.id,'link')}</div></div>`,false,from||'isle'+m.i);
 function redraw(){
  const [labels,data,k,code,note]=frames[at],nums=data.split('|');
  $('#lens').innerHTML=`<div class="seedTop"><b>${esc(lighthouseGoals[m.id])}</b><span>${at+1} / ${frames.length}</span></div>
    <div class="logicTrack">${labels.split('|').map((s,j)=>`<div class="${j===k?'flash':''}"><small>${esc(s)}</small><strong>${esc(nums[j])}</strong></div>`).join('')}</div>
    <pre class="demo">${esc(code)}</pre><p class="logicCaption">${esc(note)}</p>`;
  $('#prevTile').disabled=!at;
  $('#moveTile').textContent=at+1===frames.length?'換我修程式':'往下推一步'
 }
 $('#prevTile').onclick=()=>{if(at>0){at--;redraw()}};
 $('#moveTile').onclick=()=>{if(at+1===frames.length)return patchBay(m);at++;redraw()};
 $('#fastPatch').onclick=()=>patchBay(m);
 redraw();$('#moveTile').focus({preventScroll:true})
}
function patchBay(m){
 active=m;
 const [title,needle,broken,goal,hint,keys]=planes[m.id];
 const pilot=m.type==='pilot',tests=pilot?null:cargoTests(m);
 const [before,after]=m.solution.split(needle);
 const highlight=before.split('\n').length;
 const start=state.patches?.[m.id]??broken;
 const context=`${esc(before.split('\n').at(-1).trimStart())}<mark id="codeFocus"></mark>${esc(after.split('\n')[0])}`;
 openPage(m.title,'修好一行　·　'+title,`<section class="patchBay">
  <div class="fieldTalk"><img src="pip.webp" alt="小帆"><p>${esc(goal)}</p></div>
  <div class="codeFrame"><small>第 ${highlight} 行　·　黃色是你能改的部分</small><pre>${context}</pre></div>
  <form id="patchForm">
  <label for="patchInput">試著修正這段程式</label>
  <div class="patchEntry"><input id="patchInput" type="text" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" maxlength="150" value="${esc(start)}"><button id="patchTry" class="primary" type="submit">執行測試</button></div>
  <div class="patchTools"><button type="button" id="blankPatch">清空</button><button type="button" id="oldPatch">還原</button><button type="button" id="nudgePatch">給我提示</button></div>
  </form><div id="pipHelp" aria-live="polite"></div>
  <div role="status" id="patchReport"></div><div id="patchResult" class="choices"></div>
  <details id="patchKeys"><summary>用點的拼程式</summary><div class="tokenBar">${keys.map((key,k)=>`<button data-part="${k}" class="light">${esc(key.trim())}</button>`).join('')}</div><small>先清空再點入片段，或選取要替換的部分。</small></details>
  <details><summary>看完整題目與目前程式</summary><p>${esc(m.desc)}</p><pre class="demo" id="previewCode"></pre></details>
  <div class="learnerNav"><button class="link" id="walkAgain">重看推演</button>${btn('自己寫整題','own'+m.id,'link')}</div>
 </section>`,false,from||'isle'+m.i);
 const stamp=session,input=$('#patchInput'),msg=$('#patchReport'),run=$('#patchTry'),result=$('#patchResult');
 let version=0;
 function sync(persist=true){
  version++;$('#codeFocus').textContent=input.value.trim()||' ？ ';
  $('#previewCode').textContent=benchSource(m,input.value||'…');
  msg.textContent='';msg.className='';result.innerHTML='';
  if(persist){state.patches??={};state.patches[m.id]=input.value;save()}
 }
 input.oninput=()=>sync();
 function set(v){input.value=v;sync();input.focus()}
 $('#blankPatch').onclick=()=>set('');$('#oldPatch').onclick=()=>set(broken);
 $('#walkAgain').onclick=()=>sceneSteps(m);
 giveHints([...missionHints(m).slice(0,2),'看第 '+highlight+' 行的黃色區域。'+hint],'nudgePatch');
 $$('[data-part]').forEach(el=>el.onclick=()=>{
  input.setRangeText(keys[+el.dataset.part],input.selectionStart,input.selectionEnd,'end');sync()
 });
 $('#patchForm').onsubmit=async e=>{
  e.preventDefault();if(run.disabled)return;
  const token=input.value.trim(),revision=version;
  if(!token){msg.textContent='先填一小段，或打開「用點的拼程式」。';return}
  if(token.normalize('NFKC')!==token){msg.textContent='試著切換成半形符號。像是（ 要改成 (。';return}
  const code=benchSource(m,token),boards=pilot?flightBoards(m):null;
  run.disabled=true;result.innerHTML='';msg.textContent='正在試跑…';
  const out=pilot?await sendJob('pilot-worker.js',{boards,code,pilot:null}):await execute(code,tests.map(x=>x[0]));
  if(session!==stamp)return;
  run.disabled=false;if(version!==revision)return;
  const bad=out.findIndex((r,j)=>r.error||(pilot?!r.ok:r.value!==tests[j][1]));
  if(bad!==-1){
   const r=out[bad],info=r.error||(pilot?'航線 '+(bad+1)+'　'+r.reason:`輸入　${tests[bad][0].replaceAll('\n',' / ').slice(0,90)}\n預期　${tests[bad][1]}　　實際　${String(r.value||'沒有輸出').slice(0,65)}`);
   hintNudge?.();msg.className='patchMiss';msg.textContent=info;
   tagRetry(m.id);state.wrong[m.id]=day();save();sound('bad');return
  }
  msg.className='patchOK';msg.textContent=`修好了！${out.length} ${pilot?'條航線':'組輸入'}全部通過。${pilot?m.why:reasoning[m.id][1]}`;
  result.innerHTML='<button class="primary" id="markPatch">完成引導練習</button><button class="light" id="expandPatch">試著獨立寫</button>';
  $('#markPatch').onclick=()=>{
   if(version!==revision||session!==stamp)return;
   if(pilot){state.stars[m.id]=Math.max(1,state.stars[m.id]||0);m.report={stars:1,lines:code.split('\n').length,legs:boards.length,coached:true}}
   finish(m,true)
  };
  $('#expandPatch').onclick=()=>navigate('own'+m.id);
  sound('gem');$('#markPatch').focus({preventScroll:true});result.scrollIntoView({block:'nearest'})
 };
 sync(false)
}
function chartRoom(){
 from='charts';
 const list=missions.filter(m=>planes[m.id]);
 openPage('動手推演','小帆的修理舖　·　'+list.length+' 道練習',
  speech('先看一小筆資料怎麼跑，再修一行有錯的程式。每個解法都會真的跑過測試。引導完成後，再嘗試自己寫整題。')+
  `<div class="choices">${btn("反例偵探","cases","alt")}${btn("回航練習","drills","light")}</div><div class="list">${list.map(m=>`<button class="row" data-go="walk-${m.id}"><b class="num">${m.id}</b><span>${planes[m.id][0]}<small>${m.title}</small></span>${state.solo?.[m.id]?'獨立完成':state.coached?.[m.id]?'引導完成':'練習'}</button>`).join('')}</div>`,false,'journal')
}


// A counterexample must be invented by the player. Each pair runs the original
// task's program and a mutated copy. Bad input never counts as a discovery.
function shortList(s){
 return /^\d{1,2}( +\d{1,2}){0,7}$/.test(s)?s.split(/ +/).map(Number):null
}
const faultFiles={
 '1-2':['風車沒風的那天','輸入一個 0 到 99 的轉數','4','每圈產生 3 點，原本還有 2 點。電台卻偷偷把轉數固定為 4。','4 * 3 + 2',s=>/^\d{1,2}$/.test(s)?s:null,'把風車停下來，原本的電還在嗎？','只用範例 4，永遠看不出寫死的常數。'],
 '1-3':['就在起飛線上','輸入一個 0 到 100 的電量','80','至少 60 就放行。值班員試了 59 和 61 都沒問題。','energy > 60',s=>/^\d{1,3}$/.test(s)&&+s<=100?s:null,'「至少」和「大於」只在一個數上不同。','剛好 60 時，大於不成立，大於或等於才成立。這就是邊界測試。'],
 '1-5':['被忘記的那一箱','輸入 1 到 8 箱電量，半形空格分隔，每箱 0 到 99','3 7','合格的電池至少有 5 點。程式要算所有合格電池的總量。','total = x',s=>{const v=shortList(s);return v?[v.length,...v].join('\n'):null},'只收到一箱合格電池時，覆蓋和累加結果一樣。','第二箱合格時，直接指定會把第一箱的電量蓋掉。'],
 '3-2':['暗到看不見','輸入兩個 0 到 99 的數字，用半形空格分隔','3 1','先算 2 × x − 3 × y + 1。燈的亮度不能低於 0。','z',s=>shortList(s)?.length===2?s:null,'如果分數是負數，燈應該多亮？','漏了 max(0, z)，原本該熄滅的燈會得到負亮度。'],
 '5-1':['消失的第一個字','輸入 1 到 12 個小寫英文字母或 #','a#','每次 # 都要撤銷最新的一個字。','stack.pop(0)',s=>/^[a-z#]{1,12}$/.test(s)?s:null,'試試先輸入兩個不同的字，再撤銷一次。','pop(0) 移除最舊的字，pop() 才會拿走最後加入的字。'],
 '5-2':['誰還在排隊？','輸入 1 到 8 個 0 到 99 的數字，用半形空格分隔','6 2 0','正數是來排隊的編號。每個 0 放走隊首一艘，回報最後起飛的編號。','head = 0',s=>shortList(s)?s:null,'讓兩個不同編號排隊，再放行兩次。','每次都把 head 歸零，程式就會重複叫到第一艘。'],
 '5-3':['降落在哪一格？','輸入已由小到大排好的 1 到 8 個整數，用空格分隔，範圍 0 到 99','1 4 9','找第一個至少是 6 的位置，從位置 0 開始。沒有就回報清單長度。','a[mid] <= t',s=>{const v=shortList(s);return v&&v.every((x,i)=>!i||v[i-1]<=x)?s+'\n6':null},'目標值剛好也出現在資料裡時，應該留下還是跳過？','把等於 6 的位置一起排除，找到的就會是第一個嚴格大於 6 的位置。']
};
function faultBoard(){
 const ids=Object.keys(faultFiles),found=ids.filter(id=>state.discovered?.[id]).length;
 openPage('反例偵探','自己出題　·　'+found+' / '+ids.length,speech('有些程式只在特定輸入出錯。找一筆資料，讓程式的回答和正確規則不同。能證明它有錯的例子，就叫「反例」。')+
 `<div class="list">${ids.map(id=>`<button class="row" data-go="fault-${id}"><b class="num">${id}</b><span>${faultFiles[id][0]}<small>${planes[id][0]}</small></span>${state.discovered?.[id]?icon('check'):'調查'}</button>`).join('')}</div>`,false,'charts')
}
function faultHunt(id){
 const m=missions.find(item=>item.id===id),[title,instructions,example,rule,bug,parse,tip,why]=faultFiles[id];
 const stampTitle='反例偵探　·　'+m.title;
 openPage(title,stampTitle,speech(rule)+
 `<div class="patchBay"><div class="codeFrame"><small>可疑的程式片段</small><pre>${esc(bug)}</pre></div>
 <form id="probeForm"><label for="probeData">${instructions}</label><div class="patchEntry"><input id="probeData" autocapitalize="off" autocomplete="off" maxlength="40" placeholder="例如 ${esc(example)}"><button type="submit" class="primary" id="probeRun">比較</button></div></form>
 <div class="patchTools"><button id="probeHint">需要線索</button></div><div id="caseResult" aria-live="polite"></div></div>
 <div class="actions">${btn('換一題','cases','link')}${btn('動手修程式','walk-'+id,'light')}</div>`,false,'cases');
 const stamp=session,field=$('#probeData'),go=$('#probeRun'),out=$('#caseResult');
 const script=benchSource(m,bug);
 field.oninput=()=>out.textContent='';
 $('#probeHint').onclick=()=>out.textContent=tip;
 $('#probeForm').onsubmit=async e=>{
  e.preventDefault();if(go.disabled)return;
  const guess=field.value,input=parse(guess.trim());
  if(input===null){out.textContent='請檢查輸入。'+instructions+'。';return}
  go.disabled=true;
  const [left]=await execute(script,[input]);
  if(session!==stamp)return;
  const [right]=await execute(m.solution,[input]);
  if(session!==stamp)return;
  go.disabled=false;if(guess!==field.value)return;
  if(left.error||right.error){out.textContent='測試未完成。'+(left.error||right.error);return}
  const hit=left.value!==right.value;
  out.innerHTML=`<div class="logicTrack"><div><small>可疑程式</small><strong>${esc(left.value)}</strong></div><div class="${hit?'flash':''}"><small>正確規則</small><strong>${esc(right.value)}</strong></div></div><p>${hit?'抓到了！'+why:'兩邊這次剛好一樣。換一筆輸入試試，或按「需要線索」。'}</p>`;
  if(hit){state.discovered??={};state.discovered[id]=true;save();sound('gem')}
 }
}

