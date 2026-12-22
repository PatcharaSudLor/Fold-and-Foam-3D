'use strict';
// Local shopfront props are built once per scene. The two leaves turn around their outer jambs.
function streetscape({box,ball,rod,cyl,disc,pipe,pot,shadow,group,around,hinge,cream,snow,wood,tan,deep,pink,gold}){
 const cocoa='#814330',oak='#aa603e',brass='#e9a245',mulberry='#9e4952',coral='#ec7d76',plum='#763e45',mint='#538e86';
 const pair=[-1,1];
 function portal(){
  const open=state.room>=3;
  around(4.62,.008,2.84,.41,()=>{
   shadow(0,.014,0,1.9,.95,.46);
   box(0,.04,0,2.61,.118,1.02,oak,.045);
   box(0,.106,.11,2.33,.094,.96,tan,.043);
   box(0,.157,.69,1.82,.057,.61,open?coral:mint,.032);
   for(const s of pair){
    box(s*1.073,1.518,0,.254,3.024,.377,cocoa,.043);
    box(s*1.07,1.533,.194,.141,2.73,.056,tan,.018);
    for(const y of [.23,2.78])box(s*1.073,y,0,.34,.226,.443,oak,.031);
    for(const y of [.662,2.15])cyl(s*.909,y,.136,.043,.256,brass,8);
    hinge(s*.927,.119,s,()=>{
     const x=s*.466;
     box(x,1.416,0,.929,2.578,.141,open?mulberry:'#976952',.038);
     box(x,.571,.067,.763,.664,.067,open?coral:'#c18d68',.034);
     box(x,.571,.11,.604,.507,.032,open?mulberry:'#aa7455',.015);
     box(x,1.863,.078,.775,1.33,.076,cream,.033);
     box(x,1.863,.108,.69,1.244,.061,open?'#9fdcd5':'#86aaa8',.019);
     for(const j of pair)group(x,1.87+j*.153,.148,0,0,-.52,()=>box(0,0,0,.63,j>0?.102:.05,.015,'#e1faf3'));
     box(x,1.928,.153,.714,.053,.039,cream);
     box(s*.13,1.089,.124,.107,.291,.046,cocoa,.022);
     ball(s*.13,1.16,.204,.081,.081,.074,gold)
    })
   }
   box(0,2.85,0,2.415,.263,.441,cocoa,.048);
   box(0,3.151,0,2.33,.514,.367,open?mulberry:plum,.063);
   for(let i=-4;i<=4;i++){
    const c=i%2?cream:open?coral:'#cca586';
    group(i*.277,2.943,.294,.293,0,0,()=>box(0,0,0,.282,.12,.826,c,.018));
    disc(i*.277,2.788,.667,.142,.106,c,12)
   }
   // Hanger crest and a brass lock on the double doors.
   disc(0,3.31,.23,.434,.132,cocoa);
   disc(0,3.31,.309,.384,.066,cream);
   pipe([[0,3.35,.368],[.073,3.412,.368],[.05,3.49,.368],[-.017,3.495,.368],[-.071,3.448,.368]],.027,mulberry);
   pipe([[0,3.35,.368],[.267,3.2,.368],[-.267,3.2,.368],[0,3.35,.368]],.029,mulberry);
   if(!open){
    pipe([[-.1,1.013,.238],[-.1,1.192,.238],[0,1.254,.238],[.1,1.192,.238],[.1,1.013,.238]],.036,plum);
    box(0,.981,.253,.354,.281,.114,brass,.033);disc(0,.998,.321,.046,.018,cocoa)
   }
   pot(1.203,.084,.319,.802,open)
  })
 }
 function lane(){
  const base='#d69768',pavers=['#edbb89','#f6ca96','#f1bf8a','#ffdaa7'];
  box(0,-.041,6.08,64,.117,2.326,base);
  for(let i=-16;i<=16;i++){
   for(let k=-1;k<=1;k++)box(i*1.04+(k===0?.52:0),.013,6.08+.654*k,1.022,.065,.635,pavers[Math.abs(i*17+k*7)%4],.033);
   for(let s of pair)box(1.04*i,.045,6.08+s*1.075,1.023,.109,.184,'#ffdfac',.021)
  }
  for(let j=0;j<3;j++)box(-1.681+j*.814,.041,4.482,.788,.104,1.167,pavers[j],.032);
  for(const s of pair){
   const x=s<0?-6.75:8.21;
   cyl(x,.114,4.631,.236,.269,deep);cyl(x,1.034,4.631,.087,1.886,deep);
   cyl(x,1.915,4.631,.272,.128,deep,8);cyl(x,2.235,4.631,.282,.534,'#ffdc8c',8,.206);
   for(let i=0;i<4;i++)rod([x+Math.cos(i*1.571)*.201,1.96,4.631+Math.sin(i*1.571)*.201],[x+Math.cos(i*1.571)*.275,2.507,4.631+Math.sin(i*1.571)*.275],.026,deep,6);
   cyl(x,2.611,4.631,.075,.255,deep,8,.417);ball(x,2.785,4.631,.101,.1,.1,gold)
  }
 }
 return {lane,portal}
}