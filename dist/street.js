'use strict';
function streetscape({box,ball,rod,cyl,group,deep,gold,cream}){
 function lane(){
  if(state.room===3){
   // Direction sign at the end of the outside route.
   group(6.68,0,4.43,0,.41,0,()=>{
    box(0,.54,0,.136,1.16,.156,'#945038',.02);
    box(0,1.1,0,1.13,.54,.134,deep,.062);
    box(-.07,1.1,.084,.61,.091,.053,cream,.013);
    for(let k of [-1,1])group(.185,1.1+k*.085,.092,0,0,-k*.725,()=>box(0,0,0,.336,.091,.058,cream,.017))
   })
  }
  const base='#d69768',pavers=['#edbb89','#f6ca96','#f1bf8a','#ffdaa7'];
  box(0,-.041,6.08,64,.117,2.326,base);
  for(let i=-16;i<=16;i++){
   for(let k=-1;k<=1;k++)box(i*1.04+(k===0?.52:0),.013,6.08+.654*k,1.022,.065,.635,pavers[Math.abs(i*17+k*7)%4],.033);
   for(let s of [-1,1])box(1.04*i,.045,6.08+s*1.075,1.023,.109,.184,'#ffdfac',.021)
  }
  for(let j=0;j<3;j++)box(-1.681+j*.814,.041,4.482,.788,.104,1.167,pavers[j],.032);
  for(const s of [-1,1]){
   const x=s<0?-6.75:8.21;
   cyl(x,.114,4.631,.236,.269,deep);cyl(x,1.034,4.631,.087,1.886,deep);
   cyl(x,1.915,4.631,.272,.128,deep,8);cyl(x,2.235,4.631,.282,.534,'#ffdc8c',8,.206);
   for(let i=0;i<4;i++)rod([x+Math.cos(i*1.571)*.201,1.96,4.631+Math.sin(i*1.571)*.201],[x+Math.cos(i*1.571)*.275,2.507,4.631+Math.sin(i*1.571)*.275],.026,deep,6);
   cyl(x,2.611,4.631,.075,.255,deep,8,.417);ball(x,2.785,4.631,.101,.1,.1,gold)
  }
 }
 return {lane}
}