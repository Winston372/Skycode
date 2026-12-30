'use strict';
// Low-resolution landscape. One logical pixel covers several display pixels.
// All layers are drawn independently, so clouds, propellers and landings can move.
function skyPainter(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 let W=0,H=0,scale=1;
 const ink='#17264d',cream='#fff5d8',gold='#ffbd48',red='#e95b35',rust='#933839';
 function resize(){
  let w=canvas.clientWidth||960,h=canvas.clientHeight||600;
  scale=Math.max(1.65,Math.min(w/244,h/148,Math.max(w/510,h/292,2)));
  W=Math.round(w/scale);H=Math.round(h/scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false}
 }
 // Align both edges of a painted tile to the same pixel as its neighbour.
 let ox=0,oy=0,zoom=1,tiltY=0;
 const rect=(x,y,w,h,c)=>{
  x=Math.floor(x);y=Math.floor(y);
  const l=Math.round(x*zoom),t=Math.round(y*zoom);
  ctx.fillStyle=c;
  ctx.fillRect(ox+l,oy+t+Math.round(tiltY*l),Math.max(1,Math.round((x+Math.ceil(w))*zoom)-l),Math.max(1,Math.round((y+Math.ceil(h))*zoom)-t))
 };
 const block=(x,y,w,h,c)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,c)};
 function line(x,y,b,d,c,n=1){
  let k=Math.max(1,Math.abs(b-x),Math.abs(d-y));
  for(let i=0;i<=k;i++)rect(x+(b-x)*i/k,y+(d-y)*i/k,n,n,c)
 }
 function oval(x,y,a,b,c){
  for(let v=-b;v<=b;v++){
   let dx=Math.round(a*Math.sqrt(1-v*v/(b*b)));rect(x-dx,y+v,dx*2+1,1,c)
  }
 }
 const noise=k=>Math.abs(Math.sin(k*73.413+1.5)*327.517)%1;
 const mod=(x,m)=>(x%m+m)%m;
 function move(x,y,z,draw){
  const old=[ox,oy,zoom,tiltY];
  ox+=Math.round(x*zoom);oy+=Math.round(y*zoom);zoom*=z;
  draw();[ox,oy,zoom,tiltY]=old
 }
 function cloud(x,y,z,c1,c2,seed){
  move(x,y,z,()=>{
    let tops=[];for(let j=-23;j<=23;j+=2){
     let h=Math.max(0,12-(j+4)**2/21,6-(j-9)**2/20,5-(j+15)**2/14);
     tops.push([j,-Math.floor(h+noise(j+seed)*2),Math.floor(noise(j+seed)*2+2*Math.cos(j*.3))]);
    }
    for(let [j,y,b] of tops){rect(j,y,2,4-y+b,c2);rect(j,y,2,Math.max(1,1-y+b),c1)}
    rect(-10,6,24,1,c2);rect(19,2,9,1,c1)
  })
 }
 function hills(offset,floor,amp,c,s){
  for(let x=0;x<W;x+=2){
   let k=x+offset,t=Math.round(floor-amp*(.52+.23*Math.sin(k/33+s)+.12*Math.sin(k/6+s)+.18*Math.cos(k/14)+.07*noise(k>>2)));
   rect(x,t,2,H-t,c)
  }
 }
 function drawSky(t,offset,theme=0){
  const [a,b,c,d,e,f]=[
   ['#3c95de','#59d4e6','#ffedbe','#89c4d5','#6fa5c4','#447da3'],
   ['#4774bb','#75c1e7','#fff4cd','#91b4df','#708dc2','#515585'],
   ['#6257a9','#d5a9de','#ffdfb5','#bf8ab9','#88639d','#514a83'],
   ['#db7777','#ffb06f','#ffe2a4','#e8957a','#b36570','#754665'],
   ['#233268','#3b75a5','#9fe0d6','#538bb3','#406296','#263865']
  ][theme%5];
  const g=ctx.createLinearGradient(0,0,0,H*.92);
  g.addColorStop(0,a);g.addColorStop(.53,b);g.addColorStop(1,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(theme===4)for(let i=0;i<60;i++)rect(noise(i)*W,noise(12-i)*H*.63,1,1,cream);
  const sunX=W*.825,sunY=H*.174;
  ctx.globalAlpha=.12;oval(sunX,sunY,23,23,cream);ctx.globalAlpha=.25;oval(sunX,sunY,18,18,cream);
  ctx.globalAlpha=1;oval(sunX,sunY,14,14,'#fff9d7');
  if(theme===4)oval(sunX-6,sunY-3,13,13,a);
  for(let n=0;n<10;n++){
    const x=mod(W*(.03+n*.321)-offset*.12-t*(1+n*.08)+60,W+120)-60;
    const y=H*(.09+.48*noise(n*1.42));
    if(x>W*.29&&x<W*.70&&y<H*.32)continue;
    cloud(x,y,.48+noise(n*2)*1.15,theme===4?'#88bfdd':cream,theme===4?e:'#b3d9f3',n)
  }
  for(let i=0;i<14;i++){
    let x=mod(i*77-offset*.14-t*1.8,W+40)-20,y=H*(.29+noise(i*.7)*.37);
    rect(x,y,5+noise(i)*15,1,'#fbf7e68c')
  }
  hills(offset*.18,H*.87,H*.28,d,1);
  hills(offset*.34,H*.94,H*.23,e,2);
  for(let i=0;i<10;i++)cloud(mod(i*76-offset*.42+66,W+132)-66,H*(.83+noise(i)*.15),1.8,theme===4?'#739dc7':'#e1f2f1',d,i);
  hills(offset*.68,H*1.04,H*.19,f,6);
  for(let i=0;i<4;i++){
    let x=mod(W*.06+offset*.08+t*3.1+i*8,W+36)-16,y=H*.26+i%2*4-i*2,w=Math.sin(t*3+i)>.1?-2:1;
    line(x,y,x+3,y+w,cream);line(x,y,x-3,y+w,cream)
  }
 }
 function pine(x,y,z=1){
  move(x,y,z,()=>{
   rect(-1,-6,3,7,ink);rect(0,-4,1,5,'#965035');
   for(let j=0;j<3;j++){
    let v=2+j*4;
    for(let i=0;i<=6-j;i++){
     rect(-i,-v-i,2*i+1,1,ink);
    }
    for(let i=0;i<=6-j;i++){
     let w=i;rect(-w,-v-(6-j)+i-2,2*w+1,4,ink);
     if(w)rect(-w+1,-v-(6-j)+i-1,2*w-1,2,'#166367');
     if(w>1)rect(-w+1,-v-(6-j)+i-1,w,1,'#48aa6b')
    }
   }
  })
 }
 function mill(t){
  for(let v=0;v<27;v++){
    let s=11-(v>>3);
    rect(-s,-v,2*s+1,1,ink);rect(1-s,-v,2*s-1,1,'#fed496');rect(-s+1,-v,s+1,1,cream);
    if(v%5===2)rect(3,-v,3,1,'#edab6a')
  }
  block(-4,-8,6,9,'#73393a');rect(-3,-7,1,8,'#ae5733');rect(0,-4,1,1,gold);
  block(-2,-20,4,5,'#4360a3');rect(-1,-20,2,4,'#a2e7ed');
  for(let i=0;i<12;i++){
    let w=13-i;
    rect(-w,-25-i,2*w+1,3,ink);rect(-w+2,-25-i,2*w-3,1,red);rect(0,-25-i,w-1,1,rust)
  }
  rect(-1,-37,3,3,ink);
  for(let j=0;j<4;j++){
    let angle=t*.48+j*Math.PI/2,x=Math.cos(angle),y=Math.sin(angle);
    for(let v=3;v<=27;v++){
      let width=v<10?1:3;
      for(let q=-width;q<=width;q++)rect(v*x-q*y-1,-26+v*y+q*x-1,3,3,ink)
    }
    for(let v=4;v<=26;v++){
      for(let q=-2;q<=2;q++)rect(v*x-q*y,-26+v*y+q*x,1.3,1.3,v<11||v%5===0?'#d78748':cream)
    }
  }
  oval(0,-26,4,4,ink);oval(0,-26,2,2,gold);rect(-1,-27,2,2,cream)
 }
 function tower(kind,t){
  if(kind===0)return mill(t);
  if(kind===1){
   block(-12,-20,25,20,cream);oval(0,-21,14,14,ink);oval(0,-21,12,12,'#dd8650');
   oval(-3,-24,8,8,gold);rect(-14,-21,29,5,ink);rect(-13,-20,27,2,'#e9ab58');
   line(2,-26,22,-38,ink,8);line(4,-24,23,-35,gold,4);block(21,-38,6,8,'#4981b9')
  }else if(kind===2){
   for(let k=-1;k<2;k++){
    let h=k?24:40;
    for(let i=0;i<h;i++){
     let w=Math.min(8,h-i),x=k*(13+i*.16);
     rect(x-w,-i,2*w,1,ink);rect(x-w+1,-i,2*w-2,1,'#7b51c8');rect(x-w+1,-i,w,1,'#cf93ff');
     if(w>4)rect(x-w+2,-i,2,1,'#ffebff')
    }
   }return
  }else{
   block(-14,-21,29,22,'#ffbd79');
   for(let k=-1;k<2;k+=2){
    let h=kind===3?31+3*k:37;
    block(13*k-4,-h,8,h,'#ffe3a8');
    for(let v=0;v<4;v++)rect(13*k-4,-h+9*v,8,4,kind===3?red:'#ca8950');
    if(kind===4)for(let v=0;v<10;v++)rect(13*k-7+v*.7,-h-v,15-1.4*v,1,'#2366b2')
   }
   if(kind===3){oval(0,-12,9,9,ink);oval(0,-12,7,7,gold)}
   else{block(-5,-34,10,20,cream);for(let i=0;i<11;i++)rect(-8+i*.7,-34-i,17-1.4*i,1,'#2066a4');rect(0,-54,1,10,ink);rect(1,-54,8,5,red)}
  }
  block(-3,-8,6,9,ink)
 }
 function islandArt(x,y,z,kind,t){
  move(x,y,z,()=>{
   for(let i=-52;i<=52;i++){
    let h=5+Math.floor((1-Math.abs(i/52))*25+noise(i>>2)*5+3*Math.sin(i*.45));
    rect(i,0,1,h+2,ink);rect(i,1,1,h-1,'#33386e');rect(i,2,1,h*.64,noise(i>>2)>.5?'#5e5b99':'#464784');
    if(i%8===0)rect(i,3,1,h*.44,'#8e83bd');
    if(i%7===0)rect(i,1,1,4+noise(i)*15,'#1a6461')
   }
   for(const [a,b] of [[-34,1.05],[33,1.46],[42,.84],[-26,.72]])pine(a,-4,b);
   tower(kind,t);
   for(let i=-52;i<=52;i+=2){
    let h=Math.floor(noise(i)*3);
    rect(i,-4-h,2,9+h,ink);rect(i,-3-h,2,6+h,'#388856');rect(i,-3-h,2,4+h,'#8fc947');rect(i,-3-h,2,1,'#e4e770');
    if(i%8===0){rect(i,-6-h,1,4,'#3b8957');rect(i-1,-7-h,3,2,i%16===0?gold:cream)}
   }
   block(-63,-3,34,3,'#ad653c');rect(-62,-3,33,1,'#ffc771');
   for(let j=-61;j<-30;j+=9){block(j,-7,2,11,'#b17543');rect(j,-7,2,1,cream)}
   rect(-47,-25,2,21,ink);rect(-46,-25,1,20,'#d27543');
   for(let i=0;i<12;i++)rect(-45+i,-25+Math.floor(Math.sin(t*2+i*.5)),1,8-i*.48,red);
   for(let i=0;i<8;i++)rect(19+i,0,1,22+(i%3)*4+Math.floor(2*Math.sin(t*3+i)),i%3?'#45c6ee':'#d7fcf5')
  })
 }
 function airship(x,y,z,t,tilt=0,ship=state.night){
  const colors=(paints[ship?.paint]||paints[0]).slice(1),flag=ship?.flag||0;
  move(x,y,z,()=>{
   tiltY=tilt;
   if(ship?.hull)drawHull(ship.hull,t,colors,{rect,line,block,oval});else{
   for(let j=0;j<2;j++){
    const sign=j?1:-1;
    for(let i=0;i<12;i++){
     rect(-28+i,-6+sign*(5+i*.53)-4,1,9,ink);if(i>0&&i<11)rect(-28+i,-6+sign*(5+i*.53)-3,1,6,i===4||i===5?cream:colors[1]);
    }
   }
   for(let j of [-1,1]){line(j*16,0,j*7,13,ink);line(j*8,3,j*4,13,ink)}
   oval(0,-6,24,13,ink);oval(0,-6,22,11,'#ec7339');
   for(let v=-10;v<=10;v++){
    let width=Math.round(22*Math.sqrt(1-v*v/121)),light=v<-6?0:v<3?1:2;
    for(let u=-width;u<=width;u++){
     let band=Math.floor((u/width+1)*3.6)%2;
     rect(u,v-6,1,1,(band?['#fffbd5','#ffdf9d','#d2865c']:colors)[light])
    }
   }
   rect(-12,-15,10,2,cream);rect(-15,-13,3,1,cream);
   block(-10,12,20,6,'#ae5734');block(-8,17,16,2,'#86402a');
   for(let j=-7;j<7;j+=5)block(j,13,3,2,'#83ebf7');
   block(-12,10,24,2,gold);rect(-15,13,5,2,ink);
   let blade=Math.round(1+Math.abs(Math.cos(t*16))*4);
   block(-16,14-blade,1,blade*2,'#ffd970');rect(-24,14,6,1,cream);rect(-29,16,8,1,cream);
   }
   rect(3,-24,1,6,ink);if(flag===1){
    for(let j=0;j<5;j++)rect(4,-24+j,10-Math.min(j,4-j),1,'#154891');
    rect(5,-23,3,2,'#75f9ec')
   }else if(flag===2){
    for(let j=0;j<15;j++)rect(4+j,-24+Math.round(Math.sin(t*3+j*.38)),1,4,j%6===1?'#c44237':'#ffcf56')
   }else{rect(4,-24,7,3,'#b73339');rect(4,-24,3,1,'#ffbe53')}
  })
 }
 function star(x,y,t,big=false){
  move(x,y,big?1.45:1,()=>{
   for(let i=-8;i<=8;i++){let w=8-Math.abs(i);rect(-w,i,w*2+1,1,ink);if(w>1)rect(-w+2,i,w*2-3,1,i<1?'#fff793':'#ffae27')}
   rect(-1,-4,2,9,'#fff');rect(-4,-1,8,2,'#fff');
   if(Math.sin(t*4)>.3){rect(7,-7,5,1,cream);rect(9,-9,1,5,cream)}
  })
 }
 resize();
 return {get w(){return W},get h(){return H},resize,drawSky,islandArt,airship,star,cloud,rect,line,oval,block};
}
