import { L, posts } from './handoff/content.mjs';
import manifest from './handoff/manifest.json';

// Adapt the authoritative handoff schema to the existing shared page.
export function contentFor(lang:'id'|'en') {
  const l=L[lang];
  const section=(label:string,heading:string,paragraphs:string|string[],lines:string[]=[])=>({label,heading,paragraphs:Array.isArray(paragraphs)?paragraphs:[paragraphs],lines});
  const items=(rows:string[][])=>rows.map(([title,text])=>({title,text}));
  return {
    title:l.title, description:l.desc,
    nav:[...l.nav.map((text:string,i:number)=>({text,href:['#about','#advantages','#academy','#network','#community'][i]})),{text:l.navCta,href:'#contact'}],
    heroActions:[{text:l.cta1,href:'#contact'},{text:l.cta2,href:'#advantages'}],
    stats:l.stats.map(([value,label]:string[])=>({value,label})),statsNote:l.statNote,
    sections:{home:section(l.eyebrow,l.h1,l.lead),about:section(l.whoE,l.whoH,l.whoP,l.whoL),advantages:section(l.advE,l.advH,l.advP),academy:section(l.acE,l.acH,l.acP),training:section(l.glE,l.glH,l.glP),network:section(l.netE,l.netH,l.netP),genius:section(l.geE,l.geH,l.geP,l.geL),recognition:section(l.evE,l.evH,l.evP),partners:section(l.paE,l.paH,l.paP),community:section(l.coE,l.coH,l.coP),loan:section(l.loE,l.loH,l.loP),journey:section(l.joE,l.joH,l.joP),contact:section(l.ctE,l.ctH,l.ctP)},
    advantages:items(l.adv),awards:items(l.ev),audiences:l.acA.map(([label,title,text]:string[])=>({label,title,text})),steps:l.jo.map(([title,text]:string[],i:number)=>({title,text,label:`${l.step} ${i+1}`})),
    training:['owner','agent'].map(audience=>({title:audience==='owner'?l.audOwner:l.audAgent,posts:posts.filter(p=>p[0]===audience).map(p=>({id:p[2],kind:p[1],title:p[3],text:p[lang==='id'?4:5],image:`/assets/ig/${p[2]}.webp`}))})),
    partners:l.pa.map(([title,text]:string[],i:number)=>({title,text,placeholder:i===0?l.paSoon:'',logos:manifest.partners.filter(p=>p.type===(i===1?'bank':i===2?'portal':'developer')).map(p=>({src:p.src,alt:p.name,href:p.url}))})),
    footer:l.foot,
  };
}
export const images={
  about:manifest.photos.about.map(p=>p.src),advantages:manifest.photos.advantages.map(p=>p.src),
  network:manifest.photos.network.map(p=>p.src),awards:manifest.photos.awards.map(p=>p.src),
  community:manifest.photos.community.map(p=>p.src),steps:manifest.photos.journey.map(p=>p.src),
  gateLeft:'/assets/logo/re.png',gateRight:'/assets/logo/max.png',
};
