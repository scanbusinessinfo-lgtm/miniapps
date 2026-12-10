/* «Ягодка и Медвежья гора» — платформер для сайта «Жимолость» */
(function(){
const cv=document.getElementById('pg-canvas');if(!cv)return;
const ctx=cv.getContext('2d'),W=960,H=540,GY=460;
const wrap=document.getElementById('pg-wrap'),ov=document.getElementById('pg-over'),ovT=document.getElementById('pg-title'),ovP=document.getElementById('pg-text'),ovB=document.getElementById('pg-btn');
const hero=new Image();hero.src='img/logo.webp';
const say=window.zhSpeak||function(){};

/* ---------- level ---------- */
const GROUND=[[0,1400],[1520,2600],[2730,3800],[3960,5200],[5200,6500]];
const PLAT=[[500,340,160],[820,280,120],[1120,340,200],[1700,330,160],[1950,250,150],[2300,330,200],[2880,320,180],[3180,240,170],[3520,330,130],[4100,330,200],[4440,250,170],[4800,330,160]];
const STUMP=[[1000,400,64,60],[2470,385,70,75],[3640,392,60,68],[4980,395,60,65]];
const CRATE=[[560,220],[1180,220],[2010,130],[3240,120],[4500,130]];
const BEARS=[900,1260,1820,2200,2420,3000,3330,3720,4200,4640,4880];
const CHECK=[60,2760,5260];
const ARENA=5300,AEND=6400;
let solids,crates,berries,bears,boss,jar,parts,P,cam,lives,score,checkpoint,state,shake,t,keys={},bossIntro;

function build(){
 solids=[];GROUND.forEach(([a,b])=>solids.push({x:a,y:GY,w:b-a,h:120,k:'g'}));
 PLAT.forEach(([x,y,w])=>solids.push({x,y,w,h:22,k:'p'}));
 STUMP.forEach(([x,y,w,h])=>solids.push({x,y,w,h,k:'s'}));
 solids.push({x:ARENA-40,y:0,w:40,h:GY-110,k:'wall',off:true});
 solids.push({x:AEND,y:0,w:60,h:GY,k:'rock'});
 crates=CRATE.map(([x,y])=>({x,y,w:44,h:44,used:false,bump:0}));crates.forEach(c=>solids.push(c));
 berries=[];
 const row=(x,y,n,dx=36)=>{for(let i=0;i<n;i++)berries.push({x:x+i*dx,y,got:false})};
 row(300,410,4);row(520,300,4);row(830,240,3);row(1140,300,5);row(1560,410,3);row(1720,290,4);row(1965,210,4);row(2320,290,5);
 row(2600,300,3,40);row(2900,280,5);row(3195,200,4);row(3530,290,3);row(3850,300,3,40);row(4120,290,5);row(4460,210,4);row(4810,290,4);
 bears=BEARS.map(x=>({x,y:GY-40,w:46,h:40,vx:-1.1,vy:0,alive:true,squash:0,ph:Math.random()*6}));
 boss={x:6050,y:GY-120,w:130,h:120,vx:-1.6,vy:0,hp:3,stun:0,hurt:0,jumpT:180,alive:true,dead:0,face:-1,ground:true};
 jar=null;parts=[];bossIntro=false;
}
function reset(full){
 if(!t)t=0;
 if(full){lives=3;score=0;checkpoint=CHECK[0];build()}
 P={x:checkpoint,y:GY-60,w:42,h:52,vx:0,vy:0,on:false,coyote:0,face:1,inv:full?0:90,sq:1};
 cam=Math.max(0,P.x-300);
 if(checkpoint>=ARENA-100){solids.find(s=>s.k==='wall').off=false}
}

/* ---------- audio ---------- */
let ac=null;
function beep(f,d=.08,type='square',v=.05){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(ac.destination);const n=ac.currentTime;g.gain.exponentialRampToValueAtTime(.0001,n+d);o.start(n);o.stop(n+d)}catch(e){}}
const sfx={jump:()=>beep(520,.12,'square',.04),berry:()=>{beep(880,.06,'triangle',.06);setTimeout(()=>beep(1320,.08,'triangle',.05),50)},stomp:()=>beep(180,.15,'sawtooth',.06),hurt:()=>beep(120,.3,'sawtooth',.07),boss:()=>beep(90,.4,'sawtooth',.08),win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,'triangle',.07),i*140))};

/* ---------- physics ---------- */
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function moveBody(o,isPlayer){
 o.x+=o.vx;
 for(const s of solids){if(s.off)continue;if(hit(o,s)){if(o.vx>0)o.x=s.x-o.w;else if(o.vx<0)o.x=s.x+s.w;o.hitWall=true;if(!isPlayer)o.vx=-o.vx}}
 o.vy=Math.min(o.vy+0.62,14);o.y+=o.vy;o.on=false;
 for(const s of solids){if(s.off)continue;if(hit(o,s)){
  if(o.vy>0){o.y=s.y-o.h;o.vy=0;o.on=true}
  else if(o.vy<0){o.y=s.y+s.h;o.vy=0;if(isPlayer&&s.used===false){bumpCrate(s)}}
 }}
}
function groundAhead(o){const fx=o.vx>0?o.x+o.w+2:o.x-2,fy=o.y+o.h+4;return solids.some(s=>!s.off&&fx>=s.x&&fx<=s.x+s.w&&fy>=s.y&&fy<=s.y+s.h)}
function bumpCrate(c){c.used=true;c.bump=10;for(let i=0;i<3;i++){berries.push({x:c.x+8+i*12,y:c.y-30-i*18,got:false,pop:20+i*6})}sfx.berry()}
function burst(x,y,col,n=10){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*6,vy:-Math.random()*6,l:30+Math.random()*20,c:col})}

function hurt(){
 if(P.inv>0)return;lives--;sfx.hurt();shake=12;burst(P.x+20,P.y+20,'#ff6f8e',14);
 if(lives<=0){state='over';showOver('Медведи оказались сильнее!',`Собрано ягод: ${score}. Попробуй ещё — прыгай медвежатам на макушку!`,'Играть снова');say('Не сдавайся! Попробуем ещё?');return}
 say(lives===1?'Осталось одно сердечко — осторожно!':'Ой! Мишка задел тебя!');
 P.inv=100;P.vy=-9;P.vx=-P.face*5;
}
function fell(){lives--;sfx.hurt();if(lives<=0){state='over';showOver('Ягодка упала в овраг!',`Собрано ягод: ${score}.`,'Играть снова');return}reset(false);say('Ух! Аккуратнее с оврагами!')}

function step(){
 t++;
 // player control
 const L=keys.left,R=keys.right,J=keys.jump;
 const acc=P.on?0.7:0.45;
 if(L){P.vx-=acc;P.face=-1}else if(R){P.vx+=acc;P.face=1}else P.vx*=P.on?0.78:0.94;
 P.vx=Math.max(-5.6,Math.min(5.6,P.vx));if(Math.abs(P.vx)<.05)P.vx=0;
 P.coyote=P.on?7:P.coyote-1;
 if(J&&!P.jheld&&P.coyote>0){P.vy=-13.6;P.coyote=0;P.sq=1.25;sfx.jump()}
 if(!J&&P.vy<-5)P.vy=-5;
 P.jheld=J;
 const wasOn=P.on;moveBody(P,true);if(P.on&&!wasOn)P.sq=.78;P.sq+=(1-P.sq)*.2;
 if(P.x<cam)P.x=cam,P.vx=0;
 if(P.inv>0)P.inv--;
 if(P.y>H+60)return fell();
 // checkpoints
 CHECK.forEach(c=>{if(P.x>c&&c>checkpoint){checkpoint=c;if(c!==CHECK[0])say('Отметка! Отсюда начнёшь, если что.')}});
 // arena
 if(!bossIntro&&P.x>ARENA+40){bossIntro=true;solids.find(s=>s.k==='wall').off=false;checkpoint=Math.max(checkpoint,CHECK[2]);shake=20;sfx.boss();say('Это Большой Медведь! Прыгни ему на голову три раза!')}
 // berries
 berries.forEach(b=>{if(b.got)return;if(b.pop){b.pop--;b.y+=b.pop>10?-1:0}
  if(Math.abs(P.x+P.w/2-b.x)<26&&Math.abs(P.y+P.h/2-b.y)<32){b.got=true;score++;sfx.berry();burst(b.x,b.y,'#4f63e6',6);if(score%25===0)say(score+' ягодок! Отлично!')}});
 crates.forEach(c=>{if(c.bump>0)c.bump--});
 // small bears
 bears.forEach(e=>{
  if(!e.alive){if(e.squash>0)e.squash--;return}
  if(Math.abs(e.x-P.x)>1100)return;
  e.ph+=.15;if(e.on&&!groundAhead(e))e.vx=-e.vx;moveBody(e,false);if(e.y>H+50)e.alive=false;
  if(hit(P,e)){
   if(P.vy>1&&P.y+P.h-e.y<24){e.alive=false;e.squash=40;P.vy=-10;score+=2;sfx.stomp();burst(e.x+20,e.y+20,'#ffc83d',10)}
   else hurt();
  }});
 // boss
 const B=boss;
 if(bossIntro&&B.alive){
  if(B.stun>0){B.stun--;B.vx=0}else{
   const sp=1.6+(3-B.hp)*0.7;B.face=P.x<B.x?-1:1;B.vx+=(B.face*sp-B.vx)*.05;
   if(--B.jumpT<=0&&B.on){B.vy=-(12+(3-B.hp)*1.5);B.jumpT=150-(3-B.hp)*30}
  }
  const wasB=B.on;moveBody(B,false);B.x=Math.max(ARENA,Math.min(AEND-B.w,B.x));
  if(B.on&&!wasB&&B.vy===0&&t>5){shake=10;if(B.hp<3&&Math.random()<.5){bears.push({x:B.x+(B.face>0?B.w:-50),y:GY-60,w:46,h:40,vx:B.face*1.6,vy:-4,alive:true,squash:0,ph:0})}}
  if(B.hurt>0)B.hurt--;
  if(hit(P,B)&&B.stun<=0){
   if(P.vy>1&&P.y+P.h-B.y<36){B.hp--;B.hurt=40;B.stun=70;P.vy=-14;sfx.stomp();shake=16;burst(B.x+B.w/2,B.y+10,'#ffc83d',18);
    if(B.hp<=0){B.alive=false;B.dead=1;sfx.win();say('Ура! Большой Медведь убежал!');bears.forEach(e=>{if(e.alive){e.alive=false;e.squash=40}});jar={x:6200,y:GY-70,w:46,h:60,a:0}}
    else say(B.hp===2?'Ещё два раза!':'Последний прыжок!')}
   else hurt();
  }
 }
 if(B.dead){B.dead++;B.y+=B.dead>20?6:-3}
 if(jar){jar.a++;if(hit(P,jar)){state='win';sfx.win();showOver('Победа! Банка жимолости твоя!',`Собрано ягод: ${score}. Большой Медведь больше не прячет жимолость!`,'Играть ещё раз');say('Ты настоящий герой Камчатки!')}}
 // particles
 parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l--});parts=parts.filter(p=>p.l>0);
 // camera
 const target=bossIntro?Math.min(Math.max(ARENA-60,P.x-W/2),AEND+60-W):P.x-W*0.38;
 cam+=(Math.max(0,target)-cam)*.12;
 if(shake>0)shake*=.85;if(shake<.5)shake=0;
}

/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
const VOLC=[[0,300,260,170],[520,330,300,190],[1100,290,280,180],[1700,320,340,200],[2400,300,260,170]];
function bg(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#9fd3ff');g.addColorStop(.6,'#e3f3ff');g.addColorStop(1,'#f4fbff');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // sun
 ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(820,90,42,0,7);ctx.fill();ctx.fillStyle='#ffe27a44';ctx.beginPath();ctx.arc(820,90,64,0,7);ctx.fill();
 // far volcanoes
 const off=-(cam*0.18)%2800;
 for(let k=-1;k<2;k++)VOLC.forEach(([x,base,w,h])=>{const X=x+off+k*2800;if(X>W+200||X+w*2<-200)return;
  const tx=X+w,ty=base-h;
  ctx.fillStyle='#8c7fd6';ctx.beginPath();ctx.moveTo(X,GY-40);ctx.lineTo(tx-22,ty);ctx.lineTo(tx+22,ty);ctx.lineTo(X+w*2,GY-40);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(tx-22,ty);ctx.lineTo(tx-60,ty+52);ctx.lineTo(tx-34,ty+44);ctx.lineTo(tx-10,ty+60);ctx.lineTo(tx+12,ty+44);ctx.lineTo(tx+40,ty+54);ctx.lineTo(tx+22,ty);ctx.fill();
  // crater glow
  ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.ellipse(tx,ty+2,20,5,0,0,7);ctx.fill();ctx.fillStyle='#ffcf5a';ctx.beginPath();ctx.ellipse(tx,ty+1,11,3,0,0,7);ctx.fill();
  // smoke
  for(let i=0;i<5;i++){const s=((t*0.4+i*32+x)%160)/160;ctx.fillStyle=`rgba(140,128,170,${0.55*(1-s)})`;ctx.beginPath();ctx.arc(tx+Math.sin(s*5+i)*12+s*30,ty-10-s*110,10+s*22,0,7);ctx.fill()}
 });
 // clouds
 for(let i=0;i<5;i++){const x=((i*260-cam*0.3+t*0.2)%1400+1400)%1400-200,y=60+(i*37)%90;ctx.fillStyle='#ffffffd0';ctx.beginPath();ctx.ellipse(x,y,48,18,0,0,7);ctx.ellipse(x+30,y-10,30,18,0,0,7);ctx.fill()}
 // mid hills with honeysuckle bushes
 const o2=-(cam*0.45)%900;
 for(let k=-1;k<3;k++){const X=o2+k*900;ctx.fillStyle='#9bd77a';ctx.beginPath();ctx.ellipse(X+220,GY+10,320,110,0,Math.PI,0);ctx.ellipse(X+700,GY+20,300,90,0,Math.PI,0);ctx.fill();
  [[X+160,GY-80],[X+640,GY-60]].forEach(([bx,by])=>{ctx.fillStyle='#4caf50';ctx.beginPath();ctx.arc(bx,by,26,0,7);ctx.arc(bx+26,by+6,22,0,7);ctx.arc(bx-24,by+8,20,0,7);ctx.fill();ctx.fillStyle='#3d47b8';[[-10,2],[8,-6],[22,10],[-20,14]].forEach(([dx,dy])=>{ctx.beginPath();ctx.ellipse(bx+dx,by+dy,4,7,0,0,7);ctx.fill()})})}
}
function drawSolid(s){
 const x=s.x-cam;if(x>W||x+s.w<0)return;
 if(s.k==='g'){ctx.fillStyle='#8a5a2c';ctx.fillRect(x,s.y,s.w,s.h);ctx.fillStyle='#6f4520';for(let i=s.x-(s.x%40);i<s.x+s.w;i+=40){ctx.beginPath();ctx.arc(i-cam+20,s.y+50+((i/40)%3)*14,4,0,7);ctx.fill()}
  ctx.fillStyle='#4caf50';rr(x,s.y-6,s.w,24,8);ctx.fill();ctx.fillStyle='#6fd27a';ctx.fillRect(x+6,s.y-4,s.w-12,5)}
 else if(s.k==='p'){ctx.fillStyle='#a5743f';rr(x,s.y,s.w,s.h,10);ctx.fill();ctx.fillStyle='#4caf50';rr(x-2,s.y-6,s.w+4,12,6);ctx.fill();ctx.fillStyle='#8a5a2c';for(let i=12;i<s.w-6;i+=28){ctx.fillRect(x+i,s.y+10,14,3)}}
 else if(s.k==='s'){ctx.fillStyle='#8a5a2c';rr(x,s.y,s.w,s.h+20,8);ctx.fill();ctx.fillStyle='#d9a066';ctx.beginPath();ctx.ellipse(x+s.w/2,s.y+4,s.w/2,9,0,0,7);ctx.fill();ctx.strokeStyle='#a5743f';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x+s.w/2,s.y+4,s.w/4,4,0,0,7);ctx.stroke()}
 else if(s.k==='wall'){if(s.off)return;ctx.fillStyle='#6b5bb5';rr(x,s.y+60,s.w,s.h-60,8);ctx.fill();ctx.fillStyle='#8c7fd6';for(let y=s.y+70;y<s.y+s.h;y+=40)ctx.fillRect(x+6,y,s.w-12,6)}
 else if(s.k==='rock'){ctx.fillStyle='#6b5bb5';ctx.beginPath();ctx.moveTo(x,GY);ctx.lineTo(x+20,120);ctx.lineTo(x+s.w,60);ctx.lineTo(x+s.w+40,GY);ctx.fill()}
 else { // crate
  const by=s.y-(s.bump>0?Math.sin(s.bump/10*Math.PI)*8:0);
  ctx.fillStyle=s.used?'#b9aee0':'#7a4fc4';rr(x,by,s.w,s.h,8);ctx.fill();ctx.strokeStyle=s.used?'#9a8fc4':'#5a2fa0';ctx.lineWidth=3;ctx.stroke();
  if(!s.used){ctx.fillStyle='#3d47b8';ctx.beginPath();ctx.ellipse(x+16,by+24,6,10,0,0,7);ctx.ellipse(x+28,by+22,6,10,0,0,7);ctx.fill();ctx.fillStyle='#4caf50';ctx.beginPath();ctx.ellipse(x+24,by+10,8,4,-.4,0,7);ctx.fill();
   ctx.fillStyle='#fff';ctx.globalAlpha=.5+.5*Math.sin(t*.1);ctx.beginPath();ctx.arc(x+36,by+8,3,0,7);ctx.fill();ctx.globalAlpha=1}
 }
}
function drawBerry(b){if(b.got)return;const x=b.x-cam;if(x<-20||x>W+20)return;const y=b.y+Math.sin(t*.08+b.x)*3;
 ctx.fillStyle='#3d47b8';ctx.beginPath();ctx.ellipse(x,y,8,13,0,0,7);ctx.fill();ctx.fillStyle='#a9b3ff';ctx.beginPath();ctx.ellipse(x-3,y-5,2.5,4,0,0,7);ctx.fill();ctx.fillStyle='#4caf50';ctx.beginPath();ctx.ellipse(x+3,y-14,6,3,-.5,0,7);ctx.fill()}
function bearShape(x,y,s,ph,face,angry,flash){
 ctx.save();ctx.translate(x,y);ctx.scale(face*s,s);
 const leg=Math.sin(ph)*5;
 ctx.fillStyle=flash?'#ffb3b3':'#6b4423';ctx.beginPath();ctx.ellipse(-12,36+leg*0.3,8,6,0,0,7);ctx.ellipse(12,36-leg*0.3,8,6,0,0,7);ctx.fill();
 ctx.fillStyle=flash?'#ffcccc':'#7a4d24';ctx.beginPath();ctx.ellipse(0,22,22,16,0,0,7);ctx.fill();
 ctx.fillStyle=flash?'#ffd6d6':'#8a5a2c';ctx.beginPath();ctx.arc(-14,-18,8,0,7);ctx.arc(14,-18,8,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-2,20,0,7);ctx.fill();
 ctx.fillStyle='#d9a066';ctx.beginPath();ctx.arc(-14,-18,4,0,7);ctx.arc(14,-18,4,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(6,6,10,7,0,0,7);ctx.fill();
 ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.ellipse(10,3,4,3,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(-2,-6,2.6,0,7);ctx.arc(10,-7,2.6,0,7);ctx.fill();
 if(angry){ctx.strokeStyle='#2a1a10';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-7,-13);ctx.lineTo(2,-10);ctx.moveTo(15,-13);ctx.lineTo(7,-10);ctx.stroke()}
 ctx.fillStyle='#ff8f8f88';ctx.beginPath();ctx.arc(-8,4,3,0,7);ctx.fill();
 ctx.restore();
}
function drawBear(e){const x=e.x-cam+e.w/2;if(x<-60||x>W+60)return;
 if(!e.alive){if(e.squash>0){ctx.save();ctx.translate(x,e.y+e.h);ctx.scale(1,.35);ctx.translate(-x,-(e.y+e.h));bearShape(x,e.y+6,1,0,1,false,false);ctx.restore()}return}
 bearShape(x,e.y+4,1,e.ph,e.vx<0?-1:1,true,false)}
function drawBoss(){const B=boss;if(!bossIntro&&!B.dead&&Math.abs(B.x-cam)>W+200)return;if(B.dead>80)return;
 const x=B.x-cam+B.w/2;const fl=B.hurt>0&&Math.floor(B.hurt/4)%2;
 bearShape(x,B.y+38,2.75,(B.on?t*.18:0),B.face,true,fl);
 if(B.stun>0){for(let i=0;i<3;i++){const a=t*.1+i*2.1;ctx.fillStyle='#ffc83d';ctx.beginPath();ctx.arc(x+Math.cos(a)*40,B.y-10+Math.sin(a)*8,6,0,7);ctx.fill()}}
 if(bossIntro&&B.alive){ctx.fillStyle='#1f164899';rr(W/2-160,58,320,22,11);ctx.fill();ctx.fillStyle='#ff6f8e';rr(W/2-156,62,312*B.hp/3,14,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 15px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Большой Медведь',W/2,50)}
}
function drawPlayer(){if(P.inv>0&&Math.floor(P.inv/5)%2)return;
 const x=P.x-cam+P.w/2,y=P.y+P.h;const sx=(2-P.sq)*1,sy=P.sq;
 ctx.save();ctx.translate(x,y);ctx.scale(P.face*sx,sy);
 if(hero.complete&&hero.naturalWidth){const h=62,w=h*hero.naturalWidth/hero.naturalHeight;ctx.drawImage(hero,-w/2,-h,w,h)}
 else{ctx.fillStyle='#4f63e6';rr(-20,-56,40,56,14);ctx.fill()}
 ctx.restore()}
function drawJar(){if(!jar)return;const x=jar.x-cam,y=jar.y+Math.sin(jar.a*.08)*6;
 ctx.fillStyle='#ffe27a55';ctx.beginPath();ctx.arc(x+23,y+30,50+Math.sin(jar.a*.1)*6,0,7);ctx.fill();
 ctx.fillStyle='#a5743f';rr(x+4,y,38,10,4);ctx.fill();ctx.fillStyle='#ffffffcc';rr(x,y+10,46,50,10);ctx.fill();ctx.fillStyle='#3d47b8';rr(x+4,y+24,38,32,8);ctx.fill();
 ctx.fillStyle='#a9b3ff';ctx.beginPath();ctx.ellipse(x+14,y+34,3,5,0,0,7);ctx.ellipse(x+30,y+44,3,5,0,0,7);ctx.fill()}
function hud(){
 for(let i=0;i<3;i++){const x=24+i*36,y=26;ctx.fillStyle=i<lives?'#ff6f8e':'#ffffff88';ctx.beginPath();ctx.moveTo(x,y+8);ctx.bezierCurveTo(x,y-6,x-16,y-4,x-14,y+6);ctx.bezierCurveTo(x-12,y+14,x,y+20,x,y+24);ctx.bezierCurveTo(x,y+20,x+12,y+14,x+14,y+6);ctx.bezierCurveTo(x+16,y-4,x,y-6,x,y+8);ctx.fill()}
 ctx.fillStyle='#ffffffd9';rr(W-150,14,134,38,19);ctx.fill();ctx.fillStyle='#3d47b8';ctx.beginPath();ctx.ellipse(W-128,33,7,11,0,0,7);ctx.fill();
 ctx.fillStyle='#1f1648';ctx.font='900 22px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('× '+score,W-112,41);
 const pr=Math.min(1,P.x/6200);ctx.fillStyle='#ffffff99';rr(150,22,220,10,5);ctx.fill();ctx.fillStyle='#7a4fc4';rr(150,22,220*pr,10,5);ctx.fill();
}
function draw(){
 ctx.save();if(shake)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 bg();solids.forEach(drawSolid);berries.forEach(drawBerry);
 // checkpoint flags
 CHECK.slice(1).forEach(c=>{const x=c-cam;if(x<-30||x>W)return;ctx.fillStyle='#8a5a2c';ctx.fillRect(x,GY-90,5,90);ctx.fillStyle=checkpoint>=c?'#4caf50':'#ffffff';ctx.beginPath();ctx.moveTo(x+5,GY-90);ctx.lineTo(x+40,GY-78);ctx.lineTo(x+5,GY-66);ctx.fill()});
 bears.forEach(drawBear);drawBoss();drawJar();drawPlayer();
 parts.forEach(p=>{ctx.globalAlpha=Math.min(1,p.l/20);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x-cam,p.y,4,0,7);ctx.fill()});ctx.globalAlpha=1;
 ctx.restore();hud();
}

/* ---------- loop & UI ---------- */
let last=0,acc=0,raf=0;
function loop(ts){raf=requestAnimationFrame(loop);const dt=Math.min(100,ts-(last||ts));last=ts;if(state!=='play'){draw();return}acc+=dt;while(acc>=1000/60){step();acc-=1000/60;if(state!=='play')break}draw()}
function showOver(tt,tx,bt){ovT.textContent=tt;ovP.textContent=tx;ovB.textContent=bt;ov.classList.remove('hide')}
function start(){reset(true);state='play';ov.classList.add('hide');last=0;acc=0;say('Вперёд! Прыгай медвежатам на макушку!');try{cv.focus({preventScroll:true})}catch(e){}}
ovB.addEventListener('click',start);
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
addEventListener('keydown',e=>{const k=map[e.code];if(!k||state!=='play')return;const r=wrap.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;keys[k]=true;e.preventDefault()});
addEventListener('keyup',e=>{const k=map[e.code];if(k)keys[k]=false});
document.querySelectorAll('[data-pg]').forEach(b=>{const k=b.dataset.pg;
 const on=e=>{e.preventDefault();keys[k]=true;b.classList.add('on')},off=e=>{e.preventDefault();keys[k]=false;b.classList.remove('on')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);b.addEventListener('contextmenu',e=>e.preventDefault())});
addEventListener('blur',()=>{keys={}});
state='menu';reset(true);requestAnimationFrame(loop);
window.zhPlatformer={start,get state(){return state},debug:()=>({P,boss,lives,score,bears:bears.filter(b=>b.alive).length})};
})();
