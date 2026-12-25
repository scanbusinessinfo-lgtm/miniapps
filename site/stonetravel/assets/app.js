{
const d=document;d.documentElement.classList.add('js');
const g=d.getElementById('grid');
if(g){const cards=[...g.querySelectorAll('.card')],btn=d.getElementById('showall');
 const lay=()=>{const v=cards.filter(c=>!c.hidden);v.forEach((c,i)=>{c.classList.toggle('w',i%4===0||i%4===3);c.classList.toggle('full',i===v.length-1&&i%2===0)})};
 const set=f=>{const all=f==='all*';g.classList.toggle('fold',f==='');cards.forEach(c=>c.hidden=!!f&&!all&&c.dataset.c!==f);
  btn.hidden=f!=='';d.querySelectorAll('#filt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===(all?'':f)));
  if(f==='')cards.forEach(c=>{c.classList.toggle('w',c.dataset.w==='1');c.classList.remove('full')});else lay()};
 d.querySelectorAll('#filt button').forEach(b=>b.onclick=()=>set(b.dataset.f));btn.onclick=()=>set('all*');
 const top=d.getElementById('allbtn');if(top)top.onclick=()=>set('all*');}
const gal=d.getElementById('gal');
if(gal)d.querySelectorAll('.arr button').forEach(b=>b.onclick=()=>gal.scrollBy({left:b.dataset.d*Math.min(gal.clientWidth*.8,900),behavior:'smooth'}));
const ck=d.getElementById('ck');let ok=false;try{ok=localStorage.getItem('ck')}catch{}
if(ck){ck.hidden=!!ok;ck.querySelector('button').onclick=()=>{ck.hidden=true;try{localStorage.setItem('ck',1)}catch{}}}
d.querySelectorAll('.burger a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
}
