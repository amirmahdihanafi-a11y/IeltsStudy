import {state,edit} from '../storage/db.js';
import {words,dateKey} from '../ui/common.js';
export let plan=[],seed={};
export async function loadCourse(){
  async function json(path){const r=await fetch('./data/'+path);if(!r.ok)throw Error('Course file unavailable');return r.json();}
  [plan,seed]=await Promise.all([json('plan.json'),json('week1.json')]);
}
export const track=()=>state.profile.track;
export const slot=(day=state.day)=>({...plan[day-1],...state.changes[track()+'-'+day]});
export const week=(day=state.day)=>Math.ceil(day/7);
export const pack=(w=week(),t=track())=>w===1?seed[t]:state.packs[t+'-'+w];
export const content=(day=state.day)=>pack(week(day))?.days.find(x=>x.day===day);
export const kind=(s,i=0,t=track())=>s.mock?i===0?1:2:s.task;
export const typeName=(s,i=0,t=track())=>s.mock?(i?s.mockEssay:s[t==='academic'?'mockAcademic':'mockGeneral']):s[t];
export const draftKey=(mode,day=state.day,index=0,id='')=>[track(),day,mode,index,id].join('/');
export const saveDraft=(key,data)=>edit(s=>{s.drafts[key]={...s.drafts[key],...data};});
export function statistics(answers) {
  const rows=answers.map(a=>{
    const tokens=words(a.text.toLowerCase()),seconds=Number(a.seconds)||0;
    const repetitions=tokens.filter((x,i)=>i>0&&x===tokens[i-1]).length;
    const fillers=(a.text.match(/\b(um+|uh+|erm+|you know|i mean)\b/gi)||[]).length;
    return {question:a.question,words:tokens.length,seconds,fillers,repetitions};
  });
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  const timed=rows.filter(r=>r.seconds>0&&r.words>0);
  return {wpm:timed.length?Math.round(timed.reduce((n,r)=>n+r.words,0)*60/timed.reduce((n,r)=>n+r.seconds,0)):null,
    fillers:sum('fillers'),repetitionPercent:sum('words')?+(100*sum('repetitions')/sum('words')).toFixed(1):0,answers:rows};
}
export function errorsOf(attempts=state.attempts) {
  const counts=new Map();
  for(const a of attempts)for(const e of a.feedback?.errors||[]){
    const k=e.type.trim().toLowerCase();counts.set(k,(counts.get(k)||0)+1);
  }
  return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,10);
}
export function completed(day,t=track()){
  const a=state.attempts.filter(x=>x.day===day&&x.track===t);
  return a.some(x=>x.mode==='speaking') && (plan[day-1].mock?[0,1]:[0]).every(i=>a.some(x=>x.mode==='writing'&&x.index===i));
}
export function streak(){
  const days=new Set(state.attempts.map(a=>a.localDate));
  const d=new Date();if(!days.has(dateKey(d)))d.setDate(d.getDate()-1);
  let count=0;while(days.has(dateKey(d))){count++;d.setDate(d.getDate()-1);}return count;
}
export async function submitAttempt(key,record){
  const id=crypto.randomUUID();
  await edit(s=>{
    s.attempts.push({...record,id,track:track(),created:new Date().toISOString(),localDate:dateKey(),feedback:null});
    delete s.drafts[key];
  });
  return id;
}
export function addCards(s,feedback){
  for(const e of feedback.errors){
    const key=JSON.stringify([e.quote,e.correction]);
    if(!Object.hasOwn(s.cards,key))s.cards[key]={...e,ease:2.5,count:0,interval:0,due:dateKey()};
  }
}
export function schedule(card,quality) {
  const count=quality<3?0:card.count+1;
  const interval=count===0?1:count===1?1:count===2?6:Math.max(1,Math.round(card.interval*card.ease));
  const ease=Math.max(1.3,card.ease+0.1-(5-quality)*(0.08+(5-quality)*0.02));
  const d=new Date();d.setDate(d.getDate()+interval);
  return {...card,count,interval,ease,due:dateKey(d)};
}
export function usedTasks(t=track()){
  return Array.from({length:9},(_,i)=>pack(i+1,t)?.days||[]).flat().flatMap(d=>[
    ...d.writing.map(w=>w.instruction+(w.visual?JSON.stringify(w.visual):'')),...d.speaking.flatMap(p=>p.questions)]);
}
export function summary(day){
  const attempts=state.attempts.filter(a=>a.track===track()&&a.day<=day&&a.feedback);
  return {reviewDay:day,profile:state.profile,totalGraded:attempts.length,
    scores:attempts.slice(-30).map(a=>[a.day,a.mode,a.feedback.overall,Object.fromEntries(Object.entries(a.feedback.criteria).map(([k,v])=>[k,v.band]))]),
    recurringErrors:errorsOf(attempts),evidence:attempts.slice(-8).flatMap(a=>a.feedback.errors.slice(0,1).map(e=>({day:a.day,type:e.type,quote:e.quote.slice(0,140)}))),
    upcoming:plan.slice(day).map(s=>({day:s.day,writing:typeName(slot(s.day)),part:s.part,focus:slot(s.day).focus||''}))};
}
