// Звук: семплы инструментов, драм-машина, голоса животных и предметов
export let ac=null;export const snd={on:true};
let out,wet,nz;const bufs=new Map();
export function audio(){
  if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    out=ac.createGain();const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;out.connect(c).connect(ac.destination);out.gain.value=snd.on?.9:0;
    const n=ac.sampleRate*1.3|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}
    const cv=ac.createConvolver();cv.buffer=b;wet=ac.createGain();wet.gain.value=.16;wet.connect(cv).connect(out);
    nz=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{return}
  if(ac.state!=='running')ac.resume?.().catch(()=>{})}
export function mute(on){snd.on=on;if(out)out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.02)}
const now=t=>Math.max(ac.currentTime,t||0);
const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
export function tone(f,d,v,type='sine',f2=f,at=0,t0=0,to){if(!ac)return;const t=now(t0)+at,o=ac.createOscillator(),g=env(t,.006,d,v);if(to){g.disconnect();g.connect(to)}o.type=type;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(g);o.start(t);o.stop(t+d+.05)}
export function noise(d,v,f,t0=0,type='bandpass',q=1,at=0){if(!ac)return;const t=now(t0)+at,s=ac.createBufferSource(),l=ac.createBiquadFilter();s.buffer=nz;s.loop=true;l.type=type;l.frequency.value=f;l.Q.value=q;s.connect(l).connect(env(t,.002,d,v));s.start(t,Math.random());s.stop(t+d+.05)}
const onset=b=>{const d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i+=7)m=Math.max(m,Math.abs(d[i]));let i=0;while(i<d.length&&Math.abs(d[i])<m*.012)i++;return Math.max(0,i/b.sampleRate-.001)};
const decode=a=>new Promise((y,n)=>{const p=ac.decodeAudioData(a,y,n);p?.catch?.(()=>{})});

/* ---------- инструменты ---------- */
const SUS=new Set(['organ','accordion','synth','violin','cello','trumpet','sax','flute','harmonica']);
export const INST={piano:'Пианино',epiano:'Электропиано',organ:'Орган',synth:'Синтезатор',accordion:'Аккордеон',guitar:'Гитара',eguitar:'Электрогитара',bass:'Бас',violin:'Скрипка',cello:'Виолончель',harp:'Арфа',trumpet:'Труба',sax:'Саксофон',flute:'Флейта',harmonica:'Гармоника',xylophone:'Ксилофон',musicbox:'Шкатулка',banjo:'Банджо',sitar:'Ситар',bells:'Колокола'};
export function load(k){if(!INST[k]||!ac)return Promise.resolve(null);if(!bufs.has(k))bufs.set(k,(async()=>{
    const r=await fetch(`snd/${k}.json`);if(!r.ok)throw 0;const j=await r.json(),m=new Map();
    await Promise.all(Object.entries(j).map(async([n,b])=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);const u=await decode(a.buffer);m.set(+n,{b:u,o:onset(u)})}));
    m.keys_=[...m.keys()].sort((a,b)=>a-b);ready.set(k,m);return m})().catch(()=>{bufs.delete(k);return null}));return bufs.get(k)}
const ready=new Map();
export function note(k,n,t0=0,v=.8,len=0){ // возвращает функцию «отпустить»
  if(!ac)return()=>{};const t=now(t0),m=ready.get(k);
  if(!m){load(k);tone(440*2**((n-69)/12),.7,v*.25,SUS.has(k)?'sawtooth':'triangle',undefined,0,t0);return()=>{}}
  const lo=m.keys_[0],hi=m.keys_.at(-1);while(n<lo-2)n+=12;while(n>hi+2)n-=12;
  let c=lo;for(const x of m.keys_)if(Math.abs(x-n)<Math.abs(c-n))c=x;
  const s=ac.createBufferSource(),g=ac.createGain(),{b,o}=m.get(c);s.buffer=b;s.playbackRate.value=2**((n-c)/12);g.gain.value=v*.62;s.connect(g);g.connect(out);g.connect(wet);s.start(t,o);
  let done=0;const off=at=>{if(done)return;done=1;const x=now(at),r=SUS.has(k)?.09:.22;g.gain.setTargetAtTime(0,x,r);s.stop(x+r*7)};if(len)off(t+len);return off}

/* ---------- драм-машина ---------- */
export const KIT=['Бочка','Малый','Хэт','Хэт откр.','Хлопок','Римшот','Том низ','Том верх','Крэш','Райд','Ковбелл','Шейкер','Бас до','Бас ми♭','Бас соль','Аккорд'];
export function drum(i,t0=0,v=.9){if(!ac)return;const t=now(t0),n=(d,g,f,ty,q,a)=>noise(d,g*v,f,t,ty,q,a),o=(f,d,g,ty,f2,a)=>tone(f,d,g*v,ty,f2,a,t);
  const hat=(d,g)=>{for(const f of [3170,4190,5210,6630,8090])o(f,d,g*.05,'square');n(d,g*.6,8500,'highpass')};
  ([()=>{o(155,.09,.8,'sine',55);o(56,.5,1,'sine',42,.02);n(.02,.35,3000)},()=>{o(215,.13,.6,'triangle',160);o(330,.08,.3,'triangle',240);n(.2,.62,2600,'highpass')},()=>hat(.05,.5),()=>hat(.42,.45),
    ()=>{for(const a of [0,.011,.023])n(.018,.8,1500,'bandpass',1.2,a);n(.2,.75,1400,'bandpass',.9,.032)},()=>{o(1700,.03,.5,'triangle',1500);o(520,.04,.4,'triangle');n(.02,.4,3500)},
    ()=>{o(120,.42,.85,'sine',70);n(.03,.2,900)},()=>{o(210,.32,.8,'sine',125);n(.03,.2,1500)},()=>{n(1.5,.5,5200,'highpass');for(const f of [2830,3910,5470])o(f,1.1,.035,'square')},()=>{for(const f of [3320,4810,6340])o(f,.8,.05,'square');n(.6,.16,9000,'highpass')},
    ()=>{o(562,.32,.28,'square');o(845,.32,.26,'square')},()=>{n(.045,.4,6800,'bandpass',1.4);n(.06,.3,6800,'bandpass',1.4,.05)},
    ...[32.7,38.89,49].map(f=>()=>{o(f*2,.55,.7,'sine',f*2*.995);o(f*2,.3,.22,'sawtooth')}),()=>{for(const f of [261.6,311.1,392,466.2])o(f,.45,.14,'sawtooth')}][i&15])()}

/* ---------- голоса ---------- */
const CLIP=new Set(['cat','cat2','dog','cow','pig','sheep','rooster','hen','crow','frog','birds','insects','engine','train','clock','fire']);
const clips=new Map();
export function clip(k){if(!ac||!CLIP.has(k))return Promise.resolve(null);if(!clips.has(k))clips.set(k,(async()=>{const r=await fetch(`snd/${k}.mp3`);if(!r.ok)throw 0;const b=await decode(await r.arrayBuffer());return{b,o:onset(b)}})().catch(()=>{clips.delete(k);return null}));return clips.get(k)}
// f: [[время,частота]...], форманты, хрип
function throat(pts,{type='sawtooth',v=.4,form=[],trem=0,vib=0,rough=0,lp=0}={}){const t=ac.currentTime+.01,d=pts.at(-1)[0],o=ac.createOscillator(),g=ac.createGain();o.type=type;
  pts.forEach(([x,f],i)=>i?o.frequency.exponentialRampToValueAtTime(f,t+x):o.frequency.setValueAtTime(f,t+x));
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.09,d*.2));g.gain.setValueAtTime(v,t+d*.65);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  const lfo=(f,a,to)=>{const l=ac.createOscillator(),k=ac.createGain();l.frequency.value=f;k.gain.value=a;l.connect(k).connect(to);l.start(t);l.stop(t+d)};
  if(vib)lfo(6,vib,o.frequency);if(trem)lfo(trem,v*.5,g.gain);
  if(rough){const s=ac.createBufferSource(),k=ac.createGain();s.buffer=nz;s.loop=true;k.gain.value=rough;s.connect(k).connect(o.frequency);s.start(t);s.stop(t+d)}
  const src=[o];if(form.length)for(const[f,q,a]of form){const b=ac.createBiquadFilter(),k=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;k.gain.value=a;o.connect(b).connect(k).connect(g)}
  else if(lp){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;o.connect(b).connect(g)}else o.connect(g);
  g.connect(out);g.connect(wet);src.forEach(s=>{s.start(t);s.stop(t+d+.05)})}
export function purr(d=1.8){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),k=ac.createGain(),e=ac.createGain();s.buffer=nz;s.loop=true;f.type='lowpass';f.frequency.value=330;g.gain.value=.5;l.type='sawtooth';l.frequency.value=25;k.gain.value=.5;l.connect(k).connect(g.gain);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(1.1,t+.25);e.gain.setValueAtTime(1.1,t+d*.7);e.gain.linearRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(e).connect(out);s.start(t);l.start(t);s.stop(t+d);l.stop(t+d)}
const SYN={
  whale:()=>{throat([[0,190],[.7,420],[1.3,240],[2.2,330]],{type:'triangle',v:.4,vib:5});throat([[0,95],[2.4,140]],{type:'sine',v:.3})},
  elephant:()=>throat([[0,330],[.18,620],[.8,690],[1.25,380]],{v:.75,rough:130,form:[[700,2,1],[1500,3,.8],[2700,4,.5]]}),
  bear:()=>throat([[0,75],[.4,105],[1.3,58]],{v:1,rough:55,form:[[260,1.5,1],[620,2,.7],[1100,3,.3]]}),
  roar:()=>{throat([[0,90],[.35,170],[1.7,55]],{v:1.1,rough:120,form:[[380,1.2,1],[850,1.6,.9],[1900,3,.4]]});noise(1.4,.2,700)},
  horse:()=>throat([[0,900],[.2,1250],[.6,950],[1.3,480]],{v:.6,trem:13,rough:90,form:[[1100,2,1],[2300,3,.6]]}),
  mouse:()=>{for(const a of [0,.13,.24])tone(2900,.08,.16,'sine',3900,a)},
  duck:()=>[0,.24,.46].forEach((a,i)=>setTimeout(()=>throat([[0,310],[.04,360],[.17,230]],{v:.8,rough:40,form:[[1050,4,1],[2300,5,.8]]}),a*1000)),
  owl:()=>{tone(390,.28,.4,'sine',360);tone(400,.6,.45,'sine',340,.42)},
  snake:()=>noise(1.2,.35,6500,0,'highpass'),
  ghost:()=>throat([[0,280],[.7,520],[1.8,240]],{type:'sine',v:.4,vib:14}),
  robot:()=>[660,990,740,1320,880].forEach((f,i)=>tone(f,.09,.16,'square',f*1.02,i*.1)),
  tv:()=>{noise(.35,.3,3000);[523,659,784,1047].forEach((f,i)=>tone(f,.25,.14,'square',f,.35+i*.12))},
  jingle:()=>[2093,2637,3136,2637,3520,4186].forEach((f,i)=>{tone(f,.5,.1,'sine',f,i*.09);noise(.05,.1,8000,0,'highpass',1,i*.09)}),
  balloon:()=>throat([[0,700],[.1,1150],[.2,900],[.34,1500]],{v:.3,rough:200,form:[[1500,3,1],[2800,4,.5]]})};
export const VOICES=new Set([...CLIP,...Object.keys(SYN)]);
let meow=0;
export function voice(k,v=1,rate=0){if(!ac||!VOICES.has(k))return false;if(SYN[k]){SYN[k]();return true}
  if(k==='cat'&&meow++%2)k='cat2';clip(k).then(c=>{if(!c)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=c.b;s.playbackRate.value=rate||.95+Math.random()*.1;g.gain.value=v*.8;s.connect(g);g.connect(out);s.start(0,c.o)});return true}
