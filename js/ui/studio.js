import {progressView} from './results.js';
import {state,edit} from '../storage/db.js';
import {plan,week,slot,track,content,typeName,kind,completed,streak,errorsOf} from '../modules/course.js';
import {$,$$,esc,l,title,icon,link,go,band,notify,dateKey} from './common.js';
const drills=[
 ['leaf','Topic vocabulary','واژگان موضوعی','10 words','۱۰ واژه','sage'],
 ['write','Grammar drill','تمرین دستور زبان','5 min','۵ دقیقه','peach'],
 ['headphones','Shadowing','تکرار هم‌زمان','Listen & repeat','بشنوید و تکرار کنید','lavender'],
 ['spark','Idea sprint','ایده‌پردازی','3 min','۳ دقیقه','butter']
];
export function dashboard(root){
  const s=slot(),d=content(),day=state.day,w=week(),done=plan.filter(p=>completed(p.day)).length;
  const sessions=state.attempts.filter(x=>x.track===track()&&x.day===day);
  const local=new Date(),date=local.toLocaleDateString(state.lang==='fa'?'fa-IR':'en-GB',{weekday:'long',month:'long',day:'numeric'});
  function practice(mode){
    const writing=mode==='writing',route=d?mode:'pack/'+w;
    const desc=writing?(d?.writing[0].title||typeName(s)):(d?.speakingTitle||s.topic);
    const task=writing?'Task '+kind(s):s.mock?'Full mock':'Part '+s.part;
    const label=writing?l('Writing practice','تمرین نوشتن'):l('Speaking practice','تمرین گفتار');
    const duration=writing?(s.mock?'60':s.task===1?'20':'40'):(s.mock?'11–14':s.part===1?'4–5':s.part===2?'3–4':'4–5');
    return '<article class="practice '+(writing?'writing-card':'speaking-card')+'"><div class="spread"><span class="big-tile">'+icon(writing?'write':'wave',25)+'</span><span class="tag">'+esc(task)+'</span></div><h3>'+label+'</h3><p dir="auto">'+esc(desc)+'</p><div class="card-foot"><span>'+icon('clock',15)+duration+' '+l('min','دقیقه')+'</span>'+link(route,(sessions.some(a=>a.mode===mode)?l('Practice again','تمرین دوباره'):writing?l('Start writing','شروع نوشتن'):l('Start speaking','شروع گفتار'))+icon('arrow',15),'card-link')+'</div></article>';
  }
  root.innerHTML='<div class="page-title dash-title"><div><div class="date-line">'+icon('plan',15)+esc(date)+'</div><h1>'+l('Practice dashboard','میز تمرین')+'</h1></div><span class="track-pill">'+icon('book',15)+(track()==='academic'?l('Academic IELTS','آیلتس آکادمیک'):l('General Training','آیلتس جنرال'))+'</span></div>'+
    '<div class="hero-row"><section class="hero"><div class="hero-content"><span class="hero-kicker"><i></i>'+l('60-DAY STUDY PLAN','برنامه ۶۰ روزه')+'</span><h2>'+l('Day ','روز ')+String(day).padStart(2,'0')+' <em>/ 60</em></h2><p>'+l('Week ','هفته ')+w+'<span>·</span>'+esc(s.topic)+'</p>'+link('plan',l('View study plan','مشاهده برنامه')+icon('arrow',16),'hero-btn')+'</div><img src="./assets/study.svg" alt="" class="hero-art"></section>'+
    '<section class="snapshot"><h2>'+icon('chart',18)+l('Study snapshot','خلاصه تمرین')+'</h2>'+[
      ['fire','peach',l('Current streak','تداوم فعلی'),streak()+' '+l('days','روز')],
      ['target','lavender',l('Target band','نمره هدف'),band(state.profile.target)],
      ['clock','mint',l('Daily goal','هدف روزانه'),state.profile.minutes+' '+l('min','دقیقه')]
    ].map(([ic,color,name,value])=>'<div class="snap-row"><span class="mini-tile '+color+'">'+icon(ic,15)+'</span><span>'+name+'</span><b>'+value+'</b></div>').join('')+'</section></div>'+
    '<div class="section-head"><h2>'+l('Today’s practice','تمرین امروز')+'</h2><span class="section-meta">'+icon('layers',15)+(s.mock?'3':'2')+' '+l('sessions','جلسه')+'</span></div><div class="two-col">'+practice('writing')+practice('speaking')+'</div>'+
    (s.review?'<div class="callout">'+link('review/'+day,l('Open progress review','مرور پیشرفت')+icon('arrow'),'text-link')+'</div>':'')+
    '<div class="section-head"><h2>'+l('Daily drills','تمرین‌های کوتاه')+'</h2><span class="section-meta">'+drills.filter((_,i)=>state.extras[track()+'/'+day+'/'+i]?.done).length+' / 4 '+l('complete','انجام‌شده')+'</span></div><div class="drill-grid">'+drills.map(([ic,en,fa,en2,fa2,col],i)=>link(d?'drill/'+i:'pack/'+w,'<span class="tile '+col+'">'+icon(ic,19)+'</span><div><b>'+l(en,fa)+'</b><small>'+l(en2,fa2)+'</small></div>'+icon('chev',14),'drill')).join('')+'</div>'+
    '<div class="journey-foot"><span>'+icon('flag',16)+l('Plan progress','پیشرفت برنامه')+'</span><progress max="60" value="'+done+'"></progress><span>'+done+' / 60 '+l('days','روز')+'</span></div>'+
    (!state.profile.ready?'<div class="notice">'+icon('settings')+'<span>'+l('Personalise your track, band goal and daily study time.','نوع آزمون، نمره هدف و زمان روزانه خود را تنظیم کنید.')+'</span>'+link('settings',l('Set up profile','تنظیم پروفایل'),'text-link')+'</div>':'')+
    ((Date.now()-new Date(state.lastBackup||state.start).getTime())>=7*86400000?'<div class="notice">'+l('Your weekly backup is due.','زمان پشتیبان‌گیری هفتگی است.')+' '+link('settings',l('Back up now','پشتیبان‌گیری'),'text-link')+'</div>':'');
  root.insertAdjacentHTML('beforeend','<details class="panel" id="dashboard-progress"><summary>'+l('Progress dashboard','نمای پیشرفت')+'</summary><div id="dashboard-charts"></div></details>');
  $('#dashboard-progress').ontoggle=e=>{
    if(e.currentTarget.open&&!$('#dashboard-charts').childElementCount)progressView($('#dashboard-charts'),true);
  };

}
export function planView(root){
  const selected=week();
  root.innerHTML=title(l('Study plan','برنامه مطالعه'),l('60 days of writing, speaking and focused daily drills.','۶۰ روز تمرین نوشتن، گفتار و تمرین‌های کوتاه.'))+
    Array.from({length:9},(_,i)=>{
      const w=i+1,rows=plan.slice(i*7,i*7+7);
      return '<details class="panel week" '+(selected===w?'open':'')+'><summary><b>'+l('Week ','هفته ')+w+'</b><span>'+l('Days ','روزهای ')+rows[0].day+'–'+rows.at(-1).day+'</span></summary><div class="actions">'+link('pack/'+w,l('Weekly task pack','بسته تمرین هفتگی'))+'</div>'+rows.map(r=>{
        const s=slot(r.day);
        return '<div class="plan-row"><button data-day="'+r.day+'" class="'+(r.day===state.day?'selected':'')+'">'+l('Day ','روز ')+r.day+'</button><div><strong>'+esc(s.topic)+'</strong><small>'+esc(s.mock?l('Full writing & speaking mock','آزمون کامل نوشتن و گفتار'):typeName(s)+' · Speaking Part '+s.part)+'</small>'+(s.focus?'<small>'+esc(s.focus)+'</small>':'')+'</div>'+(r.review?link('review/'+r.day,r.review==='weekly'?l('Review','مرور'):l('Milestone review','مرور جامع'),'text-link'):'')+(completed(r.day)?icon('check'):'')+'</div>';
      }).join('')+'</details>';
    }).join('');
  $$('[data-day]',root).forEach(btn=>btn.onclick=async()=>{await edit(s=>{s.day=+btn.dataset.day;});go('home');});
}
export function drillView(root,index){
  const day=state.day,d=content(),id=track()+'/'+day+'/'+index,old=state.extras[id]||{};
  const [ic,en,fa]=drills[index],a=slot(),top=errorsOf().at(0)?.[0];
  const sample=state.attempts.flatMap(x=>x.feedback?.errors||[]).find(e=>e.type.toLowerCase()===top);
  const instruction=[l('Recall each meaning, then mark the terms you know.','معنی واژه‌ها را به خاطر بیاورید و واژه‌های آموخته را مشخص کنید.'),a.grammar||d.grammar,d.shadowing,d.idea][index];
  root.innerHTML=title(l(en,fa),l('Day ','روز ')+day+' · '+a.topic)+'<section class="panel"><span class="tile '+drills[index][5]+'">'+icon(ic)+'</span><h2 dir="auto">'+esc(instruction)+'</h2>'+
    (index===1&&sample?'<p>'+l('Recurring error','خطای پرتکرار')+' · '+esc(sample.type)+'</p><blockquote>'+esc(sample.quote)+'</blockquote><details><summary>'+l('Check correction','مشاهده اصلاح')+'</summary>'+esc(sample.correction)+'</details>':'')+
    (index===0?d.vocabulary.map(v=>'<label class="vocab-row"><input type="checkbox" data-term="'+esc(v.term)+'" '+(state.words[v.term.toLowerCase()]?'checked':'')+'><b lang="en">'+esc(v.term)+'</b><span>'+esc(v.meaning)+'</span></label>').join(''):'<label>'+l('Practice notes','یادداشت تمرین')+'<textarea id="notes" rows="5" dir="auto">'+esc(old.notes||'')+'</textarea></label>')+
    '<div class="actions">'+(index===2?'<button id="listen">'+icon('headphones')+l('Listen to sentence','شنیدن جمله')+'</button>':'')+([1,3].includes(index)?'<button id="drilltimer">'+icon('clock')+l('Start timer','شروع زمان‌سنج')+'</button><output id="time"></output>':'')+'<button id="done" class="primary">'+(old.done?l('Mark incomplete','علامت ناتمام'):l('Mark complete','علامت انجام‌شده'))+'</button></div></section>';
  const patch=data=>edit(s=>{s.extras[id]={...s.extras[id],...data};});
  const started=Date.now();let interval=0;
  if($('#notes'))$('#notes').oninput=e=>patch({notes:e.target.value});
  $$('[data-term]').forEach(el=>el.onchange=()=>edit(s=>{const word=el.dataset.term.toLowerCase();if(el.checked)s.words[word]=dateKey();else delete s.words[word];}));
  if($('#listen'))$('#listen').onclick=()=>{if(!window.speechSynthesis){notify(l('Speech playback unavailable.','پخش گفتار در دسترس نیست.'));return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(d.shadowing);u.lang='en-GB';speechSynthesis.speak(u);};
  if($('#drilltimer'))$('#drilltimer').onclick=e=>{e.currentTarget.disabled=true;const end=Date.now()+(index===1?5:3)*60000;function update(){const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));$('#time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');if(!seconds){clearInterval(interval);$('#drilltimer').disabled=false;}}update();interval=setInterval(update,500);};
  $('#done').onclick=async()=>{await patch({done:!old.done,seconds:(old.seconds||0)+Math.round((Date.now()-started)/1000)});go('home');};
  return ()=>{clearInterval(interval);window.speechSynthesis?.cancel();};
}
