'use strict';
// The editor sends programs to a worker. Replay only consumes recorded positions.
function pilotUI(m,b,setup){
 const boards=flightBoards(m);
 const profile=m.kind==='xor'?state.model:m.kind==='fog'?state.weather:null;
 const fallback=m.kind==='xor'?()=>network(4).train(140,.5):
   m.kind==='fog'?()=>({...trainWeather('mixed',4,180),cutoff:.5}):null;
 const pilot=profile||fallback?.(),own=!!profile;
 const stamp=session;
 let route=0,results=null,frame=0,playback=null,speed=1,busy=false,source='';
 let version=0;
 const firstEdit=m.id==='F03'&&!passed(m)&&!state.noClass;
 const briefing=m.id==='F01'?'改寫第 2 行，再補上最後一行。':'可插入下方指令，或直接修改程式。';
 b.innerHTML=`<div class="cockpit">
  <section class="window">
   <div class="testTabs">${boards.map((_,i)=>`<button data-sky="${i}">航線 ${i+1}</button>`).join('')}</div>
   <div class="skyHud"><span id="crystals"></span><span id="fuel"></span></div>
   <div id="readings"></div>
   <div id="skyMap" role="img" aria-label="飛行地圖"></div>
   <div id="cue" role="status"></div>
   <div class="replayBar" id="replayTools" hidden>
    <button id="prevFrame" aria-label="退一格">−1</button>
    <button id="replay">播放</button>
    <button id="nextFrame" aria-label="進一格">+1</button>
    <input id="scrub" type="range" min="0" max="1" value="0" aria-label="逐步回放">
    <button id="speed">1×</button>
   </div>
  </section>
  <section class="stack consoleSide">
   ${firstEdit?`<div class="miniRule" id="firstEdit">先把第一行的 <code>packets()</code> 換成 <code>sorted(packets())</code>，再按「執行試飛」。<button class="light" id="locatePart">選取要改的部分</button></div>`:`<div class="miniRule"><b>${m.tag}</b>　${m.notes}</div>`}
   ${pilot?`<div class="installed">${own?'已裝載你的模型':'使用展示模型'}　${btn(own?'重新訓練':'訓練自己的模型',m.kind==='xor'?'4-3':'LAB2','link')}</div>`:''}
   ${editor(m,m.solver?300:185)}
   <details class="extraTools"><summary>插入常用指令</summary><div class="insert">${m.tools.map((t,i)=>`<button class="chip" data-add="${i}">${esc(t)}</button>`).join('')}</div>
   <small>${briefing} 抵達旗幟即停船。</small></details>
   <details class="readout"><summary>評星方式與示範程式</summary>
   <p>通過全部航線得一星，使用不超過 ${m.budget} 行有效程式再得一星。${pilot?'使用自己訓練的模型':'這次不開啟示範程式通關'}可得第三星。註解與空白行不計。保留歷來最高星數。</p>
   <details id="solution"><summary>顯示示範程式</summary><pre class="dark">${esc(m.solution)}</pre></details></details>
  </section>
 </div>`;
 bindEditor(m);
 const src=$('#src'),replay=$('#replay'),slider=$('#scrub'),cue=$('#cue');
 if(firstEdit)$('#locatePart').onclick=()=>{
  const line=src.value.split('\n')[0],target=line.indexOf('packets()');
  src.focus();src.scrollTop=0;
  if(line.includes('sorted(packets())'))return feedback('已經加上排序了。按「執行試飛」，看看三條航線都能通過嗎？',true);
  if(target<0)return feedback('請檢查第一行，也可以按「重設程式」取回起始版本。');
  src.setSelectionRange(target,target+'packets()'.length)
 };
 $('#redo').textContent='重設程式';
 const image=$('#skyMap');
 const tabs=$$('[data-sky]');
 const frames=()=>results?.[route]?.frames;
 const timerStop=()=>{clearInterval(playback);playback=null;replay.textContent='播放'};
 releaseScreen=timerStop;
 let consulted=false;
 $('#solution').ontoggle=()=>{if($('#solution').open)consulted=true};
 function draw() {
  const board=boards[route],{start,w,h,total,fuel,signals,packets,stairs}=board;
  let seq=frames(),currentFrame=seq?.[frame]||{row:start[0],col:start[1],step:0,gems:0,gate:0,note:'準備起飛'};
  let {row,col,step,gate,note,line,prob}=currentFrame;
  let path=new Set((seq||[]).slice(0,frame+1).map(z=>z.row*w+z.col));
  let blocked=!!(seq&&!results[route].ok&&frame===seq.length-1);
  image.style.gridTemplateColumns=`repeat(${w},1fr)`;
  image.innerHTML=board.grid.map((r,i)=>[...r].map((t,j)=>{
    let here=i===row&&j===col,been=path.has(i*w+j);
    return `<div class="skyTile ${t==='#'?'storm':been?'flown':''} ${here?'now':''}">${here?pixel('ship'):t==='#'?pixel('cloud'):t==='E'?pixel('flag'):t==='*'&&!been?pixel('gem'):t==='S'?'<b>S</b>':been?'<i></i>':''}</div>`
  }).join('')).join('');
  image.setAttribute('aria-label',`第 ${row+1} 列第 ${col+1} 欄，目前 ${step} 步。${board.grid.join('，')}`);
  $('#crystals').innerHTML=total?pixel('gem')+` ${currentFrame.gems} / ${total}`:'步數 '+step;
  $('#fuel').innerHTML=pixel('bolt')+' 燃料 '+(fuel-step)+' / '+fuel;
  $('#readings').innerHTML=signals?signals.map((item,i)=>`<b class="${i===gate?'readingOn':''}">${item.join(' · ')}</b>`).join(''):
    packets?'收到　'+packets.map(pair=>pair.join('')).join('　'):stairs?'階數 '+stairs:`旗幟在第 ${board.end[0]+1} 列、第 ${board.end[1]+1} 欄`;
  cue.className=blocked?'fault':'';
  cue.innerHTML=`<b>${line?'第 '+line+' 行':m.id}</b>　${esc(note.replace(/^第 \d+ 行｜/,''))}${prob!=null?' · p='+prob.toFixed(3):''}${line?`<code>${esc(source.split('\n')[line-1]?.trim())}</code>`:''}`;
  $('#replayTools').hidden=!seq||seq.length<2;
  slider.max=seq?.length-1||1;slider.value=frame;
  for(let el of [slider,replay,$('#prevFrame'),$('#nextFrame')])el.disabled=!seq||seq.length<=1;
  $('#prevFrame').disabled=!seq||frame===0;$('#nextFrame').disabled=!seq||frame===seq.length-1;
  tabs.forEach((el,i)=>{
   el.textContent='航線 '+(i+1)+(results?(results[i].ok?' ✓':' ×'):'');
   el.className=(i===route?'chosen ':'')+(results?(results[i].ok?'yes':'no'):'');
   el.setAttribute('aria-pressed',String(i===route))
  });
 }
 function play(){
  timerStop();
  const seq=frames();if(!seq||seq.length<2)return;
  if(frame>=seq.length-1)frame=0;
  draw();replay.textContent='暫停';
  playback=setInterval(()=>{
    if(stamp!==session||!frames()){timerStop();return}
    frame++;draw();
    if(seq[frame]?.gems>seq[frame-1]?.gems)sound('gem');
    if(frame>=seq.length-1){timerStop();sound(results[route].ok?'gem':'bad')}
  },310/speed)
 }
 tabs.forEach((el,i)=>el.onclick=()=>{timerStop();route=i;frame=0;draw()});
 replay.onclick=()=>playback?timerStop():play();
 $('#prevFrame').onclick=()=>{timerStop();frame=Math.max(frame-1,0);draw()};
 $('#nextFrame').onclick=()=>{timerStop();frame=Math.min(frame+1,frames().length-1);draw()};
 slider.oninput=()=>{timerStop();frame=+slider.value;draw()};
 $('#speed').onclick=()=>{speed=speed===4?1:speed*2;$('#speed').textContent=speed+'×';if(playback)play()};
 function changed(){
  version++;timerStop();results=null;frame=0;
  $('#go').textContent='執行試飛';$('#again').hidden=true;draw();
 }
 src.addEventListener('input',changed);
 $('#redo').addEventListener('click',changed);
 $$('[data-add]').forEach(o=>o.onclick=()=>{
   const t=m.tools[+o.dataset.add], i=src.selectionStart, j=src.selectionEnd;
   let before=src.value.slice(0,i).split('\n').at(-1),end=src.value.slice(j).split('\n')[0];
   const indent=before.match(/^\s*/)[0];
   const pre=before.trim()&&i===j&&!end?'\n'+indent:'';
   src.setRangeText(pre+t,i,j,'end');src.focus();src.oninput();changed()
 });
 async function run(){
  if(busy||!src.value.trim())return feedback('請先寫一行指令。');
  timerStop();busy=true;feedback('');
  let v=version;source=src.value;$('#go').disabled=true;
  let outcome=await sendJob('pilot-worker.js',{boards,code:source,pilot});
  if(stamp!==session)return;
  busy=false;$('#go').disabled=false;
  if(v!==version)return feedback('程式已修改，請再試飛。');
  if(outcome[0]?.error)return miss(outcome[0].error);
  results=outcome;
  const failed=results.findIndex(r=>!r.ok);
  route=failed<0?0:failed;frame=0;
  const ok=failed===-1;
  $('#go').textContent=ok?'完成試飛':'修改後再試';
  $('#again').hidden=false;
  if(state.still)frame=frames().length-1;
  draw();if(!state.still)play();
  let msg=ok?'通過全部 '+results.length+' 條航線。可以拖動回放檢查每一行，或領取星星。':
       '航線 '+(failed+1)+' 未完成。'+results[failed].reason;
  if(ok){feedback(msg,true)}else{miss(msg)}
  if(window.innerWidth<=800)image.scrollIntoView({block:'center'});
 }
 setup('執行試飛',()=>{
  if(!results?.every(r=>r.ok))return run();
  const lines=source.split('\n').filter(x=>x.trim()&&!x.trim().startsWith('#')).length;
  const stars=1+Number(lines<=m.budget)+Number(pilot?own:!consulted);
  state.stars[m.id]=Math.max(stars,state.stars[m.id]||0);
  m.report={stars,lines,legs:boards.length};finish(m)
 },'<button id="again" hidden class="light">重新播放</button>');
 $('#again').onclick=()=>{frame=0;play()};
 draw()
}
