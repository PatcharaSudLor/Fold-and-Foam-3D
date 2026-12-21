'use strict';
const key='fold-and-foam.3d.save.1';
const fresh=(idx=0,phase=2)=>({idx,phase,marks:[],done:[],washEnd:0,started:0});
let state={cash:25,room:0,startedGame:false,opened:false,orders:0,tier:0,machine:0,wrap:false,sound:true,help:true,stars:0,best:{},work:fresh(0,0)};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&saved.work&&garments[saved.work.idx])Object.assign(state,saved)}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
const people=['มะลิ','ต้น','พิม','นัท','พลอย','ภู','ข้าว','เบส'];
let practice=null,drag=null,busy=false,clock,feedback,ctx,dialog='',resetTimer;
const job=()=>practice||state.work;
const item=()=>garments[job().idx];
const lessons=()=>recipe(item().id);
const at=()=>job().marks.length;
const current=()=>lessons()[at()];
const score=(marks=job().marks)=>Math.round(marks.reduce((a,b)=>a+b,0)/(marks.length||1));
const grade=s=>s>=92?3:s>=76?2:s>0?1:0;
const stars=n=>'<span class="rating">'+range(3,i=>icon(i<n?'star':'empty'))+'</span>';
const bonus=()=>(state.wrap?10:0)+(state.room>=3?15:0);
const revenue=()=>item().pay+grade(score())*5+bonus()+(job().extra||0);
const badge=(n)=>String(n).padStart(3,'0');
function btn(action,label,ico='',cls='',disabled=false){
 return `<button data-do="${action}" class="${cls}" ${disabled?'disabled':''}>${ico?icon(ico):''}<span>${label}</span></button>`
}
const round=(a,i,title,d=false)=>`<button class="round" title="${title}" aria-label="${title}" data-do="${a}" ${d?'disabled':''}>${icon(i)}</button>`;
function beep(notes=[581],time=.085){
 if(!state.sound)return;
 try{
  ctx=ctx||new AudioContext();if(ctx.state==='suspended')ctx.resume();
  notes.forEach((f,i)=>{const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*time;a.type='sine';a.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.105,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+time*2);a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+time*2.05)})
 }catch{}
}
function note(s,ms=1750){
 clearTimeout(feedback);$('note').innerHTML=s;$('note').classList.add('show');
 feedback=setTimeout(()=>$('note').classList.remove('show'),ms)
}
const hand=`<g class="hand"><path d="M-7 21V-1C-7 -10 6 -10 6 -1V13C9 7 18 10 18 16C21 11 29 14 29 20C35 16 41 20 41 26V40Q41 49 34 56H1Q-9 50 -18 33Q-25 21 -16 19Q-12 18 -7 24Z" fill="#fffdf1" stroke="#76503d" stroke-width="3.3"/>
 <rect x="-1" y="53" width="37" height="11" rx="5" fill="#72d8c9" stroke="#76503d" stroke-width="3.4"/></g>`;
function hints(show=state.help){
 let s=current(),g=$('hints');g.innerHTML='';if(!s||!show||job().phase!==2)return;
 if(s.prep==='button'){
  let k=buttons.findIndex((_,i)=>!job().done.includes(i));
  if(k!==-1)g.innerHTML=`<g transform="translate(-18 ${buttons[k]})"><circle r="23" class="halo"/>${hand}</g>`;
  return
 }
 let [x,y]=s.a,[u,v]=s.b,n=s.n||[0,1],a=Math.atan2(v-y,u-x)*180/PI;
 let d=s.len,sign=(a>90||a< -90)?1:-1;
 const height=Math.min(51,d*.22)*sign;
 let curve=`M24 ${height*.22}Q${d*.49} ${height*1.7} ${d-22} ${height*.18}`;
 let crease='';
 if(!s.prep){
  const [cx,cy]=s.c,[tx,ty]=[-n[1],n[0]];
  let l=1100,r=-1100;
  // Use the visible bounds along the crease, including previously folded layers.
  const p=front.getContext('2d',{willReadFrequently:true}),data=p.getImageData(0,0,front.width,front.height).data;
  for(let k=-450;k<450;k+=2){
   let xx=Math.round(S*(cx+tx*k+360)),yy=Math.round(S*(cy+ty*k+290));
   if(xx>=0&&xx<front.width&&yy>=0&&yy<front.height&&data[(yy*front.width+xx)*4+3]>40){l=Math.min(l,k);r=Math.max(r,k)}
  }
  if(l<=r){l-=13;r+=13;crease=`<path d="M${cx+tx*l} ${cy+ty*l}L${cx+tx*r} ${cy+ty*r}" stroke="#965a27aa" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 12"/><path d="M${cx+tx*l} ${cy+ty*l}L${cx+tx*r} ${cy+ty*r}" stroke="#fffdeb" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 12"/>`}
 }
 const end=`<g transform="translate(${d-22} ${height*.18})rotate(${-sign*29})"><path d="M-18 -18L4 0L-18 18"/></g>`;
 g.innerHTML=crease+`<g transform="translate(${x} ${y})"><g transform="rotate(${a})"><circle cx="${d}" r="23" fill="#fff7dd66" stroke="#fffef5" stroke-width="3.5" stroke-dasharray="6 5"/>
 <g class="arrow" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="white" stroke-width="17"><path d="${curve}"/>${end}</g><g stroke="#158d86" stroke-width="9"><path d="${curve}"/>${end}</g></g></g>
 <circle r="30" class="pulse"/><circle r="23" class="halo"/><circle r="10" fill="#148f81" stroke="white" stroke-width="3"/><g transform="rotate(${y>170?65:0})">${hand}</g></g>`
}
function hud(){
 if(mode!=='table'){wallet();return}
 const cur=job(),stage=cur.phase,folding=stage===2,s=current(),g=item(),shown=state.help;
 $('progress').innerHTML=practice?icon('book')+'<strong>โหมดฝึกพับ</strong>'+btn('return','ออกจากโหมดฝึก','','small') :
 ['รับผ้า','ซักผ้า','พับผ้า','ส่งคืน'].map((w,i)=>`<span class="stage ${stage===i?'active':stage>i?'past':''}">${icon(['basket','wash','shirt','pack'][i])}<b>${w}</b>${stage>i?icon('check'):''}</span>`).join('<i></i>');
 wallet();
 $('ticket').innerHTML=`<div class="tape"></div><div class="order">${practice?'ฝึกพับอิสระ':'ออเดอร์ #'+badge(cur.serial||state.orders+1)}</div>
 <div class="client">${practice?icon('logo'):person(Town.guest(state.work))}<strong>${practice?'ห้องฝึก':'คุณ'+people[Town.guest(state.work)]}</strong></div>
 <div class="article">${g.name}</div><div class="ticketStars">${stars(grade(score()))}</div>
 <div class="price">${practice?'สถิติ '+(state.best[g.id]||0)+' / 100':icon('coin')+' '+(g.pay+bonus()+(cur.extra||0))}</div>`;
 $('tools').innerHTML=folding&&s?`<button id="toggle" role="switch" aria-checked="${shown}" data-do="guide">${icon('bulb')}<span>ไกด์พับผ้า</span><i></i></button>
 <div class="edits">${round('undo','undo','ย้อนกลับหนึ่งขั้น',!at()&&!cur.done.length)}${round('reset','reset','พับใหม่ตั้งแต่ต้น')}</div>`:'';
 $('shortcuts').innerHTML=btn('backshop',practice?'ออกจากโหมดฝึก':'กลับร้าน','shop','shortcut')+btn('practice','ฝึกพับ','book','shortcut');
 if(folding&&s){
  $('lesson').innerHTML=`<div class="step"><b>${at()+1}</b><span>/${lessons().length}</span></div><div class="words"><strong>${shown?s.title:'ลองพับด้วยตัวเอง'}</strong><span>${shown?s.tip:'เปิดไกด์ได้ทุกเมื่อหากต้องการคำใบ้'}</span></div>`+
  (shown?btn('demo','ดูตัวอย่าง','play','demo'):btn('guide','เปิดไกด์','bulb','demo'));
 }else $('lesson').innerHTML='<strong>พับเสร็จแล้ว</strong>'
}
function drawBoard(){
 if(!practice&&state.work.phase!==2){enterShop();return}
 if(mode!=='table')setMode('table');
 const cur=job();
 hud();prepare(item(),lessons(),at(),cur.done,at()>0?1:0);hints()
}
const thumbs={};function preview(g){return thumbs[g.id]||=thumb(g)}
function show(title,body,type){paws.cancel();
 $('modal').scrollTop=0;
 $('note').classList.remove('show');dialog=type;$('modal').className=type;$('modal').innerHTML=round('close','close','ปิด')+`<h2 id="heading">${title}</h2>`+body;
 $('shade').hidden=false;$('modal').querySelector('button').focus({preventScroll:true})
}
function closeDialog(){if(dialog==='ironGame')save();Laundry.reset();if(dialog==='result'&&at()===lessons().length){if(practice){practice=fresh(practice.idx)}else state.work.phase=3;save();drawBoard()}dialog='';$('shade').hidden=true}
function catalog(){
 if(!practice)practiceFrom=mode;
 show('เลือกผ้าที่อยากฝึก','<p>ฝึกได้ทุกแบบโดยไม่เสียเหรียญ งานลูกค้าจะเก็บไว้ให้</p><div class="catalog">'+garments.map((g,i)=>`<button data-do="try-${i}"><img src="${preview(g)}" alt=""><b>${g.name}</b><small>${recipe(g.id).length} ขั้น</small> ${stars(grade(state.best[g.id]))}</button>`).join('')+'</div>'+ (practice?btn('return','ออกจากโหมดฝึก','basket','green'):''),'library')
}
function foldedPiece(){
 // Crop the actual final layer stack, keeping its seams visible on the receipt.
 const size=document.createElement('canvas'),px=front.getContext('2d').getImageData(0,0,front.width,front.height).data;
 let x0=front.width,y0=front.height,x1=0,y1=0;
 for(let y=0;y<front.height;y+=2)for(let x=0;x<front.width;x+=2){
  if(px[(y*front.width+x)*4+3]>80){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 }
 size.width=Math.max(1,x1-x0+14);size.height=Math.max(1,y1-y0+14);
 size.getContext('2d').drawImage(front,7-x0,7-y0);
 return '<img class="folded" alt="ผ้าที่พับเสร็จแล้ว" src="'+size.toDataURL()+'">'
}
function result(){
 const n=grade(score()),cur=job(),g=item();
 state.best[g.id]=Math.max(state.best[g.id]||0,score());save();
 show(['','พับเสร็จแล้ว','เรียบร้อยมาก','เพอร์เฟกต์!'][n],`<div class="finish">${foldedPiece()}<div>${stars(n)}<h3>${score()} / 100</h3></div></div><div class="breakdown">${lessons().map((s,i)=>`<div><span>${s.title}</span><b>${cur.marks[i]}</b>${stars(grade(cur.marks[i]))}</div>`).join('')}</div><p>เริ่มที่ 76 คะแนนได้ 2 ดาว · 92 คะแนนได้ 3 ดาว</p><div class="actions">${btn('retry','ลองอีกครั้ง','reset')}${practice?btn('practice','เลือกผ้าชิ้นใหม่','book','green'):btn('wrap','เตรียมส่งคืน','pack','green')}</div>`,'result');
 if(n===3)party();
 beep(n===3?[523,659,784,1046]:[440,554,659],.13)
}
function party(){
 $('celebrate').innerHTML=range(36,i=>`<i style="left:${Math.random()*100}%;background:${['#ffab78','#fadd66','#6cdbc2','#f998aa'][i%4]};animation-delay:${Math.random()*.55}s"></i>`)
}

function animate(ms,frame,finish){
 busy=true;let start=performance.now();
 function tick(now){
  let t=clamp((now-start)/ms);frame(t*t*(3-2*t));
  if(t<1)requestAnimationFrame(tick);else{busy=false;finish()}
 }
 requestAnimationFrame(tick)
}
function stepDone(s,message=''){
 const cur=job();
 cur.marks.push(s);if(state.help)cur.guided=true;save();drawBoard();
 if(!current()){busy=true;setTimeout(()=>{busy=false;result()},400);return}
 beep(s>=92?[660,880]:[520,650]);
 note(stars(grade(s))+'<b>'+s+'/100</b> '+(message||'พับได้พอดี!'),1650)
}
function flip(t){
 if(current()?.prep==='zip'){
  textile(front,item(),false,[],t);renderFold(0)
 }else renderFold(t)
}
function example(){job().guided=true;save();
 const f=current();if(!f)return;
 $('hints').innerHTML='';$('lesson').classList.add('showing');
 const end=()=>{$('lesson').classList.remove('showing');drawBoard()};
 if(f.prep==='button'){
  let n=-1;
  animate(2150,t=>{let i=Math.floor(t*6);if(i!==n){n=i;prepare(item(),lessons(),0,buttons.slice(0,n).map((_,k)=>k),0)}},end)
 }else animate(2250,t=>flip(clamp(t<.57?t/.57:(1-t)/.25)),end)
}
const point=e=>{
 const r=$('hints').getBoundingClientRect();
 return [(e.clientX-r.left)*720/r.width-360,(e.clientY-r.top)*580/r.height-290]
};
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const toward=(a,b,x)=>((x[0]-a[0])*(b[0]-a[0])+(x[1]-a[1])*(b[1]-a[1]))/(distance(a,b)**2);
$('board').addEventListener('pointerdown',e=>{
 if(drag||busy||dialog||job().phase!==2||e.button!==0)return;
 let f=current(),cur=job();if(!f)return;
 const a=point(e),[x,y]=a;
 if(f.prep==='button'){
  let i=buttons.findIndex(z=>distance([-18,z],a)<35);
  if(i<0||cur.done.includes(i)){note('แตะกระดุมที่ยังไม่ได้ติด');return}
  cur.done.push(i);beep([625+i*65]);save();if(cur.done.length===buttons.length){stepDone(100,'ติดครบแล้ว');return}
  drawBoard();note('ติดกระดุมแล้ว '+cur.done.length+' / '+buttons.length,700);return
 }
 let b=f.b,grip=distance(a,f.a)<48;
 if(!grip){
  if(f.prep==='zip'){note('จับที่หัวซิปด้านล่าง');return}
  let k=stats(f,x,y);
  const pixel=front.getContext('2d').getImageData(Math.floor((x+360)*S),Math.floor((y+290)*S),1,1).data;
  if(k<22||!pixel[3]){note(state.help?'เริ่มลากจากวงกลมสีเขียว':'ลองจับผ้าอีกด้านหนึ่ง');return}
  b=[x-2*k*f.n[0],y-2*k*f.n[1]]
 }
 $('board').setPointerCapture(e.pointerId);
 drag={id:e.pointerId,a,b,t:0};$('board').classList.add('drag');$('hints').classList.add('dragging');$('note').classList.remove('show')
});
$('board').addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const pos=point(e),k=clamp(toward(drag.a,drag.b,pos));
 let t=current().prep?k:Math.acos(1-2*k)/PI;
 if(Math.abs(t-drag.t)>.002){drag.t=t;flip(t)}
});
function letGo(e,cancel=false){
 if(!drag||drag.id!==e.pointerId)return;
 const {a,b,t}=drag;drag=null;
 $('board').classList.remove('drag');$('hints').classList.remove('dragging');
 let q=point(e),l=distance(a,b),diff=distance(q,b),p=toward(a,b,q);
 const f=current();
 if(cancel||p<.52||diff>Math.max(l*.56,67)){
  animate(200,k=>flip(t*(1-k)),()=>{drawBoard();if(!cancel)note(p<.52?'ลองลากให้ไกลขึ้นอีกนิด':'ลองจัดแนวขอบผ้าใหม่')});return
 }
 let miss=diff/Math.max(l,155),points=Math.max(35,Math.round(100-Math.max(0,miss-.057)*126)),msg=points>=92?'':p<.89?'ครั้งหน้าลากอีกนิด':p>1.11?'เลยแนวไปนิดหนึ่ง':'ลองจัดขอบให้ตรงขึ้น';
 $('hints').innerHTML='';
 animate(160+245*(1-t),v=>flip(t+v*(1-t)),()=>stepDone(points,f.prep?'รูดซิปแล้ว':msg))
}
$('board').addEventListener('pointerup',e=>letGo(e));
for(const type of ['pointercancel','lostpointercapture'])$('board').addEventListener(type,e=>letGo(e,true));

document.addEventListener('click',async e=>{
 let el=e.target.closest('button');if(!el||el.disabled||busy||drag)return;
 const act=el.dataset.do||'',[verb,val]=act.split('-');let cur=job();
 if(!act||dialog&&!el.closest('#modal'))return;
 if(act!=='audio')beep([455],.045);
 if(verb==='audio'){Radio.panel();return}
 if(verb==='fullscreen'){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('เบราว์เซอร์นี้ไม่รองรับโหมดเต็มหน้าจอ')}return
 }
 if(verb==='guide'){state.help=!state.help;save();hud();hints();return}
 if(verb==='demo'){example();return}
 if(shopAction(verb,val))return;
 if(verb==='practice'){if(dialog==='result')closeDialog();catalog();return}
 if(verb==='try'){practice=fresh(+val);closeDialog();drawBoard();return}
 if(verb==='return'){exitPractice();return}
 if(verb==='close'||verb==='wrap'){closeDialog();return}
 if(verb==='retry'||verb==='reset'){
  if(verb==='reset'&&(at()||cur.done.length)){show('เริ่มพับชิ้นนี้ใหม่?','<p>คะแนนของรอบนี้จะเริ่มนับใหม่</p><div class="actions">'+btn('close','พับต่อ')+btn('retry','เริ่มใหม่','reset','green')+'</div>','confirm');return}
  if(practice)practice=fresh(cur.idx);else Object.assign(cur,{phase:2,marks:[],done:[],guided:false});closeDialog()
 }
 if(verb==='undo'){
  if(!at()&&cur.done.length)cur.done.pop();
  else{cur.marks.pop();if(current()?.prep==='button')cur.done=[]}
 }
 save();drawBoard()
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog)closeDialog()});
$('shade').addEventListener('click',e=>{if(e.target===$('shade'))closeDialog()});
