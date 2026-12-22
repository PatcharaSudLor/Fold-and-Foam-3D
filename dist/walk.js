'use strict';
// Cat movement in floor coordinates. Obstacles include paw clearance.
const paws=(()=>{
 const blocks=[[-4.11,.115,-.177,2],[.647,4.94,-1.04,2],[ -4.91,-3.71,2.59,3.9]];
 const stops={open:[-1.84,-.42,0],accept:[-1.84,-.42,0],wash:[-3.35,-.86,Math.PI],collect:[-3.35,-.86,Math.PI],fold:[2.71,2.34,Math.PI],deliver:[-.73,2.74,-1.5]};
 const cat={x:state.location?.[0]??2.55,z:state.location?.[1]??2.65,a:.52,stride:0,speed:0},keys=new Set();
 let route=[], target='',last=0,rest=0;
 function free(x,z){
  if(District.zone()!=='wash')return District.free(x,z);
  if(z>3.37)return z<=5.43&&(z>=5.03&&x>=-1.84&&x<=6.85||x>=-1.86&&x<=-.38&&Math.hypot(x+2.06,z-2.77)>=1.04);
  if(x< -4.45||x>4.52||z< -1.105||z>3.37)return false;
  if(state.room>=2&&x>3.52&&z<0)return false;
  if(Town.counter()&&Math.hypot(x+2.06,z-2.77)<1.04)return false;
  return !blocks.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 }
 function cancel(){rest=performance.now();keys.clear();target='';route=[];cat.speed=0;last=0;document.body.classList.remove('onway')}
 function storePosition(){state.location=[cat.x,cat.z]}
 function check(){if(!free(cat.x,cat.z)){cat.x=.36;cat.z=2.55}storePosition()}
 // Shortest paths around the counter, bench and visitor on a grid, then visibility smoothing.
 function path(x,z){
  const size=.13,W=89,H=68,start=[cat.x,cat.z],point=i=>[(i%W)*size-4.45,Math.floor(i/W)*size-3.1];
  function clear([x,z],[a,b]){
   const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/.045));
   for(let k=1;k<=n;k++)if(!free(x+(a-x)*k/n,z+(b-z)*k/n))return false;
   return true
  }
  if(clear(start,[x,z]))return [[x,z]];
  const parent=new Int32Array(W*H).fill(-2),q=[];
  let best,dist=Infinity;
  for(let i=0;i<W*H;i++){
   let pt=point(i);if(Math.hypot(pt[0]-cat.x,pt[1]-cat.z)<.18&&clear(start,pt)){parent[i]=-1;q.push(i)}
  }
  for(let j=0;j<q.length;j++){
   let i=q[j],p=point(i),d=Math.hypot(p[0]-x,p[1]-z);
   if(d<dist){best=i;dist=d}
   for(let k of [i-1,i+1,i-W,i+W]){
    if(parent[k]!==-2||Math.abs(k%W-i%W)>1)continue;
    if(free(...point(k))){parent[k]=i;q.push(k)}
   }
  }
  const rev=[];
  if(best!=null&&clear(point(best),[x,z]))rev.push([x,z]);
  for(let i=best;i>=0;i=parent[i])rev.push(point(i));
  const list=[];let prev=start;
  while(rev.length){
   let k=rev.findIndex(p=>clear(prev,p));if(k<0)break;
   prev=rev[k];list.push(prev);rev.splice(k)
  }
  return list
 }
 function move(x,z,action=''){
  cancel();check();route=path(x,z);target=action;camDirty=true;
  document.body.classList.toggle('onway',!!route.length)
 }
 function go(act){
  const dest=District.stop(act)||stops[act];
  if(!dest||(!District.custom(act)&&act!==task()[0])||dialog||mode!=='shop')return;
  if(act==='to:shop'&&District.zone()==='wash'){
   // Follow the front steps before turning east on the near edge of the footpath.
   cancel();check();
   route=cat.z>=5.03?[]:cat.z>3.37?[]:path(-.59,3.22);
   if(cat.z<=4.44)route.push([-1.22,4.44]);
   if(cat.z<5.03)route.push([-1.22,5.18]);
   route.push(dest.slice(0,2));target=act;camDirty=true;
   document.body.classList.add('onway');return
  }
  move(...dest.slice(0,2),act)
 }
 function tap(x,y,project){
  const [cx,cy]=project([cat.x,.88,cat.z]),scale=innerHeight/camera().h;
  if(Math.hypot(x-cx,y-cy)<scale*.49){beep([783,965,853],.09);note('เมี้ยว!');return}
  const [ox,oy]=project([0,.15,0]),[ix,iy]=project([1,.15,0]),[jx,jy]=project([0,.15,1]);
  const det=(ix-ox)*(jy-oy)-(jx-ox)*(iy-oy);
  let a=((x-ox)*(jy-oy)-(jx-ox)*(y-oy))/det,b=((ix-ox)*(y-oy)-(x-ox)*(iy-oy))/det;
  if((Math.abs(a)<5.6&&Math.abs(b)<4.5||District.zone()==='wash'&&a>=-2&&a<7.3&&b>4&&b<7.2))move(a,b)
 }
 function tick(now){
  let dt=Math.min(.12,Math.max(0,(now-(last||now-16))/1000));last=now;
  if(mode!=='shop'||dialog||busy){if(target||keys.size||route.length)cancel();return false}
  check();
  const k=c=>Number(keys.has(c)),u=k('d')-k('a'),v=k('s')-k('w');
  const beforeX=cat.x,beforeZ=cat.z;
  let arrive=false,len=dt*3.65;
  if(u||v){
   const c=Math.cos(rotation),s=Math.sin(rotation),f=len/Math.hypot(u,v),dx=(u*c+v*s)*f,dz=(v*c-u*s)*f;
   for(let i=0;i<5;i++){
    if(free(cat.x+dx/5,cat.z))cat.x+=dx/5;
    if(free(cat.x,cat.z+dz/5))cat.z+=dz/5;
   }
  }else if(route.length){
   while(route.length&&len>0){
    let [x,z]=route[0],d=Math.hypot(x-cat.x,z-cat.z);
    if(d<=len+.001){cat.x=x;cat.z=z;route.shift();len-=d}
    else {cat.x+=(x-cat.x)*len/d;cat.z+=(z-cat.z)*len/d;len=0}
   }
   arrive=!route.length
  }
  let dx=cat.x-beforeX,dz=cat.z-beforeZ,travel=Math.hypot(dx,dz);
  if(travel>.0001){
   rest=now;let delta=Math.atan2(dx,dz)-cat.a;
   cat.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*17);
   cat.stride+=travel*6.3;cat.speed=1;storePosition()
  }else cat.speed=Math.max(0,cat.speed-dt*8);
  if(!travel&&now-rest>1030&&now-rest<2010&&Math.abs(Math.sin((rotation-cat.a)/2))>.001){
   const turn=rotation-cat.a;cat.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6.2);camDirty=true
  }
  if((u||v)&&travel>.0001&&District.walkDoor())return true;
  if(arrive){rest=now;
   const act=target;target='';document.body.classList.remove('onway');save();
   if(act&&(District.custom(act)||task()[0]===act)){
    let [x,z,a]=District.stop(act)||stops[act];if(Math.hypot(cat.x-x,cat.z-z)<.33){cat.a=a;cat.speed=0;if(District.custom(act))District.arrived(act);else shopAction(act,undefined,true)}
   }
  }
  return !!(cat.speed||keys.size||route.length||arrive)
 }
 const dirs={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||mode!=='shop'||dialog||busy)return;
  if(dirs[e.code]){
   e.preventDefault();if(route.length)cancel();keys.add(dirs[e.code]);return
  }
  if(e.code==='KeyE'||e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)go(task()[0])
  }
 });
 window.addEventListener('keyup',e=>{if(keys.delete(dirs[e.code])&&!keys.size)save()});
 window.addEventListener('blur',cancel);
 function marker(project){
  const el=$('walkHere'),to=route.at(-1);
  el.hidden=!to;
  if(to){let [x,y]=project([to[0],.2,to[1]]);el.style.left=x+'px';el.style.top=y+'px'}
 }
 return {cat,go,tick,cancel,check,tap,marker,get walking(){return !!route.length},get destination(){return target}}
})();