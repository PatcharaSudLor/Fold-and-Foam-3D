'use strict';
const $ = id=>document.getElementById(id);
const range = (n, fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg = (body,view='0 0 100 100',cl='')=>'<svg class="'+cl+'" aria-hidden="true" viewBox="'+view+'" fill="none" stroke="#724630" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const grad=(id,a,b,x=0)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const ellipse=(x,y,rx,ry,color,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${stroke}"/>`;
const path=(d,fill='none',s='')=>`<path d="${d}" fill="${fill}" ${s}/>`;
const rect=(x,y,w,h,r,c,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${s}/>`;
const starShape='M50 6Q55 6 59 16L68 34L89 37Q102 39 92 50L77 65L80 85Q82 98 70 92L50 82L30 92Q18 98 20 85L23 65L8 50Q-2 39 11 37L32 34L41 16Q45 6 50 6Z';
const sparkle='M0 -14Q1 -2 11 0Q1 2 0 14Q-1 2 -11 0Q-1 -2 0 -14Z';
const shine=(x,y,z=1,col='#fffde6')=>`<g transform="translate(${x} ${y})scale(${z})" stroke="none">${path(sparkle,col)}</g>`;
const cat=`<path d="M12 51Q10 30 15 16Q19 10 40 26Q51 23 61 26Q80 11 85 16Q89 21 87 49C105 91 -4 93 12 51Z" fill="url(#ivory)" stroke-width="4.2"/>
<path d="M18 38L20 23L32 31M69 31L80 23L82 39" fill="#ffa69b" stroke="none"/>
<path d="M40 28L43 38Q46 41 47 27M51 27L54 39Q57 40 59 28" fill="#f6ad61" stroke="none"/>
${ellipse(32,52,3.7,4.7,'#5c3929')}${ellipse(68,52,3.7,4.7,'#5c3929')}${ellipse(24,61,7.4,4.2,'#ffafa0')}${ellipse(76,61,7.4,4.2,'#ffafa0')}
<path d="M42 59Q46 64 50 58Q54 64 58 59M48 56L52 56L50 58Z" stroke-width="2.7"/>
<path d="M8 54L2 52M9 61L3 63M91 54L98 52M91 61L97 63"/>`;
const basket=`<path d="M10 45L18 81Q20 90 29 90H72Q80 89 82 81L90 45Z" fill="url(#teal)" stroke-width="4"/><path d="M28 60L31 76M43 60L44 76M57 60L56 76M72 60L69 76" stroke="#277d7a" stroke-width="6"/>
${rect(5,37,90,16,7,'#86e0cb','stroke-width="4"')}<path d="M14 42H80" stroke="#dcfff6"/>`;
const bubble=(x,y,r)=>`<g transform="translate(${x} ${y})scale(${r/10})" stroke-width="1.4">${ellipse(0,0,10,10,'url(#bubble)','#679599')}<path d="M-6 -2Q-5 -6 0 -6" stroke="#fff" stroke-width="3"/>${ellipse(5,4,2,1.5,'white')}</g>`;
const ico={
 logo:`<g transform="translate(8 0)scale(.84)">${cat}</g><g transform="translate(5 26)scale(.9 .78)">${basket}</g><g fill="#fff9eb">${ellipse(29,62,8,6,'#fff9eb','#724630')}${ellipse(71,62,8,6,'#fff9eb','#724630')}</g>${bubble(7,24,6)}${bubble(89,8,7)}${bubble(94,32,4)}`,
 basket:`<path d="M14 44Q10 25 21 24L48 17Q60 16 63 27L67 45" fill="#ff9584"/><path d="M45 41Q40 24 56 23Q72 12 82 26L86 43" fill="#ffda73"/>${basket}`,
 wash:`${rect(14,7,72,85,10,'url(#ivory)','stroke-width="5"')}<path d="M15 29H85M24 19H40" stroke-width="4"/>${ellipse(72,18,5,5,'#fc897c')}${ellipse(57,18,5,5,'#57bea9')}${ellipse(50,59,24,24,'#8bdbd8','#694432')}${ellipse(50,59,17,17,'#4989b3','#694432')}<path d="M34 59Q40 53 50 59T66 59A16 16 0 0 1 34 59" fill="#c3f7ee" stroke="none"/>`,
 shirt:`<path d="M36 13Q50 27 64 13L79 18L96 35L80 54L72 48V86Q50 91 28 86V48L20 54L4 35L21 18Z" fill="url(#sun)" stroke-width="5"/><path d="M34 16Q49 42 66 16M30 78H70" stroke="#be722b" stroke-width="4"/>${shine(49,52,1)}`,
 pack:`<path d="M10 28L47 9L90 25L90 73L52 93L10 73Z" fill="#dc9154" stroke-width="5"/><path d="M10 28L52 45L90 25L47 9Z" fill="#ffde93"/><path d="M52 45V91L10 73V28Z" fill="#ffc371"/><path d="M28 19L66 38V55L76 50V33L40 13Z" fill="#fd947b"/><path d="M20 60L35 66" stroke="#fff8df" stroke-width="6"/>`,
 coin:`${ellipse(50,53,44,44,'#e59119','#a65727')}${ellipse(50,48,43,43,'url(#gold)','#a65727')}${ellipse(50,48,32,32,'#ffb826','#e08a17')}<g transform="translate(22 19)scale(.56)" stroke="#e29315" stroke-width="6">${path(starShape,'#fff485')}</g><path d="M17 33Q22 20 40 15" stroke="#fffbd2" stroke-width="6"/>`,
 star:path(starShape,'url(#gold)','stroke="#cb7915" stroke-width="5"')+'<path d="M17 45L34 43L40 31" stroke="white" stroke-width="4"/>',
 empty:path(starShape,'#e6d5bb','stroke="#c3a686" stroke-width="5"'),
 shop:`${rect(14,28,72,60,5,'#ffdea0','stroke-width="4"')}${rect(23,51,23,36,3,'#87b7b2')}${rect(54,53,23,20,3,'#a6e7ea')}<path d="M50 77H80" stroke-width="5"/><path d="M6 31L16 11H84L94 31V39Q85 53 76 39Q67 53 58 39Q50 53 42 39Q33 53 24 39Q15 53 6 39Z" fill="#ff8874" stroke-width="4"/><path d="M24 38V31L29 13H43L42 31V38Q33 51 24 38M58 38V31L57 13H71L76 31V38Q67 51 58 38" fill="#fff8dd" stroke="none"/><path d="M8 31H92" stroke-width="2"/>`,
 book:`<path d="M5 22L46 23L50 29L55 23L95 22V83L59 85Q49 95 41 85L5 83Z" fill="#58bfad" stroke-width="4"/><path d="M12 14Q34 9 50 23Q65 9 88 14V73Q65 70 50 81Q32 71 12 73Z" fill="#fff8e2" stroke-width="4"/><path d="M50 23V79M21 32L40 35M21 43L37 46M21 54L37 57" stroke-width="4"/><g transform="translate(54 27)scale(.3)">${path(starShape,'#ffa24e','stroke-width="6"')}</g><path d="M65 65V87L71 82L77 86V63" fill="#ff897d"/>`,
 bulb:`<path d="M35 68C33 57 22 55 22 39A28 28 0 1 1 78 39C78 54 66 58 65 68Z" fill="url(#gold)" stroke-width="5"/><path d="M44 65L40 42L50 48L60 42L56 65M38 78H62M44 88H56" stroke-width="6"/><path d="M33 37Q34 26 46 24" stroke="#fffbe4" stroke-width="7"/>`,
};
const lines={play:'M35 21L78 50L35 79Z',undo:'M36 20L12 44L36 66M14 44H59C93 44 92 83 65 83H51',reset:'M17 45A34 34 0 1 1 23 71M16 18V46H42',sound:'M12 37H29L50 18V82L29 63H12ZM65 35Q80 50 65 65M78 20Q105 50 78 80',mute:'M12 37H29L50 18V82L29 63H12ZM67 37L90 63M90 37L67 63',expand:'M15 38V16H37M63 16H85V38M85 62V84H63M37 84H15V62',close:'M23 23L77 77M77 23L23 77',check:'M14 48L41 75L85 26',lock:'M30 45V33A20 20 0 1 1 70 33V45M22 45H78V85H22ZM50 61V69',info:'M50 42V72M50 25V26M50 9A41 41 0 1 1 49 9Z'};
const icon=(id,cl='')=>svg(ico[id]||`<path d="${lines[id]}" stroke="currentColor" stroke-width="9" fill="${id==='play'?'currentColor':'none'}"/>`,'0 0 100 100',cl||id);
function person(n){
 const skin=['#ffdbb0','#eeba8c','#f7c49e','#ffdfc1'][n%4], hair=['#74412b','#40332d','#a74d33','#583e45'][n%4];
 return svg(`<defs><clipPath id="head${n}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
 <g clip-path="url(#head${n})" stroke-width="2.5">${ellipse(50,50,49,49,['#ffca9e','#ace0cf','#f8c3bf','#b4ddec'][n%4])}
 ${n%2?'':ellipse(50,58,36,42,hair,'#613d33')}${n%4===0?ellipse(67,16,16,14,hair,'#613d33'):''}
 <path d="M14 106Q17 77 50 77T86 106" fill="${['#e87b65','#619fbd','#7dba96','#daaf49'][n%4]}"/>
 <path d="M37 76Q50 99 63 76" fill="${skin}"/>${ellipse(20,56,7,8,skin,'#613d33')}${ellipse(80,56,7,8,skin,'#613d33')}
 <path d="M20 46Q20 17 50 17T80 46V56C80 87 20 87 20 56Z" fill="${skin}"/>
 <path d="${n%2?'M18 53Q6 31 22 22Q24 7 49 11Q64 4 70 16Q93 18 81 53L68 34Q48 45 34 37L36 31Q24 45 18 53Z':'M18 52Q11 12 48 14Q85 11 82 51Q67 46 58 30L59 42Q44 40 40 32Q32 45 18 52Z'}" fill="${hair}"/>
 <path d="M26 29Q31 22 43 21" stroke="#ffffff50" stroke-width="5"/>
 ${ellipse(37,54,2.6,3.6,'#513024')}${ellipse(63,54,2.6,3.6,'#513024')}${ellipse(30,62,6,3,'#f69d82')}${ellipse(70,62,6,3,'#f69d82')}
 <path d="M45 63Q50 68 55 63"/>${n%4===0?'<path d="M72 24L80 29M69 29L77 34" stroke="#ffcf60" stroke-width="3"/>':''}</g>`);
}
function decoration(){
 const plant=svg(`<defs>${grad('pot','#ffffe6','#f3b478')}${grad('leaf','#abdc70','#438754',1)}${grad('leaf2','#83bb59','#2f7251',1)}</defs>
 ${ellipse(154,80,82,80,'url(#pot)','#985c38')}${ellipse(154,75,70,68,'#80513a','#fff1c7')}
 ${range(15,i=>`<g transform="translate(154 78)rotate(${i*137})scale(${1.08-i*.043})">
 <path d="M0 0Q-66 -56 -9 -133Q50 -62 0 0" fill="url(#leaf${i%2?'2':''})" stroke="#416d39" stroke-width="1.4"/>
 <path d="M0 -4Q-10 -57 -9 -112M-6 -43L9 -63M-8 -67L-22 -85M-9 -80L3 -95" stroke="#e5ee9b" stroke-width="2.5" opacity=".55"/>
 </g>`)}`,'0 -68 310 300','plant');
 const towels=['#ed8679','#8dbde9','#75cdb8','#ffcb70'];
 const stack=svg(`<defs>${grad('weave','#ffcf89','#cb783c')}${grad('rim','#ffe0a1','#df914e')}${towels.map((c,i)=>grad('tw'+i,'#fff9e2',c)).join('')}</defs>
 <rect x="9" y="14" width="308" height="244" rx="57" fill="url(#weave)" stroke="#a66034" stroke-width="5"/>
 ${rect(20,21,281,210,49,'#ab6034')}
 ${range(4,i=>`<g transform="translate(${29+i%2*6} ${29+46*i})rotate(${[2,-2,3,-1][i]} 125 28)">
 ${rect(0,3,256,77,26,towels[i],'stroke="#825137" stroke-width="3"')}${rect(2,4,252,53,23,'url(#tw'+i+')','stroke="none" opacity=".78"')}
 <path d="M16 46Q30 34 111 40T243 36" opacity=".23" stroke-width="4"/><path d="M40 6V60M50 6V60M213 6V60" stroke="#fff5dd" stroke-width="5" opacity=".75"/>
 <path d="M12 30Q19 8 69 12" stroke="#fffdfa" stroke-width="6" opacity=".6"/></g>`)}
 ${rect(15,17,294,216,48,'none','stroke="#8f512e" stroke-width="28"')}${rect(15,17,294,216,48,'none','stroke="url(#rim)" stroke-width="23"')}${rect(15,17,294,216,48,'none','stroke="#b46934" stroke-width="22" stroke-dasharray="2 17" opacity=".55"')}
 ${rect(15,12,294,216,48,'none','stroke="#ffe6ae" stroke-width="6" opacity=".72"')}`,'-5 -8 335 276','towels');
 const peg=(name,col)=>svg(`<path d="M9 3H34L39 58L34 95H9L5 58Z" fill="${col}" stroke="#9a5938" stroke-width="2"/><path d="M15 7V88" opacity=".6" stroke="white" stroke-width="5"/><path d="M7 48H36M7 54H36M7 60H36" stroke="#795c50" stroke-width="6"/><path d="M7 47H36M7 53H36M7 59H36" stroke="#efe3c5" stroke-width="3"/>`,'0 0 45 100',name);
 $('decor').innerHTML=`<svg width="0" height="0"><defs>
 ${grad('ivory','#ffffff','#fff2d3')}${grad('teal','#96f0db','#43afaa')}${grad('sun','#fff099','#ffb849')}${grad('gold','#fff58b','#ffaf10')}${grad('bubble','#9be4ed','#fffbe1',1)}
 </defs></svg><div class="drape"></div>${plant}${stack}${peg('peg1','#ee8c74')}${peg('peg2','#ffcd77')}
 ${svg(shine(30,30,.96)+shine(54,51,.55)+bubble(60,18,10),'0 0 100 100','decorSpark')}
 ${svg(bubble(34,24,13)+bubble(67,59,20)+shine(16,71,.7),'0 0 100 100','decorBubbles')}`;
 $('brand').innerHTML=icon('logo')+'<b>Fold <em>&amp;</em> Foam</b>';
 $('patch').innerHTML=svg(cat);
}
function wood(){
 let c=$('wood'), d=Math.min(devicePixelRatio,1.5),w=innerWidth,h=innerHeight;
 c.width=w*d;c.height=h*d;let a=c.getContext('2d');a.scale(d,d);
 let state=151;
 const rand=()=>((state=state*16807%2147483647)/2147483647);
 const bh=Math.max(100,Math.min(178,h*.175));
 for(let y=-bh*.46;y<h;y+=bh){
  let g=a.createLinearGradient(0,y,0,y+bh);
  g.addColorStop(0,'#f0b779');g.addColorStop(.06,'#f7c68c');g.addColorStop(.58,rand()>.5?'#f5c38b':'#f3be81');g.addColorStop(.97,'#eeb175');g.addColorStop(1,'#dc945b');
  a.fillStyle=g;a.fillRect(0,y,w,bh+1);
  for(let i=0;i<58;i++){
   let px=rand()*w-230,py=y+rand()*bh,ww=60+rand()*580,s=rand()*10;
   a.beginPath();a.moveTo(px,py);a.bezierCurveTo(px+ww*.2,py+s,px+ww*.55,py-s,px+ww,py+rand()*3);a.lineWidth=rand()*3.4+.4;a.lineCap='round';
   a.strokeStyle=rand()>.47?'#bd65261a':'#fff0b82c';a.stroke();
  }
  for(let i=0;i<3;i++){
   let x=rand()*w,yy=y+18+rand()*(bh-36);
   for(let j=0;j<3;j++){a.strokeStyle='#bd6d3027';a.beginPath();a.ellipse(x,yy,8+j*18,2+j*4,0,0,Math.PI*2);a.stroke();}
  }
  a.fillStyle='#c6814a';a.fillRect(0,y,w,2);a.fillStyle='#ffe6b0';a.fillRect(0,y+2,w,2);
 }
 let l=a.createLinearGradient(0,0,w,h);l.addColorStop(0,'#fff4d76b');l.addColorStop(.5,'#ffefd80d');l.addColorStop(1,'#a44f1a18');a.fillStyle=l;a.fillRect(0,0,w,h);
 for(let i=0;i<w*h/22;i++){a.fillStyle=rand()<.5?'#fef5ca42':'#7f4b241b';a.fillRect(rand()*w,rand()*h,1.4,1);}
}
