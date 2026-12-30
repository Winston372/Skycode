'use strict';
// Only import recognized fields. Merge completed missions, keep existing drafts and models.
function downloadText(name,text,type='text/plain'){
 const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function mergedSave(previous,source){
 if(source?.game!=='Skycode'||![2,3,4,5,6,7].includes(source?.schema)||!source.progress?.done)throw Error('請選擇雲島航記 v2 至 v7 的存檔。');
 const x=source.progress,s=JSON.parse(JSON.stringify(previous));
 const date=t=>typeof t==='string'&&/^\d{4}-(?:[1-9]|1[0-2])-(?:[1-9]|[12]\d|3[01])$/.test(t);
 const text=(t,n=10000)=>typeof t==='string'&&t.length>0&&t.length<=n;
 const num=n=>Number.isFinite(n)&&Math.abs(n)<=10000;
 const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(num);
 function parameters(model){
  if(!model||![0,2,4].includes(model.width)||!vector(model.W,model.width||2)||!num(model.b))return null;
  if(!Array.isArray(model.H)||model.H.length!==model.width||!model.H.every(a=>vector(a,3)))return null;
  const {width,W,H,b}=model;return {width,W,H,b}
 }
 s.probes??={};
 for(let {id,type,i} of all){
  if(date(x.done[id]))s.done[id]??=x.done[id];
  if(date(x.wrong?.[id])&&!s.done[id])s.wrong[id]??=x.wrong[id];
  if(text(x.draft?.[id])&&!s.draft[id]&&!(i===5&&s.attempt?.until>Date.now()))s.draft[id]=x.draft[id];
  if(x.probes?.[id]===true)s.probes[id]=true;
  if(type==='pilot'&&s.done[id]&&[1,2,3].includes(x.stars?.[id]))s.stars[id]=Math.max(s.stars[id]||0,x.stars[id]);
  const r=x.review?.[id];
  if(r&&[0,1,2].includes(r.index)&&Number.isSafeInteger(r.due)&&r.due>0)s.review[id]??={index:r.index,due:r.due}
 }
 for(const key of ['dates','daily'])if(Array.isArray(x[key]))s[key]=Array.from(new Set([...s[key],...x[key].filter(date)]));
 for(let i=0;i<4;i++)if(!s.idea[i]&&text(x.idea?.[i],600))s.idea[i]=x.idea[i];
 if(s.idea.k==null&&[0,1,2].includes(x.idea?.k))s.idea.k=x.idea.k;
 s.runs=[0,1,2].map(i=>Math.max(s.runs?.[i]||0,Number.isSafeInteger(x.runs?.[i])?x.runs[i]:0));
 if(Array.isArray(x.extra))s.extra=missions.filter(m=>m.after&&(s.extra.includes(m.id)||x.extra.includes(m.id))).map(m=>m.id);
 const model=parameters(x.model);
 if(!s.model&&model&&Number.isInteger(x.model.epoch)&&num(x.model.epoch)){
  const probs=xor.map(([a,b])=>inference(model,a,b));
  if(probs.every((p,i)=>+(p>=.5)===xor[i][2]))s.model={...model,epoch:x.model.epoch,correct:4,probs,rate:num(x.model.rate)?x.model.rate:.5}
 }
 if(!s.weather&&parameters(x.weather)){
  const {sample,width,rounds,cutoff}=x.weather;
  if(['morning','mixed'].includes(sample)&&[0,4].includes(width)&&[20,180,500].includes(rounds)&&num(cutoff)&&cutoff>=.15&&cutoff<=.85){
   const net=trainWeather(sample,width,rounds),val=scoreWeather(net,weatherData().validation,cutoff);
   if(val.fn<=1&&val.fp<=2)s.weather={...net,cutoff}
  }
 }
 for(const k of ['learned','coached','own','solo','stories']){
  s[k]??={};
  for(const {id} of missions)if(x[k]?.[id]===true)s[k][id]=true;
 }
 s.discovered??={};for(const k of Object.keys(faultFiles))if(x.discovered?.[k]===true)s.discovered[k]=true;
 s.shelf??={};for(let i=0;i<5;i++)if(x.shelf?.[i]===true)s.shelf[i]=true;
 s.post??={};s.patches??={};
 for(const k of [0,3])if(letterCount(s)>k&&[0,1].includes(x.post?.[k]))s.post[k]??=x.post[k];
 for(const id of Object.keys(planes))if(text(x.patches?.[id],150))s.patches[id]??=x.patches[id];
 s.skies??={};
 for(const id of ['sky',...missions.map(m=>m.id)])if(Number.isInteger(x.skies?.[id])&&x.skies[id]>=0&&x.skies[id]<=6)s.skies[id]=Math.max(s.skies[id]||0,x.skies[id]);
 if(x.testSeen===true)s.testSeen=true;
 mergeNight(s,source.schema>=6?x.night:null);
 initNovel(s);inheritNovel(s,source.schema===7?x.novel:null);s.schema=7;
 if(x.welcomed===true||missions.some(m=>s.done[m.id]))s.welcomed=true;
 return s
}
function setupTransfer(){
 const picker=$('#saveFile'),display=$('#transferStatus'),accept=$('#acceptSave');
 let pending=null;
 $('#saveOut').onclick=()=>{
  const {attempt,practice,...progress}=state;
  downloadText('Skycode-'+day()+'.json',JSON.stringify({game:'Skycode',schema:7,progress}),'application/json')
 };
 $('#saveIn').onclick=()=>picker.click();
 picker.onchange=async()=>{
  const file=picker.files[0];picker.value='';if(!file)return;
  accept.hidden=true;pending=null;
  try{
   if(file.size>2000000)throw Error('存檔超過 2 MB，請檢查檔案。');
   const candidate=mergedSave(state,JSON.parse(await file.text()));
   const n=missions.filter(m=>candidate.done[m.id]).length;
   display.textContent=`合併後完成 ${n} / ${missions.length} 關，現有草稿與模型優先保留。`;
   pending=candidate;accept.hidden=false;
  }catch(e){display.textContent=e instanceof SyntaxError?'無法讀取這個 JSON 檔案。':e.message}
 };
 accept.onclick=()=>{
  if(!pending)return;
  try{localStorage.setItem(key,JSON.stringify(pending))}catch{return display.textContent='瀏覽器無法寫入，原進度已保留。'}
  state=pending;available=true;mapView(true);settings();notice('已合併進度。')
 }
}
