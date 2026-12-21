'use strict';
/* Coordinates on the table have +y towards the player. Each fold is a
   reflection across the perpendicular bisector of the two grip points. */
const W=720,H=580,S=2, PI=Math.PI, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const garments=[
 ['tee','เสื้อยืดแขนสั้น','#ffd064',45,0],
 ['tank','เสื้อกล้าม','#fa9d98',40,0],
 ['short','กางเกงขาสั้น','#88bfe4',45,0],
 ['long','เสื้อยืดแขนยาว','#9ccded',65,1],
 ['pants','กางเกงขายาว','#a5b598',65,1],
 ['shirt','เสื้อเชิ้ตกระดุม','#b4d8e6',85,1],
 ['sweater','เสื้อไหมพรม','#eba18b',85,2],
 ['hood','เสื้อฮู้ดสวมศีรษะ','#c1a8e4',95,2],
 ['zip','เสื้อกันหนาวมีซิป','#80cfb7',110,2],
 ['jeans','กางเกงยีนส์','#769dc9',90,2],
 ['jog','กางเกงวอร์ม','#bda6ce',80,2],
 ['cardi','คาร์ดิแกนกระดุม','#e4a1af',105,2],
 ['towel','ผ้าขนหนู','#52c3be',75,3,3],
 ['scarf','ผ้าพันคอ','#e79066',90,3,6],
 ['skirt','กระโปรงจีบ','#cba3d7',105,3,10],
 ['blanket','ผ้าห่มลายตาราง','#779fde',135,3,15]
].map(([id,name,color,pay,tier,day])=>({id,name,color,pay,tier,day}));
const trouser=id=>['pants','short','jeans','jog'].includes(id);
const hood=id=>id==='hood'||id==='zip';
const hasButtons=id=>id==='shirt'||id==='cardi';
const buttons=[-111,-40,31,102,173];
function recipe(id){
 const r=[];
 function fold(a,b,title,tip){
  let dx=a[0]-b[0],dy=a[1]-b[1],len=Math.hypot(dx,dy),n=[dx/len,dy/len];
  r.push({a,b,title,tip,len,n,c:[(a[0]+b[0])/2,(a[1]+b[1])/2]});
 }
 if(id==='towel'||id==='blanket'){
  if(id==='towel'){
   fold([-154,76],[42,76],'พับขอบซ้ายเข้าหนึ่งในสาม','ให้ขอบยาวขนานกันตลอดแนว');
   fold([154,76],[-42,76],'ทบขอบขวาปิดขอบซ้าย','ลูบผ้าให้แบนแล้วเทียบมุมทั้งสอง');
   fold([0,222],[0,-222],'พับปลายทั้งสองเข้าหากัน','จัดแถบที่ชายผ้าให้ตรงกัน');
   fold([0,-13],[0,-223],'พับครึ่งอีกครั้ง','เก็บริมเปิดไว้ด้านในและจัดรอยพับให้เรียบ')
  }else{
   fold([-268,52],[268,52],'ทบครึ่งตามแนวยาว','จับมุมซ้ายทั้งสองเข้าหามุมขวา');
   fold([159,206],[159,-206],'ทบขอบล่างขึ้นด้านบน','ไล่อากาศออกก่อนพับชั้นถัดไป');
   fold([275,-110],[13,-110],'ลดความกว้างลงครึ่งหนึ่ง','ให้สันผ้าห่มอยู่ด้านนอก')
  }
  return r
 }
 if(id==='skirt'){
  fold([-184,192],[184,192],'ทบซ้ายไปขวาตามจีบกลาง','ประกบขอบเอวแล้วไล่จีบให้ตรงถึงชาย');
  fold([202,193],[86,193],'เก็บชายที่บานเข้าด้านใน','พับขอบส่วนที่เกินเข้าหาแนวเอว');
  fold([75,195],[75,-195],'ยกชายเข้าหาเอว','จัดรอยจีบก่อนทบโดยไม่กดแรง');
  return r
 }
 if(id==='scarf'){
  fold([0,234],[0,-234],'ประกบปลายผ้าพันคอ','คลี่ขอบทั้งสองด้านไม่ให้บิด');
  fold([0,-14],[0,-238],'ทบครึ่งอีกครั้ง','เก็บชายผ้าให้ตรงแนวพับ');
  fold([-77,-192],[77,-192],'ทบด้านข้างให้พอดี','ลูบเบา ๆ ให้ได้ทรงกะทัดรัด');return r
 }
 if(trouser(id)){
  const y=id==='short'?154:246;
  fold([-113,y-33],[113,y-33],'ทบขาซ้ายไปทางขวา','จัดขอบเอวและปลายขาทั้งสองข้างให้เสมอกัน');
  if(id==='short')fold([72,143],[72,-143],'พับปลายขาขึ้นหาเอว','รีดขอบขากางเกงให้เรียบแล้วทบครึ่ง');
  else{
   fold([78,230],[78,-66],'พับปลายขาขึ้นหนึ่งในสาม','ให้ขอบปลายขาอยู่ต่ำกว่าเป้ากางเกงเล็กน้อย');
   fold([74,65],[74,-229],'ทบขึ้นให้ชิดขอบเอว','เก็บขอบทั้งสองด้านให้ตรง แล้วลูบรอยพับให้เรียบ');
  }
  return r;
 }
 const h=hood(id),t=id==='tank',short=id==='tee',y=h?46:0;
 if(hasButtons(id))r.push({prep:'button',title:'ติดกระดุมเสื้อให้ครบ',tip:'แตะกระดุมทีละเม็ดเพื่อยึดสาบเสื้อให้ตรงกัน'});
 if(id==='zip')r.push({prep:'zip',a:[0,222],b:[0,-139],len:361,title:'รูดซิปขึ้นถึงคอเสื้อ',tip:'จับหัวซิปด้านล่างแล้วลากขึ้นไปจนสุด'});
 if(h)fold([0,-240],[0,-52],'พับฮู้ดลงบนอกเสื้อ','คลี่หมวกให้แบนแล้วพับลงตามแนวคอ');
 if(!short&&!t){
  fold([-303,-138+y],[-112,53+y],'เก็บแขนซ้ายลงข้างลำตัว','พับเฉียงจากหัวไหล่ ให้ปลายแขนชี้ลงทางชายเสื้อ');
  fold([303,-138+y],[112,53+y],'เก็บแขนขวาลงข้างลำตัว','จัดแขนขวาให้ขนานกับแขนซ้าย');
 }
 let x=t?126:short?218:134, line=t?74:short?88:80, dest=x-2*line;
 let grab=short?-113:28+y;
 fold([-x,grab],[dest,grab],'พับด้านซ้ายเข้าหากึ่งกลาง',short?'จับแขนเสื้อซ้ายแล้วลากตามลูกศร':'พับขอบซ้ายเข้าด้านในให้ขนานกับแนวกลาง');
 fold([x,grab],[-dest,grab],'พับด้านขวาเข้าหากึ่งกลาง',short?'จับแขนเสื้อขวาแล้วพับทับให้พอดี':'พับขอบขวาเข้ามาให้ความกว้างเท่ากัน');
 fold([0,h?226:204],[0,h?-118:-204],'พับชายเสื้อขึ้นหาคอเสื้อ','ยกชายเสื้อขึ้นทบครึ่ง จัดมุมซ้ายและขวาให้เสมอกัน');
 return r;
}
function sheet(){
 const c=document.createElement('canvas');c.width=W*S;c.height=H*S;return c;
}
function surface(c){
 const p=c.getContext('2d',{willReadFrequently:c===front});p.setTransform(S,0,0,S,W*S/2,H*S/2);return p;
}
function clearSheet(c){const p=surface(c);p.clearRect(-360,-290,720,580);return p}
function blit(p,c){p.drawImage(c,-W/2,-H/2,W,H)}
function tint(hex,mix){
 let v=parseInt(hex.slice(1),16);
 return 'rgb('+[16,8,0].map((s,i)=>{let c=v>>s&255;return Math.round(c+((mix>0?255:[99,44,22][i])-c)*Math.abs(mix))}).join(',')+')'
}
const front=sheet(),reverse=sheet(),flat=sheet(),moving=sheet(),under=sheet(),next=sheet();
let weave;
function makeWeave(p){
 const c=document.createElement('canvas');c.width=12;c.height=12;let a=c.getContext('2d');
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  a.fillStyle=((i+j)%2)?'rgba(255,255,235,.135)':'rgba(102,59,27,.06)';a.fillRect(i*2,j*2,1.6,1.65)
 }
 weave=p.createPattern(c,'repeat');weave.setTransform(new DOMMatrix().scale(.61))
}
function textile(c,g,back=false,done=[],zip=0){
 const p=clearSheet(c),id=g.id,h=hood(id),top=h?-146:-218,bot=h?254:218,shift=h?46:0, color=g.color;
 const C=m=>tint(color,m);
 if(!weave)makeWeave(p);
 p.lineJoin=p.lineCap='round';
 const draw=(d,f,s,w=2,dash=[])=>{
  const a=typeof d==='string'?new Path2D(d):d;
  if(f){p.fillStyle=f;p.fill(a)}
  if(s){p.strokeStyle=s;p.lineWidth=w;p.setLineDash(dash);p.stroke(a);p.setLineDash([])}
  return a
 };
 const dot=(x,y,r,f,s,w)=>{let a=new Path2D();a.arc(x,y,r,0,PI*2);draw(a,f,s,w)};
 function lit(d,main=true){
  const a=new Path2D(d),m=p.createLinearGradient(-180,-205,126,225);
  m.addColorStop(0,C(.29));m.addColorStop(.44,C(.045));m.addColorStop(.85,C(-.025));m.addColorStop(1,C(-.135));
  draw(a,m,C(-.58),3.3);
  p.save();p.clip(a);
  if(main){
   p.shadowColor=C(-.43);p.shadowBlur=28;p.shadowOffsetY=-10;
   draw(a,null,C(-.27),4);p.shadowOffsetY=0;p.shadowBlur=0;
   draw(a,null,'#fffade69',9);
   for(let i=0;i<8;i++){
    p.save();let dir=i%2?1:-1;
    p.translate(dir*(i<2?142:i<4?148:i<6?125:87),i<2?-89+shift:i<4?135:i<6?bot-7:top+9);
    p.rotate((i<2?.8:i<4?-.48:i<6?-1.12:1.21)*-dir);p.scale(1,.14);
    let l=p.createRadialGradient(0,0,1,0,0,95);l.addColorStop(0,'#81340025');l.addColorStop(1,'#81340000');
    p.fillStyle=l;p.fillRect(-100,-100,200,200);p.fillStyle='#ffffff37';
    p.beginPath();p.ellipse(0,82,74,21,0,0,2*PI);p.fill();p.restore()
   }
  }
  p.fillStyle=weave;p.fillRect(-360,-290,720,580);p.restore();return a
 }
 function sew(d){draw(d,null,C(-.32),1.75,[5,4]);p.save();p.translate(0,2);draw(d,null,'#fffee580',1.35,[5,4]);p.restore()}
 function rib(d){draw(d,null,C(-.14),18);draw(d,null,C(-.33),15,[1.2,4]);draw(d,null,'#fff7d559',12,[1,4])}
 if(['towel','scarf','blanket'].includes(id)){
  const [w,y]=id==='scarf'?[92,252]:id==='towel'?[168,236]:[288,220];
  let a=new Path2D();a.roundRect(-w,-y,w*2,y*2,10);lit(a,false);
  p.save();p.clip(a);
  if(id!=='towel'){
   let q=id==='scarf'?46:77;
   for(let i=-6;i<=6;i++){
    p.fillStyle='#fff7cf43';p.fillRect(i*q,-y,q*.39,2*y);p.fillRect(-w,i*q,2*w,q*.39);
    p.fillStyle='#98424633';p.fillRect(i*q-5,-y,3,2*y);p.fillRect(-w,i*q-5,2*w,3)
   }
  }
  for(let s of [-1,1]){
   p.fillStyle='#fffbea';p.fillRect(-w,s*(y-38)-6,2*w,12);p.fillRect(-w,s*(y-55)-2,2*w,4);
   if(id==='towel')for(let i=-4;i<=4;i++)dot(i*33,s*(y-76),5,'#fff1dc')
  }
  a=new Path2D();a.roundRect(-w+7,-y+7,w*2-14,y*2-14,8);sew(a);p.restore();return
 }
 if(id==='skirt'){
  lit('M-144 -214H144L224 199Q0 236 -224 199Z');
  for(let i=-4;i<=4;i++)draw('M'+i*30+' -171L'+i*46+' 201',null,i%2?'#92514055':'#fff8d990',6);
  draw('M-145 -214H145L152 -174H-152Z',C(-.1),C(-.46));sew('M-142 -207H142M-145 -180H145M-218 191Q0 227 218 191');return
 }
 if(trouser(id)){
  const y=id==='short'?154:246,b=id==='short'?169:135;
  let d=`M-121 ${-y}Q-133 ${-y+4} -139 ${-y+76}L${-b} ${y-7}Q${-b} ${y} ${-b+7} ${y}H-22Q-17 ${y} -16 ${y-7}L0 ${-y+149}L16 ${y-7}Q17 ${y} 22 ${y}H${b-7}Q${b} ${y} ${b} ${y-7}L139 ${-y+76}Q133 ${-y+4} 121 ${-y}Z`;
  lit(d);draw(`M-128 ${-y+32}H128`,null,C(-.45));sew(`M-125 ${-y+26}H125M-120 ${-y+8}H120`);
  if(id==='jog'||id==='short')rib(`M-116 ${-y+15}H116`);
  for(let s of [-1,1]){
   p.save();p.scale(s,1);
   draw(`M66 ${-y+32}Q75 ${-y+85}136 ${-y+89}`,null,C(-.4),3);
   sew(`M60 ${-y+35}Q70 ${-y+92}130 ${-y+95}L${b-10} ${y-18}M23 ${y-12}H${b-6}`);
   if(id==='jog')rib('M28 234H123');
   else draw(`M75 ${-y+2}v36h14v-36Z`,C(.06),C(-.4));
   p.restore()
  }
  dot(0,-y+16,7,'#e1ac65','#805c3b');sew(`M0 ${-y+32}v91m0 0q21 -6 21 -27v-64`);return;
 }
 let outline;
 if(h) {
  lit('M-80 -138Q-105 -257 -36 -265Q0 -270 36 -265Q105 -257 80 -138Z');
  draw('M-68 -145Q-80 -225 0 -227Q80 -225 68 -145Z',C(-.22),C(-.45));sew('M0 -262V-237');
 }
 if(id==='tee'){
  outline='M-57 -215Q0 -203 57 -215L149 -187Q159 -184 165 -178L247 -122Q254 -117 249 -108L202 -32Q198 -26 190 -30L151 -53Q145 30 155 207Q156 218 145 218Q0 224 -145 218Q-156 218 -155 207Q-145 30 -151 -53L-190 -30Q-198 -26 -202 -32L-249 -108Q-254 -117 -247 -122L-165 -178Q-159 -184 -149 -187Z';
  lit(outline);
  for(const s of [-1,1]){
   p.save();p.scale(s,1);draw('M235 -126L183 -38M157 -182Q132 -125 151 -53',null,C(-.34),2.5);
   sew('M229 -129L177 -42M163 -178Q139 -125 157 -53M148 -180L70 -205');p.restore()
  }
 }else if(id==='tank'){
  outline='M-66 -220Q-65 -114 0 -113Q65 -114 66 -220H112Q90 -68 144 -40L150 218H-150L-144 -40Q-90 -68 -112 -220Z';
  lit(outline);rib('M-73 -211Q-69 -106 0 -106Q69 -106 73 -211M103 -210Q80 -68 134 -36M-103 -210Q-80 -68 -134 -36');
 }else{
  let y=shift;
  outline=`M-54 ${top}Q0 ${top+17} 54 ${top}L155 ${y-187}L325 ${y-176}L325 ${y-95}L153 ${y-84}L157 ${bot-6}Q0 ${bot+6} -157 ${bot-6}L-153 ${y-84}L-325 ${y-95}L-325 ${y-176}L-155 ${y-187}Z`;
  lit(outline);
  for(let s of [-1,1]){p.save();p.scale(s,1);sew(`M152 ${y-180}Q130 ${y-123} 154 ${y-81}M297 ${y-171}V${y-100}`);rib(`M312 ${y-166}V${y-104}`);p.restore()}
  if(id!=='shirt')rib(`M-146 ${bot-17}Q0 ${bot-9} 146 ${bot-17}`);
 }
 sew(`M-149 ${bot-16}Q0 ${bot-9} 149 ${bot-16}`);
 if(id!=='tank'){
  let neck=`M-60 ${top+5}Q0 ${top+16} 60 ${top+5}Q51 ${top+67} 0 ${top+65}Q-51 ${top+67} -60 ${top+5}`;
  draw(neck,C(-.23),C(-.42),3);
  draw(`M-17 ${top+12}h34v20h-34Z`,'#fff3d2',C(-.46),1.5);
  draw(`M-9 ${top+20}h18m-14 6h10`,null,'#b7a189',2);
  rib(`M-61 ${top+12}Q-49 ${top+68} 0 ${top+67}Q49 ${top+68} 61 ${top+12}`);
  draw(`M-70 ${top+8}Q-55 ${top+77} 0 ${top+77}Q55 ${top+77} 70 ${top+8}`,null,C(-.29),2)
 }
 if(back)return;
 if(hasButtons(id)){
  const fy=top+63;
  draw(`M-13 ${fy}V${bot-7}H13V${fy}`,C(.11),C(-.4),2);
  for(let i=0;i<buttons.length;i++){
   const y=buttons[i];if(!done.includes(i))draw('M-6 '+y+'h12',null,C(-.65),4);
   const x=done.includes(i)?0:-18;
   dot(x,y,10,'#fff7de','#875836',2);dot(x-3,y,1.6,'#815332');dot(x+3,y,1.6,'#815332')
  }
  if(id==='shirt'){
   draw('M-66 -216L-90 -173L-44 -121L-6 -154Z M66 -216L90 -173L44 -121L6 -154Z',C(.3),C(-.43));
   draw('M52 -73H123V-8L88 8L52 -8Z',C(.12),C(-.28));sew('M57 -64H119')
  }
 }else if(h){
  for(let s of [-1,1]){
   p.save();p.scale(s,1);draw('M35 62H76Q79 112 131 135V193H35Z',C(.1),C(-.31));
   draw('M45 -101Q54 -79 46 -3',null,C(-.52),8);draw('M45 -101Q54 -79 46 -3',null,'#fffadd',5);p.restore()
  }
  if(id==='zip'){
   for(let s of [-1,1]){
    const d=`M${s*13} -138L${s*3} ${222-361*zip}V241`;
    draw(d,null,C(-.64),6);draw(d,null,'#eae6c9',4,[2,4]);
   }
   let y=222-361*zip;draw(`M-8 ${y-6}h16l2 28h-20Z`,'#ffe198','#915326',3);dot(0,y+14,4,C(-.5))
  }
 }else if(id==='sweater'){
  for(let y=-80;y<=155;y+=46) for(let k=-4;k<5;k++){
   let x=k*31;draw(`M${x} ${y}l10 14l-10 14l-10 -14Z`,null,'#fff3d0',4)
  }
 }else {
  // The little shop mascot is screen printed into the cloth texture.
  p.save();p.translate(0,id==='tank'?1:-24);p.scale(1.06,1.06);
  const ink='#915036',vanilla='#fff8df';
  const outline='M-46 6Q-51 -5 -46 -39Q-45 -48 -36 -44L-17 -32Q0 -37 17 -32L36 -44Q45 -48 46 -39Q51 -5 46 6C54 54 -54 54 -46 6Z';
  draw(outline,null,'#ffffed',9);draw(outline,vanilla,ink,3.6);
  draw('M-40 -18L-40 -36L-25 -27ZM40 -18L40 -36L25 -27Z','#ffad8e');
  draw('M-17 -30L-11 -18Q-7 -15 -7 -32L-3 -32L0 -14Q4 -12 6 -32L10 -31L10 -18Q13 -15 18 -30','#ed9b4d');
  for(let s of [-1,1]){
   dot(18*s,1,4,ink);dot(17*s,0,1,'white');dot(29*s,10,6,'#ffae94');
   p.save();p.scale(s,1);draw('M41 6l12 -3M41 13l11 3',null,ink,3);
   p.translate(66,-18);p.scale(.8,.8);draw(sparkle,'#fffddd');p.translate(6,39);p.scale(.55,.55);draw(sparkle,'#fffddd');p.restore()
  }
  draw('M-9 9Q-5 15 0 9Q5 15 9 9M-2 6H2L0 8Z',null,ink,3);
  draw('M0 39Q-28 18 -22 45Q-23 56 0 45Q23 56 22 45Q28 18 0 39Z','#f68a72',ink,2.6);dot(0,42,6,'#ffb285',ink,2);
  p.restore()
 }
}

// Split the current cloth at the crease. Retain both surfaces so that
// hems, decoration and pockets remain on the correct layer after a fold.
let currentFold=null,webgl=null,amount=0;
const stats=(f,x,y)=>(x-f.c[0])*f.n[0]+(y-f.c[1])*f.n[1];
function frame(p,f,flip=1){
 const [x,y]=f.n;
 p.translate(...f.c);p.transform(x,y,-y,x,0,0);p.scale(flip,1);
}
function unframe(p,f){
 const [x,y]=f.n;p.transform(x,-y,y,x,0,0);p.translate(-f.c[0],-f.c[1])
}
function half(dst,src,f,side){
 let p=clearSheet(dst);p.save();frame(p,f);p.beginPath();p.rect(-.5*side,-900,side*940,1800);p.clip();unframe(p,f);blit(p,src);p.restore()
}
function split(f){
 currentFold=f;half(flat,front,f,-1);half(under,reverse,f,-1);
 half(moving,front,f,1);half(next,reverse,f,1);
 if(webgl)webgl.rebuild(f)
}
function reflect(p,c,f,shadow=false){
 p.save();frame(p,f,-1);unframe(p,f);
 if(shadow){p.shadowBlur=12;p.shadowOffsetY=5;p.shadowColor='#69372075'}
 blit(p,c);p.restore()
}
function land(f){
 split(f);let p=clearSheet(front);blit(p,flat);reflect(p,next,f,true);
 p.save();frame(p,f);p.globalCompositeOperation='source-atop';let g=p.createLinearGradient(-11,0,1,0);g.addColorStop(0,'#fff3bf00');g.addColorStop(.72,'#fff6d784');g.addColorStop(1,'#83553966');p.fillStyle=g;p.fillRect(-11,-900,14,1800);p.restore();
 p=clearSheet(reverse);reflect(p,moving,f);blit(p,under)
}
function prepare(g,steps,count,done,zip){
 textile(front,g,false,done,zip);textile(reverse,g,true);
 for(let f of steps.slice(0,count))if(!f.prep)land(f);
 let f=steps[count];currentFold=null;if(f&&!f.prep)split(f);renderFold(0)
}
function enable3D(){
 if(!window.THREE||webgl)return;
 try{
  const T=window.THREE,canvas=$('gpu');
  const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true});
  gl.setSize(W*S,H*S,false);gl.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,4000);
  cam.position.z=1400;
  const divisions=64,geo=new T.PlaneGeometry(1,1,divisions,1);
  const colors=new T.BufferAttribute(new Float32Array((divisions+1)*6),3);
  geo.setAttribute('color',colors);
  function panel(c,side){
   let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;
   const mat=new T.MeshBasicMaterial({map:t,side,vertexColors:true,transparent:true,alphaTest:.02});
   const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);return t
  }
  const t1=panel(moving,T.FrontSide),t2=panel(next,T.BackSide);
  webgl={
   rebuild(f){
    t1.needsUpdate=t2.needsUpdate=true;
    const {uv}=geo.attributes;
    for(let j=0;j<2;j++)for(let i=0;i<=divisions;i++){
     const a=i/divisions*770,b=(j-.5)*1520;
     uv.setXY(i+j*(divisions+1),.5+(f.c[0]+f.n[0]*a-f.n[1]*b)/W,.5-(f.c[1]+f.n[1]*a+f.n[0]*b)/H)
    }
    uv.needsUpdate=true;
   },
   render(f,t){
    const {position}=geo.attributes;let u=0,z=0;
    const wave=Math.sin(PI*t),theta=PI*t;
    // Integrate short hinged strips, keeping the arc length constant.
    for(let i=0;i<=divisions;i++){
     const d=770/divisions,angle=theta+wave*.36*Math.sin(PI*(1-clamp((i-.5)*d/(f.len*.7)))-PI/2);
     if(i){u+=d*Math.cos(angle);z+=d*Math.sin(angle)}
     const light=1+wave*(.16*Math.cos(angle*1.6)-.34*Math.exp(-i/3));
     for(let j=0;j<2;j++){
      const k=i+j*(divisions+1),b=(j-.5)*1520;
      position.setXYZ(k,f.c[0]+f.n[0]*u-f.n[1]*b,-f.c[1]-f.n[1]*u-f.n[0]*b,z);
      colors.setXYZ(k,light,light,light)
     }
    }
    position.needsUpdate=colors.needsUpdate=true;gl.render(scene,cam)
   }
  };
  canvas.addEventListener('webglcontextlost',()=>{webgl=null;renderFold(amount)});
  if(currentFold){webgl.rebuild(currentFold);renderFold(amount)}
 }catch(e){console.warn('Canvas rendering active.',e.message);webgl=null}
}
function renderFold(t){
 amount=t;
 const base=clearSheet($('base')),top=clearSheet($('cloth')),gpu=$('gpu'),f=currentFold;
 gpu.style.visibility='hidden';
 if(!f||t===0){blit(base,front);return}
 blit(base,flat);
 const scale=Math.cos(t*PI),rise=Math.sin(t*PI);
 // A shadow follows the lifted half, independent of the renderer.
 top.save();frame(top,f,scale*.85+.13);unframe(top,f);blit(top,moving);
 top.globalCompositeOperation='source-in';top.fillStyle='rgba(67,38,15,'+(.18+.17*rise)+')';top.fillRect(-1000,-1000,2000,2000);top.restore();
 base.save();base.filter='blur('+Math.round(6+13*rise)+'px)';base.translate(3*rise,4+10*rise);blit(base,$('cloth'));base.restore();clearSheet($('cloth'));
 if(webgl){gpu.style.visibility='visible';webgl.render(f,t);return}
 // Flat projection for offline browsers without a WebGL context.
 top.save();frame(top,f,scale||.001);unframe(top,f);blit(top,scale>0?moving:next);top.restore();
 top.save();top.globalCompositeOperation='source-atop';frame(top,f);let g=top.createLinearGradient(0,0,scale*f.len*.55||1,0);
 g.addColorStop(0,'rgba(65,34,15,'+.4*rise+')');g.addColorStop(.69,'rgba(255,245,219,'+.32*rise+')');g.addColorStop(1,'rgba(100,60,20,'+.2*rise+')');
 top.fillStyle=g;top.fillRect(-900,-900,1800,1800);top.restore()
}
function thumb(g){
 const c=sheet();textile(c,g);let small=document.createElement('canvas');small.width=180;small.height=145;let p=small.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(c,0,0,180,145);return small.toDataURL()
}
