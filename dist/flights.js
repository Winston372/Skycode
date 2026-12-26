'use strict';
// Course IDs stay stable across releases. A flight is attached to a lesson by ID.
const flightDeck = [
 {
  id:'F01', after:'1-1', title:'第一次接管', tag:'函式呼叫', budget:3,
  desc:'補給船還差一段才能到旗幟。把剛用過的積木換成程式，改好高度，再寫出最後一行。',
  tools:['right(2)','up(2)','right(1)','up(1)'],
  notes:'right(n) 向右走 n 格，up(n) 向上走 n 格。展開「插入常用指令」可以加入程式碼。每行執行完才會進到下一行。',
  start:'right(2)\nup(1)\n# 補上最後一行\n',
  solution:'right(2)\nup(2)\nright(2)',
  hint:'先看第 2 行執行後停在哪一格。旗幟與起點相差兩列，抵達上方的星晶後再朝右飛。',
  why:'換成程式後，動作順序仍然一樣。改變參數就能調整距離，不必重寫整條航線。',
  cases:[{grid:['..*.E','.#.#.','S.*#.']}]
 },
 {
  id:'F02', after:'1-4', title:'會變長的階梯', tag:'重複與抽象化', budget:3,
  desc:'山脊每天會多出不同數量的階梯。用一小段程式爬完所有階梯，每階都要先往右、再往上。',
  notes:'stairs() 讀取今天的階數。for i in range(n): 會把下方縮排的程式執行 n 次，i 從 0 開始。',
  tools:['right(1)','up(1)','stairs()'],
  start:'for i in range(stairs()):\n    right(1)\n    # 每一階還要做什麼？\n    pass',
  solution:'for i in range(stairs()):\n    right(1)\n    up(1)',
  hint:'把 pass 換成往上的指令。兩個移動指令必須對齊，才能在同一輪執行。',
  why:'重複次數由資料決定。換一座更高的山，演算法也不必改寫。',
  cases:[3,2,5].map(n=>({stairs:n,grid:Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>
   i===0&&j===n?'E':i===n&&!j?'S':i+j===n?'*':i+j===n+1?'.':'#').join(''))}))
 },
 {
  id:'F03',after:'2-3',title:'亂序航電',tag:'封包重組',budget:7,
  desc:'飛行指令的封包亂序抵達。依序號從小到大讀取，再執行 R（向右）或 U（向上）。',
  notes:'packets() 會交回 [序號, 指令] 的串列。sorted() 回傳排序後的串列，for i, d in … 會拆出序號 i 和方向 d。此處模擬應用程式整理訊息的工作。',
  tools:['sorted(packets())','right(1)','up(1)'],
  start:'for i, d in packets():\n    if d == "R":\n        right(1)\n    else:\n        up(1)',
  solution:'for i, d in sorted(packets()):\n    if d == "R":\n        right(1)\n    else:\n        up(1)',
  hint:'方向判斷已經寫好。要先把收到的整批資料排好，再交給迴圈。',
  why:'接收順序和執行順序可以分離。若序號保證連續，也能用序號當陣列索引，在一次掃描中完成重組。',
  cases:['RRUURU','URRURU','RURRUU'].map((path,j)=>{
    let grid=Array.from({length:4},()=>Array(4).fill('#')),x=0,y=3;grid[3][0]='S';
    for(let c of path){c==='U'?y--:x++;grid[y][x]='*'}grid[0][3]='E';
    return {grid:grid.map(a=>a.join('')),packets:[[2,0,5,1,4,3],[1,3,2,4,0,5],[1,4,2,5,3,0]][j].map(k=>[k,path[k]])};
  })
 },
 {
  id:'F04',after:'2-5',title:'雙重通行證',tag:'身分與權限',budget:6,kind:'access',
  desc:'將來源已核實、又有權限的請求送到上層。其他請求一律送往下層，交由值班員確認。',
  notes:'signal() 依序讀出「身分已核實、權限符合」，1 是肯定，0 是否定。arrived() 表示是否抵達終點。upper() 與 lower() 會通過一個閘門。',
  tools:['signal()','upper()','lower()'],
  start:'while not arrived():\n    verified, allowed = signal()\n    if verified:\n        upper()\n    else:\n        lower()',
  solution:'while not arrived():\n    verified, allowed = signal()\n    if verified and allowed:\n        upper()\n    else:\n        lower()',
  hint:'試想身分為 1、權限為 0 的情況。用 and 表示兩個條件都必須成立。',
  why:'身分驗證回答「誰在提出要求」，授權才決定「他可以做什麼」。把它們分開檢查，判斷才完整。',
  sets:[[[1,1],[1,0],[0,1]],[[0,0],[1,1],[1,0]],[[0,1],[1,1],[0,0]]]
 },
 {
  id:'F05',after:'3-2',title:'感測器的盲點',tag:'線性分數與 ReLU',budget:7,kind:'relu',
  desc:'神經元輸入兩個讀數 x、y，輸出 max(0, 2x − y)。輸出至少 2 時走上層。',
  notes:'signal() 讀出兩個感測值。max(0, z) 會濾掉負值。每通過一道閘門，讀數就會改變。',
  tools:['max(0, 2*x-y)','upper()','lower()'],
  start:'while not arrived():\n    x, y = signal()\n    score = 0\n    if score >= 2:\n        upper()\n    else:\n        lower()',
  solution:'while not arrived():\n    x, y = signal()\n    score = max(0, 2*x-y)\n    if score >= 2:\n        upper()\n    else:\n        lower()',
  hint:'把第三行替換成實際的神經元輸出。第一組輸入 (2,2) 的分數應剛好等於 2。',
  why:'分數和最後的決策是兩個步驟。保留中間變數，就能分辨算錯分數還是判錯門檻。',
  sets:[[[2,2],[1,3],[3,1]],[[0,2],[3,4],[2,3]],[[2,1],[1,1],[0,0]]]
 },
 {
  id:'F06',after:'3-5',title:'兩顆神經元',tag:'拆成可重用函式',budget:10,kind:'gap',
  desc:'用兩顆 ReLU 偵測兩個感測器的差距。差距至少 3 走上層。請讓同一個函式能處理兩種次序。',
  notes:'def 建立函式，return 交回算好的值。兩個正差值 max(0, a−b) 和 max(0, b−a) 相加就是絕對差。',
  tools:['max(0, a-b)','max(0, b-a)','upper()','lower()'],
  start:'def gap(a, b):\n    left = max(0, a-b)\n    return left\n\nwhile not arrived():\n    a, b = signal()\n    if gap(a,b) >= 3:\n        upper()\n    else:\n        lower()',
  solution:'def gap(a, b):\n    return max(0, a-b) + max(0, b-a)\nwhile not arrived():\n    a, b = signal()\n    if gap(a,b) >= 3:\n        upper()\n    else:\n        lower()',
  hint:'先測 gap(1, 5) 和 gap(5, 1)。結果都應該是 4，函式內還少算一個方向。',
  why:'把計算獨立成函式，下次只要改一處。交換兩個輸入後輸出不變，也能成為測試規則。',
  sets:[[[5,1],[2,1],[1,5]],[[0,3],[4,4],[2,6]],[[1,2],[4,0],[4,6]]]
 },
 {
  id:'F07',after:'4-3',title:'把模型接上舵輪',tag:'模型推論',budget:6,kind:'xor',
  desc:'用神經網路的預測控制航線。只有一個感測器亮起時走上層。你可以讓模型自己決定要飛哪裡。',
  notes:'predict() 使用 XOR 模型回傳機率估計，範圍是 0 到 1。一般用 0.5 作為分類門檻。沒有自己的模型時，可先使用展示模型。',
  tools:['predict()','upper()','lower()'],
  start:'while not arrived():\n    p = predict()\n    if p >= 1:\n        upper()\n    else:\n        lower()',
  solution:'while not arrived():\n    p = predict()\n    if p >= 0.5:\n        upper()\n    else:\n        lower()',
  hint:'機率很少剛好等於 1。即使模型有 99% 的把握，目前的條件仍會選下層。',
  why:'模型輸出的是估計值。將連續數值轉成具體行動，需要人為選擇決策規則。',
  sets:[[[1,0],[1,1],[0,0]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,1]]]
 },
 {
  id:'F08',after:'LAB2',title:'霧海備援航道',tag:'模型和人工規則',budget:7,kind:'fog',
  desc:'預測有霧，或儀器故障時，走下層備援航道。兩者都沒有發生，才能走上層。',
  notes:'predict() 使用霧海模型估計濃霧機率，threshold() 讀取你儲存的門檻。fault() 為 True 代表儀器異常。訊號依序為兩個讀數和故障旗標。',
  tools:['predict()','threshold()','fault()','lower()','upper()'],
  start:'while not arrived():\n    risk = predict()\n    if risk >= threshold():\n        lower()\n    else:\n        upper()',
  solution:'while not arrived():\n    risk = predict()\n    if risk >= threshold() or fault():\n        lower()\n    else:\n        upper()',
  hint:'儀器故障的時候，即使預測機率很低也要走備援航道。用 or 合併兩個需要避開的情況。',
  why:'模型的預測有使用條件。儀器失效時先採用保守規則，並把例外留給人員判斷。',
  sets:[[[.08,.12,0],[.91,.92,0],[.13,.18,1]],[[.92,.8,0],[.02,.15,1],[.13,.05,0]],[[.1,.2,1],[.96,.98,1],[.07,.17,0]]]
 },
 {
  id:'F09',after:'5-4',title:'遞迴探路隊',tag:'深度優先搜尋',budget:13,solver:true,
  desc:'巷道裡有死路。遞迴探索尚未去過的格子，遇到死路就退回原位，直到找到旗幟。可以沿用骨架。',
  notes:'directions() 會列出四個方向。free(d) 檢查目標能否通行，seen(d) 檢查是否曾到過。go(d) 移動一格，opposite(d) 給出反向。終點會自動停船。',
  tools:['explore()','go(opposite(d))','not seen(d)'],
  start:'def explore():\n    for d in directions():\n        if free(d) and not seen(d):\n            go(d)\n            # 探索下一格\n            # 沒找到就原路返回\n            pass\nexplore()',
  solution:'def explore():\n    for d in directions():\n        if free(d) and not seen(d):\n            go(d)\n            explore()\n            go(opposite(d))\nexplore()',
  hint:'走到新位置後再次呼叫 explore()。若函式返回，表示那條支線已走完，接著要用相反的方向退一格。',
  why:'遞迴幫你記下尚未完成的探索。遇到死路返回上一次選擇，這就是回溯。找到路未必代表路最短。',
  cases:[{grid:['S..#.E','.####.','...#..','.#...#','...#..']},{grid:['E..##.','##.#..','...#..','.###.#','....S.']},{grid:['S....#','.#.#.#','.#...#','.#####','.....E']}]
 },
 {
  id:'F10',after:'5-5',title:'最短補給線',tag:'佇列與 BFS',budget:17,solver:true,optimal:true,
  desc:'這次每張地圖都只有剛好夠走最短路的燃料。先在佇列裡規劃路徑，最後才讓飛艇移動。',
  notes:'origin()、goal() 是起終點的 [列, 欄]。links(p) 回傳每個可走的 [相鄰位置, 方向]。follow(path) 沿方向串列移動。佇列元素由位置和抵達它的路線組成。',
  tools:['q.append([v, path + [d]])','seen.append(v)','follow(path)'],
  start:'q = [[origin(), []]]\nseen = [origin()]\nhead = 0\nwhile head < len(q):\n    p, path = q[head]\n    head += 1\n    if p == goal():\n        follow(path)\n        break\n    for v, d in links(p):\n        if v not in seen:\n            # 記下新位置，再加入佇列\n            pass',
  solution:'q = [[origin(), []]]\nseen = [origin()]\nhead = 0\nwhile head < len(q):\n    p, path = q[head]\n    head += 1\n    if p == goal():\n        follow(path)\n        break\n    for v, d in links(p):\n        if v not in seen:\n            seen.append(v)\n            q.append([v, path + [d]])',
  hint:'把 pass 換成兩行。先記下 v 已經看過，再將位置 v 和延伸後的 path + [d] 一起加入 q。這裡使用小地圖，方便看到每條路徑。',
  why:'每一步成本相同，先進先出的佇列讓你依距離展開路徑。大地圖可改為只記錄前一格，再從終點回推，節省複製路徑的成本。',
  cases:[{grid:['S..#..','.#...#','.#.#.E','....#.']},{grid:['...#.E','.#.#..','S#.#.#','.#...#','......']},{grid:['.##..S','.#..#.','...##.','.#....','E....#']}]
 }
];
const labMission={id:'LAB2',after:'4-4',type:'weather',title:'霧海預警站',tag:'驗證與模型選擇',
 desc:'白天收集的資料足夠預測一整天的濃霧嗎？先訓練基準模型，再改一次設計。讓驗證集的漏報不超過 1 次、誤報不超過 2 次。',
 hint:'試試全天資料、4 顆隱藏神經元與 180 輪，觀察預測門檻對兩種錯誤的影響。',
 why:'你已完成從訓練、驗證到測試的流程。下一步把模型接上飛艇，並替感測器失效的情況留一條備援航道。'};
for(const m of flightDeck)m.type='pilot';
if(typeof module!=='undefined')module.exports={flightDeck,labMission};
