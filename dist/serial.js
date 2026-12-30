'use strict';
// Scenes are keyed to the next playable problem. The reader never awards lesson credit.
const voyageActs=[
 ['風起原野','還沒說完的話','雷雨切斷了五島的航燈。你跟小帆聽見一個女孩在霧裡求救。先修好電台，讓她聽見你們。'],
 ['星望天文台','會走路的光','小澄終於聽見你了。她傳來的圖只剩半張，得向天文台調出另一張，才找得到她。'],
 ['神經晶谷','藏在光裡的名字','小澄的燈一直在移動。晶谷的水晶能把光變成數字，我們要從反光裡認出真正的信號。'],
 ['動力工坊','說不出口的約定','那是會飛的圖書館「紙燕號」！小帆一直欠它一個結局。得教飛艇在霧中跟上那對交替亮起的燈。'],
 ['天際王城','靠岸以前','你找到了紙燕號。天亮前風向就要變了，得打通王城的航道，帶小澄和整船的書平安靠岸。']
];
const chapterNames=['第一章','第二章','第三章','第四章','第五章'];
const novelEpisodes={
 dawn:['霧裡多了一盞燈',[
  ['港','你是{船}新來的見習駕駛。今晚第一次值班，搭檔是一隻把護目鏡戴反了的狐狸。','打聲招呼','port'],
  ['帆','我叫小帆，是你的領航員。瞧，五座島各有一盞航燈。霧再厚，沿著燈飛就能回家。','數一數航燈','lit'],
  ['港','轟！一道雷打中山頂的供電塔。五盞燈一起熄了。小帆抱緊懷裡那本舊書，指向窗外。','望向霧裡','storm'],
  ['帆','一、二、三、四、五……那邊怎麼還有一盞？地圖上那裡明明是空的！','打開備用收音機','six'],
  ['聲','沙……沙……有人在說話。把旋鈕往聲音清楚的地方轉。','聽她說完','radio','tune'],
  ['澄','這裡是小澄。霧太厚了，我們找不到港口。天亮一變風，就會被吹進外海。有人聽得見嗎？','', 'six','reply'],
  ['帆','{回話}……咦，發報鍵沒亮！電池只夠收聽。我們得先去風車島，讓她聽到我們。','登上{船}','book'],
  ['帆','雷把手動舵卡住了，船還能照指令飛。你負責告訴它方向，我來看路。先從右邊那座島開始。','跟小帆學開船','mill']
 ]],
 '1-2':['一格也不能少',[
  ['港','補給船把發報機送來了。你按下開關，指針動了一下，又掉回去。','看看電表','mill'],
  ['帆','電池裡剩兩點電。風車每轉一圈就多三點。風忽大忽小，我們總不能每次都拆開電表重算吧？','試著讓電表自己算','meter']
 ]],
 '1-4':['山壁上的三個腳印',[
  ['帆','電量夠了！可天線還在山谷底，聲音全撞回來了。看那條山路，每一階都長得一模一樣。','看小帆示範','mill'],
  ['你','向右、向上。再向右、再向上。如果多出十階，難道要把同兩句話寫十次嗎？','找出重複的動作','path']
 ]],
 '1-6':['壓在書裡的紙條',[
  ['港','一陣風差點把電池箱捲走。小帆的書掉在甲板上，露出一張字跡歪歪扭扭的紙條。','撿起紙條','book'],
  ['紙','「下次靠岸，換你念最後一頁。」下面蓋著半枚燕子印。小帆默默把紙條收回去。','', 'book','trust'],
  ['帆','{書話}我們得先把電池送上山。借我看看以前的飛行紀錄，或許能猜出哪段路最顛。','翻開飛行紀錄','path']
 ]],
 '2-1':['找一張完整的天空',[
  ['澄','我看到{色}的光了！你們在我右邊……等等，窗外的星星也在轉。我分不清方向了。','接住半張圖','chart'],
  ['帆','她傳來的圖只拍到雲。天文台每晚都會留下天氣圖，兩張一比，就知道她在哪片雲裡。','接通天文台','scope'],
  ['岑','我是今晚的值班員阿岑。圖在天文台的網站上。你來開口要一張，我在這一頭把它傳回去。','跟著小帆取圖','scope']
 ]],
 '2-4':['署名小澄的急件',[
  ['聲','「是我，小澄！快把登入碼傳過來，我就能把完整位置給你。」','檢查信封','mail'],
  ['帆','可她剛才說自己連方向都分不清……這封信上還蓋了跟書裡一樣的燕子印。','', 'mail','verify'],
  ['岑','原本的電台傳來回話了。小澄說她沒寄過這封信。先收好登入碼，我陪你認認其他幾封。','打開模擬信箱','scope']
 ]],
 '2-6':['被擦掉的座標',[
  ['岑','剛剛有人想用普通訪客的身分改海圖。幸好被你的閘門攔住，原始讀數都還在。','攤開觀測表','chart'],
  ['帆','這一格一格，每格都是那片天空的亮度。先找到最亮的那一格，記下它在哪一排、哪一欄。','標出最強的光','scope']
 ]],
 '3-1':['兩面鏡子',[
  ['港','一個亮點忽然變成兩個。小帆追著第一個跑，一頭撞進晶谷的鏡牆。','扶起小帆','cave'],
  ['帆','別笑。谷口這扇門要兩面鏡子都照到光才開。這裡的晶石能替線索打分數，我們來試試。','調整第一顆晶石','both']
 ]],
 '3-3':['會發光的石頭',[
  ['帆','一顆晶石只會算一個分數。可我們要從整片反光裡認出一盞燈，得讓幾顆晶石接力。','把晶石接起來','cave'],
  ['岑','拿我手裡這顆做實驗。把亮度和溫度交給第一層，跟著看每一層把什麼交給下一層。','預測晶石會不會亮','both']
 ]],
 '3-6':['只有白天的相簿',[
  ['港','識別器在相簿裡表現得很好。一對準霧裡，它卻連小帆的護目鏡都當成了航燈。','翻到最後一張','cave'],
  ['岑','糟糕，這整本都是晴天的照片。我手上還有兩包資料，你想先看看哪一包？','','chart','sample'],
  ['帆','這道光一直在等我們回話。先試試機器在陌生的夜裡還認不認得它，再穿過前面的礦坑。','把資料重新分組','cave']
 ]],
 '4-1':['借了很久的書',[
  ['帆','{坦白}這本《回家的路》是我第一次單獨借的書。翻到最後一頁時，底下只有一大片空白。','聽小帆說下去','book'],
  ['帆','小澄說，誰借走它，誰就接著寫。我答應要念給她聽。可我怕結尾寫壞了，一直躲著沒去還。','', 'book','promise'],
  ['澄','小帆？原來一直在接我訊號的是你！我也有件事……呼——風把船推走了！','抓緊舵輪','six'],
  ['帆','風力表又猜得太大了。工坊裡有昨天的實測紀錄。我們先看差多少，再動一點點旋鈕。','校準預測器','works']
 ]],
 '4-3':['一長、一短',[
  ['澄','還記得借書暗號嗎？左燈亮久一點，右燈亮短一點。兩盞輪流亮，重疊的光是霧裡的倒影。','打開兩盞試燈','both'],
  ['帆','先教機器挑出「只有一盞亮」的瞬間。我負責聽節奏。你能在試燈上做出其中一個瞬間嗎？','確認燈號','both','lamps'],
  ['你','只亮一邊就算，左右都可以。谷口的門要兩邊一起亮，那套規則不能直接搬來。','帶著燈號進實驗室','single']
 ]],
 'LAB2':['霧的另一面',[
  ['岑','燈號抓得到了。可我對過航報，你前面那條路昨天有霧，警報器卻沒響。','打開值班簿','works'],
  ['帆','萬一漏掉一片霧，就可能跟丟她。要是一路亂響，船也會繞到沒電。看看兩種錯各有幾次吧。','試調預警器','chart']
 ]],
 '5-1':['第零號泊位',[
  ['澄','我叫小澄，是紙燕號的見習館員。今晚是我第一次替大家帶路。燈滅時，我怕挨罵，繞了好久才敢求救。','回應小澄','library'],
  ['你','{安慰}我今晚也是第一次值班。現在我們一起想辦法。','翻開入港紀錄','book'],
  ['岑','雷雨讓王城的登記機卡住了。每個井字號都要擦掉前一個字母，才能讀到船的名字，排進靠岸隊伍。','修復登記機','city']
 ]],
 '5-4':['窄巷裡的風聲',[
  ['澄','泊位找到了，碼頭的升降橋卻沒放下來。訊息得經過好幾座中繼站，才能傳到最底下。','展開王城線路圖','city'],
  ['帆','每一站又分出兩條支線。先找最深的那條，看看訊息最多得經過幾層。然後我們就能沿著巷道去送補給。','從第一站往下找','path']
 ]],
 '5-6':['留給下一個人',[
  ['澄','補給收到了！離最後一道閘門開放還有幾分鐘。我想留一張卡片給下一個第一次值班的人。','抽出一張空白卡','library'],
  ['帆','如果有個工具，能在我不敢求助的時候幫我開口就好了。可我也不希望它偷偷把我的事告訴所有人。','', 'book','future'],
  ['澄','先把你的點子寫成一個可以試的小計畫吧。我們把它夾進書裡，下次靠港就拿來試。','看看未來的三種工具','city']
 ]],
 end:['第六盞燈的下一頁',[
  ['澄','你從一開始就想{回聲}。後來我一直看著那道{色}的光，想著，至少有一個人還在那頭等我。','把書遞給小帆','library'],
  ['帆','{約定}我想了整晚，只寫出第一句。「有一天，兩個第一次值班的人，都以為只有自己在害怕。」','翻開夾在書裡的卡片','book'],
  ['澄','{提案}我把卡片放到借書袋裡了。下一位讀者，能替我們寫下試過後的結果。','拿起鉛筆','book'],
  ['你','小帆空出最後一行，等你接下去。寫一句想留給下一個人的話，或用鉛筆旁的小紙條。','把這句話寫進書裡','book','line'],
  ['港','「{結尾}」{讀者}小帆沒有再把書藏起來。牠把借書證夾回第一頁，兩隻手把書交還給小澄。','抬頭看看天空','sun'],
  ['聲','「這裡是{船}嗎？我是山脊的夜班郵差。聽說你們找得回迷路的東西。我有一封信……已經等了三十年。」','收好這段航記','sun']
 ]]
};
// Only show a consequence when the preceding main-route tasks are complete.
const wakeLines={
 '1-1':'風車轉起來了。「看得到我的燈嗎？」小澄的聲音清楚多了。可我們還得等補給船送來發報機，才能回答她。',
 F01:'補給船照著三行指令靠岸了。木箱裡裝著一台發報機，正好能把聲音送回去。',
 '1-2':'風速一變，電表就跟著更新。小帆指著起飛線上的「60」，差一點點也能飛嗎？',
 '1-3':'電表停在 60，放行燈亮了。你們帶著天線往山頂飛去。',
 '1-4':'同兩個動作重複三次，天線越過了山壁。前面那段路卻多了一階。',
 F02:'山脊多高，飛艇就爬幾階。山頂的電台亮了一下，又暗了下去。',
 '1-5':'壞掉的小電池留在原地。剩下的電量剛好夠把發報機送到山頂。',
 '1-6':'小帆對照飛行紀錄，圈出最容易顛簸的一段。最後兩道風口就在前面。',
 '1-7':'電池接好了！山谷另一頭終於聽得到你們了。',
 '2-1':'天氣圖和星空圖都攤在桌上了。阿岑又傳來一張照片，偏偏最亮的地方缺了一角。',
 '2-2':'少掉的那份補回來了。照片下有行小字，字母的次序全亂了。',
 '2-3':'字母各自回到編號的位置。「向北」兩個字浮了出來。附近還飄著一串編過號的飛行指令。',
 F03:'飛艇照原本的順序轉向北方。收件匣突然響個不停。',
 '2-4':'你沒有交出登入碼。阿岑鬆了口氣，接著把觀測站的鑰匙交給你保管。',
 '2-5':'訪客可以看地圖，卻不能動筆改。怎麼讓每個入口都記住這條規則呢？',
 F04:'閘門把可疑的修改請求留給了值班員。阿岑趕緊去查原始紀錄。',
 '2-6':'你標出第一個最亮的位置。阿岑把昨天同一片天空的圖送往最後一道通訊閘。',
 '2-7':'兩份觀測圖都通過查核，可以放心疊在一起了。',
 '3-1':'兩面鏡子都照到光時，大門開了。谷裡卻滿是忽明忽暗的反光。',
 '3-2':'負分一律變成零，微光不再把分數拉低。來試試把這條規則裝在船上。',
 F05:'閘門只讓達到門檻的讀數通過。小帆想再加一個判斷，試試看能不能認出更複雜的光。',
 '3-3':'晶石會算出自己的猜測了。換成照片或文字時，又該用哪種工具？',
 '3-4':'圖像交給擅長找圖案的模型。小帆拿來一本標好答案的相簿，想知道它猜對了幾張。',
 '3-5':'兩排答案對齊了。小帆發現，機器常把左右顛倒的兩種光混在一起。',
 F06:'同一段計算換個次序再用一次，兩邊的差距都看得到了。',
 '3-6':'留下從沒看過的夜景當考題。小帆在星光裡認出了那個熟悉的節奏。',
 '3-7':'你穿過礦坑，終於能把那一長一短的光看清楚了。',
 '4-1':'第一次修正後，猜的風力離實際數字近了一點。小帆把手移到控制每步大小的旋鈕上。',
 '4-2':'旋鈕不再一下就轉過頭。遠處傳來兩聲清脆的鈴響。',
 '4-3':'四種明暗組合都分對了。你把這次練好的模型鎖進舵輪旁的小盒子。',
 F07:'你們跟上了第一串交替的燈光。小帆翻出一疊訓練紀錄，想確定該保留哪一份。',
 '4-4':'比較沒拿來練習的紀錄後，你挑出更可靠的版本。阿岑卻在航報上圈出了一團霧。',
 LAB2:'預警器通過驗證。小帆又指著一條線問，萬一感測器壞了呢？',
 F08:'拔掉故障的感測器後，飛艇轉入備援航道。霧太厚了，得查查航海手冊。',
 '4-5':'助手把答案和航報放在一起，方便小帆核對。可是航報末尾多了一行奇怪的命令。',
 '4-6':'陌生的指令沒能改變航線。現在可以讓舵輪跟著那對燈穿過最後一道霧了。',
 '4-7':'你訓練的模型認出了燈號。書頁翻動的聲音從霧裡傳來。',
 '5-1':'多印的字擦掉了，紙燕號終於能排進靠岸名單。',
 '5-2':'前面的船依次離開碼頭。紙燕號需要一個夠高的泊位，不能撞到書架。',
 '5-3':'在一排高度中，你找到了第一個放得下紙燕號的泊位。可升降橋還懸在半空中。',
 '5-4':'最後一站收到開橋信號了。橋的另一頭，巷子都被霧遮住了。',
 '5-5':'能走的巷子全都標過了。現在要親自去找掛著旗幟的補給點。',
 F09:'探路隊沿原路退回岔路，終於找到旗幟。剩下的燃料只夠飛最短的一趟。',
 F10:'補給箱落上紙燕號的甲板。小澄翻開手心裡一張沾著油墨的空白卡。',
 '5-6':'你看過三種可能的工具。小澄把空白卡推到你面前，想聽聽你的設計。',
 '5-7':'提案卡收進書裡了。城門開放，最後一次掌舵由你來。',
 '5-8':'最後一道閘門升起。天亮以前，兩艘船都進了港。'
};

const actorNames={'港':'航行手記','聲':'電台傳來的聲音','帆':'小帆','紙':'書裡的紙條','你':'你','澄':'小澄','岑':'阿岑'};
const forks={
 reply:['我想告訴她……',['「我聽見了！」','「附近有什麼？」']],
 trust:['把紙條遞回去',['「我等你想說再說。」','「那是誰的印章？」']],
 verify:['要怎麼確認？',['回到原本的電台問她','照信裡的新號碼問'],0,'新號碼也是寄信的人給的。要是有人冒充小澄，接電話的也可能是他。回到剛才聯絡過她的電台試試。'],
 sample:['想知道夜裡準不準，該用哪一包測試？',['同一段晴天影片的截圖','另外一晚拍的霧景'],1,'這些截圖跟它練過的畫面太像了。找一個沒見過的夜晚，才比較接近今晚的航行。'],
 promise:['你會怎麼陪小帆？',['「我幫你接下一句。」','「我先聽，你慢慢念。」']],
 future:['卡片上先畫什麼？',['斷線也能用的路標','看得見的警鈴','會先問我的助手']]
};
const suggestedLines=['如果你也迷路了，試著喊一聲。我們會聽。','風太大的時候，可以兩個人一起掌舵。'];
function initNovel(s,oldVersion){
 s.novel??={seen:{},offset:{},choice:{},line:'',mail:0};
 const v=s.novel;
 if(oldVersion&&oldVersion<=6){
  v.mail=letterCount(s);
  if(v.mail===5)v.seen.end=true;
  if(s.welcomed||missions.some(m=>s.done[m.id]))v.recap=true;
 }
}
function inheritNovel(s,x){
 const v=s.novel;
 const hasProgress=missions.some(m=>s.done[m.id]);
 if(!x||typeof x!=='object'){v.mail=letterCount(s);if(hasProgress)v.recap=true;return}
 for(const [id,[,pages]] of Object.entries(novelEpisodes)){
  if(!canReadScene(id,s))continue;
  if(x.seen?.[id]===true)v.seen[id]=true;
  const offset=x.offset?.[id];
  if(Number.isInteger(offset)&&offset>=0&&offset<pages.length&&!v.seen[id])v.offset[id]??=offset
 }
 for(const [id,[,names]] of Object.entries(forks)){
  const c=x.choice?.[id];if(Number.isInteger(c)&&c>=0&&c<names.length)v.choice[id]??=c
 }
 if(typeof x.line==='string'&&x.line.length<=96&&!v.line)v.line=x.line.trim();
 if(Number.isInteger(x.mail))v.mail=Math.min(letterCount(s),Math.max(v.mail,x.mail));
 if(hasProgress&&!v.seen.dawn&&v.offset.dawn==null)v.recap=true
}
function canReadScene(id,s=state){
 if(id==='dawn')return true;
 if(id==='end')return letterCount(s)===5;
 const index=missions.findIndex(m=>m.id===id);
 return index>=0&&missions.slice(0,index).every(m=>s.done[m.id]||s.extra.includes(m.id)&&m.i===missions[index].i)
}
function storyWords(text,v=state.novel){
 const c=v.choice;
 const words={
 船:state.night.name,色:state.post?.[0]===1?'薄荷色':'琥珀色',
 回話:c.reply?'「小澄，附近有什麼？」':'「小澄，我們聽見了！」',
 回聲:c.reply?'問我身旁有什麼':'讓我知道你聽見了',
 書話:c.trust?'「燕子？是……一個老朋友的。」':'「謝謝你沒追問。等過了風口，我再告訴你。」',
 坦白:c.trust?'你問過我那枚燕子印。現在你知道是誰的了。':'那天你說會等我想說再說。我想，現在可以了。',
 安慰:c.promise?'你慢慢說。我和小帆都在聽。':'剛才我答應幫小帆接下一句，這次換我幫你帶下一段路。',
 約定:c.promise?'你說會聽我慢慢念。那……我要念囉。':'你說會幫我接下一句。這次可不准溜走喔。',
 提案:state.idea?.[0]?.trim()?'你的「'+['裝置端 AI','多模態 AI','AI 代理'][state.idea.k||0]+'」提案寫著「'+Array.from(state.idea[0].trim()).slice(0,38).join('')+(Array.from(state.idea[0].trim()).length>38?'…':'')+'」。':'下次靠岸，我想把試驗的結果寫給你。',
 結尾:v.line||suggestedLines[c.promise||0],
 讀者:state.post?.[3]===1?'守燈人聽完，讓出半張長凳，拍拍身邊的位置。':'一個孩子把手舉得老高。「下一個換我借！」'
 };
 return text.replace(/\{([^}]+)\}/g,(_,k)=>words[k]??'')
}
function storyAct(id){return id==='end'?4:missions.find(m=>m.id===id)?.i??0}
function sceneNumber(id){
 if(id==='dawn')return '序章';
 if(id==='end')return '終章';
 const i=storyAct(id),list=Object.keys(novelEpisodes).filter(k=>storyAct(k)===i&&k!=='dawn');
 return chapterNames[i]+'　·　第 '+(list.indexOf(id)+1)+' 話'
}
function recapText(){
 const i=letterCount();
 if(i===5)return '紙燕號平安回到港口。小帆把書交還給小澄，下一位讀者正在等你們的故事。';
 const m=current(),prev=missions[missions.indexOf(m)-1];
 return [voyageActs[i][2],prev&&prev.i===i&&passed(prev)?wakeLines[prev.id]:''].filter(Boolean).join(' ')
}
function atStoryPoint(m){
 return m&&missions.includes(m)&&!passed(m)&&m===current()&&canReadScene(m.id)
}
function readNovel(id,done,review=false){
 if(!Object.hasOwn(novelEpisodes,id)||!canReadScene(id))return logbook();
 const [title,pages]=novelEpisodes[id],v=review?JSON.parse(JSON.stringify(state.novel)):state.novel;
 let at=review?0:v.offset[id]||0,clock=0,band=24,lamps=[true,true],stage='',fresh=false;
 const i=storyAct(id);
 const persist=()=>{if(!review){v.offset[id]=at;save()}};
 function close(skip=false){
  if(!review){
   delete v.offset[id];v.seen[id]=true;
   if(id==='dawn')v.recap=false;
   if(id==='5-6'&&v.choice.future!==undefined&&state.idea.k==null)state.idea.k=v.choice.future;
   if(id==='end'&&!v.line)v.line=suggestedLines[v.choice.promise||0];
   save()
  }
  done(skip)
 }
 immersive(`<section class="fable">
  <div class="film"><canvas id="novelArt" aria-hidden="true"></canvas>
  <div id="artCast"></div><div id="chapterTitle"></div></div>
  <div class="readerBar"><div><strong id="heading">${sceneNumber(id)}</strong><span id="scenePlace">${id==='dawn'?'雲島港':id==='end'?'天亮以後':voyageActs[i][0]}</span></div>
   <button id="omitStory">${review?'回故事簿':id==='dawn'?'略過序章':id==='end'?'略過終章':'略過此話'}</button></div>
  <section class="talkPaper">
   <div class="talkHead"><b id="talker"></b><span id="beatMeter"></span></div>
   <div aria-live="polite" id="novelText"></div>
   <div id="propZone"></div>
   <div class="talkBottom"><button class="storyPrev" id="readPrev">上一句</button><div id="novelActions"></div></div>
  </section></section>`,'storyMode');
 $('#omitStory').onclick=()=>close(true);
 $('#readPrev').onclick=()=>{if(at>0){at--;draw()}};
 function advance(){if(at===pages.length-1)return close();at++;draw()}
 function draw(){
  const [who,text,action,scene,task]=pages[at];
  stage=scene;fresh=at===0;
  const actions=$('#novelActions'),zone=$('#propZone'),titleArt=$('#chapterTitle');
  const lead=id==='dawn'&&fresh;
  titleArt.innerHTML=fresh?`<h1 class="${lead?'skyTitle':'actName'}">${lead?'雲島航記':title}</h1>${lead?'<div class="skyLatin">第六盞燈</div>':''}`:'';
  $('#artCast').innerHTML=castArt(who,id,stage);
  $('#talker').textContent=actorNames[who];
  $('#beatMeter').textContent=(at+1)+' / '+pages.length;
  $('#readPrev').style.visibility=at?'visible':'hidden';$('#readPrev').disabled=!at;
  $('#novelText').textContent=storyWords(text,v);
  zone.innerHTML='';persist();
  const label=review&&at===pages.length-1?'回故事簿':storyWords(action,v);
  const nextButton=()=>{actions.innerHTML=`<button id="readNext" class="primary">${esc(label)}</button>`;$('#readNext').onclick=advance};
  if(forks[task]){
   const [prompt,answers,correct,hint]=forks[task];
   zone.innerHTML='<div class="questionNote" id="storyNote" role="status">'+esc(prompt)+'</div>';
   actions.innerHTML=answers.map((a,j)=>`<button class="light" id="reply${j}">${esc(a)}</button>`).join('');
   answers.forEach((_,j)=>$('#reply'+j).onclick=()=>{
    if(correct!=null&&j!==correct){$('#storyNote').textContent=hint;sound('bad');return}
    v.choice[task]=j;advance()
   })
  }else if(task==='tune'){
   zone.innerHTML=`<div class="receiver"><input id="dialNovel" type="range" aria-label="調整頻率" min="0" max="100" value="${band}"><b id="novelFreq"></b></div><div id="reception" class="questionNote" role="status"></div>`;
   const input=$('#dialNovel');input.value=String(band);
   function tune(){
    band=+input.value;const d=Math.abs(band-76);
    $('#novelFreq').textContent='刻度 '+band;
    $('#reception').textContent=d<=3?'「聽得到嗎？這裡是小澄……」':(d<15?'「小……澄……」':'只聽見沙沙聲。')+(band<76?'往右調一點。':'往左調一點。');
    if(d<=3){sound('gem');nextButton()}
    else{actions.innerHTML='<button id="tuneHelp" class="light">請小帆幫忙調頻</button>';$('#tuneHelp').onclick=()=>{input.value='76';tune();$('#readNext').focus()}}
   }
   input.oninput=tune;tune()
  }else if(task==='lamps'){
   zone.innerHTML='<div class="testLamps"><button id="beamLeft"></button><button id="beamRight"></button></div><div class="questionNote" id="lampNote" role="status"></div>';
   const names=['左燈','右燈'];
   function sync(){
    ['#beamLeft','#beamRight'].forEach((k,j)=>{const el=$(k);el.textContent=names[j]+(lamps[j]?'亮':'暗');el.setAttribute('aria-pressed',String(lamps[j]));el.onclick=()=>{lamps[j]=!lamps[j];sync()}});
    const ok=lamps[0]!==lamps[1];
    $('#lampNote').textContent=ok?'叮！一邊亮、一邊暗，正好是小澄的信號。':lamps[0]?'兩盞都亮。點一下其中一盞把它關掉。':'全暗了。點一盞燈試試。';
    $('#readNext').disabled=!ok;
    if(ok)sound('gem')
   }
   nextButton();sync()
  }else if(task==='line'){
   zone.innerHTML='<label class="endLine"><small>留給下一個人，請勿填個資</small><input id="storyLine" maxlength="48" autocomplete="off"></label>';
   const input=$('#storyLine');input.value=v.line;input.placeholder=suggestedLines[v.choice.promise||0];
   input.oninput=()=>{v.line=input.value.trim();persist()};nextButton();
   $('#readNext').onclick=()=>{v.line=input.value.trim()||input.placeholder;advance()}
  }else nextButton();
  const focus=task==='tune'?'#dialNovel':task==='lamps'?'#beamLeft':task==='line'?'#storyLine':forks[task]?'#reply0':'#readNext';
  $(focus).focus({preventScroll:true});modal.scrollTop=0
 }
 draw();
 skyLoop($('#novelArt'),(a,dt)=>{
  if(!stillSky())clock+=dt;
  drawNovelArt(a,clock,stage,fresh,band,lamps,i)
 })
 bindNovelLayout()
}

function bindNovelLayout(){
 const paper=$('.talkPaper'),screen=$('.fable');
 if(typeof ResizeObserver==='undefined'||!paper||!screen)return;
 function size(){screen.style.setProperty('--paperHeight',paper.offsetHeight+'px')}
 size();
 const watch=new ResizeObserver(()=>{size();window.dispatchEvent(new Event('resize'))});
 watch.observe(paper);
 const stop=releaseScreen;releaseScreen=()=>{watch.disconnect();stop()}
}
function storyGoal(m){
 if(!missions.includes(m)||!canReadScene(m.id)||passed(m))return '';
 return '<div class="actTrail">'+esc(lighthouseGoals[m.id])+'</div>'
}
function storyHome(){
 const v=state.novel;
 if(!v.seen.dawn)return openFirst();
 if(!state.welcomed&&!missions.some(passed))return welcome();
 if(v.mail<letterCount())return catchMail(()=>storyHome());
 if(letterCount()===5)return v.seen.end?logbook():readNovel('end',logbook);
 from='';launch(current())
}
function openFirst(restart=false){
 const v=state.novel;
 v.recap=false;
 if(restart)delete v.offset.dawn;
 readNovel('dawn',()=>{
  if(!state.welcomed&&!missions.some(passed))welcome(true);
  else logbook()
 })
}
function novelEntry(){
 const v=state.novel;
 if(v.offset.dawn!=null&&!v.seen.dawn)return openFirst();
 if(v.recap){
  openPage('上次飛到哪裡？','雲島航記　·　故事回顧',speech(recapText())+
  `<p>已保留你原來的進度。可以先看看小帆第一次遇見你的那個晚上，或從原本的關卡接續。</p>
  <div class="actions">${btn('從序章看起','prologue','light')}${btn('接續原進度','resumeOld')}</div>`);
  return
 }
 if(!v.seen.dawn)return openFirst();
 if(!state.welcomed&&!missions.some(passed))return welcome();
 if(v.mail<letterCount()||letterCount()===5&&!v.seen.end||v.offset[current().id]!=null)return storyHome()
}
function catchMail(done){
 const v=state.novel;
 const next=()=>{
  if(v.mail<letterCount())return letterPage(v.mail,()=>{v.mail++;save();next()});
  if(letterCount()===5&&!v.seen.end)return readNovel('end',()=>{mapView();done()});
  done()
 };next()
}
function logbook(){
 const n=letterCount(),v=state.novel,m=current();
 const replay=(id,label)=>`<button class="row" data-go="replay-${id}"><b class="num">${icon('book')}</b><span>${esc(novelEpisodes[id][0])}<small>${label} · ${v.seen[id]?'重溫':'閱讀'}</small></span></button>`;
 const shelf=voyageActs.map(([place,name],i)=>{
  if(i>n)return `<div class="row"><b class="num">${icon('lock')}</b><span>${chapterNames[i]}　${place}<small>完成前一章後揭曉</small></span></div>`;
  const eps=Object.keys(novelEpisodes).filter(id=>id!=='dawn'&&id!=='end'&&storyAct(id)===i);
  return `<details ${i===Math.min(n,4)?'open':''}><summary>${chapterNames[i]}　${name}　·　${count(chapters[i])}/${chapters[i].length}</summary>`+
    eps.map(id=>canReadScene(id)?replay(id,islands[i][0]+' '+id):`<div class="row"><b class="num">${icon('lock')}</b><span>抵達 ${id} 時揭曉</span></div>`).join('')+
    (i<n?`<button class="row" data-go="letter${i}"><b class="num">${icon('star')}</b><span>${lettersAtSea[i][0]}<small>章末來信 · ${[0,3].includes(i)?'可改選':'重溫'}</small></span></button>`:'')+'</details>'
 }).join('');
 const cast='<p><b>你</b>　'+esc(state.night.name)+'的見習駕駛，第一次值班就遇上雷雨。</p><p><b>小帆</b>　負責看路的領航狐，總把一本舊書抱得緊緊的。</p><p><b>小澄</b>　'+(n>=3?'會飛的圖書館「紙燕號」上的見習館員。':'困在濃霧裡，試著用燈光告訴我們她在哪裡。')+'</p>'+(n>=1?'<p><b>阿岑</b>　在星望天文台值夜班的貓頭鷹，負責保管觀測圖。</p>':'');
 openPage('第六盞燈','主線故事　·　已收集 '+n+' / 5 封信',`<section class="storyShelf">
 <div class="storyLead"><div><strong>${n===5?'天亮以後':voyageActs[n][0]+' · 前情提要'}</strong><p>${esc(recapText())}</p></div>
 ${n===5&&v.seen.end?btn('重溫終章','replay-end'):btn(n===5?'讀完終章':'繼續主線','start')}</div>
 <details><summary>同行的人</summary>${cast}</details>
 ${replay('dawn','序章')}${shelf}
 ${n===5?`<p class="savedLine">${v.line?'「'+esc(v.line)+'」':''}</p><div class="actions">${btn('重寫最後一頁','rewrite','light')}${btn('走進夜航郵局','mail','alt')}</div>`:''}
 <p class="muted">重溫對話不會改動原來的選擇。章末信件可以重新選擇。</p>
 <div class="actions">${btn('新手教學','welcome','link')}${btn('全部任務','journal','light')}${btn('回地圖','home','alt')}</div></section>`,false,'home')
}
