'use strict';
// Maintain a separate playable sequence so legacy mission IDs and solution links stay valid.
const chapters=course.map(ch=>ch.slice());
for (const m of [labMission,...flightDeck]) {
 const ch=chapters.find(c=>c.some(x=>x.id===m.after));
 if(!ch||all.some(x=>x.id===m.id))throw Error('任務編號或前置關卡錯誤 '+m.id);
 m.i=chapters.indexOf(ch);
 ch.splice(ch.findIndex(x=>x.id===m.after)+1,0,m);
 all.push(m)
}
// Visit the grid-search exercise before independently steering a recursive explorer.
const finalLeg=chapters[4],dfs=finalLeg.splice(finalLeg.findIndex(m=>m.id==='F09'),1)[0];
finalLeg.splice(finalLeg.findIndex(m=>m.id==='5-5')+1,0,dfs);
missions.splice(0,missions.length,...chapters.flat());
function upgradeProgress(s){
 s.stars??={};s.review??={};
 if(!s.schema){
  const originalNext=missions.find(m=>!m.after&&!s.done[m.id]);
  const cutoff=originalNext?missions.indexOf(originalNext):missions.length;
  s.extra=missions.slice(0,cutoff).filter(m=>m.after&&!s.done[m.id]).map(m=>m.id);
 }
 s.extra??=[];initNovel(s,s.schema);s.schema=7;s.night??=emptyNight();s.post??={};s.patches??={};
 return s
}
function nextRequired(s){
 const pending=m=>!s.done[m.id];
 return missions.find(m=>pending(m)&&!s.extra.includes(m.id))||missions.find(pending)||missions.at(-1)
}
function nextAfter(m){
 const later=missions.slice(missions.indexOf(m)+1);
 return later.find(x=>!passed(x)&&!state.extra.includes(x.id))||current()
}
// For coding missions, revisit after 1 / 3 / 7 days. Early repeats do not skip intervals.
function markReview(s,m,now=Date.now()){
 if(m.daily||m.free||m.i===5||!['code','pilot'].includes(m.type))return;
 let r=s.review[m.id];
 if(s.wrong[m.id])r=null;
 delete s.wrong[m.id];
 if(r&&r.due>now)return;
 const index=Math.min((r?.index??-1)+1,2);
 s.review[m.id]={index,due:now+[1,3,7][index]*86400000};
}
function guidedOnly(s,m){return s.done[m.id]&&s.coached?.[m.id]&&!s.solo?.[m.id]}
function recommend(s,now=Date.now()){
 const eligible=all.filter(m=>m.i<5&&['code','pilot'].includes(m.type));
 return eligible.find(m=>s.wrong[m.id])||
  eligible.filter(m=>s.review[m.id]?.due<=now).sort((a,b)=>s.review[a.id].due-s.review[b.id].due)[0]||
  missions.find(m=>guidedOnly(s,m))||
  variations.find(m=>s.done[m.original.id]&&!s.done[m.id])
}
function reviewCard(){
 const m=recommend(state);if(!m)return '';
 const title=state.wrong[m.id]?'上次卡住的地方':guidedOnly(state,m)?'試著自己寫一次':state.review[m.id]?'隔一段時間，再試一次':'換個情境試試';
 return `<button class="row recommendation" data-id="${m.id}"><b class="num">${pixel('bolt')}</b><span>${title}<small>${m.title} · ${m.tag}</small></span>練習</button>`
}
function starsFor(n=0){
 return `<span class="rating" aria-label="${n} 顆星">${[1,2,3].map(i=>`<span class="${i>n?'empty':''}">${pixel('star')}</span>`).join('')}</span>`
}
function deck(){
 from='deck';
 const stars=flightDeck.reduce((n,m)=>n+(state.stars[m.id]||0),0);
 openPage('程式試飛',`完成 ${count(flightDeck)} / ${flightDeck.length}　·　最佳紀錄 ${stars} / ${3*flightDeck.length} 星`,
 speech('先猜飛艇會停在哪裡，再按「執行試飛」。同一段程式要飛過所有航線。失敗時，回放會指出卡住的那一步。')+
 `<div class="deckgrid">${flightDeck.map(m=>`<button class="row ${passed(m)?'done':m===current()?'selected':''}" data-id="${m.id}"><b class="num">${m.id}</b><span>${m.title}<small>${m.tag} · ${flightBoards(m).length} 條航線</small></span>${starsFor(state.stars[m.id])}</button>`).join('')}</div>
 <div class="actions">${btn('自由試飛','arcade','light')}${btn('程式修練場','skills','alt')}${btn('繼續主線','start')}</div>`,true)
}
