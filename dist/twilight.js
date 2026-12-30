'use strict';
// Original little crew portraits, drawn on a 40-pixel grid.
function castArt(who,id,stage){
 if(stage==='lit')return '';
 const fox='<img class="actor" src="pip.webp" alt="">';
 if(who==='帆'||stage==='port'||stage==='storm')return fox;
 const at=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const navy='#141a40',pale='#fff2d3',gold='#ffc650',red='#db4841',ink='#362454',teal='#147581';
 const svg=body=>`<svg class="actor" viewBox="0 0 40 46" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
 if(who==='澄'&&storyAct(id)>=3)return svg(
  path('M9 10H6V6H9V4H14V2H26V4H32V6H35V14H33V20H35V30H32V33H30V39H28V44H21V40H18V44H10V41H12V36H9V32H5V29H3V23H6V17H5V11H9Z',navy)+
  path('M8 8H11V6H15V4H26V6H31V8H33V11H8Z',teal)+at(12,7,9,2,'#67eee0')+at(8,11,24,2,gold)+
  at(6,13,21,2,navy)+at(6,15,26,9,ink)+at(10,17,19,10,'#ee976f')+
  path('M10 18H14V16H17V19H21V17H23V20H29V25H26V27H13V25H9V21H10Z',pale)+
  at(9,23,3,1,'#ff917b')+at(23,23,3,1,'#ff917b')+at(16,24,3,1,red)+
  '<g class="blink">'+at(12,19,2,4,navy)+at(21,19,2,4,navy)+at(12,19,1,1,'white')+at(21,19,1,1,'white')+'</g>'+
  path('M7 19H9V25H10V29H7V27H5V23H7ZM30 18H32V22H33V29H29V26H28V24H30Z','#593560')+
  at(25,9,7,2,pale)+at(27,7,2,6,gold)+at(25,13,3,2,red)+
  at(12,28,17,3,red)+at(13,28,12,1,gold)+at(26,30,7,2,red)+at(14,31,13,7,teal)+at(14,32,3,5,'#49cbbd')+at(18,35,2,2,gold)+at(12,41,4,1,'#b86639')+at(23,41,4,1,'#b86639')+
  at(5,29,9,8,navy)+at(6,30,7,6,'#a95438')+at(7,30,4,1,gold)+at(11,32,4,3,pale)+at(26,34,3,3,pale));
 if(who==='岑')return svg(
  path('M6 6H9V9H14V11H26V9H31V6H34V20H36V29H32V35H29V39H26V42H21V39H18V42H13V39H10V36H5V28H3V20H6Z',navy)+
  path('M8 11H10V13H30V11H32V21H34V27H31V34H26V37H13V34H8V27H5V20H8Z','#885257')+at(12,27,15,8,pale)+
  [7,21].map(x=>at(x,16,12,11,navy)+at(x+1,17,10,9,gold)+at(x+2,18,8,7,pale)+at(x+5,19,3,5,navy)+at(x+5,19,1,1,'white')).join('')+
  at(18,23,4,4,'#f59b32')+at(19,26,2,2,red)+at(8,29,23,3,teal)+at(11,29,14,1,'#6df4d6')+at(14,38,3,2,gold)+at(22,38,3,2,gold));
 return ''
}
function drawNovelArt(a,t,stage,fresh,band,lamps,act){
 const {w,h,rect,block,line,oval}=a;
 const ink='#151c40',deep='#273156',brown='#8b4941',brass='#db863c',gold='#ffd571',white='#fffad5',light=lightInk();
 const z=Math.max(.35,Math.min(w/333,h/181,1.75)),y=h*(fresh?.63:.54);
 const group=['port','lit','storm','six','radio'].includes(stage);
 const storm=['storm','six','radio'].includes(stage);
 const theme=stage==='sun'?3:storm?4:group?2:[2,1,2,3,4][act];
 a.drawSky(t,t*1.7,theme);
 const box=(x,y,p,q,c)=>rect(x,y,Math.max(1,p*z),Math.max(1,q*z),c);
 const bulb=(x,y,on=true,c=light,b=1)=>{
  const r=Math.max(1,Math.round(3*z*b));
  if(on){oval(x,y,4*r,4*r,c+'21');oval(x,y,2*r,2*r,c+'45')}
  oval(x,y,r+1,r+1,ink);oval(x,y,r,r,on?c:'#526080');
  if(on){rect(x-1,y-1,2,2,white);if(Math.sin(t*2+x)>.3){line(x-r*2,y,x+r*2,y,white);line(x,y-r*2,x,y+r*2,white)}}
 };
 if(group){
  const places=[[.102,.54],[.28,.64],[.48,.49],[.69,.62],[.907,.5]];
  const k=Math.min(w/610,h/191)*.97;
  const levels=places.map(([u,v],j)=>[w*u,h*(v+(fresh?.09:0))+Math.sin(t*.75+j)*2]);
  for(let j=1;j<5;j++){
   const [x1,y1]=levels[j-1],[x2,y2]=levels[j];
   for(let f=.05;f<1;f+=.05)rect(x1+(x2-x1)*f,y1+(y2-y1)*f-28*k+Math.sin(f*Math.PI)*7,2,1,storm?'#637fa9':white)
  }
  levels.forEach(([x,p],j)=>{
   a.islandArt(x,p,k,j,storm&&j===0?0:t);
   bulb(x-29*k,p-30*k,!storm,gold,.88)
  });
  if(storm){
   for(let j=0;j<8;j++)a.cloud((w+90)*(j/8)-38+Math.sin(t*.28+j)*15,h*(.60+.1*Math.cos(j)),z*1.9,'#5883a7','#456687',j);
   if(stage==='storm'){
    const x=levels[0][0],b=levels[0][1]-24*k;
    line(x+w*.1,0,x+8,b*.5,'#c8e8ff',3);line(x+8,b*.5,x+22,b*.5,white,2);line(x+22,b*.5,x,b,white,2);
    for(let j=0;j<47;j++)rect(j*113%w,(j*51+t*36)%h,1,4,'#b4dcfa80')
   }else bulb(.59*w,.38*h+Math.sin(t)*2,true,'#ffdf7f',1.5)
  }
  if(!['radio','lit'].includes(stage))a.airship(w*(fresh?.6:.43),h*(fresh?.64:.32)+Math.sin(t*1.3)*2,z*(fresh?1.44:1.05),t)
 }else{
  const land={mill:0,scope:1,cave:2,works:3,city:4,sun:4}[stage]??act;
  a.islandArt(w*.78,y+13*z,z*1.08,land,land===0&&stage==='mill'?0:t);
  if(['library','sun'].includes(stage)){
   const x=w*.51,p=y-17*z+Math.cos(t)*2;
   a.airship(x,p,z*1.55,t,0,{flag:1,paint:1});
   block(x-30*z,p+17*z,59*z,17*z,brown);
   for(let j=0;j<17;j++)box(x+(-28+j*3.36)*z,p+(20+j%3)*z,2.45,12-j%3,[gold,'#83f5dc','#ffb9a3','#91c5ff'][j%4]);
   bulb(x,p+38*z);a.airship(w*.17,y-6*z,z*.74,t)
  }else if(['mill','scope','works','city','cave'].includes(stage))a.airship(w*.45,y-9*z+Math.sin(t*1.7)*2,z*1.5,t)
 }
 // Rim of the bridge, mooring posts and two lamps hanging on the rigging.
 const floor=h-16*z;
 for(let x=0;x<w+1;x+=22*z){
  box(x,floor,22,20,ink);box(x+1,floor+z,20.7,16,brown);box(x+1,floor+z,21,3,brass);
  box(x+3*z,floor+z,17,1,gold);box(x+4*z,floor+7*z,9,1,'#aa6044')
 }
 for(let sign of [-1,1]){
  const X=u=>(sign<0?0:w)+(-sign*u*z);
  for(let i=0;i<3;i++){const x=X(6+i*28);
   block(x-3*z,floor-29*z,6*z,34*z,brown);box(x-3*z,floor-29*z,6,3,gold);box(x-3*z,floor-26*z,2,27,brass)
  }
  line(X(0),floor-23*z,X(72),floor-23*z,ink,4*z);
  line(X(0),floor-22*z,X(72),floor-22*z,brass,1.4*z);
  const lx=X(13),ly=floor-39*z;
  block(lx-5*z,ly-7*z,10*z,14*z,ink);box(lx-4*z,ly-5*z,8,10,storm?'#44416c':gold);box(lx-2*z,ly-8*z,4,2,brass);if(!storm)box(lx-2*z,ly-4*z,3,8,white)
 }
 const x=w*(w/h<1.3?.59:.54),p=y+5*z;
 const B=(i,j,n,m,c)=>box(x+i*z,p+j*z,n,m,c);
 const L=(i,j,v,u,c,n=1)=>line(x+i*z,p+j*z,x+v*z,p+u*z,c,Math.max(1,z*n));
 if(['radio','meter'].includes(stage)){
  const tuned=stage==='meter'||Math.abs(band-76)<=3;
  L(25,-20,47,-56,ink,3);L(25,-20,47,-56,white);B(45,-57,5,5,ink);
  B(-54,-25,108,58,ink);B(-51,-22,102,52,brown);B(-49,-21,98,47,brass);B(-49,-21,98,3,gold);
  B(-45,-16,90,26,ink);B(-43,-14,86,22,deep);
  for(let j=-40;j<=40;j+=5)B(j,-13,1,j%10?2:4,'#95a8cf');
  for(let j=-39;j<=39;j++){const value=tuned?Math.sin(t*4+j*.22):Math.sin(j*163+t*11)*Math.cos(j*49);B(j,Math.round(-2+5*value),1,2,tuned?'#8bf8c3':gold)}
  for(let j=0;j<6;j++)B(-42+4*j,14,2,8,ink);
  for(let j of [14,34])bulb(x+j*z,p+18*z,true,j===34?gold:light,1.7)
 }else if(stage==='book'||stage==='chart'){
  B(-47,-25,95,58,ink);B(-45,-23,91,53,brown);B(-42,-25,86,52,'#cd8e60');
  for(let s of [-1,1])for(let j=0;j<41;j++){const d=6*Math.sin(j*.065);B(j*s,-25-d,1,50,'#ffeeaf');B(j*s,-24-d,1,45,'#fff6d2')}
  B(0,-25,1,50,'#ce925d');B(25,15,5,19,'#ca393d');
  if(stage==='book'){
   for(let j=0;j<6;j++)B(-35,-20+j*5,21+j%3*3,1,'#a66f5f');
   L(-17,17,-9,8,redInk(),2);L(-9,8,-13,17,redInk(),2);L(-9,8,-4,6,redInk());
   L(4,-5,17,0,ink,2);L(17,0,31,-14,ink,2);L(17,0,24,10,ink,2);L(17,0,15,7,ink,2)
  }else{
   for(let j=-32;j<40;j+=8)L(j,-21,j,16,'#b6d5c9');
   for(let j=-20;j<20;j+=8)L(-36,j,36,j,'#b6d5c9');
   L(-29,6,0,-7,'#bf5350',2);L(0,-7,26,4,'#bf5350',2);bulb(x+26*z,p+4*z,true,light)
  }
 }else if(stage==='mail')drawParcel(a,x,p,t);
 else if(stage==='both'||stage==='single'){
  B(-40,-6,80,34,ink);B(-39,-4,78,29,brown);B(-37,-2,74,4,brass);
  for(let j of [0,1]){const k=42*j-21;B(k-9,-15,18,29,ink);B(k-7,-12,14,24,deep);bulb(x+k*z,p,stage==='single'?j===0:lamps[j],j?gold:'#82efed',2)}
 }else if(stage==='path'){
  for(let j=0;j<4;j++){const q=-44+j*20,r=27-j*16;B(q,r,21,5,ink);B(q+1,r,19,3,gold);bulb(x+(q+9)*z,p+(r-7)*z)}
 }
 function redInk(){return '#bc4636'}
}
