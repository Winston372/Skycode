'use strict';
// Each letter belongs to the voyage, not to an individual quiz. The log is
// reconstructed from actual chapter completions, including older saves.
const lighthouseGoals={
 '1-1':'讓風車轉動，聽清霧裡的呼救。',F01:'穿過雲隙，找到斷電的發報機。','1-2':'算出風車能供給電台多少電。','1-3':'電量夠了嗎？讓飛艇自己看電表。','1-4':'沿著山壁一階階升高天線。',F02:'山脊有多高，就讓飛艇爬幾階。','1-5':'挑出能供電的電池，算出總量。','1-6':'讀舊航行紀錄，預測哪裡會顛簸。','1-7':'帶著電池穿過風口，接通電台。',
 '2-1':'向天文台要一張霧區的天氣圖。','2-2':'照片缺了一角，找出少了哪一份。','2-3':'拼回散落在雲裡的字母。',F03:'導航指令亂了，依序號重新排好。','2-4':'有兩封補給信，誰真的認識小帆？','2-5':'只讓需要的人改動航行紀錄。',F04:'替電台確認訪客的身分和權限。','2-6':'找出海圖上最強的訊號。','2-7':'替天文台守住傳送資料的通道。',
 '3-1':'讓兩盞確認燈一起亮時才開門。','3-2':'把微弱的雜訊降到零。',F05:'用亮度和風速判讀每一道光。','3-3':'把晶石接成能辨認訊號的機器。','3-4':'替照片和文字挑選合適的工具。','3-5':'算算它辨認對了幾次。',F06:'讓兩顆晶石共用一段計算。','3-6':'檢查機器是否只認得白天的光。','3-7':'跟著晶石的光，穿過礦坑。',
 '4-1':'教引擎從猜錯的訊號裡學習。','4-2':'算出下一輪要把旋鈕轉到哪裡。','4-3':'辨認只有一盞燈亮的求救訊號。',F07:'把你訓練的模型裝上飛艇。','4-4':'找出最可靠的一次訓練。',LAB2:'天黑了，預警器還能看見霧嗎？',F08:'遇到故障，切回備援航道。','4-5':'讓船上的助手查過航報再回答。','4-6':'別讓陌生信件指揮飛艇。','4-7':'在濃霧裡追上遠方的燈。',
 '5-1':'修好印錯字的航海日誌。','5-2':'依序放行等在碼頭的飛艇。','5-3':'在高度表裡找到可停靠的第一層。','5-4':'查明訊號要傳過幾層中繼站。','5-5':'走遍巷道，數數能抵達的地方。',F09:'遇見死巷，退回岔路再試。',F10:'找一條省燃料的路送去補給。','5-6':'想像下一代飛艇能幫誰。','5-7':'替未來的乘客設計一個新工具。','5-8':'替最後一艘船選擇回家的航道。'
};
const lettersAtSea=[
 ['沒畫在地圖上的光','風車一轉，收音機裡傳來女孩的聲音。「我是小澄。看見第六盞燈了嗎？」小帆把地圖攤開。上面明明只有五座島。','讓風車亮起','電台收到半張天氣圖。另一半得去天文台找。','選一盞燈，讓小澄看見我們。',['點亮琥珀燈','點亮薄荷燈']],
 ['會走路的島','天文台把兩張圖疊在一起。昨天的光在東邊，今天卻到了北邊。「如果它在移動，」小帆說，「會不會根本不是一座島？」','疊上今天的圖','雲層裡浮出兩個亮點。有時一起亮，有時只亮一個。帶著這張圖去晶谷吧。'],
 ['一長、一短','晶谷的水晶把雜訊濾掉了。兩盞燈輪流閃，剛好拼成港口以前的借書暗號。小帆從口袋掏出一張皺巴巴的借書證。','翻到借書證背面','背面寫著「紙燕號，會飛的圖書館」。小帆小聲說：「我借的那本書，還沒還呢。」'],
 ['霧裡的書架','霧後出現一艘載滿書的飛船。小澄探出頭來。「我們迷路了。天亮以前，能帶我們靠岸嗎？」','把航圖送上紙燕號','小澄攤開你送來的航圖。「出發吧！下次靠岸，我們一起念本故事。」','替最後一趟送書選個目的地。',['等船的孩子們','值夜的守燈人']],
 ['第六盞燈','王城打開航道，紙燕號終於靠岸。小帆從背包拿出那本舊書，最後一頁竟然還空著。小澄把筆遞給了你。','寫下最後一頁','']
];
function letterCount(s=state){
 let n=0;
 while(n<chapters.length&&chapters[n].every(m=>s.done[m.id]))n++;
 return n
}
function lightInk(){return state.post?.[0]===1?'#6efad6':'#ffbd45'}
function postText(i,after){
 if(i===4&&after)return (state.post?.[3]===1?'值夜的人輪流翻著書。當最後一個字念完，天邊剛好亮起魚肚白。':'碼頭上的孩子擠上甲板，輪流念出這趟冒險。念到小帆忘了還書，大家都笑了。')+' 小澄添上一句：「往後，看見第六盞燈，就知道有新書到了。」';
 const color=state.post?.[0]===1?'薄荷色':'琥珀色';
 if(i===1&&after)return '兩張圖上都有一點'+color+'的倒影。'+lettersAtSea[i][3];
 if(i===3&&!after)return '兩盞燈交替閃爍，霧裡有人回了一道'+color+'的光。'+lettersAtSea[i][1];
 return lettersAtSea[i][after?3:1]
}
function logbook(){
 const n=letterCount();
 openPage('第六盞燈','小帆的信簿　·　'+n+' / 5',speech(n===5?'紙燕號回來了。點信件就能重新走過這段旅程。':'五座島同時停電了。每修好一段航路，就能讀到一封新信。')+
 `<div class="choices">${btn("序章　調整收音機","tune","alt")}</div><div class="list">${lettersAtSea.map(([name],i)=>`<button class="row ${i<n?'done':''}" data-go="letter${i}" ${i>=n?'disabled':''}><b class="num">${icon(i<n?'star':'lock')}</b><span>${i<n?name:islands[i][0]}<small>${i<n?islands[i][0]+' · 重看信件':i===n?'完成這座島的全部任務　'+count(chapters[i])+' / '+chapters[i].length:'沿主線抵達後開啟'}</small></span></button>`).join('')}</div>
 <div class="actions">${btn('航行日誌','journal','light')}${n===5?btn('再看結局','letter4'):btn('繼續冒險','start')}</div>`,false,'journal')
}
// Draw the storybook as a moving pixel scene, with a lantern and books aboard.
function paintLetter(a,i,t,on){
 const w=a.w,h=a.h,z=Math.min(w/340,h/118),y=h*.59;
 const gold=lightInk(),ink='#16214a';
 a.drawSky(t,t*3,i);
 a.islandArt(w*.79,y+12*z,z*.93,i,t);
 const x=w*(.18+(on ? .12 : 0)),shipY=y+Math.sin(t*2)*2;
 a.airship(x,shipY,z*.87,t);
 function beam(x,y,r=4,c=gold){
  a.oval(x,y,r+3,r+3,ink);a.oval(x,y,r+1,r+1,c);a.oval(x,y,2,2,'#ffffdb');
  if(on)for(let k=0;k<8;k++){let angle=.7854*k,d=r+7+Math.sin(t*3)*2;a.rect(x+d*Math.cos(angle),y+d*Math.sin(angle),2,2,c)}
 }
 if(i===0||i===2){
  beam(w*.79-36*z,y-7*z,4,on?gold:'#96a5bc');
  if(on)for(let k=0;k<6;k++)a.rect(x+34*z+(w*.79-x-74*z)*k/6,y-5+Math.sin(k+t)*2,3,2,gold)
 }
 if(i===1){
  for(let k=0;k<3;k++)a.cloud(w*(.35+k*.1),y+(k%2?6:-3),.56,'#b4e9ff','#6792c1',k);
  beam(w*.46,y-15);
  if(on){a.line(w*.46,y-15,w*.6,y-27,gold);beam(w*.6,y-27)}
 }
 if(i>=3){
  const bx=w*.52,by=y-10+Math.cos(t*1.5)*2;
  a.airship(bx,by,z*1.14,t);
  a.block(bx-21,by+12,41,13,'#86452c');
  for(let k=0;k<12;k++)a.rect(bx-19+k*3.25,by+16-k%3,2,7+k%3,['#ffcd45','#5fded1','#ff7f6e'][k%3]);
  beam(bx,by+27,3);
  if(on&&i===4)for(let j=0;j<22;j++){
   const q=t*.3+j*1.24;
   a.rect((j*37+t*9)%w,h*(.08+.45*(.5+.5*Math.sin(q))),j%3+1,2,j%2?gold:'#fffbe7')
  }
 }
 if(on)beam(x,shipY+18*z,3)
}
function letterPage(i,back=logbook){
 if(!Number.isInteger(i)||i<0||i>=letterCount())return logbook();
 const [title,,action,,,options]=lettersAtSea[i];
 let on=false,t=0;
 openPage(title,'第六盞燈　·　'+islands[i][0],
 `<div class="postScene"><canvas id="letterView" aria-label="${title}"></canvas>
 <div class="wax">${lettersAtSea.map((_,k)=>`<span class="${k<=i?'burn':''}"></span>`).join('')}</div>
 <div class="mailText" id="postText" aria-live="polite"></div><div class="choices" id="postActions"></div>
 <div class="postFoot"><button class="link" id="postSkip">稍後再讀</button></div></div>`);
 function turn(){
  $('#postText').textContent=postText(i,on);
  const choose=!on&&options;
  if(choose)$('#postText').textContent+=' '+lettersAtSea[i][4];
  $('#postActions').innerHTML=choose?options.map((label,k)=>`<button id="letterOpt${k}" class="${k===(state.post?.[i]||0)?'primary':'light'}">${label}</button>`).join(''):`<button class="primary" id="postTurn">${on?(back===logbook?'回信簿':'收好信件'):action}</button>`;
  $('#postSkip').hidden=on;
  if(choose)options.forEach((_,k)=>$('#letterOpt'+k).onclick=()=>{state.post??={};state.post[i]=k;save();on=true;sound('gem');turn()});
  else $('#postTurn').onclick=()=>{if(on)return back();on=true;sound('gem');turn()};
  $('#postActions button')?.focus({preventScroll:true})
 }
 $('#postSkip').onclick=back;turn();
 skyLoop($('#letterView'),(a,dt)=>{if(!stillSky())t+=dt;paintLetter(a,i,t,on)})
}
function mailReward(m,before,complete){
 let i=before;
 function show(){if(i>=letterCount())return complete();letterPage(i++,show)}
 if(missions.includes(m)&&before<letterCount())return show();
 complete()
}


// The first transmission is short enough to fit on the original reward screen.
function firstSignal(){
 const canvas=$('#firstSignal');if(!canvas)return;
 let t=0;
 skyLoop(canvas,(a,dt)=>{
  if(!stillSky())t+=dt;
  const w=a.w,h=a.h,z=Math.min(w/286,h/98),y=h*.64;
  a.drawSky(t,t*1.5,0);
  a.islandArt(w*.70,y,z,0,t*2);
  a.airship(w*.22,h*.53+Math.sin(t*1.8)*1.8,z*.94,t);
  for(let i=0;i<3;i++){
   const pulse=stillSky()?1:Math.sin(t*4-i*1.6);
   for(let j=-8-i*3;j<=8+i*3;j++){
    const x=w*.44+i*7+Math.floor(Math.sqrt((12+i*3)**2-j*j)*.42);
    a.rect(x,h*.48+j,2,1,pulse>0?'#fff3a3':'#295681')
   }
  }
 })
}
const driftNotes=[
 ['折起來的風','借書卡背面寫著「如果風能摺起來，我想把夏天寄給你。」'],
 ['星星遲到了','一張手畫的星圖。北邊的小字寫著「等你看到這顆星，我早就到家了。」'],
 ['水晶的口袋','書裡夾著一片透明糖紙。對著光看，原來是一隻小狐狸。'],
 ['慢吞吞的引擎','小澄在扉頁畫了個打呵欠的齒輪。「今天，慢一點也來得及。」'],
 ['第六盞燈','最後一頁有兩行簽名。一行是小帆，另一行留給今天的領航員。']
];
function bookPickup(f){
 if(f.book||Math.abs(f.u-.782)>.031||Math.abs(f.y-.51)>.105)return false;
 f.book=true;
 return true
}
function drawParcel(a,x,y,t){
 const c='#202950';
 a.block(x-10,y-7,21,15,'#fff8da');
 for(let k=0;k<9;k++){
  a.rect(x-9+k,y-6+Math.floor(k*.65),2,2,c);
  a.rect(x+8-k,y-6+Math.floor(k*.65),2,2,c)
 }
 a.rect(x-2,y-1,5,5,'#d65337');
 for(let j of [-1,1]){
  let h=Math.round(Math.sin(t*7)*2);
  for(let k=0;k<7;k++)a.rect(x+j*(11+k),y-3+Math.round(k*h/5),1,Math.max(1,6-k),k%3===0?'#ffbe4d':'#fff9dd')
 }
}
function bookshelf(){
 const shelf=state.shelf||{};
 openPage('雲海裡的漂流信','紙燕號　·　'+driftNotes.filter((_,i)=>shelf[i]).length+' / 5',
  speech('每段飛行快到岸時，都會遇到一封長翅膀的信。上下移動飛艇碰到它，靠岸後就能打開。想找哪一座島的信，可以從這裡起飛。')+
  `<div class="list">${driftNotes.map(([title,body],i)=>`<div class="row ${shelf[i]?'done':''}"><b class="num">${icon(shelf[i]?'book':'ship')}</b><span>${shelf[i]?'《'+title+'》':islands[i][0]}<small>${shelf[i]?body:'尚未收到漂流信'}</small></span>${btn(shelf[i]?'再飛':'起飛','sail-'+i,'link')}</div>`).join('')}</div>`,false,'hangar')
}

// A stand-alone prologue. Tuning is position-based, never time based.
function tuneRadio(){
 let t=0,dial=24;
 openPage('霧裡的呼喚','第六盞燈　·　序章',`<div class="postScene">
 <canvas id="airwaves" aria-label="收音機的波形和天邊的燈光"></canvas>
 <div class="waveRead"><label for="radioBand">轉動收音機的旋鈕</label><b id="bandNum"></b></div>
 <input type="range" id="radioBand" min="0" max="100" step="1" value="24" aria-describedby="radioHint">
 <div id="radioHint" class="waveStory" role="status"></div>
 <div class="choices"><button id="tuneAuto" class="light">幫我調頻</button>${btn('開始教學','welcome')}</div>
 <div class="postFoot">${btn('查看小帆的信簿','logbook','link')}</div></div>`,false,'logbook');
 const control=$('#radioBand');
 const distance=()=>Math.abs(dial-76);
 function update(){
  const before=distance();dial=Number(control.value);
  const d=distance(),found=d<=3;
  $('#bandNum').textContent='刻度 '+dial;
  $('#radioHint').textContent=found?'「這裡是小澄。我們被困在霧裡了。你看得到……第六盞燈嗎？」小帆趕緊爬上飛艇。「走，我們去風車島把電接回來！」':(d<14?'「這裡是……小……」快聽清楚了。':d<32?'雜音變小了。好像有人在喊我們！':'五座島都停電了。收音機卻傳來一陣沙沙聲。')+(dial<76?' 往右調一點。':' 往左調一點。');
  $('#tuneAuto').textContent=found?'重新調頻':'幫我調頻';
  if(found&&before>3)sound('gem')
 }
 control.oninput=update;
 $('#tuneAuto').onclick=()=>{control.value=distance()<=3?'24':'76';update()};update();
 skyLoop($('#airwaves'),(a,dt)=>{
  if(!stillSky())t+=dt;
  const w=a.w,h=a.h,d=distance(),z=Math.min(w/340,h/130);
  a.drawSky(t,t*1.8,4);
  a.islandArt(w*.76,h*.52,z*.88,1,t);
  a.airship(w*.2,h*.4+Math.sin(t)*1.5,z,t);
  if(d<=3)a.star(w*.52,h*.32,t,true);
  a.rect(0,h*.77,w,h*.24,'#142545');
  for(let x=0;x<w;x+=1){
   const noise=Math.sin(x*104.39+Math.floor(t*9))*Math.cos(x*.9)*Math.min(1,d/28);
   const y=(d<=3?1:Math.max(0,1-d/35))*Math.sin(x*.155+4*t)*.75+noise;
   a.rect(x,h*.88+h*.076*y,1,2,d<=3?'#7aefcc':'#ffd87a')
  }
 })
}

