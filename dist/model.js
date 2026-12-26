// Binary classifier. A hidden layer of tanh units or direct logistic regression.
const xor=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]];
function network(width=4,dataset=xor){
 const H=Array.from({length:width},(_,i)=>[[1.2,1.1,-.2],[-.9,-1.2,1.5],[.9,-1,.2],[-1.3,.8,-.4]][i].slice());
 const W=width?[.52,-.48,.36,-.15].slice(0,width):[.3,-.23];
 let b=.15,epoch=0,history=[];
 function forward([x,y,t]){
  const h=width?H.map(([u,v,c])=>Math.tanh(u*x+v*y+c)):[x,y];
  const z=W.reduce((a,w,i)=>a+w*h[i],b),p=1/(1+Math.exp(-z));
  return {x,y,h,p,t,loss:Math.max(z,0)-z*t+Math.log1p(Math.exp(-Math.abs(z)))}
 }
 function read(){
  const rows=dataset.map(forward);
  return {rows,width,W,H,b,epoch,history,loss:rows.reduce((n,r)=>n+r.loss/rows.length,0),correct:rows.filter(r=>+(r.p>=.5)===r.t).length}
 }
 history.push(read().loss);
 function train(steps,rate){
  for(let step=0;step<steps;step++){
   let dW=W.map(()=>0),dH=H.map(()=>[0,0,0]),db=0;
   for(const {x,y,h,p,t} of read().rows){
    const d=(p-t)/dataset.length;db+=d;
    for(let i=0;i<W.length;i++){
     dW[i]+=d*h[i];
     if(width){let dh=d*W[i]*(1-h[i]**2);dH[i][0]+=dh*x;dH[i][1]+=dh*y;dH[i][2]+=dh}
    }
   }
   b-=rate*db;
   for(let i=0;i<W.length;i++){
    W[i]-=rate*dW[i];if(width)for(let j=0;j<3;j++)H[i][j]-=rate*dH[i][j]
   }
   epoch++;history.push(read().loss)
  }return read()
 }
 return {read,train}
}
if(typeof module!=='undefined')module.exports=network
function inference(model,x,y){
 const values=model.width?model.H.map(([a,b,c])=>Math.tanh(a*x+b*y+c)):[x,y];
 const logit=model.W.reduce((z,w,i)=>z+w*values[i],model.b);
 return 1/(1+Math.exp(-logit))
}
if(typeof module!=='undefined')module.exports.inference=inference;
// Scenario data only. The target labels simulate a weather sensor; this is a teaching game.
function weatherData() {
  function batch(seed,n,narrow) {
    let k=seed;
    function random() { k=(Math.imul(1664525,k)+1013904223)>>>0; return k/4294967296 }
    return Array.from({length:n},()=>{
      const a=+(random()*(narrow?.38:1)).toFixed(2);
      const b=+random().toFixed(2);
      return [a,b,Number(a+.72*b>1.04)];
    })
  }
  return {morning:batch(15,64,true),mixed:batch(162,64,false),
          validation:batch(531,32,false),test:batch(920,40,false)}
}
function scoreWeather(model,rows,cutoff) {
  let tp=0,fn=0,fp=0,tn=0;
  let points=rows.map(([x,y,target])=>{
    let p=inference(model,x,y),yes=p>=cutoff;
    if(target)yes?tp++:fn++;else yes?fp++:tn++;
    return {x,y,target,p,yes};
  });
  return {tp,fn,fp,tn,points,n:rows.length,accuracy:Math.round(100*(tp+tn)/rows.length),
    recall:Math.round(100*tp/(tp+fn||1))};
}
function trainWeather(sample='mixed',width=0,rounds=180) {
  const rows=weatherData()[sample], net=network(width,rows);
  const {W,H,b,loss}=net.train(rounds,.8);
  return {W,H,b,width,loss,rounds,sample};
}
if(typeof module!=='undefined')Object.assign(module.exports,{weatherData,scoreWeather,trainWeather});
