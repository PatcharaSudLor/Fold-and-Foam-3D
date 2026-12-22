'use strict';
const Garden=(()=>{
 const T=Town,d=T.d;
 const count=bag=>bag?Object.values(bag).reduce((sum,n)=>sum+n,0):count(d.stems)+count(d.crate);
 const value=()=>T.flora.reduce((s,f,i)=>s+f[3]*(d.crate[i]||0),0);
 const bloom=i=>Desk.flower(T.flora[i][5],i);
 const leaf='<svg viewBox="0 0 100 90" fill="#89ca5f" stroke="#42714a" stroke-width="4" stroke-linejoin="round"><path d="M50 86Q50 52 33 38" fill="none"/><path d="M47 55Q11 57 9 21Q45 19 47 55Z"/><path fill="#b5de6d" d="M49 67Q43 26 89 29Q91 64 49 67Z"/></svg>';
 const tool={
  plant:'<path fill="#ffe5a0" d="M19 13H76V89H19Z"/><path fill="#fd9b68" d="M19 15H76V28H19ZM19 78H76V89H19Z"/><path d="M48 66Q44 37 65 38Q68 54 48 54Q30 54 30 41Q44 40 48 54" fill="#a5dc72"/>',
  water:'<path d="M67 40C108 22 95 83 66 71" stroke="#407375" fill="none" stroke-width="9"/><path d="M31 55L7 30L3 45L31 75V85H75V37H31Z" fill="#66c9be"/><path d="M32 41V29Q47 1 72 29V41" fill="none" stroke-width="7"/><path d="M48 57Q38 74 52 74Q66 73 53 57Z" fill="#fff3cb"/>',
  cut:'<path d="M51 62L16 16Q38 12 58 53L80 68M47 61L83 16Q64 12 42 53L20 68" fill="#e4efed"/><circle cx="50" cy="51" r="6" fill="#ffe5a0"/><g fill="#ff9c84"><circle cx="25" cy="74" r="15"/><circle cx="74" cy="74" r="15"/></g><g fill="#fff5d7"><circle cx="25" cy="74" r="7"/><circle cx="74" cy="74" r="7"/></g>'
 };
 const info={plant:['หยอดเมล็ด','แตะหลุมดินทั้ง 3 หลุมเพื่อหว่านเมล็ด'],water:['รดน้ำ','กดค้างแล้วลากผ่านต้นอ่อน หรือแตะทีละต้น'],cut:['เก็บดอกไม้','แตะดอกที่บานทั้ง 3 ดอกเพื่อจัดเป็น 1 ช่อ']};
 function play(action,bed,k){
  const p=d.plots[bed],plant=action==='plant',water=action==='water';
  if(dialog!=='bed'||d.zone!=='garden'||bed>=d.garden*2)return;
  if(plant?(p||!d.seeds[k]):(!p||(water?p.water||T.plantStage(p)===3:T.plantStage(p)!==3))){Desk.plot(bed);return}
  const kind=plant?k:p.kind;
  const [label,hint]=info[action];
  const picture=plant?'':water?leaf:'<span class="stem">'+leaf+'</span>'+bloom(kind);
  const cells=range(3,i=>'<button type="button" aria-label="'+label+' จุดที่ '+(i+1)+'" class="hill"><i></i><span class="crop">'+picture+'</span><span class="seedDrop"></span><span class="rain"></span></button>');
  show(label+' · '+T.flora[kind][0],'<div class="ironRead"><span>แปลง '+(bed+1)+'</span><b id="hits">0 / 3</b></div><p>'+hint+'</p><div id="field" class="'+action+'"><span class="gardenTool">'+svg(tool[action])+'</span>'+cells+'</div><small class="cropTip">'+(plant?'ใช้ 1 เมล็ดต่อแปลง':water?'ลดเวลาที่เหลือ 35%':'นำช่อดอกไม้ไปใส่ลังที่หน้าสวน')+'</small>','farm');
  const field=$('field'),nodes=[...field.querySelectorAll('.hill')],wand=field.querySelector('.gardenTool');
  let n=0,held=null;
  function hit(el){
   if(!el||el.classList.contains('hit')||n===3)return;
   const i=nodes.indexOf(el);
   wand.style.left=(18+32*i)+'%';wand.classList.remove('dip');void wand.offsetWidth;wand.classList.add('dip');
   el.classList.add('hit');el.setAttribute('aria-pressed','true');
   if(plant)el.querySelector('.crop').innerHTML=leaf;
   $('hits').textContent=(++n)+' / 3';beep([[523,659,784][n-1]],.075);
   if(n<3)return;
   // Commit only on the final hit. Closing early never consumes a seed.
   const msg=plant?T.plant(bed,kind):water?T.water(bed):T.harvest(bed);
   save();busy=true;field.classList.add('complete');
   setTimeout(()=>{
    busy=false;
    if(!field.isConnected||dialog!=='farm'){District.refresh();return}
    if(msg)Desk.tend(msg);else Desk.plot(bed)
   },720)
  }
  for(const el of nodes)el.onclick=()=>hit(el);
  if(water){
   const sweep=e=>{
    if(e.pointerId!==held)return;
    const box=field.getBoundingClientRect();
    if(e.clientY<box.top+box.height*.2||e.clientY>box.bottom)return;
    const x=(e.clientX-box.left)/box.width;
    if(x>=0&&x<1)hit(nodes[Math.floor(x*3)])
   };
   field.onpointerdown=e=>{if(e.button!==0)return;held=e.pointerId;field.setPointerCapture(held);sweep(e)};
   field.onpointermove=sweep;field.onlostpointercapture=()=>held=null
  }
 }
 function stall(){
  if(!d.garden||d.zone!=='garden')return;
  const cards=T.flora.map(([name,,,price],i)=>!d.stems[i]?'':'<button data-do="box-'+i+'">'+bloom(i)+'<b>'+name+' × '+d.stems[i]+'</b><small>ใส่ลัง · '+price+' ต่อช่อ</small></button>').join('');
  const flowers=T.flora.map((f,i)=>d.crate[i]?'<span>'+bloom(i)+'<b>×'+d.crate[i]+'</b></span>':'').join('');
  show('ลังดอกไม้หน้าสวน','<div class="flowerCrate">'+(flowers||'<b>ลังยังว่าง</b>')+'</div>'+
    '<p>'+(cards?'แตะชนิดดอกไม้เพื่อวางลงลัง':flowers?'ดอกไม้พร้อมขายแล้ว':'เก็บดอกไม้ที่บานแล้วมาวางขายที่นี่')+'</p>'+
    '<div class="beds">'+cards+'</div><footer>'+btn('plots','ดูแปลง','garden')+btn('sellflowers','ขาย '+count(d.crate)+' ช่อ · '+value(),'coin','green',!value())+'</footer>','town')
 }
 function pack(i){
  if(dialog!=='town'||d.zone!=='garden'||!d.stems[i])return;
  d.crate[i]=(d.crate[i]||0)+d.stems[i];d.stems[i]=0;
  District.refresh();stall();beep([587,784])
 }
 function sell(){
  const sum=value();if(dialog!=='town'||d.zone!=='garden'||!sum)return;
  const n=count(d.crate);Shift.book('flowers',sum);d.crate={};party();Desk.tend('ขายดอกไม้ '+n+' ช่อ · +'+sum+' เหรียญ')
 }
 return {count,play,stall,pack,sell}
})();