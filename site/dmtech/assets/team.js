{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}, span=(p,a,b)=>ease((p-a)/(b-a));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- меню ---------- */
const menu=$('#menu'), burger=$('#burger');
const toggle=o=>{menu.hidden=!o;burger.setAttribute('aria-expanded',o);burger.textContent=o?'Закрыть':'Меню';$('#nav').style.color=o?'#0b0b0d':'#fff';document.body.style.overflow=o?'hidden':''};
burger.onclick=()=>toggle(menu.hidden);
addEventListener('keydown',e=>e.key==='Escape'&&toggle(false));

/* ---------- фигуры из кубиков: [x,y,z,масштаб,цвет,знак] ---------- */
const N=1500, C={k:'#17171b',w:'#ffffff',b:'#005cfa',v:'#764aef',g:'#07c755',y:'#f0ff66',p:'#ff8ae6',o:'#ff8428',a:'#ffc02e',s:'#e4e7ee',r:'#ff4438',sk:'#8fc3ff',br:'#8a4b22',l:'#d79bff'};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
const S=.95;
/* объём → только видимая оболочка */
const shell=(x0,x1,y0,y1,z0,z1,f,o=[0,0,0])=>{const r=[];
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const c=f(x,y,z);if(!c)continue;
    if(f(x+1,y,z)&&f(x-1,y,z)&&f(x,y+1,z)&&f(x,y-1,z)&&f(x,y,z+1)&&f(x,y,z-1))continue;
    r.push([x+o[0],y+o[1],z+o[2],S,c])}return r};

function chaos(){const r=[];for(let i=0;i<N;i++){const big=i<46, mid=i<300;
  const a=rr(0,6.283),q=Math.pow(rnd(),.6)*(big?15:22)+ (big?4:2),y=rr(-1,1)*(big?9:13)*(1-q/40);
  r.push([Math.cos(a)*q,y,Math.sin(a)*q,big?rr(1.9,3.6):mid?rr(.8,1.5):rr(.18,.55),pick([C.b,C.v,C.g,C.y,C.p,C.o,C.w,C.w]),mid?1+Math.floor(rnd()*16):0])}return r}


/* ---------- фигуры команд ---------- */
const FONT={'0':'01110100011001110101110011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100110010001000011111','3':'11110000010000101110000010000111110','4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110','6':'01110100001000011110100011000101110','7':'11111000010001000100010000100001000','8':'01110100011000101110100011000101110','9':'01110100011000101111000010000101110','+':'00000001000010011111001000010000000','–':'00000000000000011111000000000000000','%':'11001110010001000100010001001110011','<':'00010001000100010000010000010000010','×':'00000100010101000100010101000100000',',':'00000000000000000000001100010001000','/':'00001000010001000100010001000010000'};
function word(t,cs){const r=[],W=[...t].length*6-1;[...t].forEach((ch,n)=>{const g=FONT[ch];for(let i=0;i<35;i++)if(g[i]=='1'){const x=n*6+i%5-(W-1)/2,y=3-Math.floor(i/5);
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++)r.push([x*2+a-.5,y*2+b-.5,z-.5,S,cs[n%cs.length]])}});r.box=[W*2+3,17];return r}
/* стена из кубиков в цветах настоящей фотографии */
const wall=w=>{const r=[];for(let y=0;y<w.r;y++)for(let x=0;x<w.c;x++){const i=(y*w.c+x)*6;r.push([x-(w.c-1)/2,(w.r-1)/2-y,0,.97,'#'+w.d.substr(i,6)])}return r};
const pic=(rows,map,f)=>{const r=[];rows.forEach((l,y)=>[...l].forEach((ch,x)=>map[ch]&&r.push(f(x,y,map[ch]))));return r};
const SH={
 laptop(){const r=[];
  for(let x=-11;x<=11;x++)for(let z=0;z<=11;z++){const key=z>1&&z<8&&Math.abs(x)<10,pad=z>8&&z<11&&Math.abs(x)<3;r.push([x,-7,z,S,pad?C.s:key?((x*3+z*5)%7?C.k:pick([C.b,C.p,C.y])):'#c9cbd6'])}
  const code=[[1,4,C.p],[5,9,C.w],[2,7,C.y],[8,12,C.g],[3,6,C.sk],[7,14,C.w],[3,10,C.o],[1,3,C.p],[4,8,C.g],[2,5,C.y],[6,13,C.sk]],at={};
  [[0,1,6,C.p],[0,8,11,C.w],[1,2,9,C.y],[1,11,16,C.g],[2,2,5,C.sk],[2,7,14,C.w],[3,3,12,C.o],[4,3,7,C.p],[4,9,17,C.sk],[5,2,8,C.g],[6,1,5,C.y],[6,7,10,C.w]].forEach(([l,a,b,c])=>{for(let x=a;x<=b;x++)at[x+','+l*2]=c});
  for(let y=0;y<16;y++)for(let x=0;x<23;x++){const e=!x||x==22||!y||y==15;r.push([x-11,9.5-y,-1,S,e?'#c9cbd6':at[(x-2)+','+(y-2)]||C.k])}
  for(let i=0;i<46;i++){const a=i*2.4,q=rr(13,19);r.push([Math.cos(a)*q,rr(-7,12),Math.sin(a)*q*.6-3,rr(.9,2.1),pick([C.b,C.v,C.g,C.y,C.p,C.o,C.w]),1+i%16])}
  return r},
 pencil(){const r=[];
  const art=['.................','...ppp.....ppp...','..ppppp...ppppp..','.ppppppp.ppppppp.','.ppppppppppppppp.','.oooooooooooooo..','.ooooooooooooo...','..aaaaaaaaaaa....','...aaaaaaaaa.....','....yyyyyyy......','.....yyyyy.......','......ggg........','.......g.........','.................','.................'];
  art.forEach((l,z)=>[...l].forEach((ch,x)=>r.push([x-10,-8,z-7,S,{p:C.p,o:C.o,a:C.a,y:C.y,g:C.g}[ch]||C.w])));
  const tip=[1.5,-6.6,-1];
  for(let i=0;i<24;i++){const q=i<1?.3:i<6?i*.42:2.35;for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const d=Math.hypot(x,z);if(d>q+.25||(i>5&&i<23&&d<1.5))continue;
    const c=i<2?C.k:i<6?'#ffd9a8':i<18?((x+z)%2?C.b:'#2f7bff'):i<20?C.s:C.p;r.push([tip[0]+x+i*.34,tip[1]+i*.92,tip[2]+z-i*.12,S,c])}}
  return r},
 scales(){const r=[];
  for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)r.push([x,-10,z,S,C.k]);for(let y=-9;y<8;y++)for(const[x,z]of[[0,0],[1,0],[0,1],[1,1]])r.push([x-.5,y,z-.5,S,C.k]);
  const ty=x=>8+x*.035;for(let x=-12;x<=12;x++)for(const z of[-.5,.5])r.push([x,ty(x),z,S,C.y]);r.push([0,9.6,0,2.4,C.o,15]);
  for(const s of[-1,1]){const X=s*11,Y=ty(X)-9;for(let i=1;i<8;i++)for(const q of[-1,1])r.push([X+q*i*.55,ty(X)-i*1.1,0,.55,C.k]);
    for(let x=-5;x<=5;x++)for(let z=-4;z<=4;z++)if(Math.hypot(x,z*1.15)<5.3)r.push([X+x,Y,z,S,C.w])}
  // слева желания пользователя (сердце), справа интересы бизнеса (растущие столбики)
  ['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'].forEach((l,y)=>[...l].forEach((c,x)=>{if(c=='p')for(const z of[-.5,.5])r.push([-11+x-3,ty(-11)-3-y+.2,z,S,'#ff4fa8'])}));
  [[-3,2,C.o],[0,4,C.a],[3,6,C.b]].forEach(([x,h,c])=>{for(let y=0;y<h;y++)for(const a of[-.5,.5])for(const z of[-.5,.5])r.push([11+x+a,ty(11)-8+y,z,S,c])});
  return r},
 lens(){const r=[];
  for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){const d=Math.hypot(x,y);if(d<9.2&&d>7)for(const z of[0,1])r.push([x-2,y+4,z,S,C.k]);
    else if(d<=6.4){const eye=(Math.abs(x)==2||Math.abs(x)==3)&&(y==1||y==2),mouth=(y==-3&&Math.abs(x)<3)||(y==-2&&Math.abs(x)==3);r.push([x-2,y+4,-1,S,eye||mouth?C.k:C.y])}}
  for(let i=0;i<12;i++)for(let a=-1;a<=1;a++)for(let z=0;z<2;z++){r.push([4.8+i*.72+a*.7,-2.8-i*.72+a*.7,z,S,i<2?C.s:C.p]);}
  for(let i=0;i<120;i++){const a=i*2.4,q=rr(12,19);r.push([Math.cos(a)*q,-11+rr(0,.4),Math.sin(a)*q*.55,rr(.8,1.5),pick([C.w,C.p,C.sk,C.o,C.l,C.g])])}
  return r},
 puzzle(d){const r=[],kn=(x,y)=>Math.hypot(x,y)<2.9;
  for(let x=-6;x<=10;x++)for(let y=-6;y<=6;y++){const body=x<=6,top=Math.hypot(x,y-7)<2.9;if((body&&!top)||(x>6&&kn(x-8,y)))for(const z of[0,1,2])if(z!=1||x==-6||Math.abs(y)==6)r.push([x-7-d,y+d*.35,z-1,S,(x+y)%2?C.v:'#8560f5'])}
  for(let x=7;x<=19;x++)for(let y=-6;y<=9;y++){const hole=kn(x-8,y),top=y>6&&Math.hypot(x-13,y-7)<2.9;if((y<=6&&!hole)||top)for(const z of[0,1,2])if(z!=1||x==19||Math.abs(y)==6||x==7)r.push([x-7+d,y-d*.35,z-1,S,(x+y)%2?C.y:'#e2f24e'])}
  return r}
};
const P=window.PAGE,built=[],info=[];
const add=e=>{const l=e.word?word(e.word,e.colors.map(c=>C[c])):e.wall?wall(e.wall):e.shape=='chaos'?chaos():SH[e.shape](e.arg);built.push(l);info.push(e);return built.length-1};
const D={};P.chapters.forEach(c=>{D[c.id]={...c,st:c.states.map(add)};});
const K=built.length,orders=[],kin=k=>info[k].arg!==undefined&&k&&info[k-1].shape==info[k].shape;
built.forEach((l,k)=>{if(l.length>N)l.length=N;if(kin(k)){orders[k]=orders[k-1];return}const o=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]]}orders[k]=o});

const canvas=$('#gl');let R;
try{R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){}
const secs=$$('.ch').map((el,i)=>({el,id:el.id,i,pin:$('.pin',el),steps:$$('.step',el),tags:$$('.tag',el),shot:$('.shot',el)}));
if(!R){document.documentElement.classList.add('nogl');canvas.remove();$$('.step').forEach(e=>e.classList.add('on'))}else start();

async function start(){
const small=Math.min(innerWidth,innerHeight)<700;
let dpr=Math.min(devicePixelRatio||1,small?1.6:1.75);
R.setPixelRatio(dpr);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;
try{await Promise.race([document.fonts.load('700 80px Unbounded','А{'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
const pos=new Float32Array(N*K*4),col=new Float32Array(N*K*4),rot=new Float32Array(N*K*4);
const tc=new THREE.Color(),q=new THREE.Quaternion(),eu=new THREE.Euler();
built.forEach((l,k)=>{for(let j=0;j<N;j++){const i=orders[k][j],o=(k*N+i)*4,b=l[j]||[rr(-14,14),rr(-12,12),rr(-14,14),0,C.w];
  pos.set([b[0],b[1],b[2],b[3]],o);tc.set(b[4]);col.set([tc.r,tc.g,tc.b,b[5]||0],o);
  info[k].shape=='chaos'?q.setFromEuler(eu.set(rr(-.7,.7),rr(-3,3),rr(-.7,.7))):q.identity();rot.set([q.x,q.y,q.z,q.w],o)}});
const tex=d=>{const t=new THREE.DataTexture(d,N,K,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t};

/* знаки на гранях: код и азбука */
const ac=document.createElement('canvas');ac.width=ac.height=1024;const g=ac.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 150px Unbounded,Arial,sans-serif';
[...'{}<>/;АБВ7&*+?=@'].forEach((c,i)=>g.fillText(c,(i%4+.5)*256,(Math.floor(i/4)+.5)*256+8));
const atlas=new THREE.CanvasTexture(ac);atlas.generateMipmaps=true;atlas.minFilter=THREE.LinearMipmapLinearFilter;atlas.anisotropy=4;

const U={tP:{value:tex(pos)},tC:{value:tex(col)},tR:{value:tex(rot)},tG:{value:atlas},uA:{value:0},uB:{value:0},uT:{value:0},uTime:{value:0},uIn:{value:0},uX:{value:999},uM:{value:new THREE.Vector3(99,99,99)}};
const VERT=`attribute float aId;uniform sampler2D tP,tC,tR;uniform float uA,uB,uT,uTime,uIn;uniform vec3 uM;uniform float uX;
varying vec3 vTint;varying float vG;varying vec2 vF;vec4 gP,gQ;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void blk(){int i=int(aId+.5);ivec2 a=ivec2(i,int(uA+.5)),b=ivec2(i,int(uB+.5));
 vec4 pa=texelFetch(tP,a,0),pb=texelFetch(tP,b,0),ca=texelFetch(tC,a,0),cb=texelFetch(tC,b,0);
 float h=h1(aId),d=h*.45,t=clamp((uT-d)/.55,0.,1.);t=t*t*(3.-2.*t);
 float ch=0.;
 vec3 p=mix(pa.xyz,pb.xyz,t);float far=min(length(pb.xyz-pa.xyz)*.22,5.)*sin(t*3.14159);
 p+=far*vec3(sin(aId*1.7),cos(aId*2.3)+.4,sin(aId*3.1));
 float an=uTime*.05*ch;float cs=cos(an),sn=sin(an);vec3 pc=vec3(p.x*cs-p.z*sn,p.y+sin(uTime*.7+aId)*.35,p.x*sn+p.z*cs);p=mix(p,pc,ch);
 vec3 m=p-uM;p+=normalize(m+.001)*exp(-dot(m,m)/16.)*3.2*ch;
 float s=mix(pa.w,pb.w,t);s*=smoothstep(h*.6,h*.6+.4,uIn);
 if(uX<900.&&abs(p.x-uX)>20.)s=0.;
 vec4 q=normalize(mix(texelFetch(tR,a,0),texelFetch(tR,b,0),t));
 float w=(far*.5+ch*uTime*.16*(h-.5)*2.);vec3 ax=normalize(vec3(h-.5,h1(aId+3.)-.5,h1(aId+7.)-.5));vec4 r=vec4(ax*sin(w*.5),cos(w*.5));
 q=vec4(r.w*q.xyz+q.w*r.xyz+cross(r.xyz,q.xyz),r.w*q.w-dot(r.xyz,q.xyz));
 gP=vec4(p,s);gQ=q;vTint=mix(ca.rgb,cb.rgb,t);vG=t<.5?ca.a:cb.a;vF=uv;}
`;
const patch=frag=>s=>{Object.assign(s.uniforms,U);
  s.vertexShader=VERT+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nblk();').replace('#include <beginnormal_vertex>','vec3 objectNormal=qr(gQ,normal);').replace('#include <begin_vertex>','vec3 transformed=qr(gQ,position*gP.w)+gP.xyz;');
  if(frag)s.fragmentShader='varying vec3 vTint;varying float vG;varying vec2 vF;uniform sampler2D tG;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 tint=vTint;if(vG>.5){float k=floor(vG-.5);vec2 c=vec2(mod(k,4.),3.-floor(k/4.));
     float gl=textureGrad(tG,(clamp(vF,.02,.98)+c)/4.,dFdx(vF)/4.,dFdy(vF)/4.).r;float L=dot(tint,vec3(.3,.6,.1));tint=mix(tint,L>.32?vec3(.012):vec3(1.),gl);}
   diffuseColor.rgb=tint;`)};


const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;
const sun=new THREE.DirectionalLight('#fff',2.5);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);
Object.assign(sun.shadow.camera,{left:-44,right:44,top:30,bottom:-30,near:1,far:130});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=3;
scene.add(sun,sun.target,new THREE.HemisphereLight('#fff','#99a',.75));
const box=new THREE.RoundedBoxGeometry(1,1,1,small?1:2,.11);
const geo=new THREE.InstancedBufferGeometry();geo.index=box.index;for(const k of['position','normal','uv'])geo.setAttribute(k,box.attributes[k]);
geo.setAttribute('aId',new THREE.InstancedBufferAttribute(Float32Array.from({length:N},(_,i)=>i),1));geo.instanceCount=N;
const mat=new THREE.MeshStandardMaterial({roughness:.34,metalness:0});mat.onBeforeCompile=patch(true);
const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dep.onBeforeCompile=patch(false);
const blocks=new THREE.Mesh(geo,mat);blocks.customDepthMaterial=dep;blocks.frustumCulled=false;blocks.castShadow=blocks.receiveShadow=true;scene.add(blocks);
/* фон: граница глав движется вместе со страницей, край собран из пикселей */
const bgU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},y:{value:-9},r:{value:1},n:{value:small?12:26},m:{value:0},f:{value:.04},s:{value:1}};
const bgS=new THREE.Scene(),bgC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
bgS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,uniforms:bgU,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform vec3 a,b;uniform float y,r,n,m,f,s;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
 void main(){float c=1./n,cy=max(c*r*s,1e-4);float d=y-v.y;float row=floor(d/cy);float k=h(vec2(floor(v.x/c),7.));float on=d<0.?0.:step(k*4.,row+.99);gl_FragColor=vec4(mix(a,b,on),m>0.?smoothstep(m-f,m,v.y):1.);}`})));
const raw=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const css=c=>`rgba(${c.map(x=>Math.round(x*255))},.996)`;
const setRaw=(u,c)=>u.value.setRGB(c[0],c[1],c[2],THREE.LinearSRGBColorSpace);


secs.forEach(s=>Object.assign(s,D[s.id]));
/* размеры кадра под каждое состояние: [ширина, высота, азимут, высота камеры, центр y] */
const FR=k=>{const e=info[k];if(e.wall)return[e.wall.c,e.wall.r,0,0,0];if(e.word)return[...built[k].box,.32,.12,0];return e.frame};
const camOf=(k,time)=>{const f=FR(k),sway=calm||info[k].wall?0:Math.sin(time*.4+k)*.16;return[0,f[4]||0,0,f[2]+sway,f[3],f[0],f[1]]};
const seg=(s,p)=>{const c=s.cuts||[];for(let i=0;i<c.length;i++){if(p<c[i]-.05)return[s.st[i],s.st[i],0,i];if(p<c[i]+.05)return[s.st[i],s.st[i+1],(p-c[i]+.05)/.1,p<c[i]?i:i+1]}const l=s.st.length-1;return[s.st[l],s.st[l],0,l]};
const cam=new THREE.PerspectiveCamera(30,1,.5,600),v=new THREE.Vector3();
const place=(k,w,h,uw,uh,sx,sy,mx=0,my=0)=>{const T=Math.tan(15*Math.PI/180),asp=w/h,d=Math.max(k[6]/2/T/uh,k[5]/2/(T*asp)/uw),az=k[3]+mx,el=k[4]+my;
  cam.aspect=asp;cam.position.set(k[0]+Math.sin(az)*Math.cos(el)*d,k[1]+Math.sin(el)*d,k[2]+Math.cos(az)*Math.cos(el)*d);cam.lookAt(k[0],k[1],k[2]);
  cam.setViewOffset(w,h,-sx*w,sy*h,w,h);cam.updateMatrixWorld()};


let W=0,H=0,VH=0,sy=scrollY,mx=0,my=0,tx=0,ty=0,phoneUI=false,last=0,slow=0,fr=0,intro=calm?1:0,end=1e9,nav=80;
const right=els=>{let m=0;const g=document.createRange();for(const e of els){g.selectNodeContents(e);m=Math.max(m,g.getBoundingClientRect().right+(e.classList.contains('btn')?24:0))}return m};
const size=()=>{W=document.documentElement.clientWidth;H=canvas.clientHeight;VH=secs[0].pin.clientHeight;phoneUI=W<=820;R.setPixelRatio(dpr);R.setSize(W,H,false);bgU.r.value=W/H;
  secs.forEach(s=>{s.top=s.el.offsetTop;s.len=s.el.offsetHeight-VH;const b=s.steps.length?s.steps:$$('.copy',s.el);s.th=b.map(e=>e.offsetHeight);s.tr=b.map(e=>right(e.querySelectorAll('h1,h2,p,.btn')))});
  end=$('#more').offsetTop;nav=$('#nav').offsetHeight};
size();addEventListener('resize',size);document.fonts.ready.then(size);
if(matchMedia('(hover:hover)').matches&&!calm)addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1});
const byStep=(s,p,m)=>{let h=m[0]||0;if(m.length>1)(s.cuts||[]).forEach((x,i)=>h=mix(h,m[i+1],span(p,x-.05,x+.05)));return h};
const textTop=(s,p)=>VH-byStep(s,p,s.th),textRight=(s,p)=>phoneUI?0:byStep(s,p,s.tr);
const zone=(x0,x1,y0,y1)=>[(x0+x1)/2/W-.5,.5-(y0+y1)/2/H,Math.max(.07,(y1-y0)/H)*.92,Math.max(.07,(x1-x0)/W)*.92];
const free=(s,p)=>phoneUI?zone(0,W,nav+8,textTop(s,p)-16):zone(textRight(s,p)+50,W-30,nav+16,VH-34);
const where=y=>{for(let i=0;i<secs.length;i++){const s=secs[i];if(y<=s.top+s.len||i==secs.length-1)return{i,p:clamp((y-s.top)/s.len),t:0};const n=secs[i+1];if(y<n.top)return{i,p:1,t:clamp((y-s.top-s.len)/(n.top-s.top-s.len))}}};

function frame(now){requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000||.016);last=now;
  const Y=scrollY;sy=calm?Y:Math.abs(Y-sy)>VH*3?Y:mix(sy,Y,1-Math.exp(-dt*9));
  const over=Y+44>end,under=over?null:secs.filter(s=>s.top<=Y+44).pop();
  $('#nav').style.color=!menu.hidden?'#0b0b0d':under?under.ink:'#fff';$('#nav').style.background=under||!menu.hidden?'':'#0b0b0dfa';
  canvas.style.visibility=Y>end?'hidden':'';
  if(Y>end||document.visibilityState=='hidden')return;
  if(fr++>40&&dt<.05){slow=mix(slow,dt,.05);if(slow>.026&&dpr>1){dpr=Math.max(1,dpr-.25);slow=0;size()}}
  const time=now/1000;U.uTime.value=calm?0:time;intro=Math.min(1,intro+dt/1.6);U.uIn.value=intro;mx=mix(mx,tx,.06);my=mix(my,ty,.06);
  const w=where(sy),s=secs[w.i],n=secs[w.i+1];
  let[A,B,T]=seg(s,w.p);if(w.t>0){A=s.st.at(-1);B=n.st[0];T=w.t}
  U.uA.value=A;U.uB.value=B;U.uT.value=T;
  // вторая половина перелёта обходит разницу углов, стена снимается строго в лоб
  const e=ease(T),k0=camOf(A,time),k1=camOf(B,time),k=k0.map((x,i)=>mix(x,k1[i],e)),bump=A!=B?Math.sin(e*Math.PI):0;k[5]*=1+bump*.25;k[6]*=1+bump*.25;
  let o=free(s,w.p);if(w.t>0){const q=free(n,0);o=o.map((x,i)=>mix(x,q[i],ease(w.t)))}
  const flat=info[A].wall&&A==B?0:1;
  sun.target.position.set(0,k[1],0);sun.position.set(16,k[1]+30,42);R.shadowMap.needsUpdate=true;
  const wy=where(Y),a0=secs[wy.i],b0=secs[wy.i+1];setRaw(bgU.a,raw(a0.bg));setRaw(bgU.b,raw((b0||a0).bg));bgU.y.value=b0?1-(b0.top-Y)/H:-9;
  const stair=x=>clamp((x.top-Y)/(VH*.45));bgU.s.value=b0?stair(b0):1;
  R.setScissorTest(false);R.setViewport(0,0,W,H);R.clear();R.render(bgS,bgC);
  place(k,W,H,o[3],o[2],o[0],o[1],mx*.09*flat,my*.05*flat);R.render(scene,cam);
  bgU.m.value=1-nav/H;bgU.f.value=34/H;R.render(bgS,bgC);bgU.m.value=0;
  secs.forEach(c=>{if(Math.abs(c.i-wy.i)>1)return;const out=clamp((Y-c.top-c.len)/VH),p=clamp((Y-c.top)/c.len),st=c.pin.style;
    st.setProperty('--now',css(raw(c.bg)));st.setProperty('--tw',textRight(c,p)+110+'px');st.setProperty('--mt',Math.ceil(4*W/bgU.n.value*stair(c))+'px');st.setProperty('--to',1-span(out,.01,.14));
    $$('.copy',c.el).forEach(el=>el.style.opacity=1-span(out,.01,phoneUI?.1:.14));
    if(c.steps.length>1){const j=(c.cuts||[]).filter(x=>p>=x).length;c.steps.forEach((el,i)=>el.classList.toggle('on',i==j))}else c.steps.forEach(el=>el.classList.add('on'));
    // настоящее фото проявляется ровно поверх стены из кубиков
    if(c.shot){const on=c==s&&!w.t;let q=0;if(on){const wl=info[A].wall;v.set(-wl.c/2,wl.r/2,.485).project(cam);const x0=(v.x*.5+.5)*W,y0=(.5-v.y*.5)*H;v.set(wl.c/2,-wl.r/2,.485).project(cam);const x1=(v.x*.5+.5)*W,y1=(.5-v.y*.5)*H;
        c.shot.style.transform=`translate(${x0}px,${y0}px)`;c.shot.style.width=x1-x0+'px';c.shot.style.height=y1-y0+'px';q=span(w.p,.12,.34)*(1-span(w.p,.9,.99))}
      c.shot.style.opacity=q}
    c.tags.forEach(el=>{const a=JSON.parse(el.dataset.at),r=JSON.parse(el.dataset.p),on=c==s&&!w.t&&w.p>=r[0]&&w.p<=r[1]&&intro>=1;if(c!=s){el.classList.remove('on');return}
      const f=a[3]||0,m=mix(info[A].arg||0,info[B].arg||0,T);v.set(a[0]+f*m,a[1]-f*m*.35,a[2]).project(cam);el.classList.toggle('on',on&&v.y<.92);
      const x=clamp((v.x*.5+.5)*W,12,W-12),yy=clamp((.5-v.y*.5)*H,70,VH-20),sp=el.firstElementChild.offsetWidth+(phoneUI?22:46);el.classList.toggle('l',x+sp>W-8);el.style.transform=`translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0)`})});
}
requestAnimationFrame(frame);
}

/* фото ниже: проявляются из крупных пикселей в чёткий снимок */
if(!calm&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);const im=x.target,go=()=>{const b=im.parentElement,c=document.createElement('canvas'),w=im.clientWidth,h=im.clientHeight;if(!w||!h)return;c.className='px';b.append(c);const g=c.getContext('2d'),A=im.naturalWidth/im.naturalHeight,B=w/h;
   const sw=A>B?im.naturalHeight*B:im.naturalWidth,sh=A>B?im.naturalHeight:im.naturalWidth/B,op=getComputedStyle(im).objectPosition.split(' '),sx=(im.naturalWidth-sw)*(parseFloat(op[0])/100),sy=(im.naturalHeight-sh)*(parseFloat(op[1])/100);
   const st=[9,16,28,48];let i=0;const f=()=>{if(i==st.length){c.remove();return}c.width=st[i];c.height=Math.max(1,Math.round(st[i]/B));g.drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);i++;setTimeout(f,110)};f()};
   im.complete&&im.naturalWidth?go():im.addEventListener('load',go,{once:true})}),{threshold:.15});$$('.ph>img').forEach(i=>io.observe(i))}
$$('[data-to]').forEach(b=>b.onclick=()=>{const r=$('#'+b.dataset.id);r.scrollBy({left:b.dataset.to*r.clientWidth*.8,behavior:calm?'auto':'smooth'})});
$$('video').forEach(m=>{if(calm){m.controls=true;return}new IntersectionObserver(e=>e[0].isIntersecting?m.play().catch(()=>{}):m.pause()).observe(m)});
}
