// Small Python teaching interpreter. Source is parsed into nodes, never evaluated by JavaScript.
"use strict";
function runPython(source, input,trace=null,actions={}){
 let ln=1,steps=0,output='',data=input.split('\n'),cursor=0,depth=0;
 const fail=s=>{throw Error('第 '+ln+' 行｜'+s)}, tick=()=>{if(++steps>1500000)fail('運算次數超過上限，檢查迴圈是否會結束。')};
 const arr=x=>{if(!Array.isArray(x)&&typeof x!=='string')fail('這裡需要串列或字串。');return x};
 const bounded=n=>{if(n>30000)fail('練習模式只支援較小的資料。');return n};
 function show(x,l=0){if(l>10)fail('巢狀串列太深。');if(Array.isArray(x))return '['+x.map(y=>typeof y==='string'?"'"+y+"'":show(y,l+1)).join(', ')+']';return x===null?'None':typeof x==='boolean'?(x?'True':'False'):String(x)}
 const truth=x=>Array.isArray(x)?x.length>0:!!x;
 const num=n=>{if(typeof n==='boolean')return +n;if(!Number.isFinite(n))fail('請檢查數值、型別或除數。');return n};
 const lex=/\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([A-Za-z_\u4e00-\u9fff][\w\u4e00-\u9fff]*)|(\/\/=|\*\*=|==|!=|<=|>=|\*\*|\/\/|\+=|-=|\*=|\/=|%=|.))/gy;
 const ops={'or':1,'and':2,'==':3,'!=':3,'>':3,'<':3,'<=':3,'>=':3,'in':3,'not in':3,'+':4,'-':4,'*':5,'/':5,'//':5,'%':5,'**':7};
 let ts,pos;
 const peek=()=>ts[pos]?.v, get=()=>ts[pos++]||fail('少了一個值或括號。'), eat=s=>peek()===s?(pos++,true):false;
 const must=s=>{if(!eat(s))fail('這裡需要 '+s)};
 function series(end){let xs=[];while(peek()!==end){xs.push(expr());if(!eat(','))break}must(end);return xs}
 function expr(min=0){
  let t=get(),v=t.v,n;
  if(v==='('){n=expr();if(eat(','))n=['list',[n,...series(')')]];else must(')')}
  else if(v==='[')n=['list',series(']')];
  else if(['-','+','not'].includes(v))n=['un',v,expr(v==='not'?3:6)];
  else if(t.kind==='str')n=['val',v.slice(1,-1).replace(/\\(.)/g,(_,c)=>c==='n'?'\n':c==='t'?'\t':c)];
  else if(t.kind==='num')n=['val',+v];
  else if(t.kind==='id')n=['id',v];else fail('無法讀取 '+v+'，請檢查語法。');
  while(true){
   if(eat('('))n=['call',n,series(')')];
   else if(eat('.')){let m=get().v;must('(');n=['meth',n,m,series(')')]}
   else if(eat('[')){let a=peek()===':'?null:expr();if(eat(':')){let b=[']',':'].includes(peek())?null:expr(),c=eat(':')?expr():null;n=['slice',n,a,b,c]}else n=['idx',n,a];must(']')}
   else if(ops[peek()]===3 && min<=3){
    const links=[];
    while(ops[peek()]===3)links.push([get().v,expr(4)]);
    n=['compare',n,links]
   }
   else if(Object.hasOwn(ops,peek())&&ops[peek()]>=min){let op=get().v,b=expr(ops[op]+(op==='**'?0:1));n=['op',op,n,b]}
   else break
  }return n
 }
 function pack(){let e=expr(),xs=[e];while(eat(','))xs.push(expr());return xs.length>1?['list',xs]:e}
 function parse(line){
  ln=line.l;ts=[];pos=0;lex.lastIndex=0;
  for(let m;m=lex.exec(line.s);){let v=m[0].trim();if(v==='#')break;ts.push({v,kind:m[1]?'num':m[2]?'str':m[3]?'id':'sym'})}
  for(let i=ts.length-2;i>=0;i--)if(ts[i].v==='not'&&ts[i+1].v==='in')ts.splice(i,2,{v:'not in',kind:'sym'});
  let n={l:ln},k=peek();
  if(['if','elif','while','for','def','else'].includes(k)){
   get();n.k=k;n.body=[];
   if(k==='def'){n.name=get().v;must('(');n.params=series(')').map(x=>{if(x[0]!=='id')fail('請用名稱表示參數。');return x[1]});if(new Set(n.params).size!==n.params.length)fail('參數名稱重複。')}
   else if(k==='for'){let names=[['id',get().v]];while(eat(','))names.push(['id',get().v]);n.to=names.length===1?names[0]:['list',names];must('in');n.e=expr()}
   else if(k!=='else')n.e=expr();
   must(':')
  }else if(['return','break','continue','pass'].includes(k)){get();n.k=k;if(k==='return'&&peek())n.e=pack()}
  else{let e=pack();if(['=','+=','-=','*=','/=','//=','%=','**='].includes(peek())){n.k='set';n.to=e;n.op=get().v.slice(0,-1);n.e=pack()}else{n.k='eval';n.e=e}}
  if(peek())fail('無法解析「'+peek()+'」。每行請寫一個敘述。');return n
 }
 let lines=source.replace(/\t/g,'    ').split('\n').map((s,i)=>({l:i+1,indent:s.length-s.trimStart().length,s:s.trim()})).filter(x=>x.s&&!x.s.startsWith('#')),p=0;
 function block(ind,loops=0,inFunc=false){
  let list=[];
  while(p<lines.length&&lines[p].indent>=ind){
   ln=lines[p].l;if(lines[p].indent!==ind)fail('縮排沒有對齊。');
   let n=parse(lines[p++]);
   if(n.k==='return'&&!inFunc)fail('return 只能寫在函式內。');
   if(['break','continue'].includes(n.k)&&!loops)fail(n.k+' 只能寫在迴圈內。');
   if(n.body){if(!lines[p]||lines[p].indent<=ind)fail('下一行要縮排，例如按一次 Tab。');n.body=block(lines[p].indent,n.k==='def'?0:loops+Number(n.k==='while'||n.k==='for'),inFunc||n.k==='def')}
   if(['else','elif'].includes(n.k)){
    let prev=list.at(-1);if(!prev||prev.k!=='if'||prev.otherwise)fail('請讓 else / elif 對齊前面的 if。');(prev.rest??=[]).push(n);if(n.k==='else')prev.otherwise=true
   }else list.push(n)
  }return list
 }
 let tree=block(0),global=Object.create(null);
 const builtin=(fn)=>({fn});
 const fns={
  input:()=>cursor<data.length?data[cursor++]:fail('輸入已讀完，試著減少 input() 的次數。'),
  print:(...xs)=>{output+=xs.map(x=>show(x)).join(' ')+'\n';if(output.length>15000)fail('輸出太長。');return null},
  int:x=>{if(typeof x==='string'&&!/^[+-]?\d+$/.test(x.trim()))fail('int() 需要一個整數。');return Math.trunc(num(Number(x)))},
  float:x=>num(Number(x)),str:x=>show(x),bool:truth,len:x=>arr(x).length,abs:x=>Math.abs(x),
  min:(...a)=>Math.min(...(a.length===1?arr(a[0]):a)),max:(...a)=>Math.max(...(a.length===1?arr(a[0]):a)),
  sum:(a,b=0)=>arr(a).reduce((z,x)=>z+x,b),round:(n,d=0)=>Number(n.toFixed(d)),
  sorted:a=>[...arr(a)].sort(cmp),list:(a=[])=>[...arr(a)],reversed:a=>[...arr(a)].reverse(),
  enumerate:(a,i=0)=>[...arr(a)].map((v,j)=>[i+j,v]),map:(f,a)=>[...arr(a)].map(x=>call(f,[x])),
  zip:(a,b)=>[...arr(a)].slice(0,b.length).map((x,i)=>[x,b[i]]),
  range:(a,b,s=1)=>{if(b===undefined){b=a;a=0}if(!s||![a,b,s].every(Number.isInteger))fail('range 需要整數和非零步長。');return Array.from({length:bounded(Math.max(0,Math.ceil((b-a)/s)))},(_,i)=>a+i*s)}
 };
 function cmp(a,b){if(Array.isArray(a)&&Array.isArray(b)){for(let i=0;i<Math.min(a.length,b.length);i++){let k=cmp(a[i],b[i]);if(k)return k}return a.length-b.length}return a<b?-1:a>b?1:0}
 for(let [k,f] of Object.entries(fns))global[k]=builtin(f);
 Object.assign(global,{True:true,False:false,None:null});
 for(const [name,action] of Object.entries(actions)){
  global[name]=builtin((...args)=>action(ln,args))
 }
 function call(f,args){
  if(f?.fn)return f.fn(...args);if(!f?.proc)fail('這個值不是函式。');
  if(++depth>350)fail('遞迴太深，請檢查終止條件。');
  let env=Object.create(global),n=f.proc;if(n.params.length!==args.length)fail('函式參數個數不同。');n.params.forEach((k,i)=>env[k]=args[i]);let old=ln,r=execute(n.body,env);ln=old;depth--;return r?.value??null
 }
 function method(v,k,a){
  arr(v);
  if(typeof v==='string'){
   if(k==='split')return a.length?v.split(a[0]):v.trim()?v.trim().split(/\s+/):[];
   if(k==='join')return arr(a[0]).join(v);
   if(k==='strip')return v.trim();if(k==='lower')return v.toLowerCase();if(k==='upper')return v.toUpperCase();
  }else{
   if(k==='append'){bounded(v.length+1);v.push(a[0]);return null}
   if(k==='pop'){let i=idx(v,a[0]??-1);return v.splice(i,1)[0]}
   if(k==='sort'){v.sort(cmp);return null}if(k==='reverse'){v.reverse();return null}
   if(k==='insert'){bounded(v.length+1);v.splice(a[0],0,a[1]);return null}
   if(k==='extend'){bounded(v.length+arr(a[0]).length);v.push(...a[0]);return null}
  }
  if(k==='count')return [...v].filter(x=>x===a[0]).length;
  if(k==='index'){let i=v.indexOf(a[0]);return i<0?fail('找不到指定的值。'):i}
  fail('練習模式未支援此方法 '+k)
 }
 function idx(x,i){arr(x);if(!Number.isInteger(i)||i>=x.length||i< -x.length)fail('索引超出範圍。長度為 '+x.length+'，索引從 0 開始。');return i<0?x.length+i:i}
 function op(k,a,b){
  if(k==='=='||k==='!='){let eq=Array.isArray(a)&&Array.isArray(b)?a.length===b.length&&a.every((v,i)=>op('==',v,b[i])):a===b||typeof a==='boolean'&&+a===b||typeof b==='boolean'&&a===+b;return k==='=='?eq:!eq}
  if(k==='not in')return !op('in',a,b);
  if(k==='in')return Array.isArray(b)?b.some(v=>op('==',a,v)):arr(b).includes(a);
  if(k==='<')return a<b;if(k==='>')return a>b;if(k==='<=')return a<=b;if(k==='>=')return a>=b;
  if(k==='+'&&((Array.isArray(a)&&Array.isArray(b))||(typeof a==='string'&&typeof b==='string'))){bounded(a.length+b.length);return a.concat(b)}
  if(k==='*'&&(typeof a==='string'||Array.isArray(a)||typeof b==='string'||Array.isArray(b))){
   if(typeof a==='number')[a,b]=[b,a];arr(a);if(!Number.isInteger(b))fail('請用整數重複。');b=bounded(Math.max(0,b));bounded(a.length*b);return typeof a==='string'?a.repeat(b):Array(b).fill(a).flat()
  }
  a=num(a);b=num(b);if(['//','/','%'].includes(k)&&b===0)fail('除數不能為零。');return num(k==='+'?a+b:k==='-'?a-b:k==='*'?a*b:k==='/'?a/b:k==='//'?Math.floor(a/b):k==='%'?a-Math.floor(a/b)*b:a**b)
 }
 function ev(e,g){
  tick();let [k,a,b,c]=e,E=x=>ev(x,g);
  switch(k){
   case 'id':if(!(a in g))fail('找不到「'+a+'」，請先指定值，注意大小寫。');return g[a];
   case 'val':return a;
   case 'list':return a.map(E);
   case 'un':return a==='not'?!truth(E(b)):a==='-'?-E(b):+E(b);
   case 'compare':{
    let prev=E(a);
    for(const [cmp,next] of b){let value=E(next);if(!op(cmp,prev,value))return false;prev=value}
    return true
   }
   case 'op':{let v=E(b);return a==='and'?truth(v)?E(c):v:a==='or'?truth(v)?v:E(c):op(a,v,E(c))}
   case 'idx':{let v=E(a);return v[idx(v,E(b))]}
   case 'slice':{let v=arr(E(a)),s=e[4]?E(e[4]):1;if(s===-1&&!b&&!c)return Array.isArray(v)?v.slice().reverse():[...v].reverse().join('');if(s!==1)fail('只支援一般切片與 [::-1]。');return v.slice(b?E(b):0,c?E(c):v.length)}
   case 'call':return call(E(a),b.map(E));
   case 'meth':return method(E(a),b,c.map(E))
  }
 }
 function set(to,x,g){
  if(to[0]==='id')g[to[1]]=x;
  else if(to[0]==='idx'){let a=ev(to[1],g);if(!Array.isArray(a))fail('只有串列可修改元素。');a[idx(a,ev(to[2],g))]=x}
  else if(to[0]==='list'){if(arr(x).length!==to[1].length)fail('左右兩邊的元素數量不同。');to[1].forEach((a,i)=>set(a,x[i],g))}
  else fail('請對變數或串列位置指定值。')
 }
 function traceRecord(n,g,note=''){
  if(!trace)return;
  trace.steps++;
  if(trace.frames.length>=240)return;
  const value=(v,d=0)=>Array.isArray(v)?(d>=2?'[…]':'['+v.slice(0,8).map(x=>value(x,d+1)).join(', ')+(v.length>8?', …':'')+']'):show(v).slice(0,44);
  const vars=Object.entries(g).filter(([k,v])=>!v?.proc&&!v?.fn&&!['True','False','None'].includes(k)).slice(-15).map(([k,v])=>[k,value(v).slice(0,145)]);
  trace.frames.push({line:n.l,vars,depth,note,output:output.slice(-160)})
 }
 function execute(body,g){
  for(const n of body){tick();ln=n.l;
   if(n.k==='eval')ev(n.e,g);
   if(n.k==='set'){let x=ev(n.e,g);set(n.to,n.op?op(n.op,ev(n.to,g),x):x,g)}
   if(n.k==='if'){for(let b of [n,...n.rest||[]]){ln=b.l;let yes=b.k==='else'||truth(ev(b.e,g));traceRecord(b,g,yes?'進入這個分支':'條件不成立');if(yes){let r=execute(b.body,g);if(r)return r;break}}}
   if(n.k==='def')g[n.name]={proc:n};if(['def','eval','set','pass'].includes(n.k))traceRecord(n,g);
   if(n.k==='for'||n.k==='while'){
    let it=n.k==='for'?arr(ev(n.e,g))[Symbol.iterator]():null;
    while(true){tick();ln=n.l;if(it){let v=it.next();if(v.done)break;set(n.to,v.value,g)}else if(!truth(ev(n.e,g)))break;
     traceRecord(n,g,'迴圈開始這一輪');let r=execute(n.body,g);if(r?.k==='return')return r;if(r?.k==='break')break}
   }
   if(['return','continue','break'].includes(n.k)){let answer=n.e?ev(n.e,g):null;traceRecord(n,g,n.k==='return'?'回傳 '+show(answer).slice(0,60):n.k);return {k:n.k,value:answer}}
  }
 }
 if(execute(tree,global))fail('請確認 return、break 或 continue 的位置。');return output.trimEnd()
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=e=>{
 let out=[];for(let x of e.data.cases){let trace=e.data.tracing?{steps:0,frames:[]}:null;try{out.push({value:runPython(e.data.code,x,trace),trace})}catch(err){out.push({error:err.message,trace});break}}
 self.postMessage(out)
};
if(typeof module!=='undefined')module.exports=runPython;
