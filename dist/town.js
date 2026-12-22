'use strict';
// Keep the active order in state.work so existing saves, lessons and scoring stay compatible.
const Town=(()=>{
 const s=state;
 s.town??={xp:s.orders*25,zone:'wash',shop:0,garden:0,stock:{},seeds:{},plots:[],sales:0,blooms:0,presses:0};
 const d=s.town;
 d.stems??={};d.crate??={};
 const zones={wash:'ร้านซักผ้า',garden:'สวนดอกไม้',shop:'ร้านเสื้อผ้า',iron:'ห้องรีดผ้า'};
 const levels=[0,50,120,210,320,460,630,840,1100,1420,1800,2250];
 const level=()=>levels.filter(x=>d.xp>=x).length;
 function gain(amount){
  const before=level();d.xp+=amount;
  if(level()>before){party();beep([659,784,988,1319]);return ' · เลเวล '+level()+'!'}
  return ' · +'+amount+' XP'
 }
 const flora=[
  ['เดซี่',1,10,21,35,'#fffaf1'],['ทิวลิป',2,20,38,55,'#ff7284'],
  ['ทานตะวัน',3,34,59,80,'#ffc423'],['ลาเวนเดอร์',5,50,85,100,'#ab8ceb'],
  ['กุหลาบ',7,75,120,140,'#eb4a69'],['ลิลลี่',9,100,162,180,'#ffc5eb']
 ];
 // garment, minimum level, wholesale cost, sale value
 const catalog=[[0,1,40,58],[1,2,55,77],[2,3,70,98],[3,4,85,116],[5,5,108,145],
 [9,6,125,169],[7,7,150,201],[6,8,183,242],[11,9,215,282],[8,10,240,320],[14,11,282,370],[4,12,310,410]];
 const plots=[[-2.54,-.58],[2.54,-.58],[-2.54,1.91],[2.54,1.91],[-2.54,-2.49],[2.54,-2.49]];
 const plantStage=p=>!p?0:p.end<=Date.now()?3:Date.now()>=p.half?2:1;
 const ripe=()=>d.plots.filter(p=>plantStage(p)===3).length;
 const stock=()=>Object.values(d.stock).reduce((a,b)=>a+b,0);
 const capacity=()=>[0,6,12,20][d.shop];
 const seconds=()=>s.machine?40:55;
 const left=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
 function time(t){const n=left(t);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 const bay=i=>i===s.bay?s.work:s.other;
 const count=()=>s.machine>=2?2:1;
 s.bay??=0;s.work.serial??=s.orders+1;s.serial??=s.work.serial;
 function addBay(){
  if(count()===2&&!s.other){
   const list=Journal.available().filter(g=>g!==item());
   s.other=fresh(garments.indexOf(list[s.orders%list.length]),0);s.other.serial=++s.serial
  }
 }
 addBay();
 const guest=j=>j.guest??((j.serial||1)-1)%people.length;
 const waiting=j=>j?.phase===1&&j.washEnd>0;
 const bayText=j=>!s.opened?'ปิดร้าน':waiting(j)?time(j.washEnd):['รับงาน',j.loaded?'ซักต่อ':'ใส่ผ้า',j.collected||j.atTable?'พับต่อ':'ผ้าแห้ง','ส่งคืน',j.press?.clean.length?'รีดต่อ':'รอรีด'][j.phase];
 const hasSecond=()=>waiting(s.work)&&s.other&&!waiting(s.other);
 function counter(){
  const j=hasSecond()?s.other:s.work;
  return s.opened&&(j.phase===0||j.phase===3)?j:null
 }
 function select(i){
  if(!bay(i)||dialog||mode!=='shop')return;
  paws.cancel();
  if(s.bay!==i){[s.work,s.other]=[s.other,s.work];s.bay=i}
  if(d.zone!=='wash')District.visit('wash');
  else{scene();roomUI();save()}
 }
 function tick(){
  const ready=[];
  for(let i=0;i<count();i++){
   const j=bay(i);
   if(waiting(j)&&Date.now()>=j.washEnd){j.phase=2;j.washEnd=0;ready.push(i+1)}
  }
  if(ready.length){
   save();
   if(mode==='shop'){scene();roomUI()}
   if(mode!=='menu'){beep([523,659,784]);note('เครื่อง '+ready.join(' และ ')+' · ผ้าแห้งแล้ว',2800)}
  }
 }
 function request(){
  if(d.request!=null&&d.stock[d.request]>0)return;
  const choices=catalog.map((_,i)=>i).filter(i=>d.stock[i]>0);
  d.request=choices.length?choices[(d.sales*7+3)%choices.length]:null
 }
 function harvest(i){
  const p=d.plots[i];if(!p||plantStage(p)!==3)return;
  const [name]=flora[p.kind];
  d.plots[i]=null;d.blooms++;d.stems[p.kind]=(d.stems[p.kind]||0)+1;
  return 'เก็บ'+name+'แล้ว · นำไปใส่ลังหน้าสวน'+gain(9+p.kind)
 }
 function plant(i,k){
  if(i<0||i>=d.garden*2||d.plots[i]||!flora[k]||!(d.seeds[k]>0))return;
  const now=Date.now(),duration=flora[k][4]*1000;
  d.seeds[k]--;d.plots[i]={kind:k,end:now+duration,half:now+duration/2,water:false};
  return 'ปลูก'+flora[k][0]+'แล้ว'
 }
 function water(i){
  const p=d.plots[i];if(!p||p.water||plantStage(p)===3)return;
  p.water=true;p.end-=Math.round((p.end-Date.now())*.35);p.half=Date.now();
  return 'รดน้ำแล้ว · ลดเวลาที่เหลือ 35%'
 }
 function buy(seed,i){
  const info=(seed?flora:catalog)[i];if(!info)return;
  const inv=seed?d.seeds:d.stock;
  if(seed&&!d.garden||level()<info[1]||s.cash<info[2]||(!seed&&(!d.shop||stock()>=capacity()))||(seed&&(inv[i]||0)>=12))return;
  if(!Market.take(seed,i))return;
  Shift.book(seed?'seeds':'supply',-info[2]);inv[i]=(inv[i]||0)+1;if(!seed)request();
  return (seed?info[0]:garments[info[0]].name)+' เข้าคลังแล้ว'
 }
 function sell(i){
  if(!d.shop||d.request!==i||!(d.stock[i]>0)||left(d.nextSale||0))return;
  d.stock[i]--;d.sales++;Shift.book('clothes',catalog[i][3]);d.nextSale=Date.now()+11000;
  request();
  return 'ขายแล้ว +'+catalog[i][3]+' · กำไร '+(catalog[i][3]-catalog[i][2])+gain(12)
 }
 const prices={garden:[65,390,920],shop:[680,950,1800]};
 function expand(z){
  const price=prices[z]?.[d[z]];
  if(!price||s.cash<price||z==='shop'&&s.room<3)return;
  Shift.book('upgrade',-price);d[z]++;party();
  return zones[z]+' ระดับ '+d[z]
 }
 return {d,zones,level,levels,gain,flora,catalog,plots,plantStage,ripe,stock,capacity,seconds,time,left,bay,count,addBay,guest,waiting,bayText,hasSecond,counter,select,tick,request,harvest,plant,water,buy,sell,prices,expand}
})();