'use strict';
// Each page teaches one idea and asks for a prediction using a worked example.
// [title, explanation, example, question, options, correct index, feedback]
let basicTour=false;
const briefs={
 'F01':[
  ['把動作寫成一行','遊戲替你準備了移動指令。名稱放前面，一對半形括號包住格數。少一邊括號，電腦就讀不完。','up(2)','哪一行能讓飛艇向右飛一格？',['right 1','right(1)','right(1'],1,'right 選方向，(1) 給它距離。兩個括號都要留著。'],
  ['從上讀到下','一行寫一個動作。以 # 開頭的文字叫註解，寫給人看，飛艇會略過。','right(1)\n# up(3)\nup(1)','最後往上飛了幾格？',['3 格','4 格','1 格'],2,'第二行是註解。只有第三行讓飛艇往上移動。']
 ],
 '1-2':[
  ['把文字印到畫面上','Python 是一種寫程式的語言。print 會把括號裡的內容顯示出來。英文引號把一段文字包起來。','print("你好")','執行後，畫面會出現什麼？',['你好','print','"你好"'],0,'引號告訴電腦這是文字。顯示時只會看見引號裡的內容。'],
  ['讓電腦做算術','不加引號的數字能直接計算。+ 是加法，* 是乘法，會先乘再加。','print(2 * 3 + 1)','畫面會顯示多少？',['9','7','2 * 3 + 1'],1,'先算 2 × 3 得 6，再加 1 得 7。如果整段加上引號，就會原樣印出算式。'],
  ['用名字記住數字','n 是我們取的名字，叫做變數。單一等號 = 會先算右邊，再把結果交給左邊的名字。','n = 3\nprint(n + 2)','第二行印出什麼？',['n + 2','3','5'],2,'讀到 n 時，先換成目前記住的 3。加上 2 就是 5。'],
  ['從外面接資料','input() 讀取一行資料。這裡由遊戲代替你輸入，不用另外打字。讀進來的內容一開始是文字。','n = input()\nprint(n)','遊戲送進 6，n 收到哪種資料？',['文字「6」','可以直接相加的整數 6'],0,'input() 收到一串文字。要做數字運算，先把它轉成數字。'],
  ['從最裡面開始讀','int 可以把整數文字轉成整數。看到兩對括號時，先讀 input()，再做 int，最後存進 n。','n = int(input())\nprint(n * 2)','遊戲送進 4，會印出什麼？',['44','8','4'],1,'先收到文字「4」，轉成整數 4，再乘上 2。換成任何整數，這兩行都能照做。']
 ],
 '1-3':[
  ['判斷條件','if 的意思是「如果」。> 表示大於，>= 表示大於或等於。條件結尾的冒號表示下面要接一組動作。','energy = 5\nif energy >= 5:\n    print("GO")','電量剛好是 5，會印出 GO 嗎？',['會','不會'],0,'>= 包含相等的情形。如果只寫 >，剛好 5 就不會通過。'],
  ['留四格，表示跟誰一組','行首的空白叫縮排。這裡每層留四個空格。條件成立就做 if 下方的事，否則做 else 下方的事。','n = 2\nif n > 3:\n    print("高")\nelse:\n    print("低")','n 是 2，會看到什麼？',['高','高和低','低'],2,'2 沒有大於 3，所以只執行 else 下面縮排的那一行。']
 ],
 '1-4':[
  ['找出重複的動作','把「右一格，再上一格」當成一組。在這張地圖上，repeat(2) 會做兩組。','右、上　右、上','共移動了幾格？',['2 格','4 格'],1,'每組有兩步，做兩組就是四步。repeat 是這關的積木名稱。']
 ],
 'F02':[
  ['用迴圈重複做','Python 的 for 可以重複執行一組動作。range(3) 依序給出 0、1、2。i 每次記住其中一個值。','for i in range(3):\n    print(i)','會印出幾個數字？',['4 個','3 個','2 個'],1,'從 0 數到 2，剛好三次。range(3) 不包含 3。'],
  ['哪些動作要一起重複？','縮排的兩行都屬於迴圈。第一輪先右再上，第二輪再做一樣的事。','for i in range(2):\n    right(1)\n    up(1)','飛艇最後升高幾格？',['2 格','1 格'],0,'up(1) 跟 right(1) 對齊。若把 up(1) 移到最左邊，整段只會上升一次。']
 ],
 '1-5':[
  ['一路加下去','total 記住目前的總數。total += x 是 total = total + x 的簡寫。','total = 0\ntotal += 3\ntotal += 4\nprint(total)','最後會印出什麼？',['4','7','0'],1,'從 0 開始，先加到 3，再加到 7。這樣就不必把每筆資料都記下來。'],
  ['在迴圈裡做判斷','方括號把幾個數字放在一起，for 依序把每個數字交給 x。只有 x 至少是 3 才加進 total。最後一行沒有縮排，代表全部結束才印。','total = 0\nfor x in [2, 3, 5]:\n    if x >= 3:\n        total += x\nprint(total)','最後的總和是多少？',['10','5','8'],2,'2 被排除，3 和 5 都符合。縮排最深的那行同時受 for 和 if 控制。']
 ],
 '1-7':[['同一個判斷，多次使用','選一個規則，讓飛艇遇到每一道閘門時都能自己決定。','電量至少 60 走上層\n其他情況走下層','電量 59 應該走哪一層？',['上層','下層'],1,'每次讀取新的電量，再用同一個條件判斷。']],
 '2-3':[
  ['一排有編號的空格','串列用方括號裝資料。位置叫索引，從 0 開始。用 parts[1] 就能取出或替換第二格。','parts = ["A", "B"]\nparts[1] = "C"\nprint("".join(parts))','把文字依序接起來，結果是？',['AC','CB','AB'],0,'索引 1 是第二格。空字串的 join 會把各段文字直接接在一起。'],
  ['把一行拆成兩個值','split() 依空白切開文字。左邊用兩個名字分別接住，收到的序號還是文字。','pos, letter = "2 K".split()\nprint(int(pos) + 1)','畫面印出什麼？',['21','3'],1,'int(pos) 把文字轉成整數。等一下試著把它放進方括號，指定要寫入哪一格。']
 ],
 'F03':[
  ['先看懂兩個等號','一個 = 會把值存起來，兩個 == 會檢查左右是否一樣。這裡用 R 表示向右，U 表示向上。','d = "U"\nif d == "R":\n    right(1)\nelse:\n    up(1)','這次往哪裡飛？',['向右','向上'],1,'d 記住的是 U。和 R 不同，所以執行 else 下面的那一行。'],
  ['按序號整理','sorted 會回傳排好順序的串列。每一筆的第一個值不同時，先照第一個值由小到大排。','[[2, "R"], [0, "U"], [1, "R"]]','排序後第一個動作是？',['U','R'],0,'序號 0 最小。用 for i, d in … 可以一次取出序號與方向。'],
  ['第一次改一行程式','packets() 會拿到一批指令。把它放在 sorted 的括號內，就會先排序再交給迴圈。','for i, d in sorted(packets()):','如果第一行漏了 sorted，會發生什麼事？',['按收到的順序飛','仍會按序號飛'],0,'接下來要修改第一行。先按「選取要改的部分」，再試著把選取的字換成 sorted(packets())。']
 ],
 'F04':[
  ['一直做到抵達','while 在條件成立時會重複做。not 會反轉真假，所以還沒到終點時才繼續。','while not arrived():\n    upper()','已經抵達時還要再走嗎？',['要','不用'],1,'每一輪都要讓飛艇前進，確保迴圈有機會結束。'],
  ['兩個條件都要符合','and 的左右兩邊都成立，整體才成立。這裡 1 表示是，0 表示否。','verified = 1\nallowed = 0','verified and allowed 成立嗎？',['不成立','成立'],0,'知道是誰，還要確認他能不能做這件事。']
 ],
 '2-6':[
  ['一次讀一整列','split 把文字切開，map(int, …) 逐一轉成整數，list 把它們收成串列。','row = list(map(int, "7 9 2".split()))\nprint(row[1])','會印出什麼？',['7','9','2'],1,'第二個位置的索引是 1。先想清楚列和欄各自從哪裡開始數。'],
  ['用兩層迴圈找位置','外層換列，內層逐欄檢查。None 表示暫時還沒有值。','grid = [[4, 2], [8, 3]]\nprint(grid[1][0])','第 2 列、第 1 欄的值是？',['8','4','3'],0,'第一對括號選列，第二對選欄。更新最大值時也要記下位置。']
 ],
 '2-7':[['誰可以通過？','兩個數字分別代表身分和權限。兩個都是 1 才能通過，否則交給人工確認。','訊號　0、1','能直接放行嗎？',['能','不能'],1,'尚未核實身分，無法確認這份權限屬於誰。']],
 '3-1':[['兩個輸入湊成一個分數','權重是每個輸入要乘上的數。全部加起來後，額外加的固定值叫偏差。分數至少為 0 時燈會亮。','分數 = 1 × 1 + 0 × 1 − 2','這次燈會亮嗎？',['會','不會'],1,'分數是 −1。調滑桿時，看看四種輸入會怎麼改變。']],
 '3-2':[['把負數截成零','max(a, b) 取比較大的值。ReLU 會保留正數，將負數改為 0。','z = -4\nprint(max(0, z))','會印出什麼？',['0','4','-4'],0,'0 比 −4 大，輸出就是 0。']],
 'F05':[['先算分數，再過閘','先做乘法和減法，再跟 0 比大小，最後判斷分數有沒有達標。','x, y = 3, 4\nscore = max(0, 2*x-y)','score 是幾？',['0','2','6'],1,'6 減 4 等於 2。先把中間結果存好，出錯時就知道要查哪一步。']],
 '3-5':[['把預測一一對齊','len 會算出字串長度。兩個等號 == 檢查兩邊是否相同。','truth = "101"\npred  = "100"','有幾個位置的字元相同？',['1','2','3'],1,'逐位比較 truth[i] == pred[i]，相同就把計數器加一。']],
 'F06':[['把重複的規則取個名字','def 定義自己的函式，括號裡是收到的值。return 把結果送回呼叫處。','def twice(x):\n    return x * 2\nprint(twice(3))','會印出什麼？',['6','3'],0,'呼叫時 x 是 3，函式回傳 6。用同一個函式也能算出其他輸入的結果。']],
 '3-7':[['讀清楚門檻','算出分數後，條件若為「大於 0」，剛好等於 0 就不成立。','max(0, 2 * 1 - 2)','結果大於 0 嗎？',['沒有','有'],0,'這裡要區分 > 與 >=。']],
 '4-2':[['學習率決定步子多大','更新時，用原本權重減去學習率乘上梯度。百分之十就是 0.1。','w = 5 - 0.1 * 2','新的權重是多少？',['4.8','5.2'],0,'學習率太大時，也可能跨過低點。']],
 '4-3':[['先試一個簡單模型','兩盞燈只有一盞亮時才發出訊號，這個規則叫 XOR。先訓練沒有隱藏層的模型，再加隱藏層比較。','輸入　1、1','這次應該響嗎？',['應該','不應該'],1,'兩盞都亮。待會按訓練，觀察損失曲線和四個預測值。']],
 'F07':[['把預測轉成行動','predict() 會回傳 0 到 1 之間的數值。設定 0.5 為門檻，達標就選上層。','p = 0.86','這次往哪裡走？',['上層','下層'],0,'0.86 已經達標，無須等到 1。']],
 'LAB2':[['看懂漏報與誤報','有霧卻沒有響叫漏報。沒有霧卻響了叫誤報。調低預警門檻，警報通常更容易響。','有霧　　沒有警報','這次是哪一種錯誤？',['漏報','誤報'],0,'等一下先換訓練資料，再移動預警門檻，比較兩類錯誤。']],
 'F08':[['兩種情況都要避開','or 只要有一邊成立就算成立。儀器故障時，即使模型看起來很有把握，也走備援航道。','fog = False\nfaulty = True','fog or faulty 的結果是？',['False','True'],1,'True 表示成立，False 表示不成立。']],
 '4-7':[['重用訓練好的模型','模型的參數能保留下來，下一次讀到新資料時直接預測。這叫推論。','讀到一筆訊號，算出預測值','這是哪個步驟？',['推論','更新權重'],0,'這次試飛會載入你在實驗室儲存的模型。']],
 '5-1':[['最後放的最先拿','串列的 append 把值放在尾端，pop() 取走尾端的值。這就是堆疊常用的兩個動作。','s = ["A", "B"]\ns.append("C")\nprint(s.pop())','取出哪個字母？',['A','C'],1,'最後放入的是 C。空串列不能直接 pop，記得先檢查。']],
 '5-2':[['排隊時，先來先走','用 head 記住下一位的位置。有人離開，head 就往右移一格。','q = [7, 4, 8]\nhead = 1\nprint(q[head])','下一位是誰？',['4','7','8'],0,'索引 0 的 7 已經離開。目前從索引 1 開始。']],
 '5-3':[['一次排除一半','在已排序的資料裡找第一個至少為 6 的數。若中間值是 4，連它左邊都比 6 小。','[1, 3, 4, 6, 8]','接著往哪一邊找？',['左邊','右邊'],1,'排除中間值和左邊後，範圍一定縮小。用 // 可以算整數中點。']],
 '5-4':[['函式可以呼叫自己','每次都把問題縮小，遇到最簡單的情形就直接回傳。這叫遞迴。','def steps(n):\n    if n == 0:\n        return 0\n    return 1 + steps(n - 1)','哪裡讓呼叫停止？',['n == 0','n - 1'],0,'n − 1 讓問題變小，碰到 0 就不再呼叫自己。']],
 '5-5':[['探路前先做記號','深度優先搜尋會先沿著一條路走。走進新格子立刻標記，遇到死路再回頭。','A 與 B 可以互相走到','不做記號會有什麼風險？',['找不到起點','在 A、B 之間反覆移動'],1,'先記住拜訪過的位置，就不會從另一條路重複展開同一格。']],
 'F09':[['回到上一次岔路','走進新方向，讓下一次 explore() 負責探索。那個呼叫結束時，如果沒找到旗幟，就要退回原位。','go("R")\nexplore()','要怎麼回到這層的起點？',['往左一格','繼續往右'],0,'把每次前進配上一個反向動作，這就是回溯。']],
 'F10':[['先找最近的那一圈','廣度優先搜尋使用佇列。先處理所有距離 1 的點，再處理距離 2 的點。每一步花費相同時，第一次抵達的步數最少。','等待處理　A、B\n從 A 發現 C，把 C 加到尾端','處理完 A 之後換誰？',['C','B'],1,'先進先出。加入佇列時就標記，避免讓同一位置排隊兩次。']],
 '5-7':[['把點子變成能驗證的假設','說清楚誰會用、資料怎麼取得、什麼時候要請人接手，以及如何知道有幫助。','目標是減少找路時間','哪一項可以直接測量？',['看起來很聰明','完成路線的分鐘數'],1,'提案可以從一個小實驗開始。']],
 '5-8':[['把平手也寫進規則','題目要求上層較快或平手就選上層。<= 表示小於或等於。','a = 5\nb = 5','a <= b 成立嗎？',['成立','不成立'],0,'寫完先用兩個時間相同的例子驗證。']]
};


// In the first chapter the learner can build working code without a keyboard.
// Each slot includes its misconception and uses the same execution checks as free typing.
const blocks={
 F01:['right(2)\nup(□)\n□',[
  ['先向右到第一顆星晶。上方的星晶在兩格之外，up 的括號要放幾？',['1','2','3'],1,'一格會停在半路，三格會飛出畫面。從底列到頂列總共上升兩格。'],
  ['現在從上方星晶到旗幟，還要做什麼？',['right(2)','up(2)','right(1)'],0,'旗幟在同一列的右邊，中間隔著一格。']
 ]],
 '1-2':['n = □\nprint(n □ 3 □ 2)',[
  ['風車會送來今天的轉數。哪一個寫法可以讀取文字，再轉成整數？',['input()','4','int(input())'],2,'只寫 4 就接不了其他轉數。先讀 input()，再把整行文字交給 int。'],
  ['每轉產生 3 點。n 轉要用哪個符號計算？',['*','+'],0,'兩轉就是兩份 3，三轉就有三份 3。Python 用星號表示乘法。'],
  ['原本還有 2 點電。最後怎麼把它算進來？',['-','+','*'],1,'即使一圈也沒轉，最後還是要有原本的 2 點。']
 ]],
 '1-3':['energy = int(input())\nif energy □ 60□\n    print("GO")\nelse:\n    print("□")',[
  ['電量至少 60 才能起飛。哪個符號也包含剛好 60？',['>','>=','<'],1,'代入 60 試試。60 大於 60 不成立，但它等於 60。'],
  ['條件結束了。哪個符號表示下面接一組動作？',[':',')','?'],0,'在 if 的條件後面加上冒號，下一行再縮排。'],
  ['電量只有 59，會走到 else。這時要印出哪個訊息？',['GO','WAIT'],1,'電量還不夠起飛，請在 else 下方印出等待訊息 WAIT。']
 ]],
 F02:['for i in range(□):\n    right(1)\n    □',[
  ['山脊每天都不同。stairs() 會讀出今天的階數，要怎麼讓迴圈自己調整？',['3','stairs()','1'],1,'固定次數只能飛過特定地圖。把讀到的階數交給 range。'],
  ['每階先向右一格，再做什麼？這一行也要在迴圈裡。',['up(1)','right(1)','up(2)'],0,'每階只升高一格。兩個動作要對齊，才能每輪一起執行。']
 ]],
 '1-5':['n = int(input())\ntotal = □\nfor i in range(n):\n    x = int(input())\n    if x □ 5:\n        total □ x\nprint(total)',[
  ['n 是箱數，x 是每箱的電量。還沒打開任何一箱時，總量應該是多少？',['n','0','5'],1,'箱數不代表能量。還沒打開箱子，能量應該從零開始。'],
  ['只收下至少 5 點的電池。剛好 5 也要算。',['>','<','>='],2,'「至少」包括剛好的情況，所以比較時要包含等號。'],
  ['這箱合格了。如何把 x 加進之前的總量？',['+=','=','-='],0,'一個等號會蓋掉舊數字。要把原本的 total 和新的 x 加起來。']
 ]],
 '2-3':['n = int(input())\nparts = [""] * n\nfor i in range(n):\n    pos, letter = input().split()\n    parts[□] = letter\nprint("".join(parts))',[
  ['第二行準備了 n 個空位。字母會亂序抵達，要怎麼把文字序號 pos 轉成整數，放進方括號？',['pos','int(pos)','i'],1,'i 記錄到達順序。請用 int 把序號 pos 轉成整數當作位置。']
 ]]
};
// One expression at a time, always with a tap-only option.
const typingSlot={'1-2':1,'1-3':0,'1-5':2,'2-3':0};
function lessonFor(m){return m&&!m.variant&&!m.free&&!m.daily&&m.i<5&&briefs[m.id]}
function firstLesson(m){
 let step=0,busy=false;
 active=m;
 const stages=[
  ['認識方向','小帆要去右邊的星晶。right 是向右，up 是向上。哪一行可以向右飛兩格？',0,'現在先沿著底下這排飛。往右是 right。'],
  ['換一個方向','上方還有一顆星晶。括號裡都寫 2，哪個指令可以往上飛？',1,'right 只會讓小帆往右。要上升，請選 up。'],
  ['你來決定','最後一顆星晶在哪個方向？選出最後一行。',0,'看看小帆和星晶，它們在同一排。']
 ];
 openPage('啟動風車','風起原野　·　第一次帶路','<div id="seed"></div>');
 const stamp=session;
 let x=0,y=3;
 const history=[],lit=new Set();
 function display(){
  const done=step===stages.length;
  const [title,desc,right,tip]=done?['再看一次','電腦從上到下，一行一行照著做。把三行連起來，就是你剛寫的第一段程式。']:stages[step];
  $('#seed').innerHTML=`<div class="seedTop"><b>${title}</b><span>${icon('gem')} ${step} / 3</span></div>
   <div id="firstBoard" class="board"></div><div class="sequence">${[0,1,2].map(i=>`<code class="${i===step?'await':''}">${history[i]||'· · ·'}</code>`).join('')}</div>
   <p id="seedAsk" aria-live="polite">${desc}</p>${done?"":helpButton}
   <div class="choices">${done?'<button class="primary" id="seedDone">讓風車轉起來</button>':['right(2)','up(2)'].map((name,i)=>`<button class="light" data-seed="${i}">${name}</button>`).join('')}</div>`;
  const paint=()=>board($('#firstBoard'),m.grid,x,y,lit);
  paint();
  if(done){$('#seedDone').onclick=()=>finish(m);return}
  giveHints([['找右邊跟你同一排的第一顆星晶。','抬頭看。下一顆星晶在正上方。','小帆還要橫著走還是直著走？'][step],right?'up(1) 往上飛一格。兩格就把括號裡的 1 換成 2。':'right(1) 會向右飛一格，走兩格要換哪個數字？','這一步選 '+m.cmd[right][0]+'。'+tip]);
  $$('[data-seed]').forEach(b=>b.onclick=async()=>{
   if(busy)return;
   if(+b.dataset.seed!==right){hintNudge?.();$('#seedAsk').textContent=tip;b.classList.add('rethink');return}
   busy=true;history.push(m.cmd[right][0]);
   $$('[data-seed]').forEach(el=>el.disabled=true);
   $('#seedAsk').textContent=right?'往上數兩格。':'往右數兩格。';
   for(let i=0;i<2;i++){
    await delay(240);if(stamp!==session)return;
    if(right===0)x++;else y--;
    lit.add(x+','+y);paint()
   }
   step++;busy=false;sound('gem');display()
  })
 }
 display()
}
function guidedLabel(m){
 return blocks[m.id]?'跟著組程式':['4-2','4-3'].includes(m.id)?'動手實驗':planes[m.id]?'動手推演':m.type==='code'?'打開編輯器':m.type==='pilot'?'開始試飛':'進入任務'
}
function learn(m,at=0){
 if(m.type==='story')return storyPage(m);
 if(m.type==='quiz')return quizLesson(m,false);
 const pages=briefs[m.id];active=m;
 function continueToTask(skip=false){
  state.learned??={};state.learned[m.id]=true;save();
  if(blocks[m.id])assemble(m);
  else if(!skip&&m.id==='4-2')slopeLab('isle3');
  else if(!skip&&m.id==='4-3')compareLab();
  else if(!skip&&planes[m.id])sceneSteps(m);
  else launch(m,true)
 }
 function show(){
  const [title,explain,example,question,answers,correct,why]=pages[at];
  openPage(title,`${m.title}　·　教學 ${at+1} / ${pages.length}`,
   `<div class="tutor">
    ${!at?storyGoal(m):''}<div class="chapterDots" aria-hidden="true">${pages.map((_,i)=>`<i class="${i<=at?'on':''}"></i>`).join('')}</div>
    <div class="explain"><img src="pip.webp" alt="小帆"><p>${esc(explain)}</p></div>
    <pre class="demo">${esc(example)}</pre>${codeWords(example)}
    <h3>${esc(question)}</h3>
    <div id="answerSet" class="choices">${shuffle(answers.map((x,i)=>`<button data-guess="${i}" class="light">${esc(x)}</button>`)).join('')}</div>
    ${helpButton}<p class="reply" id="learnReply" role="status"></p>
    <div class="learnerNav">${at?'<button class="link" id="previousStep">上一步</button>':'<span></span>'}<button id="jumpLesson">直接做任務</button></div>
   </div>`);
  wireWords();giveHints(lessonHints(m,at));
  if(at)$('#previousStep').onclick=()=>{at--;show()};
  $('#jumpLesson').onclick=()=>continueToTask(true);
  $$('[data-guess]').forEach(el=>el.onclick=()=>{
    const hit=+el.dataset.guess===correct,r=$('#learnReply');
    if(!hit){
     hintNudge?.();if(m.id!=='1-2'||at===1)tagRetry(m.id);el.classList.add('rethink');
     r.textContent=r.textContent?why:'用上面的例子再試一次。需要的話，按「看小例子」。';return
    }
    sound('gem');r.classList.add('good');r.textContent=why;
    const last=at===pages.length-1;
    $('#answerSet').innerHTML=`<span class="prediction">${icon('check')} ${esc(answers[correct])}</span><button id="nextLesson" class="primary">${last?guidedLabel(m):'下一步'}</button>`;
    $('#jumpLesson').hidden=true;
    $('#nextLesson').onclick=()=>{if(last)return continueToTask();at++;show()};
    $('#nextLesson').focus({preventScroll:true})
  })
 }
 show()
}
function fillSlots(template,values){
 let n=0;return template.replaceAll('□',()=>values[n++]??'□')
}
function assemble(m){
 const [template,steps]=blocks[m.id],answers=[];
 active=m;
 const pilot=m.type==='pilot';
 function refresh(){
  const k=answers.length,ready=k===steps.length,source=fillSlots(template,answers),entry=steps[k];
  const typed=!ready&&typingSlot[m.id]===k;
  const question=ready?'讀一次你組好的程式，再讓它跑跑看。':entry[0];
  const chunks=template.split('□');
  const syntax=chunks.map((s,i)=>esc(s)+(i===steps.length?'':i<k?`<b>${esc(answers[i])}</b>`:i===k?'<mark> ? </mark>':'<span>＿</span>')).join('');
  openPage(m.title,`練習　·　${ready?'實際執行':`填入第 ${k+1} 格，共 ${steps.length} 格`}`,
   `<div class="tutor">
    ${pilot?'<div class="board" id="littleRoute"></div>':''}
    <p class="ask" id="slotQuestion">${question}</p>
    <pre class="demo buildCode">${syntax}</pre>${codeWords(source)}
    ${typed?`<form id="tryType">
     <label for="oneToken">試著只打問號那一格，或點「看選項」。</label>
     <div class="typeLine"><input id="oneToken" aria-describedby="slotQuestion" type="text" maxlength="30" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"><button class="primary" type="submit">填入</button><button type="button" class="link" id="seePieces">看選項</button></div>
    </form>`:''}
    <div id="slotSet" class="choices" ${typed?'hidden':''}>${ready?'':shuffle(entry[1].map((x,i)=>`<button class="light" data-piece="${i}">${esc(x)}</button>`)).join('')}</div>
    ${ready?"":helpButton}<div id="buildReply" class="reply" role="status"></div>
    <div class="learnerNav"><button class="link" id="stepBack">${k?'改上一格':'重看教學'}</button><button id="writeOwn">自己寫程式</button></div></div>`);
  wireWords();
  const stamp=session;
  if(pilot){
   const b=flightBoards(m)[0];
   board($('#littleRoute'),b.grid,b.start[1],b.start[0])
  }
  $('#stepBack').onclick=()=>{if(!k)return learn(m);answers.pop();refresh()};
  $('#writeOwn').onclick=()=>{state.own??={};state.own[m.id]=true;save();launch(m,true)};
  const msg=$('#buildReply');
  if(!ready){
   giveHints([entry[3],missionHints(m)[1],'這格可以填「'+entry[1][entry[2]]+'」。'+entry[0]]);
   function putPiece(guess,button){
    if(guess!==entry[1][entry[2]]){
     hintNudge?.();button?.classList.add('rethink');if(guess)tagRetry(m.id);
     msg.textContent=!guess?'先填入一個符號或一小段程式，也可以點「看選項」。':
      guess.normalize('NFKC')===entry[1][entry[2]]?'意思對了！切換成英文半形再試一次，程式才能讀懂。':
      guess==='≥'?'意思對了！Python 要用大於和等號兩個半形符號，依序打出來。':'這一格再試一次。先對照上面的提示。';
     return
    }
    answers.push(guess);sound('gem');refresh()
   }
   $$('[data-piece]').forEach(b=>b.onclick=()=>putPiece(entry[1][+b.dataset.piece],b));
   if(typed){
    $('#tryType').onsubmit=e=>{
     e.preventDefault();
     const word=$('#oneToken').value.trim();
     putPiece(m.id==='2-3'?word.replace(/^int\s*\(\s*pos\s*\)$/,'int(pos)'):word)
    };
    $('#seePieces').onclick=()=>{
     $('#tryType').hidden=true;$('#slotSet').hidden=false;
     $('#slotSet button').focus({preventScroll:true})
    }
   }
   return
  }
  // Change the input once more before accepting the assembled program.
  const transfer={
   '2-3':['依序收到 1 K、2 Y、0 S，最後會顯示什麼？',['KYS','SKY','YKS'],1,'位置 0 是 S，1 是 K，2 是 Y。依位置讀出 SKY。'],
   '1-2':['如果今天風車只轉 1 圈，會印出多少？',['3','5','14'],1,'一圈得 3，加上原有的 2。'],
   '1-3':['換成電量 60，會印出哪一個？',['GO','WAIT'],0,'60 符合大於或等於 60。'],
   '1-5':['輸入兩箱，能量是 4 和 5。最後印出多少？',['9','4','5'],2,'4 不合格，只有 5 被加入。'],
   'F02':['如果階梯變成 4 階，會向上幾次？',['1 次','4 次'],1,'每一輪有一次 up(1)，階數就是輪數。']
  }[m.id];
  function go(){
   $('#slotSet').innerHTML=`<button class="primary" id="runBuilt">${pilot?'讓飛艇出發':'執行我的程式'}</button>`;
   $('#runBuilt').onclick=async()=>{
    $('#runBuilt').disabled=true;msg.textContent='正在執行…';
    const boards=pilot?flightBoards(m):null,testBatch=pilot?[]:cargoTests(m);
    const outcome=pilot?await sendJob('pilot-worker.js',{boards,code:source,pilot:null}):await execute(source,testBatch.map(t=>t[0]));
    if(stamp!==session)return;
    const fail=outcome.find((r,i)=>r.error||(pilot?!r.ok:r.value!==testBatch[i][1]));
    if(fail){msg.textContent=fail.error||fail.reason||'實際輸出和預期不同，再看一次程式。';$('#runBuilt').disabled=false;return}
    if(pilot){
     const b=boards[0],lit=new Set();
     for(const f of outcome[0].frames){
      if(stamp!==session)return;
      lit.add(f.col+','+f.row);board($('#littleRoute'),b.grid,f.col,f.row,lit);
      msg.textContent=f.note;
      await delay(165)
     }
     if(stamp!==session)return
    }
    sound('gem');msg.classList.add('good');
    msg.textContent=pilot?`安全抵達！同一段程式通過了 ${boards.length} 條航線。`:`輸入 ${m.tests[0][0].split('\n').join('、')}，印出 ${outcome[0].value}。全部 ${outcome.length} 組測試通過。`;
    $('#slotQuestion').textContent='程式跑完了！';
    $('#slotSet').innerHTML='<button class="primary" id="builtDone">完成任務</button>';
    $('#builtDone').onclick=()=>{
     if(pilot){state.stars[m.id]=Math.max(1,state.stars[m.id]||0);m.report={stars:1,lines:source.split('\n').length,legs:boards.length,coached:true}}
     finish(m,true)
    }
   }
  }
  if(!transfer)return go();
  $('#slotQuestion').textContent=transfer[0];
  $('#slotSet').innerHTML=shuffle(transfer[1].map((x,i)=>`<button class="light" data-apply="${i}">${esc(x)}</button>`)).join('');
  $$('[data-apply]').forEach(b=>b.onclick=()=>{
   if(+b.dataset.apply!==transfer[2]){tagRetry(m.id);b.classList.add('rethink');msg.textContent=transfer[3];return}
   msg.textContent=transfer[3];msg.classList.add('good');go()
  })
 }
 refresh()
}


function hangar(){
 const routes=[
  ['ride','ship','雲海兜風','追風賽、救援雲鯨、悠遊　·　直接試飛'],
  ['mail','flag','夜航郵局','送出一封遲了三十年的信　·　'+nightCount()+' / 4 枚郵戳'],
  ['dock','ship','我的飛艇',esc(state.night.name)+'　·　船型、命名、塗裝、尾旗'],
  ['logbook','book','第六盞燈','重溫主線對話，閱讀每座島的來信'],
  ['charts','bulb','動手推演','逐步看懂一段程式，再試著修好它'],
  ['drop','flag','投信兜風','看準落點，把信投進三種風向下的郵袋'],
  ['deck','code','程式試飛','用 Python 控制飛艇'],
  ['labs','lab','AI 實驗室','訓練模型，觀察預測'],
  ['arcade','flag','隨機航線','用積木探索新地圖'],
  ['daily','fire','每日挑戰',`連續學習 ${streak()} 天`],
  ['books','book','漂流信','飛到雲海裡，接住五座島的來信'],
  ['collection','gem','星晶收藏',`目前有 ${balance()} 顆星晶`]
 ];
 openPage('飛艇港','選一種玩法',`<div class="list">${routes.map(([id,iconName,name,sub])=>`<button class="row" data-go="${id}"><b class="num">${icon(iconName)}</b><span>${name}<small>${sub}</small></span></button>`).join('')}</div>`)
}
function voyageWin(m,next,won,first){
 const label=first?`+20 XP　·　+${gems(m)} 星晶`:'再次完成';
 const report=m.report;
 const destination=won?'雲島港':next.i!==m.i?islands[next.i][0]:next.title;
 const guided=!!report?.coached;
 const review=planes[m.id]||m.type==='story'||reasoning[m.id]||blocks[m.id]||m.type==='pilot'||m.type==='idea';
 openPage(won?'五座島都復航了！':m.title+'　完成',label,
 `<div class="voyageWin">
 ${rewardsLine(m,first)}
 ${m.id==='1-1'?'<canvas id="firstSignal" aria-label="風車啟動，電台收到訊號"></canvas>':''}
 ${first&&canReadScene(m.id)?'<p class="wake">'+esc(wakeLines[m.id])+'</p>':''}
 <div class="explain"><img src="pip.webp" alt="小帆"><p>${esc(m.why)}</p></div>
 ${report?`<div class="winStars">${starsFor(report.stars)} ${guided?'引導試飛完成，自己寫可以挑戰三星。':`用 ${report.lines} 行飛完 ${report.legs} 條航線。`}</div>`:''}
 ${guidedOnly(state,m)&&!report?'<p class="guidedHint">引導練習完成。之後可在航行日誌試著自己寫。</p>':''}
 <p class="portLabel">${won?'故事終章':'下一站'}　<b>${esc(destination)}</b>${won||!canReadScene(next.id)?'':`<small class="portHook">${esc(lighthouseGoals[next.id])}</small>`}</p>
 ${won?btn('重看第六盞燈','logbook','light')+btn('前往夜航郵局','mail','alt'):''}
 <div class="choices"><button class="primary" id="takeWheel">${pixel('ship')} 駕駛飛艇</button>
 ${btn(won?'實作挑戰':'直接到下一關',won?'exam':next.id,'link')}</div>
 ${nightHook(m)}
 ${review?`<details><summary>想多練一下？</summary><div class="actions">
 ${m.type==='story'?'<button class="light" id="trySort">挑戰完整排序</button>':''}
 ${planes[m.id]?btn('動手推演','walk-'+m.id,'light'):''}${blocks[m.id]||planes[m.id]?btn('自己寫一次','own'+m.id,'light'):''}
 ${faultFiles[m.id]?btn('自己出題找錯','fault-'+m.id,'light'):''}
 ${reasoning[m.id]?btn('挑戰變化題','V'+m.id,'light'):''}
 ${m.type==='pilot'?btn('所有試飛','deck','light'):''}
 ${m.type==='idea'?btn('查看提案','5-7','light'):''}</div></details>`:''}
 </div>`);
 if(m.id==='1-1')firstSignal();
 if(m.type==='story')$('#trySort').onclick=()=>extraSequence(m,()=>voyageWin(m,next,won,false));
 $('#takeWheel').onclick=()=>cruise(won?null:next,m)
}
