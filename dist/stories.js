'use strict';
// The text always explains the action before it names the protocol.
// Each scene is also the state shown just before the corresponding practice choice.
const fieldTerms = {
 address:['網路上的地址','IP 位址','天文台是人記得的名字。電腦傳資料時，需要像 192.0.2.8 這樣的地址才能找到目的地。'],
 lookup:['用名字查地址','DNS','你知道店名，翻通訊錄就能查到地址。瀏覽器也可以用網站的名字查到它的網路地址。'],
 line:['先建立連線','TCP','像兩人先接通電話。這套傳送規則也會處理遺漏和順序，讓收到的資料照原來的先後交給程式。'],
 lock:['確認對方，保護內容','TLS','瀏覽器會檢查網站出示的身分證明（憑證）是否有效、符合網址。雙方也約好怎麼加密，讓外人難以偷看或悄悄改動內容。'],
 ask:['一問一答的規則','HTTP','瀏覽器說「我要天氣圖」是請求。網站回答「找到了，給你」是回應。這套規則讓兩邊讀得懂彼此的訊息。'],
 secure:['受保護的網頁通訊','HTTPS','你和網站仍然一問一答，只是交談有加密保護。這能保護傳輸，網站寫的內容是否可信，仍要另外判斷。'],
 packet:['分小份寄送','封包','一張大照片可以拆成很多小份傳送。想像每一份都裝進標有地址的小信封，這就是封包。'],
 router:['幫忙選下一站','路由器','就像郵件分揀站。路由器查看封包的目的地址，決定把它交給哪一站。'],
 missing:['收到「找不到」的回覆','404','網站有回話，但找不到你要的內容。舊連結指向已移走的照片，就可能收到這種回覆。'],
 weight:['每個讀數要算多重','權重','若亮度乘 2、溫度乘 1，亮度多 1 分就讓總分多 2 分。乘上的數字叫權重。'],
 bias:['額外加上的固定值','偏差','兩個讀數加權後得 5，再加固定的 −2，就得到 3。訓練時也能改變這個固定值。'],
 relu:['把負數變成零','ReLU','輸入 −2 得到 0，輸入 3 仍是 3。加上這樣的轉換，模型就能學會更複雜的關係。'],
 sigmoid:['把分數轉成機率估計','sigmoid','分數是 0 時得到 0.5，愈高就愈靠近 1。這是模型的估計，仍然可能猜錯。'],
 forward:['從讀數一路算出答案','前向傳播','拿目前的設定，從第一層開始算。每一層把結果交給下一層，最後得到預測。'],
 label:['練習時拿來對照的答案','標籤','拿昨天早上的雲量猜中午雨量，實際量到的中午雨量就是這筆練習的標籤。'],
 loss:['用數字表示猜得有多偏','損失','這個例子把預測和答案的差乘上自己，也就是平方。差 2 分的損失是 4，差 1 分是 1。'],
 gradient:['看哪個方向會讓錯誤變大','梯度','稍微增加某個設定，損失會上升還是下降？在這個例子裡，梯度為正表示增加設定會使損失上升。'],
 backward:['從誤差往回算','反向傳播','從最後的損失開始往前一層層算，找出各個設定的改變會怎麼影響損失。這一步還沒改動設定。'],
 update:['依照結果調整設定','最佳化器','這次用的做法叫梯度下降。沿著梯度反方向走一小步，希望把損失降低。每步有多大會受到學習率影響。']
};
const journeys={
 '2-1':{
  intro:['小帆想看今天的天氣圖','小澄迷失在霧裡。要取得天氣圖，你可以用開網頁的工具，叫「瀏覽器」。點一下，它就會替小帆去天文台拿天氣圖。','打開天文台網站'],
  stages:[
   ['天氣圖放在哪裡？','天文台有一台專門回覆大家的電腦，叫「伺服器」。只知道網站的名字，還得像查通訊錄一樣，找出它的網路地址。','查天文台的地址',['lookup','address']],
   ['找到地址了！','知道地址，就像查到電話號碼。現在要讓兩邊確認能互相傳話，這叫「建立連線」。','跟天文台連線',['line']],
   ['兩邊能說話了','瀏覽器先核對對方的身分，再把通訊內容「加密」。這樣就算有人在路上偷看，也讀不懂。','核對身分並加密',['lock']],
   ['該告訴對方要什麼了','瀏覽器說「請給我今天的天氣圖」。這種把需要的東西說清楚的訊息，叫做「請求」。','送出請求',['ask']],
   ['天文台收到你的話了','伺服器找到圖，回答「找到了，這張給你！」這份答覆叫「回應」。瀏覽器收到後，就可以把圖畫在螢幕上。','接收回應，看天氣圖',['ask']],
  ],
  reveal:['天氣圖到了！','剛才瀏覽器開口要圖，天文台回傳圖片。網頁上這種一問一答有一套共同規則，叫做 HTTP。','換我拿星空圖',['ask','secure']],
  task:[
   ['今晚要去另一個網站拿星空圖。只知道它的名字，先做什麼？','查出網路地址','直接把圖打開','圖還在另一台電腦上。我們得先知道該去哪裡找它。'],
   ['地址查到了，雙方還沒說上話。下一步呢？','建立連線','等對方把圖傳來','就像查到了電話號碼，還要撥出去，兩邊才有辦法交談。'],
   ['兩邊已經連上了。要怎麼避免別人偷看？','核對身分並加密','直接傳送內容','連上只代表能通話。要保護內容，還得先確認對方，再讓外人讀不懂。'],
   ['通訊已經加密了。對方還不知道小帆想看哪張圖。','送出請求','收下回應','對方還沒聽到你要什麼。先告訴它「請給我星空圖」。'],
   ['對方聽到了，也找到星空圖了。怎麼讓圖出現在螢幕上？','接收回應並顯示','再查一次地址','對方已經準備好回答了。只差把圖收回來。']
  ],
  final:['星空圖到了！','你送出請求，對方傳回回應。剛剛這一問一答還有加密保護，這就是網址開頭常見的 HTTPS。'],
  note:'這段示範假設第一次造訪網站，需要查地址、建立新連線。實際瀏覽時有些步驟可以重用，也有其他連線方式。'
 },
 '3-3':{
  intro:['這顆晶石會發光嗎？','小帆做了一台辨識器。它會把亮度和溫度變成一個猜測。跟著兩個數字走一遍就懂了。','打開感測器'],
  stages:[
   ['先拿到兩個讀數','亮度是 3，溫度是 1。機器用來判斷的線索叫「特徵」。先把兩個數字交給它。','輸入讀數',[]],
   ['讓不同線索占不同分量','中間那一層叫隱藏層。這裡先把亮度乘 2，減去溫度，再加上固定的 −1。另一個單元也會用自己的算式計分。','算出兩個分數',['weight','bias']],
   ['把負分變成零','第一個單元得到 4，另一個得到 −2。兩邊都把負分改成 0，正分保留。這個操作叫 ReLU。','處理負分',['relu']],
   ['把結果合在一起','最後一層叫輸出層。它接到 4 和 0，這次各乘 1，加起來再減 3，得到總分 1。','算出總分',['weight']],
   ['讓總分更好理解','用一個叫 sigmoid 的函式，把分數換成 0 到 1 之間的數字。總分 1 會得到大約 0.73。','換成機率估計',['sigmoid']],
   ['最後才做決定','我們約好估計值達到 0.5 就猜「會發光」。這條分界線叫作門檻。','和門檻比一比',[]]
  ],
  reveal:['它猜會發光！','從讀數出發，一層層算出預測，叫做「前向傳播」。換你接手另一組讀數，看看這次結果會不會改變。','換我判斷',['forward']],
  task:[
   ['換了一顆晶石。連線索都還沒拿到，該先做什麼？','輸入讀數','先猜會發光','先讀出感測器測到的亮度和溫度。'],
   ['有了亮度 2、溫度 1。下一步要讓兩個單元各自算什麼？','依權重和偏差計分','直接比較門檻','最後的機率估計還沒算出來，先算中間那層的分數。'],
   ['兩個分數是 2 和 −1。依照剛學的規則怎麼處理負分？','把負分變成零','把正分變成零','負分會歸零，正分保留。'],
   ['現在有 2 和 0 兩個結果，輸出層該做什麼？','合成一個總分','重新讀取溫度','兩個結果都已經在手上，可以算出最後的分數了。'],
   ['總分是 −1，還無法直接當成機率。怎麼做？','換成機率估計','把 −1 當成機率','機率要落在 0 和 1 之間。'],
   ['估計值約 0.27，達到 0.5 才猜會發光。這顆呢？','猜不會發光','猜會發光','0.27 小於門檻 0.5。']
  ],
  final:['這次猜不會發光','換了亮度讀數，同樣的規則就能產生不同預測。還要拿實際結果來比，才知道有沒有猜對。']
 },
 '4-1':{
  intro:['幫小帆校正預測器','預測器老是把風力猜得太大。這次只有一個可以調整的數字，我們用它練習怎麼從錯誤中學習。','拿出昨天的紀錄'],
  stages:[
   ['準備一筆有答案的例子','昨天的感測器讀數是 1，實際風力是 3。把真實答案留著，等一下就能知道預測差多少。','拿出練習資料',['label']],
   ['先讓模型猜一次','這個小模型只會做乘法。目前的設定是 5，叫作權重。把讀數 1 乘上 5，就得到它的預測。','算出預測',['weight','forward']],
   ['量一量猜得有多偏','猜 5，答案是 3，差了 2。這次把差值乘上自己，得到 4。這種衡量錯誤大小的數字叫作損失。','計算損失',['loss']],
   ['找出該往哪裡調','如果把 5 調得更大，就會離 3 更遠。從損失往回算，找出設定改變時損失會怎麼變，叫做反向傳播。','往回找方向',['backward','gradient']],
   ['小幅調整一次','這次算出的梯度是正的，表示加大設定會讓損失上升。我們往反方向，把權重從 5 調到 4。','把設定調小',['update']]
  ],
  reveal:['再猜一次，真的更接近了','現在猜 4，和答案 3 只差 1，損失從 4 降成 1。訓練時會在許多例子上反覆練習。','換我調一次',['loss','update']],
  task:[
   ['換一台預測器。要知道猜得準不準，應該先準備什麼？','有答案的練習資料','隨意改設定','得先有能拿來比較的真實答案。'],
   ['讀數是 1，答案是 4。現在的權重是 2。','先算模型的預測','直接算損失','還不知道模型猜什麼，沒辦法比較。'],
   ['模型猜 2，真實答案是 4。下一步呢？','比較兩者算損失','再讀一遍資料','已經有了猜測與答案，可以量出誤差。'],
   ['損失是 4。該先了解哪件事？','往回算調整方向','刪掉真實答案','先弄清楚設定對錯誤有什麼影響。'],
   ['現在猜 2，比答案 4 小。增加權重會更接近，這次怎麼調？','把權重調到 3','把權重調到 1','往更接近 4 的方向試一小步。']
  ],
  final:['這次損失也變小了','模型從猜 2 變成猜 3，比先前更接近答案 4。下次換資料，也要重新判斷該調大還是調小。']
 }
};


// A small animated diagram. No external images, URLs or network requests.
function linkScene(phase,night){
 const navy='#172449', gold='#ffc64a', ivory='#fff2c4';
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const line=(d,c,w=1)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
 const path=(d,c)=>`<path fill="${c}" d="${d}"/>`;
 const at=(x,y,art,cl='')=>`<g transform="translate(${x} ${y})"><g class="${cl}">${art}</g></g>`;
 const cloud=path('M0 0h4v-4h5v-3h7v-4h12v3h4v5h6v3h8v2H0z',night?'#6272ac':'#fffdf0')+box(2,2,42,2,night?'#515f94':'#bedef5');
 const firmament=night?['#172252','#5958a9','#ed9a90']:['#3297d5','#88dafa','#ffdfaf'];
 const gradient=`<defs><linearGradient id="airshade" x2="0" y2="1"><stop stop-color="${firmament[0]}"/><stop offset=".72" stop-color="${firmament[1]}"/><stop offset="1" stop-color="${firmament[2]}"/></linearGradient></defs>`;
 const sparkle=(x,y,c)=>box(x-2,y,5,1,c)+box(x,y-2,1,5,c);
 const back=gradient+box(0,0,300,97,'url(#airshade)')+
  (night?Array.from({length:53},(_,k)=>k%9?sparkleDot(k):sparkle(5+(k*71)%291,5+(k*13)%49,ivory)).join(''):
   path('M104 12h4V8h13v4h4v13h-4v4h-13v-4h-4z','#fff1a6'))+
  at(-7,23,cloud)+at(154,26,cloud)+at(276,42,cloud)+at(79,73,cloud)+
  path('M0 64h24v-9h21v10h24v4h17v12h18v-6h13v-5h12v-4h16v-6h17v5h18v9h11v-4h13v-7h12v-3h13v8h35v-9h36v39H0z',night?'#414e8d':'#68acce')+
  path('M0 79h54v3h27v6h30v-6h18v1h34v-6h11v-3h12v6h19v6h31v-6h64v19H0z',night?'#26386a':'#4986ab')+
  at(112,95,cloud)+at(178,92,cloud)+at(-14,96,cloud);
 function sparkleDot(k){return box(4+(k*47)%292,3+((k*k+5*k)%49),1+(k%3===0),1,ivory)}
 const island=path('M-43 0h86v9h-6v8h-7v7h-9v4H8v7H-7v-4h-12v-6h-9v-6h-6v-6h-9z',navy)+
  path('M-39 5h78v3h-6v8h-6v6h-8v3H5v6h-9v-4h-11v-5h-9v-6h-7v-5h-8z','#6e5990')+
  path('M-5 7h10v11H1v7h-4v-9h-2zM11 8h15v6h-8v6h-7zM-30 9h11v6h-11z','#453e76')+
  box(-42,1,84,6,'#267269')+box(-42,0,84,4,night?'#5db498':'#8fcb44')+box(-40,0,80,1,night?'#c7da91':'#f5e775')+
  box(15,5,5,18,'#2a91d6')+box(16,5,2,23,'#8be8fc')+box(19,12,1,10,ivory)+box(-32,-3,2,4,'#417b39')+box(-33,-4,4,2,gold);
 const tree=box(-1,-8,3,9,'#683938')+path('M-1 -19h3v4h2v4h2v3h2v4H-7v-4h2v-4h2v-3h2z',navy)+path('M0 -17h1v4h2v4h2v3H-5v-3h2v-3h3z','#129573')+box(-3,-10,2,3,'#81c950');
 const weather=path('M-11 -26h3v-3h6v3h3v6H-2v3h-6v-3h-3z',gold)+
   path('M-4 -14v-4h4v-4h8v3h4v3h2v4H-4z','#fffbe8')+box(-4,-12,18,2,'#afcff6');
 const chart=night?line('M-12 -12l6 -11 10 4 7 -8','#84dfff')+sparkle(-12,-12,ivory)+sparkle(-6,-23,gold)+sparkle(4,-19,ivory)+sparkle(11,-27,ivory):weather;
 const screen=box(-23,-38,46,32,navy)+box(-21,-36,42,28,'#ffebae')+box(-19,-34,38,25,navy)+
   box(-17,-32,34,21,night?'#323784':'#50b4de')+box(-17,-32,34,3,'#fff9e9')+box(-16,-31,2,1,'#ff5e4d')+box(-12,-31,2,1,'#ffac32')+
   box(-6,-6,12,3,navy)+box(-16,-4,32,4,navy)+box(-14,-3,28,2,'#ba9a86')+
   (phase>=6?chart:phase===0?path('M-4 -25v14l4 -4 3 5 3 -2 -3 -5h5z',ivory):box(-11,-20,22,4,navy)+box(-10,-19,Math.min(20,phase*4),2,gold));
 const observatory=box(-20,-29,40,29,navy)+box(-18,-26,36,24,'#df9966')+box(-15,-26,21,24,'#ffe8a9')+
   box(-23,-31,46,6,navy)+box(-21,-29,42,2,'#ef6444')+box(-5,-14,10,14,navy)+box(-3,-12,6,12,'#985443')+box(0,-7,2,2,gold)+
   [-13,-5,3,11].map(x=>box(x,-22,5,6,navy)+box(x+1,-21,3,4,phase>=3?'#ffe06c':'#65c9e9')).join('')+
   path('M-19 -31v-8h3v-5h4v-4h5v-3h14v3h6v4h4v5h3v8z',navy)+
   path('M-17 -32v-5h3v-5h4v-4h5v-3h10v3h6v4h4v5h3v5z','#4774b8')+
   path('M-16 -32v-5h3v-5h4v-3h5v-3h3v5h-3v6h-2v5z','#97e8f8')+box(1,-48,4,16,navy)+
   line('M-8 -37l-17 -13',navy,9)+line('M-8 -37l-17 -13',gold,5)+line('M-24 -52l-5 7',navy,4)+line('M-25 -53l-5 7','#5fe0f5',2)+
   box(12,-57,2,15,navy)+box(14,-57,10,6,'#ef5b39')+box(14,-57,9,1,'#ffbe43');
 const lock=path('M-7 1v-9h3v-3h9v3h3v9h-4v-7H-3v7z',navy)+box(-10,-2,21,15,navy)+box(-8,0,17,11,gold)+box(-7,0,15,2,ivory)+box(-1,3,3,5,navy);
 const mail=box(-13,-9,26,18,navy)+box(-11,-7,22,14,'#fff9dc')+line('M-11 -7L0 2 11 -7','#df653c',2)+box(-2,0,5,4,'#d94430');
 const card=box(-15,-10,30,20,navy)+box(-13,-8,26,16,night?'#383f88':'#58bfe7')+at(0,19,chart);
 const pin=path('M-7 -12h14v3h3v12h-4v4h-3v4h-6V7h-3V3h-4V-9h3z',navy)+
  path('M-6 -10h12v3h2V1H5v4H2v4h-4V5H-5V1H-8v-8h2z','#f35a37')+box(-3,-6,6,6,ivory);
 const middle=phase===2?at(150,44,pin,'stampIn'):phase===3?at(150,46,sparkle(-11,0,ivory)+sparkle(0,0,ivory)+sparkle(11,0,ivory),'stampIn'):
  phase===4?at(150,43,lock,'stampIn'):phase===5?at(150,46,mail,'mailOut'):phase===6?at(150,46,card,'mailBack'):'';
 const link=phase>=3?line('M78 46H222',navy,4)+`<path d="M78 46H222" stroke="${phase>=4?'#84ffd9':'#fff8d2'}" stroke-width="2" stroke-dasharray="5 3"/>`:'';
 const labels=['電腦和遠方的天文台','天文台準備回話','找到網路地址','雙方已連上','連線已加密','請求送到天文台',night?'星空圖回到螢幕':'天氣圖回到螢幕'];
 return `<div class="netScene"><svg viewBox="0 0 300 97" shape-rendering="crispEdges" aria-label="${labels[phase]}" role="img">${back+link+at(53,69,island+at(-31,0,tree)+at(28,0,tree)+screen)+at(247,69,island+at(28,0,tree)+at(35,1,tree)+observatory)+middle}</svg><div class="sceneNames"><span>小帆的電腦</span><span>${night?'月光觀測站':'星望天文台'}</span></div></div>`
}
// Each input changes the numbers all the way through the displayed model.
function modelScene(id,phase,trying){
 const x=trying?2:3,y=1,a=2*x-y-1,b=y-x,z=Math.max(a,0)+Math.max(b,0)-3,p=1/(1+Math.exp(-z));
 const w=trying?2:5,target=trying?4:3,loss=(w-target)**2,g=2*(w-target),newW=w-.25*g;
 const steps=id==='3-3'?[
  ['晶石辨識器','會發光嗎？'],['感測器',`亮度 ${x}　溫度 ${y}`],
  ['隱藏層',`${x} × 2 − ${y} − 1 = ${a}\n${y} − ${x} = ${b}`],
  ['負分歸零',`${a} 保留　${b} 變成 0`],['輸出層',`${a} + 0 − 3 = ${z}`],
  ['機率估計',`${z} 換成約 ${p.toFixed(2)}`],['門檻比較',`${p.toFixed(2)} ${p>=.5?'≥':'<'} 0.5`],
  ['模型預測',p>=.5?'會發光':'不會發光']
 ]:[
  ['風力預測器','先猜，再核對'],['昨天的紀錄',`讀數 1　實際風力 ${target}`],
  ['模型猜測',`1 × ${w} = ${w}`],['比較答案',`預測 ${w}　答案 ${target}\n相差 ${Math.abs(w-target)}`],
  ['損失',`${Math.abs(w-target)} × ${Math.abs(w-target)} = ${loss}`],['調整方向',g>0?'猜得太大，調小一點':'猜得太小，調大一點'],
  ['再算一次',`新預測 ${newW}　答案 ${target}\n損失只剩 ${(newW-target)**2}`]
 ];
 const [name,msg]=steps[phase];
 return `<div class="modelScene"><span>${pixel(id==='3-3'?'gem':'bolt')}${name}</span><strong>${esc(msg)}</strong></div>`
}


// An optional reference is grouped by everyday meaning instead of the spelling of a term.
function termCards(keys,label='這一步的名字'){
 if(!keys.length)return '';
 const cards=keys.map(k=>{
  const [plain,term,why]=fieldTerms[k];
  return `<details class="termItem" name="fieldWord"><summary>${esc(plain)}<b>${esc(term)}</b></summary><p>${esc(why)}</p></details>`
 }).join('');
 return `<details class="termShelf"><summary>${label}</summary>${cards}</details>`
}
function fieldIndex(id){
 const allKeys=[...new Set([...journeys[id].stages,...[journeys[id].reveal]].flatMap(s=>s[3]))];
 return termCards(allKeys,id==='2-1'?'網頁小辭典':'剛剛用過的名詞')
}
function storyPage(m,practice=false){
 active=m;
 const lesson=journeys[m.id],isWeb=m.id==='2-1',n=lesson.stages.length;
 const back=from||'isle'+m.i;
 let i=0,revisiting=-1,order=[];
 function art(phase,handsOn){
  return isWeb?linkScene(phase,handsOn):modelScene(m.id,phase,handsOn)
 }
 function mount(title,tag,phase,text,controls,extra=''){
  const len=practice?n+1:n+2,pos=practice?i:phase;
  openPage(title,`${m.id}　·　${tag}　${pos+1} / ${len}`,
   `<section class="walkthrough">
    <div class="stepRibbon" aria-hidden="true">${Array.from({length:len},(_,j)=>`<i class="${j<=pos?'on':''}"></i>`).join('')}</div>
    ${art(phase,practice)}
    <div class="fieldTalk" aria-live="polite"><img src="pip.webp" alt="小帆"><p>${esc(text)}</p></div>
    <div class="stageButtons">${controls}</div>
    <p id="fieldReply" role="status"></p>
    ${extra}
    </section>`,false,back)
 }
 function display(){
  if(!practice){
   const pages=[lesson.intro,...lesson.stages,lesson.reveal];
   const [title,msg,action,keys=[]]=pages[i],last=i===n+1;
   const returnTask=revisiting>=0;
   const terms=last?fieldIndex(m.id):termCards(keys,'這一步的名詞');
   mount(title,returnTask?'複習示範':'跟著小帆做',i,msg,
    `<button id="perform" class="primary">${returnTask?'回到剛才那一步':esc(action)}</button>`,
    `<div class="stageLinks">
      ${i>0?'<button id="earlier">上一步</button>':'<span></span>'}
      ${returnTask?'<button id="fromStart">從頭看示範</button>':i===0&&state.stories?.[m.id]?'<button id="skipDemo">我想再挑戰</button>':''}
    </div>${terms}${last&&lesson.note?`<p class="scopeNote">${esc(lesson.note)}</p>`:''}`);
   if(i>0)$('#earlier').onclick=()=>{i--;display()};
   if(returnTask)$('#fromStart').onclick=()=>{revisiting=-1;i=0;display()};
   if(!i&&!returnTask&&state.stories?.[m.id])$('#skipDemo').onclick=()=>{practice=true;i=0;display()};
   $('#perform').onclick=()=>{
    if(returnTask){i=revisiting;revisiting=-1;practice=true}
    else if(last){
     state.stories??={};state.stories[m.id]=true;
     state.learned??={};state.learned[m.id]=true;save();
     i=0;practice=true
    }else i++;
    display()
   };
   $('#perform').focus({preventScroll:true});
   return
  }
  if(i===n){
   const [title,msg]=lesson.final;
   mount(title,'任務結果',n+1,msg,'<button class="primary" id="fieldDone">完成任務</button>',fieldIndex(m.id));
   $('#fieldDone').onclick=()=>finish(m);
   $('#fieldDone').focus({preventScroll:true});
   return
  }
  const [q,correct,wrong,why]=lesson.task[i];
  const slot=order[i]??=Math.random()<.5?0:1;
  const choices=slot?[wrong,correct]:[correct,wrong];
  const title=isWeb?'換你拿星空圖':m.id==='3-3'?'換你判斷另一顆晶石':'換你校正預測器';
  mount(title,'自己試試看',i+1,q,choices.map((x,k)=>`<button id="pick${k}" class="light">${esc(x)}</button>`).join(''),
    `${helpButton}<div class="stageLinks"><button id="showField">看這一步的示範</button><button id="replayStory">從頭看教學</button></div>${termCards(lesson.stages[i][3],'這一步的名詞')}`);
  giveHints(journeyHints(m.id,i));
  $('#showField').onclick=()=>{revisiting=i;practice=false;i++;display()};
  $('#replayStory').onclick=()=>{revisiting=-1;practice=false;i=0;display()};
  for(let k of [0,1])$('#pick'+k).onclick=()=>{
   if(k!==slot){
    hintNudge?.();$('#fieldReply').textContent='這一步再試試，也可以重看示範。';
    $('#pick'+k).classList.add('rethink');return
   }
   sound('gem');i++;display()
  };
  $('#pick0').focus({preventScroll:true})
 }
 display()
}


// Optional retrieval practice stays outside the main reward calculation.
const recapTerms={
 '2-1':[
  ['用網站名稱查到地址','DNS 查詢 IP 位址'],
  ['讓兩邊建立連線','建立 TCP 連線'],
  ['確認身分並保護通訊','TLS 交握與憑證驗證'],
  ['瀏覽器開口要圖','送出 HTTP 請求'],
  ['天文台回傳圖片，瀏覽器顯示','接收 HTTP 回應']
 ],
 '3-3':[
  ['讀取亮度和溫度','輸入特徵'],
  ['在中間各自計分','隱藏層的加權和與偏差'],
  ['將負數變成零','ReLU 啟動函式'],
  ['把結果合成一個總分','輸出層加權'],
  ['把總分換成機率估計','sigmoid 函式'],
  ['依分界線做決定','門檻分類']
 ],
 '4-1':[
  ['取出練習資料與真實答案','帶標籤的訓練資料'],
  ['算出這次猜測','前向傳播'],
  ['比較猜測和答案','計算損失'],
  ['往回算改變設定會有什麼影響','反向傳播求梯度'],
  ['調整模型設定','最佳化器更新參數']
 ]
};
function extraSequence(m,leave){
 const steps=recapTerms[m.id],pool=shuffle(steps.map((_,i)=>i));
 if(pool.every((x,i)=>i===x))pool.push(pool.shift());
 let placed=[],names=false,complete=false;
 openPage('把步驟串起來',m.title+'　·　自選練習',`
 <p>照剛才示範的順序點選。點已編號的步驟可以撤回。</p>
 <div class="list" id="extraOrder"></div>${helpButton}
 <div id="result" role="status" class="response"></div>
 <div class="actions"><button id="wordMode" class="link">顯示正式名稱</button><button class="primary" id="checkOrder">檢查順序</button></div>
 <div class="stageLinks"><button id="leaveOrder">回到過關畫面</button><button id="clearOrder">重排</button></div>
 ${fieldIndex(m.id)}`);
 const check=$('#checkOrder'),mode=$('#wordMode');
 function paint(){
  const group=[...placed,...pool.filter(i=>!placed.includes(i))];
  $('#extraOrder').innerHTML=group.map((id,i)=>`<button class="row ${i<placed.length?'selected':''}" data-card="${id}"><b class="num">${i<placed.length?i+1:'＋'}</b><span>${steps[id][0]}${names?`<small>${steps[id][1]}</small>`:''}</span></button>`).join('');
  $$('[data-card]').forEach(el=>el.onclick=()=>{
   const id=+el.dataset.card;
   if(placed.includes(id))placed=placed.filter(i=>i!==id);else placed.push(id);
   feedback('');paint()
  });
  if(complete)$$('[data-card]').forEach(el=>el.disabled=true);
  check.disabled=placed.length!==steps.length;
  const bad=placed.findIndex((x,i)=>x!==i),k=bad<0?placed.length:bad;
  $('#pipHelp').innerHTML='';$('#askPip').hidden=complete||k>=steps.length;
  $('#askPip').textContent='小帆提示';$('#askPip').setAttribute('aria-expanded','false');
  if(k<steps.length){const s=journeys[m.id].stages[k];giveHints(['先看第 '+(k+1)+' 步。'+s[0],s[1],'這一步請選「'+steps[k][0]+'」。'])}
 }
 mode.onclick=()=>{names=!names;mode.textContent=names?'只看白話版':'顯示正式名稱';paint()};
 $('#clearOrder').onclick=()=>{placed=[];feedback('');paint()};
 $('#leaveOrder').onclick=leave;
 check.onclick=()=>{
  const mistake=placed.findIndex((x,i)=>x!==i);
  if(mistake<0){
   sound('win');feedback('順序正確！你可以切換名稱，對照每一步的意思。',true);
   check.textContent='完成加練';check.onclick=leave;
   complete=true;paint();
   $('#clearOrder').hidden=true;
   return
  }
  placed.splice(mistake);paint();
  feedback((mistake?'前 '+mistake+' 步正確。':'')+journeys[m.id].stages[mistake][1])
 };
 paint()
}
