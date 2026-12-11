import {state,edit,exportBackup,importBackup} from '../storage/db.js';
import {plan} from '../modules/course.js';
import {validate,checkPack} from '../modules/validate.js';
import {schemas} from '../prompts/prompts.js';
import {$,esc,l,title,notify,go,icon} from './common.js';
// Validate before starting the replacement transaction, including references to blobs.
function checkBackup(s,audio){
  const assert=(test,text)=>{if(!test)throw Error('Invalid backup: '+text);};
  const day=n=>Number.isInteger(n)&&n>=1&&n<=60;
  const track=t=>['academic','general'].includes(t);
  const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
  const shape=(obj,schema)=>{const errs=validate(obj,schema);assert(!errs.length,errs.slice(0,2).join(', '));};
  function answers(list){assert(Array.isArray(list)&&list.length>0&&list.every(a=>a&&typeof a.text==='string'&&typeof a.question==='string'&&[1,2,3].includes(a.part)&&number(a.seconds)&&(!a.audio||audio.has(a.audio))),'transcripts or audio references');}
  assert([s.profile.current,s.profile.target].every(v=>number(v)&&v<=9)&&number(s.profile.minutes)&&s.profile.minutes>0&&typeof s.profile.ready==='boolean','profile');
  assert(Number.isFinite(Date.parse(s.start))&&(!s.lastBackup||Number.isFinite(Date.parse(s.lastBackup))),'dates');
  const ids=new Set();
  for(const a of s.attempts){
    assert(a&&typeof a.id==='string'&&!ids.has(a.id)&&track(a.track)&&day(a.day)&&a.task&&typeof a.task.title==='string'&&[0,1].includes(a.index)&&number(a.seconds)&&typeof a.localDate==='string','session');
    ids.add(a.id);assert(['writing','speaking'].includes(a.mode),'session mode');
    if(a.mode==='writing'){assert(typeof a.answer==='string'&&[1,2].includes(a.taskNumber)&&typeof a.task.instruction==='string','writing');}
    else{answers(a.answers);assert(Array.isArray(a.stats?.answers)&&a.stats.answers.every(r=>number(r.words)&&number(r.seconds)),'speaking stats');}
    if(a.feedback)shape(a.feedback,schemas[a.mode]);
  }
  for(const [key,p] of Object.entries(s.packs)){
    const match=/^(academic|general)-([2-9])$/.exec(key);assert(match,'pack key');
    shape(p,schemas.pack);const w=+match[2];assert(!checkPack(p,plan.slice((w-1)*7,w*7),match[1]).length,'task pack');
  }
  for(const [key,d] of Object.entries(s.drafts)){
    assert(d&&/^(academic|general)\/\d+\/(writing|speaking)\/[01]\//.test(key),'draft key');
    if(key.includes('/speaking/')){answers(d.answers);assert(Number.isInteger(d.pos)&&d.pos>=0&&d.pos<d.answers.length,'question position');}
    else assert(typeof d.text==='string','writing draft');
  }
  for(const r of s.reviews){assert(track(r.track)&&day(r.day),'review');shape(r.feedback,schemas.review);}
  for(const [k,v] of Object.entries(s.changes))assert(/^(academic|general)-\d+$/.test(k)&&v&&typeof v.focus==='string'&&typeof v.grammar==='string'&&Object.keys(v).every(x=>['focus','grammar'].includes(x)),'plan changes');
  for(const c of Object.values(s.cards))assert(c&&['quote','type','correction','explanation','due'].every(k=>typeof c[k]==='string')&&[c.interval,c.count,c.ease].every(number),'review card');
  for(const v of Object.values(s.extras))assert(v&&typeof v==='object'&&(!v.seconds||number(v.seconds)),'daily drill');
  for(const v of Object.values(s.followups))assert(Array.isArray(v)&&v.every(f=>typeof f.question==='string'),'follow-ups');
}
export function settings(root,onSaved){
  const p=state.profile;
  const bands=val=>Array.from({length:19},(_,i)=>'<option '+(val===i/2?'selected':'')+' value="'+i/2+'">'+(i/2).toFixed(1)+'</option>').join('');
  root.innerHTML=title(p.ready?l('Settings','تنظیمات'):l('Set up your profile','تنظیم پروفایل'),l('Your study preferences and local backups.','ترجیحات مطالعه و پشتیبان‌گیری محلی.'))+
    '<form class="panel" id="profile"><h2>'+l('Study profile','پروفایل مطالعه')+'</h2><div class="form-grid"><label>'+l('Exam track','نوع آزمون')+'<select name="track"><option value="academic">Academic IELTS</option><option value="general" '+(p.track==='general'?'selected':'')+'>General Training</option></select></label><label>'+l('Daily time available (minutes)','زمان روزانه (دقیقه)')+'<input name="minutes" type="number" min="1" max="1440" required value="'+esc(p.minutes)+'"></label><label>'+l('Current band','نمره فعلی')+'<select name="current">'+bands(p.current)+'</select></label><label>'+l('Target band','نمره هدف')+'<select name="target">'+bands(p.target)+'</select></label><label>'+l('Exam date (optional)','تاریخ آزمون (اختیاری)')+'<input type="date" name="exam" value="'+esc(p.exam)+'"></label><label>'+l('Feedback explanation language','زبان توضیح بازخورد')+'<select name="feedback"><option value="en">English</option><option value="fa" '+(state.feedbackLang==='fa'?'selected':'')+'>فارسی</option></select></label></div><button class="primary" type="submit">'+l('Save profile','ذخیره پروفایل')+icon('check')+'</button></form>'+
    '<section class="panel"><h2>'+l('Local backup','نسخه پشتیبان محلی')+'</h2><p>'+l('Export a JSON copy of your practice history, drafts, settings and recordings. Keep it somewhere safe each week.','هر هفته یک نسخه JSON از تاریخچه، پیش‌نویس‌ها، تنظیمات و ضبط‌ها تهیه کنید.')+'</p><p class="muted">'+l('Last export','آخرین خروجی')+' · '+esc(state.lastBackup?new Date(state.lastBackup).toLocaleDateString():l('No backup yet','هنوز نسخه‌ای تهیه نشده'))+'</p><div class="actions"><button id="export">'+l('Export backup','خروجی پشتیبان')+'</button><button id="import">'+l('Import backup','بازیابی نسخه')+'</button><input id="file" type="file" accept=".json,application/json" hidden></div><p id="backup-status" role="status"></p></section>'+
    '<section class="panel"><h2>'+l('Offline & installation','آفلاین و نصب')+'</h2><p>'+l('Visit once while online to cache the studio. Use your browser’s Install app or Add to Home Screen command. Microphone and clipboard features require HTTPS or localhost.','یک بار آنلاین باز کنید. از گزینه نصب برنامه یا افزودن به صفحه اصلی مرورگر استفاده کنید. ضبط و حافظه موقت به HTTPS یا localhost نیاز دارند.')+'</p><p class="muted" id="offline-state"></p></section>';
  $('#profile').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await edit(s=>{s.profile={track:f.get('track'),minutes:+f.get('minutes'),current:+f.get('current'),target:+f.get('target'),exam:f.get('exam'),ready:true};s.feedbackLang=f.get('feedback');});notify(l('Profile saved','پروفایل ذخیره شد'));onSaved();};
  $('#export').onclick=async()=>{try{await exportBackup();$('#backup-status').textContent=l('Backup exported.','نسخه پشتیبان صادر شد.');}catch(e){$('#backup-status').textContent=e.message;}};
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    if(confirm(l('Replace all local practice data with this backup?','همه داده‌های محلی با این نسخه جایگزین شوند؟'))){
      try{await importBackup(f,checkBackup);notify(l('Backup restored','نسخه بازیابی شد'));window.dispatchEvent(new Event('bandfolio:render'));}catch(err){$('#backup-status').textContent=err.message;}
    }e.target.value='';
  };
  const msg=$('#offline-state');
  if('serviceWorker' in navigator){msg.textContent=l('Preparing offline files…','آماده‌سازی فایل‌های آفلاین…');navigator.serviceWorker.ready.then(()=>{msg.textContent=l('Offline files are ready on this device.','فایل‌های آفلاین آماده‌اند.');});}
  else msg.textContent=l('Offline installation unavailable in this browser.','نصب آفلاین در این مرورگر در دسترس نیست.');
}
