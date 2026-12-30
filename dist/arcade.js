const sprites={
ship:[
'       nnnnnnnn      ',
'    nnnoooyywwwnnn   ',
'   nooyooyywwwwooon  ',
'nnnowyooyywwwwooowwn ',
'noonwoooyywwwwooowwn ',
' nnnroooyyywwwooorrrn',
'noonrrrrrooyyyorrron ',
'nnn nnrrrrrrrrrrnnn  ',
'      nnnnnnnnnn     ',
'       n     n       ',
'  rrnnnnnnnnnnnn     ',
'rr  nbyybyybyybn     ',
'     nbbbbbbbbn      ',
'      nnnnnnnn       '],
gem:['   nnnnnn   ','  nwwcccgn  ',' nwccwwcggn ','nwcgcwcggggn','ncccwwcccccn',' ngcgccgggn ','  nggccggn  ','   ngccgn   ','    nggn    ','     nn     '],
fire:['     r     ','    roo    ','    roor   ','   rooorr  ',' rroyoorro ',' rooyyyoro ','roooyyyyoor','rooywwwyoor','rooywwwyoor',' royyyyyrr ','  rrrrrrr  '],
box:[
'   nnnnnnnnnnnn   ',
'  nyyoooooooooyn  ',
' nywoooooooooowyn ',
' nyyrnnnrrnnrryyn ',
' nyyrooooooooooyn ',
' nyyrrrrrrrrrryyn ',
' nyyyyyyyyyyyyyyn ',
' nnnnnnnyyynnnnnn ',
' nyrbbrnywnrbrbyn ',
' nyrbbrnnnnrbrbyn ',
' nyrbbrbrrbrbrbyn ',
' nyyyyyyyyyyyyyyn ',
'  nnnnnnnnnnnnnn  '],
bolt:['    yy  ','   yyy  ','  yyy   ',' yyyy   ','yyyyyyy ','   yyy  ','  yyy   ','  yy    ',' y      '],
lock:['   wwww   ','  ww  ww  ',' ww    ww ',' ww    ww ','wwwwwwwwww','wwwwnnwwww','wwwwnnwwww','wwwwwwwwww','yyyyyyyyyy'],
play:['ww     ','wwww   ','wwwwww ','wwwwwww','wwwwww ','wwww   ','ww     '],
flag:[' nnnooooo   ',' nwyyyoorrnn',' nwyyyrroo n',' nyoorrrro n',' nnnnnoorro ',' n    nnnnn ',' n          ',' n          ',' n          '],
arrow:['nnnnnnnnnnnnn','nyyyyyyyyyyyn',' nnooooooonn ','  nyyyyoyyn  ','   nnooonn   ','    nyyyn    ','     non     ','      n      '],
star:['    n    ','   nyn   ','   nyn   ','nnnyyynnn','nwwyyyyon',' nwyoyon ','  nyyyn  ','  nyoyn  ',' nyn nyn '],
cloud:['    nnnn    ','   nvvvvn   ','  nvwvvvvn  ',' nnvvvvvvnn ','nvvvvvvvvvvn','nvpppppyppvn',' npppyypppn ','  nnnyyynn  ','     yy     ','    y       ']
};
function pixel(name,paint=0){
 let rows=sprites[name],w=Math.max(...rows.map(x=>x.length)),h=rows.length,draw='',pal={n:'#122046',y:'#ffcd4b',w:'#fff6d8',o:'#ff792c',r:'#bb3935',b:'#883f2c',g:'#1872c0',c:'#50edff',v:'#989dda',p:'#575289'};
 if(name==="ship"&&paint&&paints[paint]){pal.o=paints[paint][2];pal.r=paints[paint][3];pal.y=paints[paint][1]}
 for(let i=0;i<h;i++)for(let j=0;j<w;){let c=rows[i][j],l=1;while(j+l<w&&rows[i][j+l]===c)l++;if(pal[c])draw+=`<rect fill="${pal[c]}" x="${j}" y="${i}" width="${l}" height="1"/>`;j+=l}
 return `<svg aria-hidden="true" class="icon sprite" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${draw}</svg>`
}
function newPath(lvl){
 let w=6+lvl,h=5+lvl,grid=Array.from({length:h},()=>Array(w).fill('.')),x=0,y=h-1,path=[[x,y]],sequence=[],ordered=[];
 let moves=[...Array(w-1).fill(0),...Array(h-1).fill(1)];
 for(let j=moves.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[moves[j],moves[k]]=[moves[k],moves[j]]}
 for(let j=0;j<moves.length;){
  let d=moves[j],n=1;
  if(moves[j+1]===d)n++;
  for(let t=0;t<n;t++){if(d)y--;else x++;path.push([x,y]);ordered.push(x+','+y)}
  sequence.push((d?'up':'right')+'('+n+')');j+=n
 }
 for(let i=0;i<h;i++)for(let j=0;j<w;j++)if(!ordered.includes(j+','+i)&&Math.random()<.35)grid[i][j]='#';
 let crystals=3+lvl;
 for(let j=1;j<crystals;j++){let [xx,yy]=path[Math.floor((path.length-1)*j/crystals)];grid[yy][xx]='*'}
 grid[h-1][0]='S';grid[0][w-1]='E';
 return {grid:grid.map(r=>r.join('')),max:sequence.length+Number(!lvl),sequence,crystals}
}
function arcade(){
 from='arcade';let titles=['微風練習','高空巡航','雷雲探險'];
 openPage('自由試飛','隨機航線　·　不限次數',speech('每次地圖都會改變。看清星晶和雷雲的位置，用最少的指令抵達右上角！')+`<div class="list">${titles.map((t,i)=>`<button class="row" data-go="random${i}"><b class="num">${i+1}</b><span>${t}<small>${6+i} × ${5+i} 格　·　${3+i} 顆星晶</small></span>完成 ${state.runs?.[i]||0} 次</button>`).join('')}</div><div class="actions">${btn('查看主線','journal','light')}${btn('模型試飛','4-7')}</div>`)
}
function flight(lvl){
 let p=newPath(lvl);
 from='arcade';launch({...course[0][0],...p,id:'FREE',free:true,lvl,tag:'隨機航線',title:['微風練習','高空巡航','雷雲探險'][lvl],desc:`避開雷雲，收集 ${p.crystals} 顆星晶。最後一顆在右上角，最多使用 ${p.max} 行指令。`,hint:'可以試試從 '+p.sequence.slice(0,2).join('、')+' 開始。想想哪兩步能合併成一行。'})
}
function freeWin(m){
 state.runs??=[0,0,0];state.runs[m.lvl]++;if(!state.dates.includes(day()))state.dates.push(day());
 save();mapView();sound('win');
 openPage('自由試飛成功','累計完成 '+state.runs[m.lvl]+' 次 · '+m.title,`<div class="win"><img src="pip.webp" alt="小帆"><h2>用了 ${m.used} 行指令</h2><p>你讓小帆收齊了所有星晶。換一張地圖，看看同一套指令還能怎麼組合。</p><div class="actions">${btn('回到地圖','home','light')}${btn('換難度','arcade','light')}${btn('再飛一次','random'+m.lvl)}</div></div>`)
}
if(typeof module!=='undefined')module.exports=newPath;
