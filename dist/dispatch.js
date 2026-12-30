'use strict';
// A runnable example, one change, then a new task. Both modes run the same interpreter.
const mailCode=[
 {
  title:'叫醒印字機',explain:'印字機等著你說話。print 是「印出」，括號裡放要印的東西。兩邊的半形引號告訴電腦，中間是一段文字。',
  example:'print("早安")',input:'',task:'把「早安」改成「開門」，讓值班員知道你到了。只印出開門兩個字。',
  starter:'print("早安")',tokens:['print(','"','開門',')'],tests:[['','開門']],clue:'留下 print、括號和引號，只換掉引號裡面的文字。',why:'括號告訴電腦要處理哪一段，成對的引號標明文字的頭尾。'
 },
 {
  title:'算出需要幾張郵票',explain:'input() 讀一行文字，int 把它轉為整數。先算等號右邊，再用左邊的名字 n 記住結果。星號 * 代表乘法。試算每封 3 張。',
  example:'n = int(input())\nprint(n * 3)',input:'4',task:'夜班每封信要 2 張郵票，整批再加 1 張急件郵票。讀取封數 n，印出總張數。每批只加一次。',
  starter:'n = int(input())\nprint()',tokens:['n',' = ','int(input())','\n','print(',' * ',' + ','1','2',')'],tests:[[4,9],[1,3],[6,13],[19,39]],clue:'先算所有信要的郵票數，再把那張急件郵票加進總數。',why:'寫一次計算規則，就能處理不同封數。'
 },
 {
  title:'分到哪一袋？',explain:'if 是「如果」，<= 包含剛好相等。冒號後換行、空四格，寫條件成立時要做的事。else 是「其他情況」。這台舊機器只收 3 克以內。',
  example:'w = int(input())\nif w <= 3:\n    print("輕")\nelse:\n    print("重")',input:'4',
  task:'新郵袋能裝到 5 克。讀取一封信的重量。5 克以下（含 5）印出「輕」，其餘印出「重」。',
  starter:'w = int(input())\n',tokens:['w',' = ','int(input())','if ',' <= ','5',':\n    ','print("輕")','\n','else','print("重")'],tests:[[4,'輕'],[5,'輕'],[6,'重'],[23,'重'],[1,'輕']],clue:'先測試剛好 5 克，再測 6 克。讓 else 和 if 從同一欄開始。',why:'畫出兩類交界的位置。只測最輕和最重的信，可能看不出差一克的錯誤。'
 },
 {
  title:'啟動屋頂的信號燈',explain:'for 讓縮排的動作一再發生。range(2) 依序提供 0、1，所以一共跑兩輪。每次 print 都會換行。先看固定兩次，再讓來信決定次數。',
  example:'for i in range(2):\n    print("亮")',input:'',
  task:'自己從第一行開始。用 n = int(input()) 讀取次數，依次數印出「亮」，每行一個字。收到 0 就不印。',starter:'',
  tokens:['n',' = ','int(input())','\n','for i in ','range(',')',':\n    ','print("亮")'],tests:[[3,'亮\n亮\n亮'],[0,''],[1,'亮'],[5,'亮\n亮\n亮\n亮\n亮']],clue:'先讀 n。把剛才固定的次數換成 n，再將點燈指令縮排到迴圈裡。',why:'只有縮排內的動作會重複，所以讀取次數放在迴圈前，點燈放在迴圈內。'
 }
];
function scriptCoach(src,error='',line=0){
 const n=+(error.match(/第 (\d+) 行/)?.[1]||line||1);
 const lines=src.split('\n'),s=lines[n-1]||'';
 const raw=s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#.*/g,'');
 let help='';
 if(/[（）《》【】＝＋＊，：“”‘’＞＜！]/.test(raw))help='有一個符號是全形。切到英文鍵盤，保留文字本身，改用半形的括號、引號和運算符號。';
 else if(/["']/.test(raw))help='文字要用一對相同的引號包起來。從第一個引號往右找，另一個在哪裡？';
 else if(/^\s*(if|elif|while)\b.*[^=!<>]=[^=]/.test(raw))help='一個 = 把值存進名字，兩個 == 才用來比較兩邊相不相等。';
 else if(raw.split('(').length!==raw.split(')').length)help='括號要一左一右配成對。從最裡面的一對開始檢查。';
 else if(/^\s*(if|elif|else|for|while|def)\b/.test(raw)&&!raw.trim().endsWith(':'))help='條件、迴圈或函式開頭的這一行，要用半形冒號收尾，再換行縮排。';
 else if(/縮排|對齊/.test(error))help='同一組動作要從同一欄開始。冒號後面要多縮排一層，回到外面時減少一層。';
 else if(/找不到「/.test(error))help='電腦把沒加引號的字當成名字。若你要印文字，請加引號。若它是變數，檢查拼字、大小寫和第一次指定值的位置。';
 else if(/型別|需要數字|整數/.test(error)&&src.includes('input('))help='input() 讀到的是文字。像 "3" * 2 會得到 "33"。需要數字時，先用 int 轉換整數文字。';
 else if(/索引/.test(error))help='有三格時，位置依序是 0、1、2。檢查你最後一次取用的位置。';
 else if(/運算次數|逾時/.test(error))help='挑一筆最小的輸入，在紙上跑兩輪。每一輪都更接近結束條件嗎？';
 else if(/除數/.test(error))help='先想想哪些輸入會讓分母變成 0。做除法之前，先處理那種情況。';
 else if(!src.includes('print(')&&!error)help='計算後還要用 print 把結果送到印字機。';
 return {n:Math.max(1,Math.min(n,lines.length)),help,line:s}
}
function wireEdit(el,onEdit){
 el.oninput=onEdit;
 el.onkeydown=e=>{
  if(e.isComposing||e.shiftKey||e.ctrlKey||e.altKey||!['Tab','Enter'].includes(e.key))return;
  e.preventDefault();
  const pre=el.value.slice(0,el.selectionStart).split('\n').at(-1);
  const add=e.key==='Tab'?'    ':'\n'+pre.match(/^\s*/)[0]+(pre.trimEnd().endsWith(':')?'    ':'');
  el.setRangeText(add,el.selectionStart,el.selectionEnd,'end');onEdit()
 }
}
function goLine(el,n){
 const ls=el.value.split('\n'),l=ls.slice(0,n-1).reduce((a,x)=>a+x.length+1,0);
 el.focus();el.setSelectionRange(l,l+(ls[n-1]?.length||0));
 el.scrollTop=Math.max(0,(n-2)*parseFloat(getComputedStyle(el).lineHeight))
}
function mailTests(i){
 let pairs=mailCode[i].tests.map(p=>p.map(String));
 const n=7+Math.floor(Math.random()*20);
 if(i===1)pairs.push([String(n),String(2*n+1)]);
 if(i===2)pairs.push([String(n),'重']);
 if(i===3){let x=6+n%5;pairs.push([String(x),Array(x).fill('亮').join('\n')])}
 return pairs
}
function dispatchPage(i){
 const n=state.night;
 if(i===undefined){i=mailCode.findIndex((_,k)=>!n.dispatch[k]);if(i<0)i=0}
 const d=mailCode[i];
 postalPage(d.title,`夜航郵局　·　印字機 ${i+1} / 4`,`<div class="mailTabs">${mailCode.map((c,j)=>`<button data-sheet="${j}" aria-current="${j===i?'step':'false'}">${n.dispatch[j]===2?'★ ':n.dispatch[j]?'✓ ':''}${['文字','計算','判斷','重複'][j]}</button>`).join('')}</div>
 <div class="paperSlip"><b>小帆先做一次</b><p>${d.explain}</p></div>
 <pre class="dark sampleStrip">${esc(d.example)}</pre>${codeWords(d.example)}
 <div class="telegraph"><b>${d.input?'收到　'+d.input:'等待試印'}</b><pre id="printSlip" role="status">印字機準備好了</pre></div>
 <div class="postCTA"><button class="primary" id="sendSample">試印這段程式</button><button class="link" id="workNow">我會了，直接寫</button></div>`);
 wireWords();const live=session;
 $$('[data-sheet]').forEach(b=>b.onclick=()=>dispatchPage(+b.dataset.sheet));
 $('#workNow').onclick=()=>dispatchWork(i);
 $('#sendSample').onclick=async()=>{
  const b=$('#sendSample');b.disabled=true;
  const [r]=await execute(d.example,[d.input]);if(live!==session)return;
  b.disabled=false;$('#printSlip').textContent=r.error||r.value;
  if(r.error)return;
  const telegraph=$('.telegraph b');if(telegraph&&!d.input)telegraph.textContent='實際印出';
  sound('gem');b.textContent='換我來寫';b.onclick=()=>dispatchWork(i);$('#workNow').hidden=true
 }
}
function dispatchWork(i,blank=false){
 const d=mailCode[i],n=state.night,pairs=mailTests(i),code=blank?'':n.draft[i]??d.starter;
 let aided=!blank,revision=0;
 postalPage(d.title,`印字機 ${i+1} / 4　·　${blank?'空白挑戰':'現在換你'}`,`
 <p class="taskLine">${d.task}</p>${blank?'<small>空白挑戰通過後才會更新原草稿。</small>':''}
 <div class="telegraph"><b>${i?'收到　'+pairs[0][0]:'不需輸入'}</b><pre>應印出　${pairs[0][1]}</pre></div>
 <textarea class="mailSrc" id="dispatchSrc" aria-label="印字機的 Python 程式" rows="${i===2?6:4}" maxlength="2500" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="在這裡寫，或打開下方的程式片段">${esc(code)}</textarea>
 <details id="kit"><summary>用點的組程式</summary><div class="tokenBar">${d.tokens.map((v,j)=>`<button class="light" data-bit="${j}">${esc(v==='\n'?'換行':v===':\n    '?': 換行縮排':v)}</button>`).join('')}<button class="light" id="eraseBit">退一格</button></div></details>
 <div class="postCTA"><button class="primary" id="sendMail">試印並送信</button><button class="link" id="mailHint">給我線索</button></div>
 <div id="pipHelp" aria-live="polite"></div><div id="dispatchLog" role="status"></div>
 <div class="learnerNav"><button class="link" id="backSample">看示範</button><button class="link" id="blankSheet">從空白再試</button></div>`);
 const el=$('#dispatchSrc'),out=$('#dispatchLog'),run=$('#sendMail'),stamp=session;
 function edited(){
  revision++;out.innerHTML='';if(!blank){n.draft[i]=el.value;save()}
 }
 wireEdit(el,edited);
 $('#backSample').onclick=()=>dispatchPage(i);
 $('#blankSheet').onclick=()=>dispatchWork(i,true);
 giveHints([...letterHints[i],d.clue],'mailHint',()=>{aided=true});
 $('#eraseBit').onclick=()=>{el.setRangeText('',Math.max(0,el.selectionStart-(el.selectionStart===el.selectionEnd?1:0)),el.selectionEnd,'end');edited()};
 $$('[data-bit]').forEach(b=>b.onclick=()=>{
  aided=true;
  el.setRangeText(d.tokens[+b.dataset.bit],el.selectionStart,el.selectionEnd,'end');edited()
 });
 if(code===d.starter&&i<2){let k=code.indexOf('(')+(i===0?2:1);if(i===1)k=code.lastIndexOf('(')+1;el.setSelectionRange?.(k,k+(i?0:2))}
 run.onclick=async()=>{
  const src=el.value,rev=revision;
  if(!src.trim()){out.textContent='試著先寫一行。也可以點「用點的組程式」。';return}
  run.disabled=true;
  const results=await execute(src,pairs.map(p=>p[0]),true);
  if(stamp!==session)return;run.disabled=false;if(rev!==revision)return;
  const bad=results.findIndex((r,j)=>r.error||r.value!==pairs[j][1]);
  if(bad>=0){
   const r=results[bad],coach=scriptCoach(src,r.error);
   const [given,want]=pairs[bad],say=r.error||'這一封印出來的內容不一樣。';
   const hint=coach.help||(bad>0&&r.value===results[0].value&&pairs[0][1]!==want?'輸入換了，印出的字卻一樣。檢查程式有沒有用到讀進來的值。':i===2&&given==='5'?'剛好 5 克也能放進輕袋，哪個符號會包含等於？':d.clue);
   out.innerHTML=`<div class="dispatchMiss"><b>${esc(say)}</b>${r.error?'':`<pre>收到　${esc(given||'不需輸入')}\n應印　${esc(want||'不印')}\n實印　${esc((r.value||'不印').slice(0,80))}</pre>`}<p>${esc(hint)}</p>${r.error?`<button id="fixHere" class="link">檢查第 ${coach.n} 行</button>`:''}</div>`;
   if(r.error)$('#fixHere').onclick=()=>goLine(el,coach.n);
   sound('bad')
  }else{
   n.draft[i]=src;n.dispatch[i]=Math.max(n.dispatch[i]||0,aided?1:2);save();
   const next=mailCode.findIndex((_,j)=>!n.dispatch[j]);
   out.innerHTML=`<div class="delivery"><b>${aided?'練習完成':'自己寫出來了'}　·　${pairs.length} 封都正確</b><div class="receipts">${results.slice(0,4).map((r,j)=>`<div><small>${pairs[j][0]?'收到 '+pairs[j][0]:'印字機'}</small><pre>${esc(r.value||'沒有亮燈')}</pre></div>`).join('')}</div><p>${d.why}</p><button class="primary" id="acceptMail">${next<0?'蓋上郵戳':'下一步　'+mailCode[next].title}</button></div>`;
   $('#acceptMail').onclick=()=>next<0?sealNight(0):dispatchPage(next);sound('gem')
  }
  out.scrollIntoView({block:'nearest'})
 }
}
