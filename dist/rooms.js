'use strict';
// Shared scene palette and mesh primitives, in the laundry's floor coordinates.
function makeRooms({portal,box,ball,rod,around,group,cyl,disc,pipe,shadow,pot,towels,soap,windowFrame,basket3,customer,flower,bush,fence,plaque,lightBulb,wood,cream,pink,blue,tan,honey,gold,deep,dark,snow,shine,choose,rnd}){
 const T=Town,d=T.d,rose='#cc6773',birch='#f0b774',oak='#9c5943',plum='#844b61',sage='#59947e',navy='#436381',brass='#c4773c';
 const pair=[-1,1],pi=Math.PI,cos=Math.cos,sin=Math.sin;
 function island(bg){
  box(0,-.027,0,10.56,.205,7.93,oak,.063);
  for(let i=0;i<16;i++){
   const z=(i-7.5)*.49;
   box(0,.087,z,10.48,.079,.483,bg[i%bg.length],.012)
  }
  shadow(0,.002,0,7.6,5.9,.39)
 }
 function desk(x,z,w,h,c){
  around(x,0,z,0,()=>{
   box(0,h-.089,0,w,.178,1.3,birch,.053);box(0,h-.24,0,w-.19,.17,1.11,c,.047);
   for(const k of pair)for(const j of pair)box(k*(w/2-.17),h/2-.07,.456*j,.146,h-.14,.149,oak,.022);
   shadow(0,.014,0,w*.78,1.12,.4)
  })
 }
 function machineDesk(){
  desk(1.45,-2.902,3.49,1.19,sage);
  basket3(1.81,.02,-2.96,.98);
  around(1.12,1.19,-2.95,.09,()=>{
   box(0,.09,0,.81,.176,.58,oak,.05);
   box(0,.678,-.036,1.25,1.007,.81,'#ffcea0',.14);
   box(0,.71,.321,1.26,.963,.296,'#fff0c8',.109);
   box(0,.727,.476,1.052,.681,.047,'#614356',.022);
   box(0,.727,.502,.98,.606,.026,'#329998',.012);
   for(const j of pair){
    group(j*.161,.864,.53,0,0,-j*.41,()=>box(0,0,0,.13,.155,.035,cream,.015));
    disc(.08*j,.7,.561,.025,.014,oak)
   }
   ball(0,.716,.524,.222,.145,.027,cream);
   disc(0,.651,.568,.023,.013,rose);disc(.421,.319,.48,.041,.029,blue);
   box(0,.059,.689,1.042,.096,.354,'#f39584',.032);
   for(let i=0;i<9;i++)for(let k=0;k<3;k++)box((i-4)*.107,.12,.69+(k-1)*.093,.092,.04,.077,k===2&&i===8?honey:cream,.008);
   ball(.702,.06,.6,.103,.074,.135,cream)
  });
  pot(.12,1.19,-2.94,.74,true);
  cyl(2.42,1.29,-2.98,.24,.18,oak);cyl(2.42,1.814,-2.98,.046,1.061,brass);
  cyl(2.42,2.295,-2.98,.423,.531,honey,14,.214);cyl(2.42,2.04,-2.98,.426,.044,cream);
  ball(2.42,2,-2.98,.139,.102,.139,'#ffffdb');
  cyl(2.76,1.369,-2.56,.14,.35,pink);cyl(2.76,1.547,-2.56,.109,.01,dark);
  portal();
  miniIron(1.328,1.58,.17,.76)
 }
 function miniIron(x,y,z,s){
  around(x,y,z,-.3,()=>{
   box(0,.044*s,0,.64*s,.092*s,.396*s,navy,.033*s);
   box(.033*s,.157*s,0,.546*s,.186*s,.376*s,blue,.074*s);
   ball(-.212*s,.112*s,0,.185*s,.102*s,.184*s,blue);
   pipe([[-.122*s,.214*s,0],[-.083*s,.392*s,0],[.20*s,.392*s,0],[.227*s,.221*s,0]],.053*s,cream);
   disc(.057*s,.16*s,.193*s,.062*s,.032*s,pink);
  })
 }
 function walls(shop){
  const w=shop?plum:navy,c=shop?'#fff0d3':'#e2f5f3',m=shop?'#dc8283':'#68afbf';
  box(0,2.24,-3.795,10.51,4.49,.215,c);
  box(-5.14,2.24,0,.21,4.49,7.731,c);
  for(let i=0;i<21;i++)box(-4.93+i*.494,.643,-3.622,.467,1.287,.146,m,.014);
  for(let j=0;j<15;j++)box(-4.973,.643,-3.41+.493*j,.135,1.287,.458,m,.014);
  for(let y of [.065,1.253,4.45]){
   box(0,y,-3.76,10.6,.154,.432,w,.024);box(-5.09,y,0,.452,.154,7.851,w,.024)
  }
  for(let j of pair)box(j*5.107,2.26,-3.73,.239,4.588,.27,w);
  box(-5.118,2.26,3.732,.235,4.589,.249,w);
  around(-5.01,0,.18,pi/2,()=>{
   windowFrame(-1.515,2.689,.038,2.262,1.828,false,true);
   plaque(1.816,3.387,.113,2.441,.652,6,w);lightBulb(1.84,4.041,.361,.82)
  });
  for(let i=-4;i<=4;i++){
   let x=i*.919;
   rod([x,4.36,-3.39],[x,4.07,-3.11],.026,w);
   ball(x,4.031,-3.11,.099,.135,.098,i%2?cream:honey,7)
  }
  box(0,.013,2.37,3.062,.023,1.973,shop?'#f79b8d':'#68bac6',.011);
  for(let j of pair)for(let k=0;k<2;k++)box(j*(1.274+k*.107),.033,2.37,.035,.014,1.97,cream);
  pot(-4.282,0,2.836,1.523,true);pot(4.271,0,2.83,1.364,true);
 }
 function outfit(x,y,z,angle,c,style=0){
  around(x,y,z,angle,()=>{
   pipe([[-.452,-.451,0],[0,-.127,0],[.452,-.451,0],[-.452,-.451,0]],.026,oak);
   pipe([[0,-.188,0],[0,.038,0],[.102,.087,0],[.156,.011,0]],.024,brass);
   if(!c)return;
   box(0,-.88,0,.797,1.121,.235,c,.067);
   for(let side of pair)group(side*.488,-.597,0,0,0,side*.433,()=>box(0,0,0,.343,.53,.238,c,.042));
   box(0,-.34,.104,.343,.097,.084,cream,.035);
   if(style%2)for(let k=0;k<3;k++)box(0,-.84-k*.227,.12,.76,.06,.011,cream);
   else{for(let k=0;k<3;k++)disc(0,-.636-k*.21,.131,.032,.02,cream);box(.202,-.782,.126,.183,.206,.035,shine(c,.82),.016)}
  })
 }
 function boutique(){
  const n=d.shop;walls(true);
  if(!n){
   for(let i=0;i<6;i++){
    let x=i%2?-3.02:2.91,z=-2.67+Math.floor(i/2)*1.57;
    box(x,.477,z,1.371,.948,1.117,'#be835b',.048);box(x,.484,z,.167,.96,1.142,tan);
    if(i===0||i===3)box(x,1.321,z,1.113,.724,.966,'#e3aa68',.049)
   }
   windowFrame(1.139,2.551,-3.63,3.11,2.251,true,true);return
  }
  for(const j of pair){
   const x=-1.579+j*2.533;
   rod([x,.1,-2.81],[x,3.211,-2.81],.054,brass);
   ball(x,3.204,-2.81,.095,.104,.091,honey);
  }
  box(-1.579,.179,-2.81,5.49,.213,.937,oak,.038);
  rod([-4.11,3.118,-2.81],[.955,3.118,-2.81],.048,brass);
  const available=T.catalog.flatMap(([idx],i)=>Array(d.stock[i]||0).fill(garments[idx].color));
  for(let i=0;i<7;i++)outfit(-3.731+i*.71,3.09,-2.826,.94,available[[5,3,1,0,2,4,6][i]],i);
  for(let j=0;j<5;j++)towels(-3.5+j*.941,.295,-2.73,[pink,honey,blue][j%3],2+j%2);
  // Fitting booth, curtains, and a full-height mirror.
  around(3.03,0,-2.814,0,()=>{
   box(0,.13,0,2.819,.211,1.548,plum,.058);
   box(0,1.89,-.55,1.597,3.41,.151,oak,.073);box(0,1.89,-.448,1.369,3.194,.084,'#9cd6d2');
   for(let k=0;k<2;k++)group(0,2.077+k*.318,-.394,0,0,-.5,()=>box(0,0,0,1.4,.109,.025,'#fff8e2'));
   for(let j of pair)for(let i=0;i<4;i++)cyl(j*(1.344-.16*i),1.98,.221,.145,3.449,i%2?pink:rose,10,.118);
   box(0,3.743,.23,3.01,.196,.486,plum,.062);
   for(let i=-6;i<=6;i++)disc(i*.221,3.589,.448,.118,.101,i%2?cream:pink)
  });
  desk(-2.414,.631,3.153,1.256,plum);
  box(-2.414,.664,.631,2.996,1.041,1.162,rose,.038);plaque(-2.414,.722,1.252,1.51,.443,6,plum);
  box(-2.961,1.489,.624,.81,.423,.535,plum,.065);box(-2.961,1.535,.901,.612,.182,.038,'#91dbbd');
  towels(-1.52,1.26,.57,available[0]||cream,2);pot(-3.578,1.258,.619,.741,true);
  desk(2.495,.558,3.131,1.058,plum);
  for(let i=0;i<3;i++)towels(1.481+i*1.01,1.064,.572,available[i]||[blue,honey,pink][i],2+(i%2));
  if(n>=2){
   cyl(3.74,.125,-.783,.438,.18,oak);cyl(3.74,1.661,-.783,.064,3.19,brass);
   ball(3.74,3.382,-.783,.185,.235,.181,tan);outfit(3.74,3.163,-.783,-.453,available[0]||pink)
  }
  if(n>=3)around(-4.452,0,-1.645,pi/2,()=>{
   for(let i=0;i<3;i++){box(0,1.29+.734*i,0,2.601,.114,.83,birch);for(let k=-1;k<2;k++)towels(k*.817,1.36+.734*i,.008,[honey,blue,pink][i],3)}
  });
  if(T.stock()&&!T.left(d.nextSale||0))customer(-2.277,2.652,false)
 }

 function ironing(){
  walls(false);
  windowFrame(2.122,2.65,-3.639,3.719,2.151,false,true);
  for(let i=0;i<3;i++){
   box(-2.264,1.121+.96*i,-3.111,4.27,.142,.923,birch,.037);
   for(let k=0;k<4;k++)towels(-3.776+k*.989,1.205+.96*i,-3.08,[blue,pink,honey,'#9bbbe3'][(i+k)%4],3+k%3)
  }
  desk(-2.4,.48,2.994,1.21,navy);
  basket3(-2.92,1.224,.477,1.21,true);
  soap(-1.78,1.212,.286,blue,1.337);soap(-1.496,1.212,.661,pink);
  for(let j of pair)for(let side of pair)rod([2.383+j*1.22,.031,.33+side*.451],[2.383-j*1.22,1.27,.33+side*.451],.062,navy);
  box(2.27,1.299,.33,3.127,.214,1.523,'#719ab8',.091);
  cyl(.753,1.305,.33,.744,.204,'#719ab8',24);
  for(let i=0;i<12;i++)box(.594+i*.26,1.402,.33,.087,.014,1.444,'#a8d7e5');
  const next=d.iron||Orders.queue()[0];
  const c=next?garments[next.idx].color:cream;
  box(1.728,1.447,.357,.98,.067,1.622,c,.027);box(1.728,1.138,1.17,.98,.68,.061,c,.03);
  miniIron(3.203,1.417,.253,1.71);
  pipe([[3.703,1.69,.297],[4.014,1.93,.12],[4.149,1.301,-.22],[4.173,.592,-.319],[4.516,.046,-.895]],.021,dark);
  desk(2.131,-2.956,3.75,1.131,navy);towels(1.49,1.145,-2.828,pink);pot(3.33,1.139,-2.946,1.197,true);
  customer(-2.244,2.58)
 }
 function blossom(x,y,z,k,size){
  const c=T.flora[k][5],r=size*(k===2?.175:.14);
  cyl(x,y+size*.5,z,.023,size,sage,6);
  for(let j of pair)group(x+j*.097,y+size*.411,z,0,0,j*.54,()=>ball(0,0,0,.143,.066,.071,'#71ad45',7));
  if(k===3){for(let i=0;i<5;i++)ball(x+.026*sin(i),y+size-.21+.091*i,z,.109-i*.011,.104,.116-i*.011,c,7);return}
  group(x,y+size,z,-.642,.42,0,()=>{
   for(let j=0;j<6;j++)ball(cos(pi*j/3)*r,sin(pi*j/3)*r,.012,r*.72,r*.72,r*.54,c,7);
   ball(0,0,.08,r*.8,r*.8,.074,k===2?oak:gold,8)
  })
 }
 function flowerStand(){
  around(-2.34,0,4.01,.29,()=>{
   box(0,-.118,0,2.46,.232,1.34,oak,.065);
   for(let i=-3;i<=3;i++)box(i*.341,.005,0,.334,.081,1.292,tan,.017);
   for(let j of pair)for(let k of pair)box(.84*j,.375,.358*k,.126,.713,.121,wood);
   box(0,.69,0,2.161,.144,1.048,birch,.046);
   box(0,.421,.439,1.98,.458,.101,sage,.034);
   for(let i=-1;i<=1;i++)disc(i*.326,.427,.518,.107,.052,i?cream:honey,12);
   basket3(.305,.779,.021,1.171,false);
   const bundles=T.flora.flatMap((_,i)=>Array(Math.min(6,d.crate[i]||0)).fill(i)).slice(0,6);
   for(let i=0;i<bundles.length;i++)blossom(-.094+.391*(i%3),1.17,(i<3?.147:-.133),bundles[i],i<3?.43:.716);
   cyl(-.712,.953,-.072,.174,.394,sage,9,.137);
   blossom(-.712,1.069,-.072,1,.589);
   box(-.684,.81,.285,.42,.069,.231,oak,.023);
   group(-.68,.947,.293,-.239,0,0,()=>{box(0,0,0,.417,.292,.063,cream,.021);disc(0,0,.043,.099,.038,honey,12)})
  })
 }
 function yard(){
  const n=d.garden;
  if(n)flowerStand();
  fence(-5.101,.01,-3.71,9,0);
  for(let j of pair)fence(5.063*j,0,-3.7,6,-pi/2);
  for(let i=0;i<10;i++){
   const z=-3.24+.715*i;
   around(.1*sin(i),.015,z,.055*cos(i),()=>box(0,0,0,1.717,.081,.631,n?'#f8daa4':'#ac9673',.041))
  }
  for(let i=0;i<6;i++){
   const [x,z]=T.plots[i],open=i<2*n,p=d.plots[i],stage=T.plantStage(p);
   around(x,.013,z,open?0:sin(i+1)*.055,()=>{
    box(0,.131,0,2.682,.212,1.422,open?p?.water?'#714035':'#955036':'#8c8053',.043);
    for(const j of pair){
     box(j*1.339,.195,0,.101,.355,1.509,open?birch:wood,.024);
     group(0,.218,j*.702,0,0,open?0:j*.115,()=>box(0,0,0,2.771,.346,.115,open?tan:wood,.022))
    }
    for(let a=-1;a<=1;a++)for(let b of pair){
     const u=a*.768+.09*b,v=b*.292;
     if(!open){
      for(let j=-1;j<=1;j++)group(u,.415,v,0,0,j*.44,()=>ball(j*.09,.065,.016,.089,.337+rnd()*.268,.097,choose(['#999443','#827332','#bc9a42']),7))
     }else if(stage===3)blossom(u,.226,v,p.kind,.792+.214*cos(a+b)+.197*(p.kind===2));
     else if(p)for(let j of pair)group(u+j*.093,.32,v,0,0,j*.916,()=>ball(0,.084,0,.099,.142*stage,.081,sage,7));
     else cyl(u,.242,v,.184,.015,'#724331',10)
    }
    if(!open)group(0,.77,0,0,.372,-.089,()=>box(0,0,0,2.415,.109,.228,wood));
    else{
     const sx=x<0?1.08:-1.08;
     box(sx,.589,.703,.075,.819,.081,oak);
     box(sx,.913,.72,.47,.361,.108,cream,.025);
     disc(sx,.917,.8,.125,.06,p?T.flora[p.kind][5]:sage)
    }
   })
  }
  for(let j of pair)for(let i=0;i<6;i++)bush(4.578*j,.018,i*1.038-2.78,.42+rnd()*.146,!!n);
  if(n>=2){
   for(let j of pair){
    box(j*1.056,1.492,-3.385,.174,3.152,.174,cream);
    for(let k=0;k<9;k++)ball(j*(1.067+.09*cos(k)),k*.327+.27,-3.312,.144,.163,.144,sage,7)
   }
   for(let i=-2;i<=2;i++)box(i*.546,3.277,-3.341,.134,.137,.971,birch);
   box(0,3.131,-3.299,2.87,.193,.241,cream);
   for(let i=-5;i<=5;i++)ball(i*.243,3.252+.095*cos(i),-3.076,.182,.177,.177,i%2?pink:cream,8)
  }
  if(n===3)for(let side of pair){
   rod([4.81*side,0,2.949],[4.81*side,2.746,2.949],.054,wood);
   for(let i=0;i<11;i++){
    let point=t=>[side*(1.089+.372*t),3.111-.037*t-.566*sin(t*.314),-3.243+.622*t];
    rod(point(i),point(i+1),.018,dark);const [x,y,z]=point(i);ball(x,y-.092,z,.117,.132,.116,i%2?honey:cream,8)
   }
  }
 }
 function draw(){
  const z=d.zone;
  island(z==='garden'?[d.garden?'#9eca65':'#b4a659']:z==='shop'?['#eaa778','#f6b887','#f2b180']:['#ccaa8c','#ddb998']);
  around(0,.127,0,0,()=>{if(z==='garden')yard();else if(z==='shop')boutique();else ironing()})
 }
 return {draw,machineDesk}
}
