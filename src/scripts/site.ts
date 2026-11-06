import { animate } from 'motion';
import { sectionHref, draftEmail } from '../lib/behavior.mjs';

const en = document.documentElement.lang === 'en';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector<HTMLElement>('#menu')!;
const burger = document.querySelector<HTMLButtonElement>('.burger')!;
const currentSection=()=>Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).filter(s=>s.getBoundingClientRect().top<=160).at(-1)?.id || 'home';
let menuSection='home';
function setMenu(open:boolean) {if(open){const target=document.getElementById(location.hash.slice(1));const top=target?.getBoundingClientRect().top;menuSection=top!==undefined&&top>=-160&&top<innerHeight?target!.id:currentSection();}menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',en?(open?'Close menu':'Open menu'):(open?'Tutup menu':'Buka menu'));}
burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus();}});

document.querySelectorAll<HTMLAnchorElement>('[data-lang]').forEach(a=>a.addEventListener('click',()=>{
  const current=matchMedia('(max-width:980px)').matches?menuSection:currentSection();
  a.href=sectionHref(a.getAttribute('href')!.split('#')[0],current);
}));

document.querySelectorAll<HTMLElement>('.photo-rail').forEach(rail=>{
  const panels=Array.from(rail.querySelectorAll<HTMLButtonElement>('.rail-panel'));
  let selected=0;
  function select(index:number){selected=(index+panels.length)%panels.length;panels.forEach((p,i)=>{p.classList.toggle('active',i===selected);p.setAttribute('aria-expanded',String(i===selected));});if(matchMedia('(max-width:700px)').matches){const track=rail.querySelector<HTMLElement>('.rail-panels')!;track.scrollTo({left:panels[selected].offsetLeft-track.offsetLeft,behavior:reduced.matches?'instant':'smooth'});}rail.querySelector<HTMLElement>('.rail-progress')!.style.setProperty('--progress',`${(selected+1)/panels.length*100}%`);}
  panels.forEach((p,i)=>{p.addEventListener('click',()=>select(i));p.addEventListener('pointerenter',()=>{if(matchMedia('(hover:hover) and (min-width:701px)').matches)select(i);});});
  rail.querySelector('[data-rail-prev]')?.addEventListener('click',()=>select(selected-1));
  rail.querySelector('[data-rail-next]')?.addEventListener('click',()=>select(selected+1));
  rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));panels[selected].focus();}});
});

let format='all';
const training=Array.from(document.querySelectorAll<HTMLElement>('.training-group')).map(group=>{
  let expanded=false;
  const posts=Array.from(group.querySelectorAll<HTMLElement>('.posts>li'));
  const more=group.querySelector<HTMLButtonElement>('.more')!;
  const render=()=>{const matches=posts.filter(p=>format==='all'||p.dataset.kind===format);posts.forEach(p=>p.hidden=true);matches.forEach((p,i)=>p.hidden=!expanded&&i>=5);group.querySelector('[data-count]')!.textContent=String(matches.length);more.hidden=expanded||matches.length<=5;group.querySelector<HTMLElement>('.empty')!.hidden=matches.length>0;};
  more.addEventListener('click',()=>{const firstNew=posts.filter(p=>format==='all'||p.dataset.kind===format)[5];expanded=true;render();firstNew?.querySelector<HTMLAnchorElement>('a')?.focus();});render();
  return ()=>{expanded=false;render();};
});
document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(b=>b.addEventListener('click',()=>{format=b.dataset.filter!;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));training.forEach(render=>render());}));


const form=document.querySelector<HTMLFormElement>('#interest-form')!;
const status=document.createElement('p');status.className='form-status';status.setAttribute('role','status');form.append(status);
form.querySelectorAll<HTMLInputElement>('input').forEach(input=>{input.maxLength=input.name==='phone'?40:180;});
form.querySelector('textarea')!.maxLength=2000;
form.addEventListener('submit',e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));
  const href=draftEmail(data,en?'en':'id');
  status.replaceChildren(document.createTextNode(en?'Email draft prepared. No enquiry has been sent. ':'Draf email siap. Pertanyaan belum terkirim. '));
  const link=document.createElement('a');link.href=href;link.textContent=en?'Open email app':'Buka aplikasi email';status.append(link);
  // Keep sending explicitly in the visitor's email app; no preview data is stored.
  location.href=href;
});

const gate=document.querySelector<HTMLElement>('[data-gate]')!;
const left=gate.querySelector<HTMLElement>('.gate-re')!, right=gate.querySelector<HTMLElement>('.gate-max')!;
const slides=Array.from(gate.querySelectorAll<HTMLImageElement>('.gate-window img'));
// Semua objek memakai satu timeline yang sama, jadi fade in dan fade out selalu identik.
const GATE={open:.5,hold:1.8,close:.4,ease:[.76,0,.24,1] as const};
const gateWindow=gate.querySelector<HTMLElement>('.gate-window')!;
let gateVisible=false, slide=0, gateRun=0;
let gateAnimation:ReturnType<typeof animate>|undefined;
let gateTimer:ReturnType<typeof setTimeout>|undefined;
const gateActive=(run:number)=>run===gateRun&&gateVisible&&!document.hidden&&!reduced.matches;
const moveGate=(x:number,opacity:number,duration:number)=>animate([[left,{x},{duration}],[right,{x:-x},{duration,at:0}],[gateWindow,{opacity},{duration,at:0}]],{defaultTransition:{ease:GATE.ease}});
function resetGate(){gateRun++;clearTimeout(gateTimer);gateAnimation?.cancel();left.style.transform='';right.style.transform='';gateWindow.style.opacity='';}
function scheduleGate(){clearTimeout(gateTimer);if(gateVisible&&!document.hidden&&!reduced.matches)gateTimer=setTimeout(cycleGate,GATE.hold*1000);}
async function cycleGate(){
  const run=gateRun;
  if(!gateActive(run))return;
  const next=(slide+1)%slides.length;
  await slides[next].decode().catch(()=>{});
  if(!gateActive(run))return;
  gateAnimation=moveGate(gate.clientWidth*.167,0,GATE.close);
  await gateAnimation;
  if(!gateActive(run))return;
  slides[slide].hidden=true;slide=next;slides[slide].hidden=false;gate.dataset.slide=String(slide);
  gateAnimation=moveGate(0,1,GATE.open);
  await gateAnimation;
  if(gateActive(run))scheduleGate();
}
slides.forEach(image=>void image.decode().catch(()=>{}));
new IntersectionObserver(([entry])=>{gateVisible=entry.isIntersecting;resetGate();scheduleGate();},{threshold:.15}).observe(gate);
document.addEventListener('visibilitychange',()=>{resetGate();scheduleGate();});
reduced.addEventListener('change',()=>{resetGate();if(reduced.matches){slide=0;slides.forEach((image,i)=>image.hidden=i!==0);gate.dataset.slide='0';}scheduleGate();});
window.addEventListener('resize',()=>{resetGate();scheduleGate();});

const journey=document.querySelector<HTMLElement>('[data-journey]')!;
let journeyCleanup:(()=>void)|undefined;
let journeyLoading=false;
const hasWebGL=()=>{try{return !!document.createElement('canvas').getContext('webgl2');}catch{return false;}};
function loadJourney(){if(journeyCleanup||journeyLoading||reduced.matches)return;journeyLoading=true;import('./journey').then(({mountJourney})=>mountJourney(journey)).then(cleanup=>{journeyCleanup=cleanup;}).catch(()=>{journey.dataset.ready='false';}).finally(()=>{journeyLoading=false;});}
// Layout dikunci lebih dulu supaya tinggi halaman tidak melompat saat three.js selesai dimuat.
function syncJourney(){if(reduced.matches||!hasWebGL()){journeyCleanup?.();journeyCleanup=undefined;journey.dataset.ready='false';return;}journey.dataset.ready='true';nearJourney.observe(journey);}
const nearJourney=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){nearJourney.disconnect();loadJourney();}},{rootMargin:'1200px 0px'});
reduced.addEventListener('change',syncJourney);syncJourney();
const globe=document.querySelector<HTMLElement>('[data-globe]')!;
let globeCleanup:(()=>void)|undefined;
let globeLoading=false;
async function syncGlobe(){
  if(reduced.matches){globeCleanup?.();globeCleanup=undefined;return;}
  if(globeCleanup||globeLoading)return;
  globeLoading=true;
  try{const {mountGlobe}=await import('./globe');if(!reduced.matches){const cleanup=await mountGlobe(globe);if(!reduced.matches)globeCleanup=cleanup;else cleanup();}}catch{globe.dataset.ready='false';}finally{globeLoading=false;}
}
reduced.addEventListener('change',syncGlobe);
if('requestIdleCallback' in window)window.requestIdleCallback(()=>void syncGlobe(),{timeout:1200});else void syncGlobe();

const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;if(!reduced.matches)animate(entry.target as HTMLElement,{y:[18,0],opacity:[0,1]},{duration:.7,ease:[.2,.7,.2,1]});revealObserver.unobserve(entry.target);}}, {threshold:.1});
document.querySelectorAll('.intro,.audiences article,.steps li').forEach(el=>revealObserver.observe(el));
