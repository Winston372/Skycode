const py=require('./dist/python.js'),{course,exam,all}=require('./dist/course.js');
console.log('Levels',course.map(c=>c.length), 'Mock',exam.length);
let tests=0;
for(const m of all.filter(m=>m.tests)){
 for(let [data,out] of m.tests){tests++;
 let actual=py(m.solution,data);if(actual!==out){console.error(m.title,data.slice(0,100),out,actual);process.exitCode=1;}}
}
console.log('Tests run',tests)
const net=require('./dist/model.js'),path=require('./dist/arcade.js'),assert=require('node:assert/strict');
let m=net(4).train(100,.5);
assert.equal(m.correct,4);assert(m.loss<.15);
assert(net(0).train(100,.5).loss>.6);
for(let r of m.rows)assert.equal(net.inference(m,r.x,r.y),r.p);
const answers=[1,2,0,0];
for(let [i,c] of course.entries()){
 const g=c.at(-1);
 for(let item of g.values){
  let pred=i===4?Number(py("a, b = map(int, input().split())\nif a <= b:\n    print(1)\nelse:\n    print(0)",item.join(' '))):g.decide(item,answers[i],m.rows.map(r=>r.p));
  assert.equal(!!pred,!!g.target(item));
 }
}
for(let iteration=0;iteration<1000;iteration++){
 let {grid,sequence,max,crystals}=path(iteration%3),x=0,y=grid.length-1,n=0;
 assert(sequence.length<=max);
 for(let move of sequence){
  for(let j=0;j<Number(move.at(-2));j++){
   if(move.startsWith('up'))y--;else x++;
   assert.notEqual(grid[y][x],'#');if('*E'.includes(grid[y][x]))n++;
  }
 }
 assert.equal(grid[y][x],'E');assert.equal(n,crystals);
}
console.log("Passed five gate programs, model, inference checks, 1000 flight maps");
const vm=require('node:vm'),fs=require('node:fs');
let context=vm.createContext({console});
for(let x of ['course','model','arcade','thinking','flights','simulation','cockpit','laboratory','progress','transfer','sky','cruise','stories','primer','lessons','post','bridge','lens','mail','dispatch','sort','ridge','delivery','coach','twilight','serial','hints','fleet','wind'])vm.runInContext(fs.readFileSync('dist/'+x+'.js','utf8'),context);
let exercises=vm.runInContext('variations',context);
for(let ex of exercises) console.log(ex.id,ex.title,ex.tests[0]);
assert.equal(exercises.length,13);
let trace={steps:0,frames:[]};
assert.equal(py(course[0][4].solution,'3\n4\n5\n8',trace),'13');
assert(trace.frames.at(-1).output.trim()==='13'&&trace.frames.length===trace.steps);
console.log('trace',trace.frames.length);
const solutions=[
`n = int(input())
if n == 0:
    print(0)
else:
    print(4*n-1)`,
`h = int(input())
if h >= 30 and h < 80:
    print("GO")
else:
    print("WAIT")`,
`best, cur = 0, 0
for x in map(int,input().split()):
    if x >= 5:
        cur += 1
    else:
        cur = 0
    best = max(best, cur)
print(best)`,
`s = input()
a = ""
for i in range(len(s)):
    if i == 0 or s[i] != s[i-1]:
        a += s[i]
print(a)`,
`r, c = map(int,input().split())
low = None
for i in range(r):
    row = list(map(int,input().split()))
    for j in range(c):
        if low == None or row[j] <= low:
            low, x, y = row[j], i, j
print(x, y)`,
`x, y = map(int,input().split())
print(max(0,x-y)+max(0,y-x))`,
`a = input()
b = input()
cnt = 0
for i in range(len(a)):
    if a[i] == '1' and b[i] == '0':
        cnt += 1
print(cnt)`,
`w,g,h,k = map(int,input().split())
print(100*w-k*g-k*h)`,
`s = input()
st = []
ok = True
for ch in s:
    if ch in '([':
        st.append(ch)
    elif len(st) == 0:
        ok = False
        break
    else:
        last = st.pop()
        if ch == ')' and last != '(' or ch == ']' and last != '[':
            ok = False
if ok and not st:
    print('YES')
else:
    print('NO')`,
`q, peak = 0, 0
for x in map(int,input().split()):
    if x == 0:
        q = max(0,q-1)
    else:
        q += 1
    peak = max(peak,q)
print(peak)`,
`a = list(map(int,input().split()))
t = int(input())
lo, hi = 0, len(a)
while lo < hi:
    mid = (lo + hi)//2
    if a[mid] <= t:
        lo = mid+1
    else:
        hi = mid
print(lo-1)`,
`n = int(input())
leaves = 0
for i in range(n):
    a,b = map(int,input().split())
    if a == -1 and b == -1:
        leaves += 1
print(leaves)`,
`r, c = map(int, input().split())
grid = []
for i in range(r):
    grid.append(list(input()))
def walk(x,y):
    if x < 0 or y < 0 or x >= r or y >= c:
        return
    if grid[x][y] == "#":
        return
    grid[x][y] = "#"
    walk(x-1,y)
    walk(x+1,y)
    walk(x,y-1)
    walk(x,y+1)
total = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] == ".":
            total += 1
            walk(i,j)
print(total)`];
let total=0;
for(let [i,v] of exercises.entries())for(let round=0;round<10;round++)for(let [input,out] of v.build()){
 let res=py(solutions[i],input,{steps:0,frames:[]});
 assert.equal(res,out,v.id+' '+input+' '+out+' '+res);
 total++;
}
console.log('Variant tests',total);
// Exercise the controls' templates against a small in-memory presentation adapter.
const stubElements = new Map();
function fakeElement(k){
 if(!stubElements.has(k))stubElements.set(k,{value:k==='#which'?'29':'',style:{},setAttribute(){},innerHTML:'',textContent:'',open:false,dataset:{},classList:{toggle(){},add(){}},addEventListener(){},focus(){},querySelector:fakeElement,querySelectorAll(){return []},showModal(){},scrollIntoView(){},getBoundingClientRect(){return {bottom:0}},append(){},close(){}});
 return stubElements.get(k)
}
Object.assign(context,{document:{body:fakeElement('body'),createElement:fakeElement,querySelector:fakeElement,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},clearInterval(){},clearTimeout(){}});
vm.runInContext(fs.readFileSync('dist/game.js','utf8'),context);
vm.runInContext(`
for(let m of all){launch(m);launch(m,true)}
for(let f of ['journal','settings','help','collection','daily','practice','exam','arcade','random1','skills','compare','catAI','lab','labs','deck','hangar','ride','welcome'])navigate(f);
for(let i=0;i<5;i++)island(i);
state.still=true;
for(let m of all)finish(m);
`,context);
console.log('Rendered',vm.runInContext('all.length',context),'level templates & navigation paths.');

// Replay the same messages the browser sends to its workers.
const {flightDeck}=require('./dist/flights.js');
const {flightBoards,simulateFlight}=require('./dist/simulation.js');
function runWorker(filename){
 let reply;
 let ctx=vm.createContext({self:{postMessage:value=>{reply=value}},
  importScripts(...files){for(let file of files)vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),ctx)}});
 vm.runInContext(fs.readFileSync('dist/'+filename,'utf8'),ctx);
 return data=>{reply=null;ctx.self.onmessage({data});return reply}
}
const fly=runWorker('pilot-worker.js');
const runSample=runWorker('python.js');
assert.equal(runSample({code:'print(1 < 2 < 3)',cases:['']})[0].value,'True');
assert.equal(py('print([1, 2] not in [[1, 2]])',''),'False');
assert.equal(py('print(3 > 4 > 2)',''),'False');
const weather={...net.trainWeather('mixed',4,180),cutoff:.5};
let flights=0;
for(const level of flightDeck){
 const boards=flightBoards(level),pilot=level.kind==='xor'?m:level.kind==='fog'?weather:null;
 const results=fly({boards,pilot,code:level.solution});
 assert.equal(results.length,boards.length);
 assert(fly({boards,pilot,code:level.start}).some(r=>!r.ok),level.id+' starter should require a repair');
 for(const [i,r] of results.entries()){
  const b=boards[i];assert(r.ok,level.id+' '+r.reason);
  assert.equal(r.frames.at(-1).gems,b.total);
  assert.equal(r.frames.at(-1).note,'安全降落');
  assert(r.steps<=b.fuel);
  for(const frame of r.frames)assert.notEqual(b.grid[frame.row][frame.col],'#');
  if(level.optimal)assert.equal(r.steps,b.distance);
  flights++
 }
}
assert.equal(flights,28);
const crash=fly({boards:flightBoards(flightDeck[1]),code:flightDeck[1].start})[0];
assert(!crash.ok&&crash.frames.at(-1).line===2);
const data=net.weatherData();
assert.deepEqual([data.mixed.length,data.validation.length,data.test.length],[64,32,40]);
let viable=0;
for(let sample of ['morning','mixed'])for(let width of [0,4])for(let rounds of [20,180,500]){
 const model=net.trainWeather(sample,width,rounds);
 for(let i=15;i<=85;i+=5){
  const cutoff=i/100;
  const val=net.scoreWeather(model,data.validation,cutoff);
  if(val.fn>1||val.fp>2)continue;
  viable++;
  for(const board of flightBoards(flightDeck[7]))assert(simulateFlight(py,net.inference,board,flightDeck[7].solution,{...model,cutoff}).ok)
 }
}
assert(viable>0);
console.log('Pilot routes',flights,'/ 28, all',viable,'eligible fog models passed flight F08');
const roster=vm.runInContext('missions',context);
assert.equal(roster.length,47);
assert.equal(new Set(vm.runInContext('all',context).map(x=>x.id)).size,63);
assert.equal(roster[1].id,'F01');
const fresh=()=>context.upgradeProgress({done:{},draft:{},idea:{},dates:[],daily:[],wrong:{}});
const old=context.upgradeProgress({...fresh(),schema:undefined,done:{'1-1':'2026-5-10'},draft:{'1-2':'print(6)'}});
assert.equal(context.nextRequired(old).id,'1-2');
assert(!old.done.F01);
const profile=fresh();
profile.done['1-1']='2026-5-10';
assert.equal(context.nextRequired(profile).id,'F01');
profile.wrong.F01='2026-5-10';
assert.equal(context.recommend(profile,0).id,'F01');
const day=86400000;
profile.done.F01='2026-5-11';
context.markReview(profile,flightDeck[0],0);
assert(!context.recommend(profile,day-1));
assert.equal(context.recommend(profile,day).id,'F01');
context.markReview(profile,flightDeck[0],day);
assert.equal(profile.review.F01.due,day*4);
context.markReview(profile,flightDeck[0],day*4);
assert.equal(profile.review.F01.due,day*11);
profile.stars.F01=3;profile.draft['1-2']='print(7)';
profile.model=m;profile.weather=weather;profile.idea[1]='先詢問同意';
const save={game:'Skycode',schema:2,progress:profile};
let merged=context.mergedSave(old,save);
assert.equal(merged.draft['1-2'],'print(6)');
assert.equal(merged.stars.F01,3);
assert.equal(merged.idea[1],'先詢問同意');
assert.equal(merged.model.correct,4);
assert.equal(merged.weather.cutoff,.5);
assert.throws(()=>context.mergedSave(old,{schema:2}));
console.log('Progress migration, spaced reviews and save transfer passed.');

// Check the single-file app in a separate JS realm, including its embedded workers.
const buildPortable=require('./tools/build.cjs');
const portablePage=buildPortable();
assert(!portablePage.includes('<script src='));
assert(!portablePage.includes('pip.webp')&&!portablePage.includes('isles.webp'));
const offline=vm.createContext({
 document:context.document,window:context.window,localStorage:context.localStorage,
 clearInterval(){},clearTimeout(){},setTimeout(){},Blob,URL
});
for(const part of portablePage.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(part[1],offline);
vm.runInContext("navigate('deck');navigate('F01');navigate('labs');navigate('LAB2');",offline);
const payloads=vm.runInContext('workerText',offline);
for(const [name,source] of Object.entries(payloads)){
 let output;
 const env=vm.createContext({self:{postMessage:v=>{output=v}}});
 vm.runInContext(source,env);
 if(name==='python.js'){
  env.self.onmessage({data:{code:'print(int(input())+1)',cases:['41']}});
  assert.equal(output[0].value,'42');
 }else{
  for(const level of flightDeck){
   env.self.onmessage({data:{code:level.solution,boards:flightBoards(level),pilot:level.kind==='xor'?m:level.kind==='fog'?weather:null}});
   assert(output.every(x=>x.ok),level.id+' portable worker');
  }
 }
}
if(fs.existsSync('Play.html'))assert(fs.readFileSync('Play.html','utf8')===portablePage,'Play.html is stale. Run npm run build.');
const handle=require('./tools/serve.cjs');
function request(url,method='GET'){
 return new Promise(resolve=>{
  let status,headers;
  handle({method,url},{writeHead(code,h){status=code;headers=h},end(body){resolve({status,headers,body})}});
 });
}
(async()=>{
 for(const name of fs.readdirSync('dist'))assert.equal((await request('/'+name)).status,200,name);
 assert.equal((await request('/')).status,200);
 assert.equal((await request('/../test.cjs')).status,404);
 assert.equal((await request('/..%2Fpackage.json')).status,404);
 assert.equal((await request('/','POST')).status,405);
 assert.equal((await request('/','HEAD')).body,undefined);
 console.log('Offline game, worker payloads and static file handler passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

// V3. Drive the real onboarding and assembly callbacks in an isolated DOM adapter.
// All submitted programs run through the actual worker scripts.
async function beginnerChecks(){
 const view=new Map(),groups=new Map();
 function el(key){
  if(!view.has(key)){
   const node={...fakeElement('base'),id:key.slice(1),style:{},value:'',dataset:{},querySelector:el,hidden:false};
   Object.defineProperty(node,'innerHTML',{
    get(){return this.html||''},
    set(html){
     this.html=html;
     for(const hit of html.matchAll(/id="([\w-]+)"/g)){
      const child=el('#'+hit[1]);child.disabled=false;child.hidden=false;child.textContent='';
     }
     for(const name of ['distance','seed','piece','apply','guess','c','card','wing','dye','sheet','bit','routepick','hull','audit','examine','hop']){
      if(!html.includes('data-'+name+'='))continue;
      const options=Array.from(html.matchAll(new RegExp('data-'+name+'="(\\d+)"','g')),a=>({dataset:{[name]:a[1]},setAttribute(k,v){this[k]=v},classList:{add(){}}}));
      groups.set('[data-'+name+']',options)
     }
    }
   });
   view.set(key,node)
  }
  return view.get(key)
 }
 const store={};
 const scene=vm.createContext({
  document:{body:el('body'),createElement:el,querySelector:el,querySelectorAll:s=>groups.get(s)||[],addEventListener(){}},
  window:{addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v}},
  clearInterval(){},clearTimeout(){},setTimeout(fn,t){if(t<=300)fn()},
  Worker:class{
   constructor(path){this.run=path==='python.js'?runSample:fly}
   terminate(){}
   postMessage(payload){this.onmessage({data:this.run(payload)})}
  }
 });
 const read=src=>vm.runInContext(src,scene);
 for(const hit of fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="([^"]+)"/g))read(fs.readFileSync('dist/'+hit[1],'utf8'));
 const tap=(name,index)=>index===undefined?el('#'+name).onclick():groups.get('[data-'+name+']').find(x=>Number(x.dataset[name])===index+Number(name==='distance')).onclick();
 const state=read('state'),briefs=read('briefs'),blocks=read('blocks');
 state.still=true;state.sound=false;
 assert.equal(Object.keys(briefs).length,33);
 const notes=read('primers');assert.equal(Object.keys(notes).length,10);
 const stories=read('journeys');assert.equal(Object.keys(stories).length,3);
 assert(roster.findIndex(x=>x.id==='5-5')<roster.findIndex(x=>x.id==='F09'));
 for(const mission of roster.slice(1)){
  if(mission.type==='quiz'){assert.equal(notes[mission.id].length,mission.qs.length);continue}
  if(mission.type==='story'){assert(stories[mission.id]);continue}
  assert(briefs[mission.id]?.length,mission.id);
  for(const [title,why,example,q,choices,valid,hint] of briefs[mission.id]){
   assert(title&&why&&example&&q&&choices[valid]&&hint&&new Set(choices).size===choices.length,mission.id)
  }
 }
 assert.match(el('#panel').innerHTML,/略過序章/);
 assert.equal(el('#novelText').textContent.includes('見習駕駛'),true);
 tap('readNext');tap('readPrev'); assert.equal(state.novel.offset.dawn,0);
 for(let i=0;i<4;i++)tap('readNext');
 assert.match(el('#reception').textContent,/往右/);
 tap('tuneHelp');assert.match(el('#reception').textContent,/小澄/);
 tap('readNext');tap('reply1');assert.match(el('#novelText').textContent,/附近/);
 tap('readNext');tap('readNext');assert(state.novel.seen.dawn);
 assert.match(el('#introAct').innerHTML,/開始教學/);
 tap('introNext');tap('introNext');tap('distance',0);
 assert.match(el('#introText').innerHTML,/還差一格/);
 assert.equal(state.introStep,2);
 tap('distance',1);assert.equal(state.introStep,3);
 tap('introNext');assert.equal(read('active.id'),'1-1');
 await tap('seed',1);assert(!state.done['1-1']);
 for(let i of [0,1,0])await tap('seed',i);
 assert.match(el('#seed').innerHTML,/讓風車轉起來/);
 tap('seedDone');assert(state.done['1-1']);
 tap('takeWheel');tap('beginRide');tap('hold');tap('coast');
 assert.equal(read('active.id'),'F01');
 const predict={'1-2':1,'1-3':0,'1-5':2,'F02':1,'2-3':1};
 for(const [id,[template,steps]] of Object.entries(blocks)){
  if(id!=='F01'){scene.navigate(id);if(el('#panel').innerHTML.includes('omitStory'))tap('omitStory')}
  assert.equal(read('active.id'),id);
  for(const page of briefs[id]){
   tap('guess',(page[5]+1)%page[4].length);assert.match(el('#learnReply').textContent,/用上面的例子再試/);
   tap('guess',page[5]);tap('nextLesson')
  }
  assert(state.learned[id]);
  assert.equal(template.split('□').length,steps.length+1);
  for(const [k,entry] of steps.entries()){
   if(read('typingSlot')[id]===k){
    const submit=v=>{el('#oneToken').value=v;el('#tryType').onsubmit({preventDefault(){}})};
    submit(id==='1-2'?'＊':'0');
    assert(el('#buildReply').textContent.length);
    if(id==='1-3'){tap('seePieces');tap('piece',entry[2])}
    else submit(entry[1][entry[2]])
   }else tap('piece',entry[2])
  }
  if(id in predict)tap('apply',predict[id]);
  assert.match(el('#slotSet').innerHTML,/runBuilt/);
  await tap('runBuilt');assert.match(el('#slotSet').innerHTML,/builtDone/,id+' '+el('#buildReply').textContent);
  tap('builtDone');assert(state.done[id]&&state.coached[id]&&!state.solo?.[id]);
  assert.match(el('#panel').innerHTML,/駕駛飛艇/)
 }
 scene.home();
 assert.equal(scene.recommend(state,0).id,'F01');
 scene.navigate('F03');tap('jumpLesson');
 const src=el('#src');
 src.value=flightDeck[2].start;
 src.setSelectionRange=(start,end)=>{src.start=start;src.end=end};
 tap('locatePart');
 assert.equal(src.value.slice(src.start,src.end),'packets()');
 src.value=src.value.slice(0,src.start)+'sorted(packets())'+src.value.slice(src.end);
 src.oninput();await tap('go');
 assert.equal(el('#go').textContent,'完成試飛');
 tap('go');assert(state.done.F03);
 scene.home();
 const replay=read('missions[1]');
 scene.finish(replay);assert(state.solo.F01);
 scene.navigate('welcome');tap('introNext');tap('introNext');tap('distance',1);tap('introNext');
 for(let k of [0,1,0])await tap('seed',k);
 tap('seedDone');tap('takeWheel');tap('coast');
 assert.match(el('#panel').innerHTML,/把動作寫成一行/);
 assert(state.solo.F01&&state.coached['1-2']);
 for(let i=-1;i<roster.length;i++){
  const f=scene.newCrossing(i);scene.advanceCrossing(f,.015,1);assert.equal(f.elapsed,0);
  f.paused=false;
  for(let j=0;j<1200&&!f.landed;j++){
   f.aim=f.stars.find(s=>!s.taken)?.y??.5;scene.advanceCrossing(f,.016);
   assert(f.y>=.21&&f.y<=.79)
  }
  assert(f.landed);assert.equal(f.score,6);
  const bare=scene.newCrossing(i);bare.paused=false;
  for(let j=0;j<1200&&!bare.landed;j++)scene.advanceCrossing(bare,.016,1);
  assert(bare.landed);assert.equal(bare.score,0)
 }
 state.skies={F01:4,sky:5};
 const restored=scene.mergedSave(fresh(),{game:'Skycode',schema:3,progress:state});
 assert(restored.coached.F01&&restored.solo.F01&&restored.learned['1-2']&&restored.skies.F01===4);
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(...args){assert(args.every(Number.isFinite))}};
 for(const [clientWidth,clientHeight] of [[390,844],[1366,768],[670,360]]){
  const art=scene.skyPainter({clientWidth,clientHeight,getContext:()=>ctx});
  for(let theme=0;theme<5;theme++){
   art.drawSky(2,90,theme);art.airship(70,105,1.2,2,.12);art.islandArt(230,110,1.36,theme,2);art.star(120,110,2)
  }
 }
 // V4: simulate a V3 player who already saw the old one-card web briefing.
 const html=()=>el('#panel').innerHTML;
 const textOnly=()=>html().replace(/<details class="termShelf">[\s\S]*?<\/section>/,'').replace(/<[^>]+>/g,'');
 state.learned['2-1']=true;
 state.done['2-1']='2026-5-12';
 state.noClass=true;scene.openWebLesson();assert.match(html(),/小帆想看今天的天氣/);
 state.noClass=false;scene.home();
 let decisions=0,questions=0;
 for(const [id,lesson] of Object.entries(stories)){
  scene.navigate(id);
  assert(html().includes(lesson.intro[0]));
  assert.equal(lesson.stages.length,lesson.task.length);
  assert(!html().includes('id="pick0"'));
  if(id==='2-1')assert.doesNotMatch(textOnly(),/HTTP|TCP|DNS|TLS|IP/);
  tap('perform');tap('earlier');assert(html().includes(lesson.intro[0]));
  for(const [title] of lesson.stages){
   tap('perform');assert(html().includes(title));
   if(id==='2-1')assert.doesNotMatch(textOnly(),/HTTP|TCP|DNS|TLS|IP/);
  }
  tap('perform');assert(html().includes(lesson.reveal[0]));
  if(id==='2-1')assert.match(html(),/一問一答.*HTTP/);
  tap('perform');assert(state.stories[id]);
  for(const [j,[prompt,correct,incorrect,reason]] of lesson.task.entries()){
   assert(html().includes(prompt),id+' '+j);
   const action=()=>html().includes('id="pick0" class="light">'+correct)?0:1;
   const first=action();
   tap('pick'+(1-first));assert(el('#pipHelp').innerHTML.includes(read('journeyPrompts')[id][j]));assert.match(el('#fieldReply').textContent,/再試/);
   assert(!el('#pipHelp').innerHTML.includes('試著選「'));
   tap('nextHelp');assert(el('#pipHelp').innerHTML.includes(read('esc')(lesson.stages[j][1])));
   tap('nextHelp');assert(el('#pipHelp').innerHTML.includes(reason));assert(el('#pipHelp').innerHTML.includes(correct));
   assert(html().includes(prompt));
   tap('showField');assert(html().includes(lesson.stages[j][0]));
   tap('perform');assert(html().includes(prompt));assert.equal(action(),first);
   tap('pick'+first);decisions++;
  }
  assert(html().includes(lesson.final[0]));tap('fieldDone');
  assert(state.done[id]);assert.match(html(),/駕駛飛艇/);
  assert(html().includes('trySort'));
  const already=read('balance()');
  tap('trySort');
  const pickCard=num=>groups.get('[data-card]').find(o=>+o.dataset.card===num).onclick();
  pickCard(1);pickCard(0);lesson.stages.slice(2).forEach((_,k)=>pickCard(k+2));tap('checkOrder');
  assert(el('#checkOrder').disabled);assert(el('#result').textContent.length>1);
  tap('wordMode');assert(el('#extraOrder').innerHTML.includes('<small>'));
  lesson.stages.forEach((_,k)=>pickCard(k));tap('checkOrder');
  assert.equal(el('#checkOrder').textContent,'完成加練');tap('wordMode');tap('checkOrder');
  assert.match(html(),/駕駛飛艇/);assert.equal(already,read('balance()'));
  scene.navigate(id);tap('skipDemo');tap('replayStory');
  assert(html().includes(lesson.intro[0]));scene.home()
 }
 function checkQuiz(id,k){
  const [title,body,example]=notes[id][k];
  const [question,,why]=roster.find(x=>x.id===id).qs[k];
  assert(html().includes(title),id+' '+title);
  assert(!html().includes('data-c='));assert(html().includes(read('esc')(body)));
  function go(){
   if(id==='2-2'&&k===1){tap('tryQuestion');assert.equal(el('#absent').textContent,'2')}
   tap('tryQuestion')
  }
  go();assert(html().includes(read('esc')(question)));
  const pick=n=>groups.get('[data-c]').find(opt=>+opt.dataset.c===n).onclick();
  pick(1);assert(el('#pipHelp').innerHTML.includes(read('esc')(body)));tap('nextHelp');assert(el('#pipHelp').innerHTML.includes(read('esc')(example)));
  tap('seeExample');assert(html().includes(title));go();
  pick(0);assert.equal(el('#result').textContent,why);
  tap('go')
 }
 scene.daily();
 assert(read('state.practice.ids').every(([id])=>['1-6','2-4','2-5'].includes(id)));
 scene.practice();
 for(const [id,k] of state.practice.ids)checkQuiz(id,k);
 assert(state.daily.length);
 for(const [id,lessons] of Object.entries(notes)){
  scene.navigate(id);
  for(const [k] of lessons.entries()){checkQuiz(id,k);questions++}
  assert(state.done[id]);assert.match(html(),/駕駛飛艇/);
  scene.home()
 }
 assert.equal(questions,28);assert.equal(decisions,16);
 const restore4=scene.mergedSave(fresh(),{game:'Skycode',schema:4,progress:state});
 assert(restore4.stories['2-1']&&restore4.done['2-1']&&restore4.solo.F01);
 vm.runInContext('openWebLesson()',offline);
 assert(vm.runInContext('panel.innerHTML.includes("小帆想看今天的天氣")',offline));
 // V5: story continuity, alternate choices, motion, AI experiments, and repairs.
 scene.navigate('tune');assert.match(el('#radioHint').textContent,/往右/);
 tap('tuneAuto');assert.match(el('#radioHint').textContent,/小澄/);
 el('#radioBand').value='90';el('#radioBand').oninput();assert.match(el('#radioHint').textContent,/往左/);
 scene.home();
 const tricky={'1-2':'0','1-3':'60','1-5':'5 6','3-2':'0 1','5-1':'ab#','5-2':'1 2 0 0','5-3':'2 6 6'};
 scene.faultBoard();
 for(const [key,x] of Object.entries(tricky)){
  const [, ,example]=read('faultFiles')[key];
  scene.navigate('fault-'+key);
  const tryCase=async data=>{
   el('#probeData').value=data;el('#probeData').oninput();
   await el('#probeForm').onsubmit({preventDefault(){}})
  };
  await tryCase('!');assert.match(el('#caseResult').textContent,/檢查/);
  await tryCase(example);assert.match(el('#caseResult').innerHTML,/剛好一樣/);
  assert(!state.discovered?.[key]);
  await tryCase(x);assert.match(el('#caseResult').innerHTML,/抓到了/);assert(state.discovered[key]);
 }
 assert.equal(Object.keys(scene.mergedSave(fresh(),{game:'Skycode',schema:5,progress:state}).discovered).length,7);
 console.log('V5: 7 working counterexamples, 7 misleading inputs and 7 invalid inputs verified.');

 const stages=read('planes'),chap=read('chapters'),copy=read('lighthouseGoals');
 assert.equal(Object.keys(copy).length,47);
 assert(roster.every(x=>copy[x.id]),'every mission needs a narrative purpose');
 assert.equal(Object.keys(stages).length,15);
 let moves=0;
 scene.home();
 for(const [id,[title,answer,broken,job,hint,tools,steps]] of Object.entries(stages)){
  const m=read('missions.find(m=>m.id==="'+id+'")');
  assert.equal(m.solution,scene.benchSource(m,answer));
  assert(answer!==broken&&job&&hint&&tools.length&&steps.length>=3);
  if(m.type==='code')for(let repeat=0;repeat<15;repeat++){
   const [input,output]=scene.newCargo(m.id);
   assert.equal(py(m.solution,input),output,id+' '+input)
  }
  for(const [labels,nums,i,code,note] of steps){
   assert.equal(labels.split('|').length,nums.split('|').length);
   assert(i>=0&&i<nums.split('|').length&&code&&note);
  }
  scene.navigate('walk-'+id);assert(html().includes(title));
  tap('moveTile');tap('prevTile');assert(el('#prevTile').disabled);
  for(const frame of steps){assert(el('#lens').innerHTML.includes(frame[4]));tap('moveTile');moves++}
  assert(html().includes('patchForm'));
  const inp=el('#patchInput'),form=el('#patchForm');
  async function check(x){inp.value=x;inp.oninput();await form.onsubmit({preventDefault(){}})}
  await check(broken);assert.equal(el('#patchReport').className,'patchMiss',id+' starter should fail');
  assert.match(el('#pipHelp').innerHTML,/1 \/ 3/);tap('nextHelp');tap('nextHelp');assert(el('#pipHelp').innerHTML.includes(read('esc')(hint)));
  await check(answer);
  assert.equal(el('#patchReport').className,'patchOK',id+' '+el('#patchReport').textContent);
  assert.match(el('#patchResult').innerHTML,/markPatch/);
  tap('markPatch');assert(state.coached[id]&&state.done[id]);
  assert.equal(state.patches[id],answer);
  scene.home()
 }
 scene.navigate('walk-1-2');tap('fastPatch');
 el('#patchInput').value='2 + n*3';el('#patchInput').oninput();
 await el('#patchForm').onsubmit({preventDefault(){}});
 assert.equal(el('#patchReport').className,'patchOK');
 el('#patchInput').value='0';el('#patchInput').oninput();assert(!el('#patchResult').innerHTML);
 scene.navigate('walk-5-3');tap('fastPatch');tap('oldPatch');
 const inputEl=el('#patchInput'),brace=el('#patchForm');
 inputEl.value='a[mid] < t';inputEl.oninput();
 const pending=brace.onsubmit({preventDefault(){}});
 inputEl.value='a[mid] > t';inputEl.oninput();
 await pending;assert(!el('#patchResult').innerHTML);
 scene.home();
 for(const target of ['#try','#learn','#web','#code','#ai','#slope','#story','#detective','#flight','#fly','#chapters','#dock']){
  scene.window.location={hash:target};assert(scene.enterDemo());scene.home()
 }
 const pair=scene.twinNets();let models=pair(100);
 assert(models[0].correct<4&&models[1].correct===4);
 scene.compareLab();tap('lamp0');assert.equal(el('#truthLamp').textContent,'應該安靜');tap('tryMany');
 assert.match(el('#compareEngines').innerHTML,/4 \/ 4/);tap('freshPair');assert.match(el('#pairTip').textContent,/練了 0 輪/);
 assert.equal(scene.gradientStep(0,.5).after,0);
 assert(scene.gradientStep(0,1.25).after>9);
 scene.slopeLab();tap('gap2');tap('turnKnob');assert.match(el('#knobReport').innerHTML,/太遠/);
 tap('resetKnob');tap('gap1');tap('turnKnob');assert(el('#turnKnob').disabled);tap('slopeNext');assert.match(html(),/動手推演/);
 for(const [clientWidth,clientHeight] of [[360,140],[630,190],[480,116]]){
  const art=scene.skyPainter({clientWidth,clientHeight,getContext:()=>ctx});
  for(let i=0;i<5;i++){scene.paintLetter(art,i,1,false);scene.paintLetter(art,i,2,true);scene.drawParcel(art,58,65,3)}
 }
 let f=scene.newCrossing(1);assert(!scene.bookPickup(f));f.u=.782;
 assert(scene.bookPickup(f));assert(!scene.bookPickup(f));
 scene.navigate('books');scene.navigate('sail-1');tap('coast');assert.match(html(),/漂流信/);
 state.done={};scene.home();
 state.done['5-8']='2026-12-12';assert.equal(scene.letterCount(),0);
 delete state.done['5-8'];
 for(let i=0;i<5;i++){
  const segment=chap[i];
  for(let m of segment.slice(0,-1))state.done[m.id]='2026-12-12';
  scene.finish(segment.at(-1));
  assert.equal(scene.letterCount(),i+1);assert(html().includes('letterView'));
  if(i===0||i===3)tap('letterOpt1');else tap('postTurn');
  if(i===4)assert.match(el('#postText').textContent,/值夜/);
  tap('postTurn');if(i===4){assert.match(html(),/終章/);tap('omitStory')}assert.match(html(),/駕駛飛艇/);scene.home()
 }
 const reward=read('balance()');scene.navigate('letter3');tap('letterOpt0');tap('postTurn');
 scene.navigate('letter4');tap('postTurn');assert.match(el('#postText').textContent,/碼頭上的孩子/);
 assert.equal(reward,read('balance()'));
 state.shelf={2:true};
 const restored5=scene.mergedSave(fresh(),{game:'Skycode',schema:5,progress:state});
 assert.equal(restored5.post[0],1);assert.equal(restored5.post[3],0);assert(restored5.shelf[2]);
 assert.equal(restored5.patches['5-3'],'a[mid] > t');assert.equal(restored5.schema,7);
 assert.equal(scene.letterCount(restored5),5);
 for(const which of ['charts','logbook','books','slope','twins','walk-5-3'])vm.runInContext('navigate("'+which+'")',offline);
 await require('./tools/night-test.cjs')({scene,read,tap,el,html,state,runSample,offline,ctx,store,fresh,groups});
 require("./tools/voyage-test.cjs")({scene,read,tap,el,html,state,ctx,fresh,groups});
 console.log('V5 passed: 5 letters, 2 endings, 15 guided repairs, '+moves+' walkthrough frames, 195 supplemental tests, both training experiments and save migration.');

 console.log('V4 passed:',decisions,'guided decisions and all',questions,'quiz examples, daily lesson, V3 replay, save merge, offline tutorial link.');
 console.log('V3 passed: first mission,',Object.values(briefs).flat().length,'lesson cards,',Object.keys(blocks).length,'guided programs, save/replay, 48 flights with all or zero stars, five islands at three sizes.')
}
beginnerChecks().catch(e=>{console.error(e);process.exitCode=1})
