'use strict';
// Deterministic simulator. The worker and tests both use this implementation.
function flightBoards(level) {
  const target={
    access:([a,b])=>a&&b, relu:([a,b])=>Math.max(0,2*a-b)>=2,
    gap:([a,b])=>Math.abs(a-b)>=3, xor:([a,b])=>a!==b,
    fog:([a,b,f])=>!f&&a+.72*b<=1.04
  };
  const cases=level.cases||level.sets.map(signals=>{
    const lanes=signals.map(target[level.kind]);
    return {signals,grid:[
      '.'+lanes.map(x=>x?'*.':'#.').join(''),
      'S#.#.#E',
      '.'+lanes.map(x=>x?'#.':'*.').join('')
    ]};
  });
  return cases.map(c=>{
    const grid=c.grid, w=grid[0].length,h=grid.length;
    const locate=s=>{let k=grid.join('').indexOf(s);return [Math.floor(k/w),k%w]};
    const start=locate('S'),end=locate('E');
    let q=[[...start,0]],seen=new Set(),cost=null;
    for(let i=0;i<q.length;i++){
      const [r,x,d]=q[i],tile=grid[r]?.[x],id=r*w+x;
      if(!tile||tile==='#'||seen.has(id))continue;
      seen.add(id);
      if(tile==='E'){cost=d;break}
      q.push([r-1,x,d+1],[r+1,x,d+1],[r,x+1,d+1],[r,x-1,d+1]);
    }
    if(!cost||grid.some(r=>r.length!==w))throw Error('無法到達終點 '+level.id);
    const distance=c.signals?c.signals.length*4:cost;
    return {...c,w,h,start,end,distance,fuel:level.optimal?distance:level.solver?2*w*h:distance+4,
      total:grid.join('').split('*').length-1};
  });
}

function simulateFlight(py, infer, board, code, pilot) {
  const {grid,w,h,start,end,fuel,signals,packets,stairs,total}=board;
  const dirs={R:[0,1],D:[1,0],L:[0,-1],U:[-1,0]};
  const moves={right:'R',down:'D',left:'L',up:'U'},names={R:'右',D:'下',L:'左',U:'上'};
  let [row,col]=start,gate=0,step=0,prob=null,lastLine=0;
  const visits=new Set([row*w+col]),gems=new Set(),frames=[];
  let failReason='',landed=false;
  function capture(line,note){
    frames.push({row,col,line,step,gate,prob,note,gems:gems.size});
  }
  capture(0,'準備起飛');
  const stop=(line,message)=>{
    lastLine=line;throw Error('第 '+line+' 行｜'+message);
  };
  const offset=(pos,dir,line)=>{
    if(!Object.hasOwn(dirs,dir))stop(line,'方向要用 R、D、L、U。');
    const [dy,dx]=dirs[dir];return [pos[0]+dy,pos[1]+dx];
  };
  const clear=([r,x])=>r>=0&&x>=0&&r<h&&x<w&&grid[r][x]!=='#';
  const move=(d,line)=>{
    const pos=offset([row,col],d,line);
    if(step>=fuel)stop(line,'燃料用盡。檢查是否繞遠路，或在同一段來回。');
    if(!clear(pos))stop(line,grid[pos[0]]?.[pos[1]]==='#'?'向'+names[d]+'會撞上雷雲。檢查方向或判斷條件。':'向'+names[d]+'會飛出地圖。');
    [row,col]=pos;step++;visits.add(row*w+col);
    const symbol=grid[row][col];
    if(symbol==='*')gems.add(row*w+col);
    capture(line,'向'+names[d]+' 1 格'+(symbol==='*'?' · 星晶入艙':''));
    if(symbol==='E'){landed=true;throw 'landed'}
  };
  const actions={
    arrived:()=>landed,
    right:(line,a)=>steps('R',line,a),up:(line,a)=>steps('U',line,a),
    down:(line,a)=>steps('D',line,a),left:(line,a)=>steps('L',line,a)
  };
  function steps(d,l,a){
    if(a.length!==1||!Number.isInteger(a[0])||a[0]<1)stop(l,'距離要填一個正整數。');
    for(let i=0;i<a[0];i++)move(d,l);
    return null;
  }
  if(stairs)actions.stairs=()=>stairs;
  if(packets)actions.packets=()=>packets.map(x=>x.slice());
  if(signals){
    function cross(l,up){
      if(row!==1||col!==2*gate)stop(l,'請從中央停靠點呼叫 upper() 或 lower()。');
      for(let d of up?'URRD':'DRRU')move(d,l);
      gate++;prob=null;return null
    }
    // Only the two crossing functions operate on an automatic gate.
    for(let name of Object.keys(moves))delete actions[name];
    Object.assign(actions,{upper:l=>cross(l,true),lower:l=>cross(l,false),signal:()=>signals[gate].slice()});
    if(pilot){
      actions.predict=()=>{prob=infer(pilot,...signals[gate].slice(0,2));return prob};
      if(Object.hasOwn(pilot,'cutoff')){
        actions.threshold=()=>pilot.cutoff;
        actions.fault=()=>!!signals[gate][2]
      }
    }
  }
  if(!packets&&!signals&&!stairs)Object.assign(actions,{
    directions:()=>Object.keys(dirs),go:(l,[d])=>{move(d,l);return null},
    free:(l,[d])=>clear(offset([row,col],d,l)),
    seen:(l,[d])=>{let [r,c]=offset([row,col],d,l);return visits.has(r*w+c)},
    opposite:(l,[d])=>({R:'L',L:'R',U:'D',D:'U'})[d],
    origin:()=>start.slice(),goal:()=>end.slice(),
    links:(l,[pos])=>{
      if(!Array.isArray(pos)||pos.length!==2||!pos.every(Number.isInteger)||!clear(pos))stop(l,'位置需要是一對可通行的列、欄索引。');
      return Object.keys(dirs).map(d=>[offset(pos,d,l),d]).filter(([p])=>clear(p))
    },
    follow:(l,[path])=>{if(!Array.isArray(path))stop(l,'請交給 follow 一個方向串列。');for(let d of path)move(d,l);return null}
  });
  try{py(code,'',null,actions)}catch(err){
    if(err!=='landed')failReason=err.message||'試飛中斷。請檢查程式。'
  }
  if(!landed&&!failReason)failReason='指令跑完了，還沒抵達旗幟。比較終點與現在的座標。';
  if(landed&&gems.size<total)failReason='雖然抵達終點，還有 '+(total-gems.size)+' 顆星晶沒收到。';
  if(failReason)capture(lastLine||Number(failReason.match(/第 (\d+) 行/)?.[1])||0,failReason);
  else frames.at(-1).note='安全降落';
  return {ok:!failReason,reason:failReason,steps:step,frames};
}
if(typeof module!=='undefined')module.exports={flightBoards,simulateFlight};
