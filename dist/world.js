'use strict';
// The entire shop is built in local world units. One unit is about a metre.
// All geometry, the sign textures and the depth map are generated on the device.
const Studio=(()=>{
 const tau=Math.PI*2, cos=Math.cos,sin=Math.sin,abs=Math.abs;
 let seed=48;
 const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
 const choose=a=>a[Math.floor(rnd()*a.length)];
 const add=(p,q)=>p.map((v,i)=>v+q[i]),mul=(p,s)=>p.map(v=>v*s);
 const unit=p=>mul(p,1/(Math.hypot(...p)||1));
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
 const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
 const white=[1,1,1],X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0];
 const colors=new Map();
 function rgb(v){
  if(Array.isArray(v))return v;
  if(!colors.has(v))colors.set(v,[16,8,0].map(i=>((parseInt(v.replace('#',''),16)>>i)&255)/255));
  return colors.get(v)
 }
 const shine=(c,f)=>mul(rgb(c),f);
 let tr=[...X,...Y,...Z,...O],anim=0;
 const vec=([a,b,c])=>[tr[0]*a+tr[3]*b+tr[6]*c,tr[1]*a+tr[4]*b+tr[7]*c,tr[2]*a+tr[5]*b+tr[8]*c];
 const pos=p=>{let v=vec(p);return [v[0]+tr[9],v[1]+tr[10],v[2]+tr[11]]};
 function group(x,y,z,rx,ry,rz,build){
  const t=tr,A=sin(rx),B=cos(rx),C=sin(ry),D=cos(ry),E=sin(rz),F=cos(rz);
  tr=[...vec([D*F+C*A*E,B*E,-C*F+D*A*E]),...vec([-E*D+C*A*F,B*F,C*E+D*A*F]),...vec([B*C,-A,B*D]),...pos([x,y,z])];
  build();tr=t
 }
 const around=(x,y,z,r,fn)=>group(x,y,z,0,r,0,fn);
 function moving(m,fn){let a=anim;anim=m;fn();anim=a}
 let data=new Float32Array(500000),cursor=0,shades=[],vertexCount=0;
 function vertex(p,n,c,u=-1,v=-1){
  if(cursor+12>data.length){let d=new Float32Array(data.length*2);d.set(data);data=d}
  const a=p[0],b=p[1],d=p[2],e=n[0],f=n[1],g=n[2];
  data[cursor++]=tr[0]*a+tr[3]*b+tr[6]*d+tr[9];
  data[cursor++]=tr[1]*a+tr[4]*b+tr[7]*d+tr[10];
  data[cursor++]=tr[2]*a+tr[5]*b+tr[8]*d+tr[11];
  data[cursor++]=tr[0]*e+tr[3]*f+tr[6]*g;
  data[cursor++]=tr[1]*e+tr[4]*f+tr[7]*g;
  data[cursor++]=tr[2]*e+tr[5]*f+tr[8]*g;
  data[cursor++]=c[0];data[cursor++]=c[1];data[cursor++]=c[2];
  data[cursor++]=u;data[cursor++]=v;data[cursor++]=anim
 }
 function quad(a,b,c,d,n,col){
  col=rgb(col);vertex(a,n,col);vertex(b,n,col);vertex(c,n,col);vertex(a,n,col);vertex(c,n,col);vertex(d,n,col)
 }
 function face(a,b,c,col,n=unit(cross(add(b,mul(a,-1)),add(c,mul(a,-1))))){
  col=rgb(col);vertex(a,n,col);vertex(b,n,col);vertex(c,n,col)
 }
 const sides=[[-1,-1],[1,-1],[1,1],[-1,1]];
 // A small chamfer catches light on edges. Avoid tessellating flat panels.
 function box(x,y,z,w,h,d,col,r=0){
  const s=[w/2,h/2,d/2],o=[x,y,z];r=Math.max(0,Math.min(r,...s)*.985);
  col=rgb(col);
  for(let i=0;i<3;i++){
   let j=(i+1)%3,k=(i+2)%3;
   for(let dir of [-1,1]){
    let n=[0,0,0];n[i]=dir;
    let vs=sides.map(([a,b])=>{let p=o.slice();p[i]+=dir*s[i];p[j]+=a*(s[j]-r);p[k]+=b*(s[k]-r);return p});
    quad(...vs,n,col);
    if(r)for(let side of [-1,1]){
     let p=o.slice();p[i]+=dir*s[i];p[j]+=side*(s[j]-r);p[k]-=s[k]-r;
     let q=p.slice();q[i]-=dir*r;q[j]+=side*r;
     let v=q.slice(),u=p.slice();v[k]+=2*(s[k]-r);u[k]=v[k];
     let norm=n.slice();norm[j]=side;quad(p,q,v,u,unit(norm),col)
    }
   }
  }
  if(r)for(let a of [-1,1])for(let b of [-1,1])for(let c of [-1,1]){
   const dir=[a,b,c],p=o.map((v,i)=>v+dir[i]*(s[i]-r));
   face(...dir.map((v,i)=>{let q=p.slice();q[i]+=v*r;return q}),col,unit(dir))
  }
 }
 const sph=new Map();
 function ball(x,y,z,w,h,d,col,seg=10){
  if(seg>=9&&Math.max(w,h,d)<.112)seg=7;
  if(!sph.has(seg)){
   let rings=Math.ceil(seg*.63),v=[];
   const point=(i,j)=>{let a=tau*i/seg,b=Math.PI*(j/rings-.5);return [cos(a)*cos(b),sin(b),sin(a)*cos(b)]};
   for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
    let a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),e=point(i,j+1);
    if(j)v.push(a,b,c);if(j<rings-1)v.push(a,c,e)
   }
   sph.set(seg,v)
  }
  col=rgb(col);
  for(let n of sph.get(seg))vertex([x+n[0]*w,y+n[1]*h,z+n[2]*d],n,col)
 }
 function rod(a,b,r,col,seg=10,r2=r){
  let n=unit(add(b,mul(a,-1))),u=unit(cross(abs(n[1])>.95?Z:Y,n)),v=cross(n,u);
  const dir=i=>add(mul(u,cos(i*tau/seg)),mul(v,sin(i*tau/seg)));
  col=rgb(col);
  for(let i=0;i<seg;i++){
   let e=dir(i),f=dir(i+1),p=add(a,mul(e,r)),q=add(a,mul(f,r)),s=add(b,mul(e,r2)),t=add(b,mul(f,r2));
   vertex(p,e,col);vertex(q,f,col);vertex(t,f,col);vertex(t,f,col);vertex(s,e,col);vertex(p,e,col);
   face(a,p,q,col,mul(n,-1));face(b,s,t,col,n)
  }
 }
 const cyl=(x,y,z,r,h,col,n=14,r2=r)=>rod([x,y-h/2,z],[x,y+h/2,z],r,col,n,r2);
 const disc=(x,y,z,r,h,col,n=24)=>rod([x,y,z-h/2],[x,y,z+h/2],r,col,n);
 function pipe(pts,r,c,seg=7){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,seg)}
 function shadow(x,y,z,w,h,a=.34){
  let p=tr;shades.push(()=>{tr=p;for(const i of [0,1,2,0,2,3]){const [u,v]=sides[i];vertex([x+u*w,y+.008,z+v*h],Y,[.24,.11,.07],u,v)}})
  let emit=shades.pop();shades.push(()=>{anim=-a;emit();anim=0})
 }
 function sticker(x,y,z,w,h,k){
  for(const i of [0,1,2,0,2,3]){const [u,v]=sides[i];vertex([x+u*w/2,y+v*h/2,z],Z,white,(u+1)/2,(k+(1-v)*.5)/8)}
 }
 function atlas(){
  let c=document.createElement('canvas');c.width=1024;c.height=2048;
  const p=c.getContext('2d');p.textAlign='center';p.textBaseline='middle';p.lineJoin='round';
  const labels=['LAUNDRY','OPEN','CLOSED','Fold & Foam','WASH','FOAM','F & F','SOAP'];
  labels.forEach((l,i)=>{
   p.font='900 '+[169,200,197,147,196,188,183,195][i]+'px "Trebuchet MS", Arial, sans-serif';
   p.lineWidth=12;p.strokeStyle=i===0?'#694331':'#68402d';p.fillStyle=i===5?'#389f99':'#fff3ce';
   p.strokeText(l,510,137+256*i,972);p.fillText(l,510,133+256*i,972)
  });return c
 }
 const sun=unit([-.54,1,.72]);
 const basis=(a,e)=>[[cos(a),0,-sin(a)],[-sin(a)*sin(e),cos(e),-cos(a)*sin(e)],[sin(a)*cos(e),sin(e),cos(a)*cos(e)]];
 const axes=basis(Math.atan2(sun[0],sun[2]),Math.asin(sun[1]));
 const vert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pt;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 albedo;
 layout(location=3) in vec3 uvMotion;
 uniform mat3 camera,light;
 uniform vec3 target;
 uniform vec2 scale,offset;
 uniform float secs,enter,wash,unpack;
 uniform int pass;
 out vec3 base,n,world,shadowCoord;
 out vec2 uv;
 out float ao;
 void main(){
   vec3 p=pt;
   float m=uvMotion.z;
   if(m==1.){p.z+=.055*sin(2.4*secs+pt.x*2.)*max(0.,2.22-p.y);}
   if(m==2.){p.x+=enter*2.8;p.z+=enter*1.4;p.y+=.025*sin(secs*2.)+.06*abs(sin(enter*16.));}
   if(m==3.){p.y+=.025*sin(secs*2.8);}
   if(m==4.){p.y+=wash*.027*sin(secs*25.);p.x+=wash*.022*cos(secs*20.);}
   if(m==8.||m==9.){
     vec2 dir=pt.xy-vec2(m==8.?-3.35:-1.174,1.094);
     float angle=3.7*secs*wash;
     p.xy=pt.xy-dir+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*dir;
     p.y+=wash*.027*sin(secs*25.);p.x+=wash*.022*cos(secs*20.);
    }
    if(m==5.){p.x+=.075*sin(secs*2.4)*max(0.,p.y-.26);}
   if(m==6.){p.y+=.08*sin(secs*1.7+pt.x);p.x+=sin(secs*.8)*.08;}
   if(m==7.)p.z-=1.53*unpack;
   vec3 sunpos=light*p;
   vec3 sh=vec3(sunpos.xy/10.,-sunpos.z/24.);
   vec3 delta=camera*(p-target);
   gl_Position=pass==0?vec4(sh,1.):vec4(delta.xy*scale+offset,-delta.z/60.,1.);
   shadowCoord=sh*.5+.5;
   world=p;n=normal;base=albedo;uv=uvMotion.xy;ao=m;
 }`;
 const frag=`#version 300 es
 precision highp float;
 in vec3 base,n,world,shadowCoord;
 in float ao;
 in vec2 uv;
 uniform highp sampler2DShadow shadeTex;
 uniform sampler2D signTex;
 uniform vec3 sunDir,eye;
 uniform float evening;
 out vec4 color;
 const vec2 turns[8]=vec2[](vec2(1.,0.),vec2(-.7,.75),vec2(0.,-1.),vec2(.72,.72),vec2(-1.,0.),vec2(-.71,-.72),vec2(0.,1.),vec2(.71,-.71));
 float shade(float nd){
  vec3 q=shadowCoord;
  if(any(greaterThan(abs(q.xy-.5),vec2(.494))))return 1.;
  q.z-=.00053+.00063*(1.-max(0.,nd));
  float s=texture(shadeTex,q)*2.;
  for(int i=0;i<8;i++){
    s+=texture(shadeTex,q+vec3(turns[i]*(i%2==0?.00118:.00205),0.));
  }
  return s*.1;
 }
 void main(){
  if(ao<0.){color=vec4(base,-ao*pow(max(0.,1.-dot(uv,uv)),2.));return;}
  vec3 N=normalize(n),c=base;
  if(uv.x>-.2){vec4 paint=texture(signTex,uv);if(paint.a<.5)discard;c=paint.rgb;}
  float nd=dot(N,sunDir);
  float sh=shade(nd);
  float light=max(0.,nd);
  float f=.81+.092*N.y+.055*N.z-.025*N.x;
  vec3 ambient=f*vec3(1.,.982,1.);
  vec3 direct=vec3(1.,.935,.77)*(.117+.195*light);
  float reflected=.025*max(0.,1.-N.y);
  vec3 rgb=c*(ambient+direct*sh)+vec3(.072,.034,.018)*(1.-N.y)*.48+reflected*c.r;
  rgb+=vec3(.067,.056,.03)*pow(max(0.,dot(normalize(eye+sunDir),N)),20.)*sh;
  rgb=mix(rgb,vec3(.77,.91,.83),smoothstep(10.,24.,length(world.xz))*.59);
  // Evening light from the west, peach highlights and violet shadows.
  float warm=max(0.,dot(N,normalize(vec3(-.93,.3,.25))))*sh;
  vec3 sunset=rgb*vec3(.915,.711,.626)+vec3(.046,.013,.089)+warm*vec3(.29,.17,.055);
  float horizon=smoothstep(6.8,13.,length(world.xz))*smoothstep(0.,4.,-world.z);
  sunset=mix(sunset,vec3(.95,.49,.49),horizon*.53);
  if(c.r>.92&&c.g>.60&&c.g<.94&&c.b<.62&&world.y>1.65)
    sunset+=vec3(.36,.22,.045);
  color=vec4(mix(rgb,sunset,evening),1.);
 }`;
 let canvas,gl,buf,depthMap,fbo,program,depth,frameNo=0,pixels=0,dirty=true,invalid=true;
 const D=1280;
 const locations=new WeakMap();
 function uniform(p,k){
  let slots=locations.get(p);if(!slots){slots=new Map();locations.set(p,slots)}
  if(!slots.has(k))slots.set(k,gl.getUniformLocation(p,k));
  return slots.get(k)
 }
 let capacity=0;
 function init(c){
  canvas=c;gl=c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
  if(!gl){software(c);return}
  function make(f){
   let p=gl.createProgram();
   for(let [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,f]]){
    let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p,sh)
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
   return p
  }
  program=make(frag);depth=make('#version 300 es\nprecision highp float;void main(){}');
  capacity=0;buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,12*i)}
  depthMap=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,depthMap);
  const param=(key,value)=>gl.texParameteri(gl.TEXTURE_2D,key,value);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,D,D,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  param(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);param(gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  param(gl.TEXTURE_MIN_FILTER,gl.LINEAR);param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthMap,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE1);let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas());
  param(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();invalid=true});
  c.addEventListener('webglcontextrestored',()=>{init(c);upload()});
 }
 function upload(offset=0){
  if(gl){
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   if(capacity<cursor){
    capacity=Math.ceil(cursor/262144)*262144;
    gl.bufferData(gl.ARRAY_BUFFER,capacity*4,gl.DYNAMIC_DRAW);offset=0
   }
   gl.bufferSubData(gl.ARRAY_BUFFER,offset*4,data,offset,cursor-offset)
  }
  dirty=invalid=true
 }
 const matrix=rows=>[...rows[0].map((_,i)=>rows.map(row=>row[i]))].flat();
 function render(cam,tm,arrive,wash,unpack){
  let ratio=Math.min(devicePixelRatio||1,1.65,(gl?1900:1100)/innerWidth,(gl?1450:1040)/innerHeight),width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;dirty=true}
  const reaction=Thanks.pose(tm*1000);pose(reaction);streetPose(tm,arrive,reaction);let b=basis(cam.a,cam.e);
  const project=p=>[(cam.x+dot(add(p,mul(cam.t,-1)),b[0])/cam.h*height/width)*innerWidth,(cam.y-dot(add(p,mul(cam.t,-1)),b[1])/cam.h)*innerHeight];
  if(!gl){cpuDraw(cam,b,tm,unpack);return project}
  if(gl.isContextLost())return project;
  const frame=(p,pass)=>{
   gl.useProgram(p);const loc=k=>uniform(p,k);
   gl.uniformMatrix3fv(loc('light'),false,matrix(axes));gl.uniformMatrix3fv(loc('camera'),false,matrix(b));
   gl.uniform3fv(loc('target'),cam.t);gl.uniform2f(loc('scale'),height*2/(cam.h*width),2/cam.h);
   gl.uniform2f(loc('offset'),cam.x*2-1,1-cam.y*2);
   gl.uniform1f(loc('secs'),tm);gl.uniform1f(loc('enter'),arrive);
   gl.uniform1f(loc('wash'),wash);gl.uniform1f(loc('unpack'),unpack);
   gl.uniform1i(loc('pass'),pass);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  };
  if(invalid){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,D,D);frame(depth,0);
   gl.uniform1f(uniform(depth,'enter'),0);
   gl.drawArrays(gl.TRIANGLES,0,staticCount);gl.bindFramebuffer(gl.FRAMEBUFFER,null);invalid=false
  }
  gl.viewport(0,0,width,height);frame(program,1);
  gl.uniform1f(uniform(program,'evening'),Shift.dusk);
  gl.uniform3fv(uniform(program,'sunDir'),sun);
  gl.uniform3fv(uniform(program,'eye'),b[2]);
  gl.uniform1i(uniform(program,'shadeTex'),0);
  gl.uniform1i(uniform(program,'signTex'),1);
  gl.drawArrays(gl.TRIANGLES,0,vertexCount);
  gl.enable(gl.BLEND);gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES,vertexCount,cursor/12-vertexCount);
  gl.depthMask(true);gl.disable(gl.BLEND);dirty=false;frameNo++;
  return project
 }

 const wood='#a26346',dark='#663e30',bark='#935536',tan='#dd9959',cream='#fff1ca',snow='#fff8e4',pink='#f18978',blue='#3aa89d',deep='#246660',glass='#609b9c',honey='#f9ba48',brick='#c76b4e',leaf=['#92b953','#72aa55','#82bc5b','#56965c','#abc755'],gold='#ffbd55',black='#462d2a';
 let palette=null,level=0,power=0,wrapped=false,opened=false,phase=0,choice=0,isMenu=true;
 const lumber=()=>level>=2?'#c88048':'#966046';
 function bush(x,y,z,s,variant=0){
  let clr=Journal.foliage()||(variant?['#7ba956','#5f9f68','#95ba59']:leaf);
  shadow(x,y,z,s*1.34,s*.97);
  for(let i=0;i<4;i++){
   let a=i*2.1,r=i===3?.54:.44;
   ball(x+(i===3?0:cos(a)*s*.41),y+(i===3?.5:.27)*s,z+(i===3?0:sin(a)*s*.41),s*r*1.22,s*r,s*r,choose(clr),8)
  }
  if(variant)for(let i=0;i<6;i++){let a=rnd()*tau;ball(x+cos(a)*.61*s,y+(.42+rnd()*.3)*s,z+sin(a)*.57*s,.064*s,.064*s,.064*s,choose([pink,cream,honey]),6)}
 }
 function tree(x,z,s,v=0){
  shadow(x,0,z,1.65*s,1.14*s,.48);
  let y=s*2;
  rod([x,0,z],[x,y,z],s*.21,bark,9,s*.13);
  for(let i of [-1,1])rod([x,s,z],[x+i*s*.59,s*1.9,z],s*.105,bark,7,s*.078);
  for(let j=0;j<6;j++){
   let a=j*1.26,dx=j===5?0:cos(a)*s*.65,dz=j===5?0:sin(a)*s*.56;
   ball(x+dx,y+(j===5?.87:rnd()*.46)*s,z+dz,s*(j===5?1.09:.91),s*(j===5?1.17:1.),s*.97,choose(Journal.foliage()||(v?['#799d4d','#88af4b','#a6bc49']:['#599b58','#68a951','#82b752','#97be56'])),10)
  }
  if(v)for(let i=0;i<9;i++){let a=i*.88;ball(x+cos(a)*s*1.35,y+rnd()*s,z+sin(a)*s*1.28,s*.135,s*.15,s*.135,choose([gold,'#ff9a40']),7)}
 }
 function flower(x,y,z,s,c){
  rod([x,y,z],[x,y+.26*s,z],.017*s,'#539457',4);
  let h=y+.25*s;
  for(let i=0;i<5;i++){let a=i*tau/5;ball(x+.066*s*cos(a),h+.069*s*sin(a),z-.037*s*sin(a),.053*s,.055*s,.054*s,c,5)}
  ball(x,h+.018*s,z+.033*s,.052*s,.055*s,.053*s,c===gold?brick:gold,6)
 }
 function fence(x,y,z,sections,angle){
  around(x,y,z,angle,()=>{
   for(let j of [.36,.68])box(sections*.56,y+j,0,1.12*sections,.13,.13,level<2?'#cd9465':'#faf1c9',.025);
   for(let i=0;i<=sections;i++){
    group(1.12*i,0,0,0,0,level<2?(rnd()-.5)*.14:0,()=>{
     box(0,.47,0,.21,.98,.22,level<2?'#eab783':'#ffecc1',.025);
     cyl(0,.99,0,.155,.13,level<2?tan:cream,4,.08)
    })
   }
  })
 }
 function garden(){
  // Distant round hills, a fenced meadow and winding footpath.
  const a=.5;
  around(0,0,0,a,()=>{
   box(0,-.38,22,110,.65,63,['#a8c768','#a7ce6a','#e3ad68','#d7e2ed'][Journal.season()]);
   for(let i=0;i<12;i++){
    let x=i*3.3-19,sz=2.3+rnd()*2;
    ball(x,-1.54,-12-rnd()*2,sz*1.64,sz*.85,sz,choose(['#78b99a','#96c48c','#6aad8b']),13)
   }
   for(let i=0;i<13;i++)bush(i*2.1-13,-.1,-7.9-rnd(),1.5+rnd()*.8);
   for(let x of [-16,-13,-10.8,-4.5,3,6.6,10,13])tree(x,-6.6-rnd(),.73+rnd()*.54,rnd()>.6);
   for(let i=0;i<33;i++){
    let x=rnd()*29-15,z=rnd()*14-6;
    if(abs(x)<3.9&&abs(z)<4.9)continue;
    cyl(x,-.044,z,.32+rnd()*.92,.012,choose([['#a2c163','#b4ca6c','#b6cf6b'],['#9ec364','#b4ca6c'],['#de9c58','#eeb974'],['#c3d7e5','#d1dfea']][Journal.season()]),11)
   }
   for(let i=0;i<15;i++){
    let x=rnd()*33-19,y=rnd()*2.7+.34,z=-12-rnd()*4;
    for(let k=-1;k<=1;k++)ball(x+k*.69,y,z,1,.37+(k===0?.32:0),.5,'#fff9e6',10)
   }
  });
  fence(-10,0,-5.52,15,0);fence(6.8,0,-5.52,8,-1.57);
  for(let i=0;i<13;i++)bush(i*1.33-9,0,isMenu?-3.22:-5.36,.7+rnd()*.66,i%4===1);
  tree(isMenu?-5.3:-7.91,-1.5,1.31);tree(isMenu?5.4:8.4,-3,1.13,1);tree(-10.5,3,1.03,1);
  tree(isMenu?8.2:10.2,.5,1.13);bush(isMenu?5.7:7,-.02,-2,1.19);
  // A continuous sand path made of joined strips.
  if(isMenu){
   const px=t=>-1.62+sin(t*.95)*.63-.21*t;
   for(let j=0;j<22;j++){
    let a=j*.54,b=a+.54,w=1.12+a*.047;
    quad([px(a)-w,-.012,2+a],[px(a)+w,-.012,2+a],[px(b)+w+.0254,-.012,2+b],[px(b)-w-.0254,-.012,2+b],Y,'#ebbe82');
    for(let i of [-1,1])cyl(px(a)+i*(w-.03),-.02,2+a,.22+rnd()*.2,.007,'#ebbe82',9)
   }
   for(let j=0;j<9;j++){
    let t=j*.78+1.17;
    around(px(t)+cos(j*Math.PI)*.28,-.006,t+2,(rnd()-.5)*.36,()=>box(0,0,0,1.05+rnd()*.31,.092,.59,choose(['#f7d6a3','#e2ae73','#ffd8a1']),.07))
   }
   for(let [x,z,s] of [[-3.51,1.56,1.4],[-3.69,2.88,.83],[3.75,2.17,1],[4.46,1.92,.67],[4.7,3.4,.72],[-4.57,3.8,1.4],[-4.8,6,1.24],[6,4,1.3]])bush(x,-.02,z,s,1)
  }
  for(let i=0;i<155;i++){
   let x=rnd()*23-13,z=rnd()*14-4;
   if((abs(x)<5.5&&z<4.1)||(!isMenu&&District.zone()==='wash'&&z>=4.35&&z<=7.48)||isMenu&&abs(x+1.6+.22*(z-2))<1.55)continue;
   let s=.46+rnd()*.61;
   if(i%4===0)flower(x,0,z,s,choose([cream,gold,pink]));
   else for(let j=-1;j<=1;j++){
    const t=x+j*.065;
    face([t-.028,-.02,z],[t+.026,-.02,z],[t+j*.075,s*(.12+.07*rnd()),z-.05],choose(['#7bad43','#8db749','#e3db71']),[0,.72,.7])
   }
  }
 }
 function pot(x,y,z,s=1,bloom=false){
  shadow(x,y,z,s*.48,s*.4);
  cyl(x,y+.19*s,z,.215*s,.38*s,level>=2?'#ef8d5d':'#be6841',12,.29*s);
  cyl(x,y+.367*s,z,.32*s,.09*s,'#e5905d');cyl(x,y+.421*s,z,.276*s,.025*s,dark);
  for(let i=0;i<9;i++){
   let a=i*2.4;
   group(x+.17*s*cos(a),y+(.57+rnd()*.22)*s,z+.17*s*sin(a),.1,Math.PI/2-a,.55+rnd()*.48,()=>ball(0,0,0,.105*s,.32*s,.14*s,choose(leaf),7))
  }
  if(bloom)for(let j=-1;j<=1;j++)flower(x+.2*j*s,y+.58*s,z+.09*cos(j)*s,s*.8,j===0?cream:pink)
 }
 function plankPatch(x,y,z,w,h,rot){
  group(x,y,z,0,0,rot,()=>{
   box(0,0,0,w,h,.076,'#9d6646',.025);
   box(.045,.018,.043,w*.68,.013,.008,'#754632');
   for(let k of [-1,1])disc(k*w*.36,0,.044,.024,.014,black,7)
  })
 }
 function crack(x,y,z,s,flip=1){
  let pts=[[0,0],[.16,-.15],[.055,-.29],[.28,-.45],[.27,-.68],[.42,-.82]];
  for(let i=0;i<pts.length-1;i++){
   let [a,b]=pts[i],[c,d]=pts[i+1];
   quad([x+a*s*flip,y+b*s,z],[x+c*s*flip,y+d*s,z],[x+c*s*flip+.025*s,y+d*s,z],[x+a*s*flip+.025*s,y+b*s,z],Z,'#85583c')
  }
  rod([x+.28*s*flip,y-.45*s,z],[x+.53*s*flip,y-.42*s,z],.014*s,'#946145',4)
 }
 function chipped(x,y,z,w=1){
  for(let j=0;j<3;j++)for(let i=0;i<(j===1?3:2);i++){
   box(x+(i-(j===1?1:.5))*.41*w,y+j*.196*w,z,.393*w,.183*w,.05,choose(['#a45b42','#bc7255','#ce7c56']),.017)
  }
 }
 function windowFrame(x,y,z,w,h,old,shopView=false){
  box(x,y,z,w+.24,h+.22,.14,lumber(),.044);
  box(x,y,z+.091,w,h,.056,shopView?'#aedcd5':(level?'#f7ce83':'#649492'));
  for(let i of [-1,1]){
   box(x+i*(w/2+.015),y,z+.157,.097,h+.16,.11,old?wood:cream,.022);
   box(x,y+i*h/2,z+.144,w+.12,.094,.13,old?tan:cream,.02)
  }
  const lightglass=shopView?'#e2f7dd':(level?'#fff0ab':'#9cc8b7');
  for(let i of [-1,1])group(x+i*w*.24,y+.22*h,z+.123,0,0,-.6,()=>{
   box(0,0,0,.079,h*.38,.014,lightglass);box(.13,.03,0,.03,h*.25,.014,lightglass)
  });
  box(x,y,z+.17,.082,h,.088,old?tan:cream,.011);box(x,y+.02,z+.17,w,.075,.088,old?tan:cream,.011);
  box(x,y-h/2-.116,z+.139,w+.48,.17,.43,lumber(),.042);
  if(old){
   plankPatch(x,y-h*.18,z+.27,w*1.14,.23,.23);crack(x+.21*w,y+h*.46,z+.147,.63);
  }else{
   for(let i of [-1,1])for(let j=0;j<3;j++)ball(x+i*(w*.46-.07*j),y+.08,z+.19,.074,h*.48,.074,j%2?cream:palette?palette[5]:'#f99377',7);
   pot(x+w*.31,y-h/2,z+.25,.61,true)
  }
 }
 function lightBulb(x,y,z,s=1){
  rod([x,y+.27*s,z-.28*s],[x,y+.27*s,z],.05*s,dark,8);cyl(x,y+.185*s,z,.09*s,.17*s,dark);
  cyl(x,y+.095*s,z,.23*s,.18*s,deep,14,.09*s);ball(x,y-.07*s,z,.15*s,.18*s,.15*s,'#ffe28a',10);cyl(x,y-.236*s,z,.086*s,.053*s,wood)
 }
 function laundry(x,y,z,w){
  for(let k of [-1,1]){
   cyl(x+k*w*.5,y+1.15,z,.056,2.3,lumber(),9);
   ball(x+k*w*.5,y+2.34,z,.097,.097,.097,honey,8)
  }
  const yy=t=>y+2.21-.18*(1-4*t*t);
  let t=-.5;
  for(let i=0;i<12;i++,t+=1/12)rod([x+t*w,yy(t),z],[x+(t+1/12)*w,yy(t+1/12),z],.018,dark,5);
  let list=[pink,cream,'#79bce4',gold,'#7dd9c6'];
  for(let i=0;i<5;i++){
   t=(i-2)*.192;
   group(x+t*w,yy(t),z,0,0,t*.31,()=>{
    let c=list[i],size=w*.12;
    moving(1,()=>{
     if(i===1||i===3){
      for(let j of [-1,1]){
       box(j*.12,-.22,0,.145,.47,.05,c,.021);box(j*.12+.05,-.446,0,.237,.13,.058,c,.04);
       box(j*.12,-.11,.023,.15,.055,.024,i===1?blue:cream)
      }
     }else{
      box(0,-.34,0,size,.676,.059,c,.022);
      for(let j of [-1,1])group(j*(size*.52),-.15,0,0,0,-j*.47,()=>box(0,0,0,size*.6,.246,.062,c,.02));
      if(!i||i===4)disc(0,-.28,.045,.083,.018,cream,13);
      else for(let j=0;j<3;j++)box(0,-.268-j*.133,.036,size,.052,.02,cream)
     }
    });
    for(let j of [-1,1])box(j*size*.31,-.003,.044,.05,.15,.06,tan,.011)
   })
  }
 }

 function kitten(x,y,z,s,r=0,headOnly=false,holding=false){
  const ginger='#ee9544',fur='#fff2d0',coral='#f56f59';
  around(x,y,z,r,()=>{
   const B=(a,b,c,w,h,d,color,n=12)=>ball(a*s,b*s,c*s,w*s,h*s,d*s,color,n);
   if(!headOnly){
    shadow(0,0,0,.64*s,.42*s,.5);
    // The tail grows from the rump on local -Z, opposite the muzzle.
    moving(12,()=>{
     const curve=[[0,.27,-.236],[0,.224,-.386],[.014,.225,-.526],[.046,.293,-.637],[.075,.411,-.69],[.092,.552,-.688],[.11,.666,-.645],[.132,.734,-.564]];
     for(let i=1;i<curve.length;i++){
      const p=curve[i],col=i>=6?fur:i===4?'#cf6b32':ginger,rad=i===7?.084:.094;
      rod(curve[i-1].map(v=>v*s),p.map(v=>v*s),rad*s,col,12);
      B(...p,rad,rad,rad,col,10)
     }
    });
    B(0,.36,0,.392,.427,.323,ginger);B(0,.31,.128,.349,.34,.304,fur);
    for(let j of [-1,1])moving(j<0?10:11,()=>{B(j*.237,.12,-.07,.16,.12,.181,fur);if(!holding)B(-j*.143,.198,.307,.112,.192,.132,fur)});
    B(0,.558,0,.395,.121,.372,coral);
    B(0,.484,.382,.084,.084,.072,gold);
   }
   moving(headOnly?0:3,()=>{
    let base=headOnly?0:.94;
    for(let j of [-1,1]){
     // Rounded triangular shell. The inset follows the same sloping front plane.
     around(j*.37*s,(base+.22)*s,.048*s,j*.31,()=>{
      const point=(x,y,z)=>[j*x*s,y*s,z*s];
      const rim=[[-.226,.012],[-.206,.077],[-.142,.178],[.038,.412],[.069,.443],[.102,.452],[.131,.437],[.15,.404],[.186,.136],[.184,.037],[.156,-.023],[.068,-.049],[-.127,-.041]];
      const shell=(u,d)=>rim.map(([x,y])=>{
       const a=.086+(x-.086)*u,b=.244+(y-.244)*u;
       return point(a,b,.165-.387*b+d)
      });
      const edge=shell(1,-.043),lip=shell(.88,0),pinkEdge=shell(.58,0),inside=shell(.5,-.013);
      const back=shell(.83,-.142),rear=point(0,.125,-.174);
      const panel=(a,b,c,col)=>j>0?face(a,c,b,col):face(a,b,c,col);
      for(let i=0;i<rim.length;i++){
       const k=(i+1)%rim.length;
       for(let [outer,inner,col] of [[back,edge,ginger],[edge,lip,'#ffae56'],[lip,pinkEdge,'#ffbd72'],[pinkEdge,inside,'#dc745a']]){
        panel(outer[i],outer[k],inner[k],col);panel(outer[i],inner[k],inner[i],col)
       }
       panel(inside[i],inside[k],point(.086,.244,.058),'#ff9c96');
       panel(back[k],back[i],rear,ginger)
      }
     })
    }
    B(0,base,0,.568,.447,.459,fur,20);
    B(-.077,base+.323,-.091,.338,.143,.303,ginger,15);
    for(let i of [-1,1]){
     B(i*.217,base+.008,.421,.042,.063,.037,black);
     B(i*.21,base+.031,.452,.014,.017,.01,snow,7);
     B(i*.346,base-.075,.35,.084,.048,.039,'#f59c83',9);
     for(let j of [-1,1])rod([i*.425*s,(base-.068+j*.033)*s,.302*s],[i*.63*s,(base-.066+j*.082)*s,.31*s],.009*s,bark,5);
     pipe([[0,(base-.072)*s,.459*s],[i*.041*s,(base-.109)*s,.459*s],[i*.082*s,(base-.092)*s,.456*s]],s*.011,black,7)
    }
    B(0,base-.051,.46,.031,.022,.02,bark,9)
   })
  })
 }
 function basket3(x,y,z,s,full=true){
  shadow(x,y,z,.68*s,.48*s,.4);
  for(let i=0;i<4;i++){
   box(x,y+(.064+i*.105)*s,z,(.86+i*.07)*s,.114*s,(.55+i*.062)*s,i%2?'#d8914a':'#ebb25e',.049*s)
  }
  for(let i=-3;i<=3;i++)box(x+i*.127*s,y+.226*s,z+.349*s,.053*s,.38*s,.051*s,'#b7763d',.019*s);
  if(full)for(let i=0;i<6;i++)ball(x+sin(i*4)*.3*s,y+(.421+rnd()*.12)*s,z+cos(i*4)*.14*s,.22*s,.18*s,.208*s,[cream,blue,pink,gold,'#92bcdc',cream][i],9);
  box(x,y+.398*s,z,.99*s,.049*s,.64*s,dark,.022);
  for(let i of [-1,1]){
   box(x,y+.431*s,z+i*.362*s,1.14*s,.102*s,.102*s,tan,.04*s);
   box(x+.517*i*s,y+.431*s,z,.102*s,.102*s,.674*s,tan,.04*s)
  }
 }
 function plaque(x,y,z,w,h,k,c){
  box(x,y,z,w+.112,h+.115,.14,dark,.061);
  box(x,y,z+.057,w,h,.14,c,.057);
  sticker(x,y,z+.136,w*.84,h*.86,k);
  for(let j of [-1,1])disc(x+j*w*.45,y,z+.133,.024,.025,gold,9)
 }
 function awning(x,y,z,w,count,fresh){
  let step=w / count;
  for(let j=0;j<count;j++){
   let c=j%2?cream:fresh?(palette?palette[4]:blue):'#5aaba0',a=x-w/2+(j+.5)*step;
   group(a,y,z,.46,0,0,()=>box(0,0,0,step+.008,.137,1.05,c,.026));
   box(a,y-.302,z+.449,step,.17,.114,c,.025);
   disc(a,y-.363,z+.452,step*.5,.11,c,16)
  }
 }
 function outside(){
  const old=level<1,ren=level>=2,w=6.52,wall=palette?palette[3]:ren?'#ffe5ad':'#eec892',roof=ren?'#e26949':'#c76144';
  shadow(0,0,0,5.6,4.43,.43);
  box(0,1.862,0,w,3.772,4.21,wall,.054);
  for(let i=0;i<3;i++){
   for(let j=-4;j<=4;j++)box(j*.725,.122+.168*i,2.119,.713,.165,.16,choose(['#bd7653','#b36345','#ce8158']),.023);
   for(let j=-2;j<=2;j++)box(3.27,.123+.168*i,.82*j,.16,.165,.81,brick,.018)
  }
  for(let j of [-1,1]){
   box(j*3.205,1.93,2.115,.25,3.78,.236,lumber(),.03);
   box(j*3.205,1.93,-2.109,.25,3.78,.236,lumber(),.03);
   face([j*3.26,3.69,2.108],[j*3.26,3.69,-2.108],[j*3.26,5.61,0],wall,[j,0,0]);
   box(j*3.27,3.642,0,.164,.18,4.36,lumber(),.014);
   box(j*3.288,4.33,0,.114,1.26,.162,lumber());
  }
  box(0,3.678,2.134,6.64,.27,.21,lumber(),.035);
  // Overlapping tile rows with rolled eaves and a raised ridge cap.
  const angle=.651;
  for(let k of [-1,1]){
   group(0,5.6,0,k*angle,0,0,()=>{
    box(0,-.054,k*1.63,7.54,.235,3.39,'#843d32',.052);
    for(let j=0;j<7;j++)for(let i=0;i<17;i++){
     let x=-3.55+i*.443,z=k*(.288+j*.466);
     let c=shine(roof,.91+rnd()*.18);
     box(x,.096,z,.446,.15,.516,c,.039);
     rod([x-.18,.16,z-.239],[x-.18,.16,z+.239],.086,shine(c,1.09),7)
    }
    box(0,-.11,k*3.29,7.69,.206,.218,'#85412f',.051);
    for(let j of [-1,1]){
     box(j*3.78,-.04,k*1.62,.24,.44,3.69,wood,.035);
     box(j*3.876,-.01,k*1.62,.099,.247,3.61,cream,.03)
    }
   })
  }
  rod([-3.98,5.756,0],[3.98,5.756,0],.214,'#a44835',12);
  for(let i=0;i<11;i++)rod([-3.85+i*.71,5.765,0],[-3.75+i*.71,5.765,0],.227,roof,10);
  box(2.39,5.29,-.98,.755,1.86,.718,brick,.039);box(2.39,6.235,-.98,.95,.236,.89,'#a55036',.047);
  for(let j=0;j<4;j++)box(2.39,5.38+j*.23,-.98,.761,.032,.724,'#f5c9a2');
  for(let j=0;j<3;j++)moving(6,()=>ball(2.41+j*.17,6.57+j*.426,-.98,.21+.068*j,.21+.065*j,.225+j*.06,'#fff7dc',11));
  // Recessed front door, brass bell and wooden step.
  let dx=-1.866;
  box(dx,1.46,2.185,1.87,2.976,.18,dark,.045);
  box(dx,1.457,2.309,1.651,2.791,.158,ren?'#237c73':'#437e72',.059);
  box(dx,1.986,2.405,1.213,1.365,.07,cream,.032);box(dx,1.986,2.45,1.078,1.213,.04,glass);
  box(dx,2.248,2.494,1.133,.061,.058,cream);box(dx,1.994,2.494,.061,1.236,.058,cream);
  for(let j of [-1,1])box(dx+j*.309,.746,2.419,.54,.788,.065,'#5eaa91',.036);
  ball(dx+.664,1.252,2.493,.098,.098,.097,gold,12);
  for(let k of [-1,1])rod([dx,2.32,2.533],[dx+k*.36,1.975,2.54],.014,dark,5);
  plaque(dx,1.868,2.546,1.056,.386,opened?1:2,opened?deep:'#be6041');
  box(dx,.08,2.613,2.239,.188,.83,lumber(),.058);box(dx,.055,3.041,2.513,.127,.462,tan,.045);
  windowFrame(1.073,1.745,2.12,3.169,1.824,old);
  awning(1.071,3.18,2.463,3.972,9,ren);
  if(old){chipped(2.79,.55,2.168,.6);crack(-.705,2.26,2.15,.61)}
  lightBulb(-.764,2.377,2.407,.83);
  for(let i=0;i<3;i++)pot(.027+i*1.02,.012,2.59,.62+rnd()*.28,ren||i===1);
  around(3.26,0,0,Math.PI/2,()=>{
   windowFrame(0,1.901,0,2.123,1.64,old);awning(0,2.946,.39,2.86,7,ren);
   if(!ren){chipped(1.423,.579,.029,.72);crack(-1.604,3.546,.04,.85)}
   disc(0,4.297,.179,.54,.122,lumber());disc(0,4.297,.261,.428,.082,'#7dc1bb');
   box(0,4.297,.32,.062,.853,.044,cream);box(0,4.297,.32,.853,.062,.044,cream)
  });
  // Roof mascot and painted lettering.
  for(let j of [-1,1])box(j*1.616,4.005,2.243,.19,1.48,.17,wood,.04);
  plaque(0,4.412,2.65,4.75,1.09,0,'#267e78');
  for(let j of [-1,1])box(0,4.412+j*.519,2.794,4.512,.036,.043,cream);
  kitten(0,5.14,2.705,.93,.1,true);
  if(ren)for(let j=-5;j<=5;j++)ball(j*.408,3.787,2.656,.065,.077,.065,'#fff49e',9);
  around(4.938,0,-.344,1.433,()=>laundry(0,0,0,4.589));
  kitten(1.476,0,4.091,1.112,.735);
  basket3(.165,.014,3.628,1.153);
  around(-3.122,0,3.421,.392,()=>{
   for(let j of [-1,1])group(0,.638,j*.254,-j*.329,0,0,()=>box(0,0,0,.927,1.243,.132,lumber(),.045));
   group(0,.676,.347,-.329,0,0,()=>{
    box(0,0,0,.761,1.051,.083,'#365c4a',.017);
    box(0,-.041,.056,.498,.607,.02,cream,.009);
    disc(0,-.098,.085,.196,.035,blue);disc(0,-.098,.115,.157,.034,'#315b63');
    for(let j=0;j<3;j++)disc(j*.117-.133,.172,.077,.032,.027,pink,8)
   })
  });
  if(level>=3){
   for(let j=0;j<8;j++)flower(2.88+.19*j,.06,2.97+sin(j*1.52)*.132,1.34,j%2?gold:pink);
   pot(-2.98,.17,2.795,1.03,true)
  }
 }

 function towels(x,y,z,c,n=3){
  for(let i=0;i<n;i++){
   let col=[c,cream,pink,blue,honey][i%5];
   around(x,y+i*.142,z,(i%2-.5)*.077,()=>{
    box(0,.072,0,.78,.145,.535,col,.065);
    box(.22,.072,.27,.066,.107,.007,shine(col,.83));box(-.08,.072,.27,.54,.015,.008,shine(col,.78))
   })
  }
 }
 function soap(x,y,z,col,s=1){
  box(x,y+.28*s,z,.32*s,.56*s,.28*s,col,.085*s);
  cyl(x,y+.598*s,z,.098*s,.124*s,cream,12);
  disc(x,y+.28*s,z+.134*s,.111*s,.025,cream,14);
  disc(x+.018*s,y+.298*s,z+.155*s,.059*s,.016,blue,12)
 }
 function washer(x,z,small=false){
  const order=Town.bay(small?1:0),running=Town.waiting(order);
  const old=!power,c=old?'#bdad8a':power>1?(palette?palette[6]:'#64bcb5'):'#fbe8c3',metal=old?'#83634e':'#32736e';
  shadow(x,.004,z,1.55,1.22,.52);
  around(x,0,z,0,()=>{
   moving(running?4:0,()=>{
    box(0,1.214,0,2.075,2.397,1.784,c,.13);
    box(0,1.842,.882,1.978,.037,.052,metal);
    box(-.51,2.105,.899,.743,.287,.054,metal,.022);
    sticker(-.51,2.108,.931,.546,.204,4);
    disc(.638,2.1,.931,.177,.125,metal);disc(.638,2.1,1.001,.127,.04,cream);
    box(.638,2.166,1.03,.032,.116,.023,black);
    for(let i=0;i<3;i++)disc(.006+i*.147,2.123,.907,.045,.028,[pink,power?honey:wood,opened?blue:dark][i]);
    disc(0,.967,.954,.835,.147,metal,36);disc(0,.967,1.044,.732,.124,old?'#d2b997':'#fff4d7',36);
    disc(0,.967,1.117,.632,.074,'#274f54',36);
    disc(0,.967,1.156,.552,.059,'#42808a',36);
    if(order&&order.service!=='iron'&&(order.phase===1&&order.loaded||running||order.phase===2&&!order.collected&&!order.atTable)){
     disc(0,.967,1.196,.51,.027,'#60c8cf');
     moving(running?(small?9:8):0,()=>{
      ball(-.233,.911,1.237,.244,.259,.064,garments[order.idx].color,11);ball(.153,1.109,1.231,.268,.231,.062,honey,10);
      for(let i=0;i<10;i++)ball(sin(i*1.947)*.374,.911+cos(i*1.947)*.297,1.298,.098,.099,.041,choose([cream,blue,'#a4e4f5']),8)
     })
    }
    ball(-.235,1.256,1.19,.12,.084,.027,'#acd9d4',9);
    ball(-.382,1.103,1.193,.055,.051,.025,cream,7);
    box(.739,.952,1.141,.113,.428,.106,metal,.033);
    if(old){
     for(let i=0;i<12;i++){
      let a=i*2.45;
      disc(clamp(.91*cos(a),-.907,.907),clamp(.952+.89*sin(a),.128,1.788),.91,.026+rnd()*.066,.025,choose(['#95573c','#b97851']),6)
     }
     for(let i=0;i<3;i++)box(1.039,.476+i*.125,.2,.018,.06,.794,wood)
    }
   });
   soap(.605,2.411,.12,pink);soap(.22,2.411,.176,blue,.76);
   if(!old)towels(-.482,2.411,0,pink,2)
  })
 }
 function customer(x,z,basket=phase===0,choiceId=choice,walking=false){
  const hair=['#6c3926','#472c21','#ab5028','#4b3845'][choiceId%4],skin=['#ffd09b','#d89364','#f9bb88','#f6c69c'][choiceId%4],c=[pink,'#63a1b6','#82b285',gold][choiceId%4];
  shadow(x,.016,z,.88,.684,.41);
  moving(walking?0:2,()=>around(x,0,z,walking?0:.226,()=>{
   for(let j of [-1,1]){
    moving(j===1?14:15,()=>{
    cyl(j*.178,.29,0,.124,.44,skin,10);
    ball(j*.178,.127,.064,.162,.131,.21,bark);
    cyl(j*.178,.234,0,.129,.096,snow)})
   }
   cyl(0,.715,0,.418,.659,c,14,.296);
   cyl(0,.565,0,.401,.068,cream,16,.387);
   ball(0,1.047,0,.342,.174,.294,c);
   ball(0,1.527,-.074,.542,.566,.519,hair,16);
   ball(0,1.493,.092,.489,.481,.461,skin,18);
   for(let j of [-1,1]){
    ball(j*.472,1.456,.055,.083,.119,.086,skin);
    ball(j*.19,1.491,.53,.041,.064,.032,black);
    ball(j*.19+.008,1.51,.558,.012,.015,.014,cream,6);
    ball(j*.296,1.397,.44,.07,.042,.028,'#ef826a');
    ball(j*.431,1.718,.172,.119,.288,.187,hair);
    moving(basket?0:j===1?16:17,()=>{
    const reach=basket?.388:.063,height=basket?.841:.656;
    rod([j*.317,1.006,0],[j*.437,height,reach],.119,c,12);
    ball(j*.442,height-.022,reach+.022,.11,.121,.12,skin)})
   }
   for(let i=0;i<4;i++)group(-.275+i*.183,1.884+.068*cos(i*1.66),.317,.06,0,.315,()=>ball(0,0,0,.192,.193,.167,hair));
   if(choiceId%2===0){ball(-.291,2.014,-.149,.26,.269,.257,hair);ball(-.32,1.943,.163,.104,.08,.108,gold)}
   pipe([[-.06,1.388,.547],[0,1.357,.551],[.06,1.388,.547]],.012,dark);
   if(basket)basket3(0,.631,.501,.798,true)
  }))
 }
 function parcel(x,y,z){
  box(x,y+.217,z,1.05,.446,.7,wrapped?pink:tan,.034);
  box(x,y+.221,z,.12,.457,.725,cream);
  if(wrapped){
   box(x,y+.224,z,1.065,.45,.108,cream);
   for(let i of [-1,1])ball(x+i*.098,y+.488,z,.123,.079,.1,gold)
  }
 }
 function counter(){
  shadow(-1.875,.01,.86,2.4,1.18,.45);
  around(-2.056,0,.86,0,()=>{
   box(0,.622,0,3.48,1.2,1.19,lumber(),.05);
   for(let i=0;i<9;i++)box((i-4)*.37,.654,.6,.351,1.114,.046,palette?palette[4]:level>=2?blue:choose(['#c68951','#ac7042','#c27e46']),.017);
   for(let i of [-1,1])box(i*1.689,.674,.576,.101,1.1,.146,wood,.02);
   box(0,.085,0,3.57,.17,1.29,wood,.033);
   box(0,1.284,0,3.781,.23,1.56,level?tan:'#ac7244',.054);
   plaque(0,.691,.668,2.166,.596,3,level>1?'#cf6956':deep);
   if(!level)plankPatch(-1.37,.71,.72,.91,.205,-1.215);
   cyl(1.281,1.454,.21,.243,.076,dark);ball(1.281,1.522,.21,.206,.168,.206,'#edab3e');
   cyl(1.281,1.715,.21,.044,.116,wood);cyl(1.281,1.78,.21,.094,.052,gold);
   if(wrapped){box(-1.274,1.618,-.138,.591,.428,.52,deep,.065);box(-1.274,1.91,-.177,.56,.202,.127,blue,.033);sticker(-1.274,1.909,-.108,.443,.161,4)}
   else pot(-1.261,1.401,-.068,.688,true);
   if(!opened)plaque(0,1.704,.162,1.45,.449,2,'#ae5542')
  })
 }
 function workbench(){
  around(2.785,0,.494,0,()=>{
   shadow(0,.018,0,2.432,1.722,.41);
   for(let x of [-1.49,1.49])for(let z of [-.836,.836])box(x,.679,z,.174,1.353,.174,lumber(),.024);
   box(0,.239,0,3.126,.122,1.705,wood,.022);
   if(level>0){towels(-.886,.314,.422,blue,3);towels(.013,.314,.422,pink,4);basket3(1.014,.311,.131,.853,false)}
   box(0,1.352,0,3.562,.214,2.279,lumber(),.055);
   for(let j=0;j<7;j++)box((j-3)*.501,1.468,0,.492,.044,2.266,level>=2?'#e5ac68':'#ce925c',.012);
   box(0,1.508,0,2.787,.092,1.757,palette?palette[5]:level?'#86d6bc':'#80aea2',.051);
   for(let i=0;i<14;i++)for(let j of [-1,1])box((i-6.5)*.184,1.559,.74*j,.103,.009,.024,cream);
   if(phase===2&&state.work.atTable){
    let c=garments[state.work.idx].color;
    box(0,1.596,0,1.062,.076,1.32,c,.033);
    for(let i of [-1,1])group(i*.611,1.591,-.414,0,-i*.42,0,()=>box(0,0,0,.51,.07,.416,c,.026));
    cyl(0,1.64,-.53,.156,.025,shine(c,.74),14)
   }else if(level)towels(.923,1.566,-.38,pink,2)
  })
 }
 function inside(){
  let old=level===0,worn=level<2;
  // Open two walls so the player can orbit between the two clear sides.
  shadow(0,0,0,7.46,5.75,.57);
  box(0,-.062,0,10.47,.162,7.856,'#674330',.042);
  box(0,.034,0,10.482,.114,7.885,worn?wood:tan,.044);
  const floorCols=old?['#a47451','#b48359','#9a6646','#c18f65']:['#dea469','#e6ad72','#e3aa65','#e6b177'];
  for(let i=0;i<14;i++){
   let z=-3.595+i*.553;
   let start=-5.185;
   for(let k=0;k<4;k++){
    let end=k===3?5.185:Math.min(4.74,start+(k===0?1.3+rnd()*2:2.58+rnd()*.31));
    let size=end-start;
    box((end+start)*.5,.094,z,size-.019,.064,.535,choose(floorCols));
    if(old)box(start+size*.5,.129,z+.09,size*(.17+rnd()*.55),.005,.026,'#815537');
    start=end
   }
  }
  group(0,.127,0,0,0,0,()=>{
   const wall=palette?palette[3]:old?'#cab598':level===1?'#fff0c9':level===2?'#f6dba7':'#ffedc8';
   const wainscot=palette?palette[4]:worn?'#a06b4d':'#539b83';
   box(0,2.258,-3.792,10.5,4.518,.228,wall);
   box(-5.146,2.258,0,.228,4.518,7.734,wall);
   for(let j=0;j<22;j++)box(-4.883+j*.465,.53,-3.627,.446,1.03,.116,wainscot,.021);
   for(let j=0;j<16;j++)box(-4.962,.53,-3.392+j*.466,.116,1.03,.45,wainscot,.021);
   for(let y of [.099,1.049,4.513]){
    box(0,y,-3.718,10.612,.174,.434,lumber(),.033);box(-5.084,y,0,.446,.174,7.926,lumber(),.033)
   }
   for(let [x,z] of [[-5,-3.564],[5.141,-3.7],[-5.102,3.751]])box(x,2.291,z,.296,4.64,.322,lumber(),.043);
   if(worn){chipped(4.157,2.988,-3.667,1.12);crack(3.663,4.42,-3.646,1.36,-1)}
   if(old){
    chipped(-2.992,3.57,-3.656,1.063);crack(-4.692,4.525,-3.655,1.45);crack(-1.281,3.994,-3.645,.946,-1);
    for(let j=0;j<6;j++){
     let x=rnd()*9-4.23,z=2.587+rnd()*.82;
     for(let k=0;k<3;k++)cyl(x+rnd()*.22,.01,z+rnd()*.148,.118+rnd()*.14,.009,'#865d43',10)
    }
    for(let j=0;j<3;j++)around(.84,.013,-.7+j*.297,.252,()=>box(0,0,0,1.54,.058,.234,wood,.016))
   }
   windowFrame(1.771,2.781,-3.641,2.967,2.063,worn,true);
   around(-5.028,0,.27,Math.PI/2,()=>{
    box(-1.507,1.619,0,1.897,3.256,.192,wood,.042);
    box(-1.507,1.55,.105,1.61,3.07,.023,'#38524d');
    moving(7,()=>{
    box(-1.507,1.549,.127,1.61,3.067,.134,palette?palette[4]:level>=2?blue:'#658f81',.049);
    windowFrame(-1.507,2.234,.191,1.164,1.112,false,true);
    ball(-.872,1.295,.283,.097,.097,.101,gold);
    plaque(-1.507,.837,.29,1.12,.383,opened?1:2,opened?deep:'#bd6a48');
    });
    disc(.276,3.497,.152,.555,.149,wood);disc(.276,3.497,.255,.462,.085,snow);
    pipe([[-.011,3.652,.32],[.276,3.497,.32],[.397,3.849,.32]],.032,black);
    if(old){chipped(1.391,2.931,.012);chipped(2.306,1.34,.016);crack(.885,2.795,.027,1.159);plankPatch(2.027,2.791,.1,1.927,.301,.351)}
    else {plaque(2.003,2.825,.063,2.142,.649,0,deep);lightBulb(2.007,3.597,.32,.89)}
   });
   if(level){
    box(.032,.017,2.562,3.612,.041,1.665,palette?palette[5]:level>=2?pink:'#84bca3',.023);
    for(let x of [-1.62,1.664])for(let j=0;j<2;j++)box(x+j*.082,.042,2.56,.035,.007,1.573,snow);
    pot(-4.389,0,3.28,1.381,true);
    box(-2.522,3.183,-3.093,4.286,.153,.859,tan,.037);
    towels(-3.941,3.267,-3.121,blue,4);towels(-3.031,3.267,-3.121,gold,3);
    for(let i=0;i<3;i++)soap(-2.235+i*.433,3.267,-3.12,[pink,blue,honey][i],1.14);
    pot(-.783,3.267,-3.114,.946,true)
   }
   Rooms.machineDesk();
   if(level>=3){
    for(let i=0;i<21;i++){
     let x=-4.8+i*.474,y=4.482-.32*abs(sin(i*.32));
     if(i)rod([x-.474,4.482-.32*abs(sin((i-1)*.32)),-3.241],[x,y,-3.241],.015,wood);
     ball(x,y-.083,-3.241,.093,.124,.093,choose(['#ffc579',cream,pink]),8)
    }
    pot(4.52,0,1.42,1.15,true)
   }
   counter()
  })
 }
 function laundryProps(){
  const old=level===0;
  group(0,.127,0,0,0,0,()=>{
   washer(-3.35,-2.396);
   if(power>1)washer(-1.174,-2.397,true);
   else{
    basket3(-1.228,.01,-2.328,1.31);
    if(old){box(-1.113,.335,-2.961,1.174,.67,.923,'#a46d43',.044);plankPatch(-1.161,.413,-2.455,1.019,.119,-.29)}
   }
   workbench();

  })
 }

  // Transform just the moving character and its contact shadow, sharing the
 // transformed geometry between the hardware and software renderers.
 let actor=null,staticCount=0;
 function player(){
  const start=cursor,howMany=shades.length;
  
  const j=state.work,carry=District.zone()==='wash'&&(j.phase===1&&!j.washEnd&&!j.loaded||j.phase===2&&j.collected&&!j.atTable);
  const packed=District.zone()==='wash'&&j.phase===3;
  const key=state.hat+'/'+(carry?'basket'+j.idx:packed?'parcel'+wrapped:'idle');
  if(catMesh?.key===key){
   actor={start,base:catMesh.base,sx:0};appendMesh(actor.base);return
  }
  kitten(0,0,0,1,0,false,carry||packed);
  if(carry||packed){
   // Chest-height load and forepaws share body movement, independent of foot swing.
   const width=packed?.355:.33;
   for(let side of [-1,1]){
    const x=side*width;
    rod([side*.284,.416,.145],[x,.328,.525],.095,'#fff2d0',12);
    ball(x,.339,.55,.107,.111,.132,'#fff2d0',12);
   }
   if(carry){
    basket3(0,.218,.577,.593,false);
    for(let i=0;i<3;i++)ball((i-1)*.163,.49,.579,.119,.101,.134,[cream,garments[j.idx].color,blue][i],10)
   }else{
    moving(21,()=>{
    box(0,.374,.585,.65,.304,.444,wrapped?pink:tan,.045);
    box(0,.374,.585,.075,.316,.46,cream,.008);
    box(0,.374,.585,.662,.316,.069,cream,.008);
    if(wrapped)for(let side of [-1,1])ball(side*.069,.553,.585,.078,.046,.05,gold)
    })
   }
  }
  const h=state.hat,colors=['',pink,honey,blue,'#c493dd','#89ad51','#65c3e0','#e64859','#ffd043'];
  const color=colors[h];
  if(h){
   if(h===1||h===7){
    // Keep both loops against the curved head, in the same moving group as the ears.
    const side=h===1?1:-1;
    moving(3,()=>group(.315*side,1.151,.274,-.49,side*.54,side*-.22,()=>{
     for(const j of [-1,1]){
      group(.089*j,0,0,0,0,.18*j,()=>ball(0,0,0,.101,.09,.052,color,11));
      ball(.093*j,.025,.042,.047,.017,.012,shine(color,1.19),7)
     }
     ball(0,0,.038,.052,.061,.044,color,11);
     ball(.002,.015,.075,.023,.022,.012,cream,7)
    }))
   }else if(h===2||h===4||h===6){
    cyl(0,1.379,0,.382,.073,color,18);
    ball(0,1.456,0,.296,.19,.262,color,15);
    if(h===4)cyl(0,1.717,0,.233,.518,color,14,.018);
    else ball(0,1.663,0,.081,.087,.081,h===2?pink:cream);
    if(h===6)for(let j of [-1,1])ball(j*.405,.99,.096,.145,.188,.11,color)
   }else if(h===8){
    cyl(0,1.432,0,.242,.165,color,12,.314);
    for(let j=0;j<6;j++){let x=.264*cos(j*tau/6),z=.264*sin(j*tau/6);cyl(x,1.592,z,.101,.236,color,6,.024);ball(x,1.715,z,.047,.047,.047,pink)}
    ball(0,1.47,.294,.069,.077,.049,blue)
   }else{
    rod([0,1.315,0],[0,1.615,0],.029,'#589659');
    for(let j of [-1,1])group(j*.12,1.572,0,0,0,j*.486,()=>ball(0,0,0,.18,.075,.085,'#86b938'));
    if(h===3)for(let j=0;j<6;j++)ball(.093*sin(j*tau/6),1.649+.093*cos(j*tau/6),.042,.08,.08,.08,cream);
    if(h===3)ball(0,1.644,.12,.067,.067,.033,honey)
   }
  }
  shades.length=howMany;
  actor={start,base:data.slice(start,cursor),sx:0};catMesh={key,base:actor.base};
 }
 function streetDrop(){return District.zone()==='wash'?Math.min(.093,Math.max(0,(paws.cat.z-3.73)*.16)):0}
 function pose(reaction){
  if(!actor)return;
  const q=paws.cat,c=cos(q.a),s=sin(q.a),src=actor.base,bob=q.speed*.084*abs(sin(q.stride)),swing=sin(q.stride)*q.speed;
  const wag=.068*sin(performance.now()*.003)-swing*.135;
  const x0=q.x,y0=.158-streetDrop(),z0=q.z;
  for(let j=0;j<src.length;j+=12){
   const i=actor.start+j,m=src[j+11],k=m===10?1:m===11?-1:0;
   const x=src[j] + (m===12?wag*Math.min(1,Math.max(0,(-src[j+2]-.28)*2.4)):0),y=src[j+1]+(k?Math.max(0,swing*k)*.134:bob),z=src[j+2]+swing*k*.195;
   data[i]=x0+c*x+s*z;data[i+1]=y0+y;data[i+2]=z0-s*x+c*z;
   if(m===21&&reaction){
    const f=reaction.gift;
    data[i]+=(-1.754-x0-s*.585)*f;
    data[i+2]+=(3.18-z0-c*.585)*f;
    data[i+1]+=.412*f+sin(Math.PI*f)*.37
   }
   data[i+3]=c*src[j+3]+s*src[j+5];data[i+5]=-s*src[j+3]+c*src[j+5]
  }
  for(let j=0;j<6;j++){
   const [u,v]=sides[[0,1,2,0,2,3][j]],i=actor.sx+j*12;
   data[i]=x0+u*.75;data[i+1]=.19-streetDrop();data[i+2]=z0+v*.65
  }
  if(gl){
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferSubData(gl.ARRAY_BUFFER,actor.start*4,data.subarray(actor.start,actor.start+src.length));
   gl.bufferSubData(gl.ARRAY_BUFFER,actor.sx*4,data.subarray(actor.sx,actor.sx+72))
  }
 }
 // Dynamic meshes share the same transforms in WebGL and the software renderer.
 const walkers=[],pedestrians=[];
 let catMesh=null;
 function appendMesh(base){
  if(cursor+base.length>data.length){
   const grown=new Float32Array(Math.max(data.length*2,cursor+base.length));
   grown.set(data);data=grown
  }
  data.set(base,cursor);cursor+=base.length
 }
 function flush(start,n){
  if(!gl)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferSubData(gl.ARRAY_BUFFER,start*4,data.subarray(start,start+n))
 }
 function addWalker(lane){
  const start=cursor,ns=shades.length;
  let base=pedestrians[lane];
  if(base)appendMesh(base);
  else{
   customer(0,0,!lane&&Town.counter().phase===0,lane===1?2:lane===2?1:choice,true);
   shades.length=ns;base=data.slice(start,cursor);
   if(lane)pedestrians[lane]=base
  }
  walkers.push({lane,start,base})
 }
 function streetPose(t,enter,reaction){
  for(const w of walkers){
   const {lane,start,base}=w;
   let x,z,y,a,step,scale=1;
   if(lane){
    const dir=lane===1?1:-1;
    const dx=((t*(lane===1?1.27:1.47)+(lane===1?12:7))%32)-16;
    x=dir*dx;z=lane===1?5.94:6.86;y=.046;a=dir*1.57;scale=lane===1?.84:.9;
    step=sin(dx*6.1)
   }else{
    if(!enter&&w.arrived&&!reaction)continue;
    w.arrived=!enter;
    const f=Math.max(0,(enter-.15)/.85);
    x=-1.867+f*.56;z=2.749+f*3.12;y=.127*Math.max(0,Math.min(1,(4.28-z)/.41))+.054*Math.min(1,Math.max(0,(z-3.87)/.41));
    a=.226+Math.min(1,enter/.19)*3.05;step=sin(f*18.85)
   }
   const gesture=!lane&&reaction;
   if(gesture)a+=gesture.turn;
   const c=cos(a),s=sin(a),bob=.048*abs(step);
   const raised=gesture?gesture.arms:0,ca=cos(raised),sa=sin(raised);
   const tilt=gesture?gesture.lean:0,nod=gesture?gesture.bow:0;
   const ct=cos(tilt),st=sin(tilt),cn=cos(nod),sn=sin(nod);
   for(let j=0;j<base.length;j+=12){
    const m=base[j+11],i=start+j,leg=m===14?1:m===15?-1:0,arm=m===16?1:m===17?-1:0;
    let dx=base[j],dy=base[j+1],dz=base[j+2]+step*(leg*.23*Math.max(0,1-base[j+1]*1.48)-arm*.48*Math.max(0,1.01-base[j+1]));
    if(gesture){
     if(arm&&(!gesture.one||arm===1)){
      const u=dx-arm*.317,v=dy-1.006;
      dx=arm*.317+u*ca-arm*v*sa;dy=1.006+arm*u*sa+v*ca
     }
     if(dy>.58){
      const h=dy-.58;
      dy=.58+h*cn-dz*sn;dz=h*sn+dz*cn;
      const bent=dy-.58;dy=.58+bent*ct+dx*st;dx=dx*ct-bent*st
     }
     dy+=gesture.lift
    }
    data[i]=x+scale*(c*dx+s*dz);data[i+2]=z+scale*(c*dz-s*dx);
    data[i+1]=y+scale*(dy+(leg?Math.max(0,step*leg)*.117:bob));
    data[i+3]=base[j+3]*c+base[j+5]*s;data[i+5]=base[j+5]*c-base[j+3]*s
   }
   for(let j=0;j<6;j++){
    let i=w.sx+j*12,[u,v]=sides[[0,1,2,0,2,3][j]];
    data[i]=x+u*.71;data[i+1]=y+.037;data[i+2]=z+v*.65
   }
   flush(start,base.length);flush(w.sx,72)
  }
 }
let Rooms,prefix=null;
function build(opts){
  walkers.length=0;
  const street=streetscape({box,ball,rod,cyl,group,deep,gold,cream});
  Rooms??=makeRooms({box,ball,rod,around,group,cyl,disc,pipe,shadow,pot,towels,soap,windowFrame,basket3,customer,flower,bush,fence,plaque,lightBulb,wood,cream,pink,blue,tan,honey,gold,deep,dark,snow,shine,choose,rnd});
  palette=Journal.theme();level=opts.level;power=opts.power;wrapped=opts.wrapped;opened=opts.opened;
  phase=opts.phase;choice=opts.choice;isMenu=opts.menu;
  cursor=0;shades=[];seed=1768;tr=[...X,...Y,...Z,...O];
  // Keep scenery and room fittings resident. Only orders, equipment and characters change on handoff.
  const wash=!isMenu&&District.zone()==='wash';
  const key=[isMenu,wash,level,wrapped,opened,state.paint,Journal.season()].join('/');
  let offset=0;
  if(!isMenu&&prefix?.key===key){
   offset=cursor=prefix.end;seed=prefix.seed;shades=prefix.shades.slice()
  }else{
   garden();seed=106;
   if(wash){street.lane();inside()}
   prefix=isMenu?null:{key,end:cursor,seed,shades:shades.slice()}
  }
  if(isMenu)outside();else if(wash)laundryProps();else Rooms.draw();
  actor=null;staticCount=cursor/12;
  if(!isMenu&&District.zone()==='wash'){addWalker(1);addWalker(2);if(Town.counter())addWalker(0)}
  if(!isMenu)player();vertexCount=cursor/12;
  for(const f of shades)f();shades=[];tr=[...X,...Y,...Z,...O];
  for(const w of walkers){w.sx=cursor;shadow(0,0,0,.7,.6,.38);shades.pop()();tr=[...X,...Y,...Z,...O]}
  if(actor){actor.sx=cursor;shadow(0,0,0,.74,.62,.57);shades.pop()();tr=[...X,...Y,...Z,...O]}
  upload(offset)
 }
 // Depth-buffered triangle projection for systems with WebGL switched off.
 let painter,samples,zbuf,frameImage;
 function software(c){
  painter=c.getContext('2d');samples=atlas().getContext('2d').getImageData(0,0,1024,2048).data
 }
 function cpuDraw(cam,axes,t,opening){
  const w=canvas.width,h=canvas.height;
  if(!frameImage||frameImage.width!==w||frameImage.height!==h)frameImage=painter.createImageData(w,h);
  const px=frameImage,rgba=px.data;rgba.fill(0);
  if(!zbuf||zbuf.length!==w*h)zbuf=new Float32Array(w*h);
  zbuf.fill(-1e3);
  const k=h/cam.h,ax=axes[0],ay=axes[1],az=axes[2];
  const sum=(i,d)=>data[i]*d[0]+data[i+1]*d[1]+(data[i+2]-(opening&&data[i+11]===7?1.53*opening:0))*d[2];
  const dx=w*cam.x-k*dot(cam.t,ax),dy=h*cam.y+k*dot(cam.t,ay);
  for(let i=0;i<cursor;i+=36){
   const x0=dx+k*sum(i,ax),x1=dx+k*sum(i+12,ax),x2=dx+k*sum(i+24,ax);
   const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(w-1,Math.max(x0,x1,x2));
   if(right<left)continue;
   const y0=dy-k*sum(i,ay),y1=dy-k*sum(i+12,ay),y2=dy-k*sum(i+24,ay);
   const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bottom=Math.min(h-1,Math.max(y0,y1,y2));
   if(bottom<top)continue;
   let a=x1-x0,b=x2-x0,c=y1-y0,d=y2-y0,area=a*d-b*c;
   if(abs(area)<1e-5)continue;
   a/=area;b/=area;c/=area;d/=area;
   const z0=sum(i,az),z1=sum(i+12,az)-z0,z2=sum(i+24,az)-z0;
   const sh=data[i+11]<0,paint=data[i+9]>=0;
   const L=j=>.843+.13*data[j+4]+.22*Math.max(0,sum(j+3,sun));
   const l0=L(i),l1=L(i+12)-l0,l2=L(i+24)-l0;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    let f=d*(x-x0)-b*(y-y0),g=a*(y-y0)-c*(x-x0);
    if(f<0||g<0||f+g>1)continue;
    let at=x+y*w,z=z0+z1*f+z2*g;if(z<zbuf[at])continue;
    const light=255*(l0+l1*f+l2*g);
    let r=data[i+6]*light,q=data[i+7]*light,v=data[i+8]*light;
    if(sh||paint){
     let u=data[i+9]*(1-f-g)+data[i+21]*f+data[i+33]*g;
     let l=data[i+10]*(1-f-g)+data[i+22]*f+data[i+34]*g;
     if(sh){
      let m=1+data[i+11]*Math.max(0,1-u*u-l*l)**2;
      rgba[at*4]*=m;rgba[at*4+1]*=m;rgba[at*4+2]*=m;continue
     }
     let n=4*(Math.floor(u*1023)+1024*Math.floor(l*2047));if(samples[n+3]<128)continue;
     r=samples[n];q=samples[n+1];v=samples[n+2]
    }
    zbuf[at]=z;rgba[4*at]=r;rgba[4*at+1]=q;rgba[4*at+2]=v;rgba[4*at+3]=255
   }
  }
  if(Shift.dusk>0){const d=Shift.dusk;for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){rgba[i]+=8*d;rgba[i+1]*=1-.24*d;rgba[i+2]=rgba[i+2]*(1-.3*d)+17*d}}
  painter.putImageData(px,0,0);frameNo++;dirty=false
 }

 return {init,build,render,get info(){return {tris:vertexCount/3,webgl:!!gl,frameNo}}}
})();
