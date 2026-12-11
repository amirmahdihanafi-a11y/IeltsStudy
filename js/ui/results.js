import {state,edit,getAudio} from '../storage/db.js';
import {plan,slot,track,week,pack,usedTasks,errorsOf,summary,addCards,schedule,draftKey,completed,streak} from '../modules/course.js';
import {$,$$,l,esc,title,icon,go,link,band,dateKey,details,words,fieldLabel} from './common.js';
import {bridge} from './bridge.js';
import {checkPack} from '../modules/validate.js';
import {visual} from './charts.js';
export function packView(root,n){
  const slots=plan.slice((n-1)*7,n*7).map(p=>slot(p.day)),cached=pack(n),t=track();
  root.innerHTML=title(l('Weekly task pack','بسته تمرین هفتگی'),l('Week ','هفته ')+n+' · '+t)+
    (cached?'<section class="panel"><div class="section-title"><span class="tile mint">'+icon('check')+'</span><h2>'+l('Available offline','در دسترس آفلاین')+'</h2></div>'+cached.days.map(d=>'<div class="plan-row"><button data-day="'+d.day+'">'+l('Day ','روز ')+d.day+'</button><div><b>'+esc(d.writing[0].title)+'</b><small>'+esc(d.speakingTitle)+'</small></div></div>').join('')+'</section>':'<div id="bridge"></div>');
  if(cached)$$('[data-day]').forEach(b=>b.onclick=async()=>{await edit(s=>{s.day=+b.dataset.day;});go('home');});
  else bridge($('#bridge'),'pack',{track:t,slots,previousTasks:usedTasks(),recurringErrors:errorsOf(),dailyMinutes:state.profile.minutes},async data=>{
    await edit(s=>{s.packs[t+'-'+n]=data;});packView(root,n);
  },data=>checkPack(data,slots,t,usedTasks()));
}
export function reviewView(root,day){
  const past=state.reviews.filter(r=>r.day===day&&r.track===track());
  root.innerHTML=title(l('Progress review','مرور پیشرفت'),l('Day ','روز ')+day+' · '+(day===30||day===60?l('Milestone review','مرور جامع'):l('Weekly review','مرور هفتگی')))+
    past.map(r=>'<details class="panel" open><summary>'+l('Saved review','مرور ذخیره‌شده')+' · '+esc(new Date(r.created).toLocaleDateString())+'</summary>'+details(r.feedback)+'</details>').join('')+
    '<div id="bridge"></div>';
  bridge($('#bridge'),'review',summary(day),async result=>{
    const t=track();await edit(s=>{
      s.reviews.push({track:t,day,created:new Date().toISOString(),feedback:result});
      for(const {day:d,focus,grammar} of result.changes)s.changes[t+'-'+d]={focus,grammar};
    });reviewView(root,day);
  },r=>{const out=[];if(r.estimatedRange[0]>r.estimatedRange[1])out.push('Range must be low to high');
    if(r.changes.some(c=>c.day<=day)||new Set(r.changes.map(c=>c.day)).size!==r.changes.length)out.push('Changes require distinct future days through day 60');return out;});
}
function labelMode(a){return a.mode==='writing'?l('Writing','نوشتن'):l('Speaking','گفتار');}
export function historyView(root){
  root.innerHTML=title(l('Practice history','تاریخچه تمرین'),l('Open a session to revisit your response, feedback and earlier versions.','پاسخ، بازخورد و نسخه‌های قبلی هر جلسه را مشاهده کنید.'))+
    '<div class="panel">'+(state.attempts.length?state.attempts.slice().reverse().map(a=>link('attempt/'+a.id,'<span class="tile '+(a.mode==='writing'?'lavender':'mint')+'">'+icon(a.mode==='writing'?'write':'mic')+'</span><div><strong>'+esc(a.task.title)+'</strong><small>'+l('Day ','روز ')+a.day+' · '+labelMode(a)+' · '+esc(a.localDate)+' · '+esc(a.track)+'</small></div><b>'+(a.feedback?band(a.feedback.overall):l('Awaiting feedback','منتظر بازخورد'))+'</b>'+icon('chev',16),'history-row')).join(''):'<div class="empty">'+icon('history',30)+'<h2>'+l('Your first session starts here','نخستین جلسه شما')+'</h2><p>'+l('Submitted writing and speaking sessions appear here.','جلسات ثبت‌شده اینجا نمایش داده می‌شوند.')+'</p>'+link('home',l('Open practice dashboard','باز کردن میز تمرین'))+'</div>')+'</div>';
}
export async function attemptView(root,id){
  const a=state.attempts.find(x=>x.id===id);
  if(!a){go('history');return;}
  const writing=a.mode==='writing',f=a.feedback;
  const previous=state.attempts.filter(x=>x.id!==id&&x.track===a.track&&x.day===a.day&&x.mode===a.mode&&x.index===a.index);
  let alive=true;const urls=[];
  const transcript=x=>x.mode==='writing'?x.answer:x.answers.map(q=>q.question+'\n'+q.text).join('\n\n');
  root.innerHTML=title(a.task.title,labelMode(a)+' · '+l('Day ','روز ')+a.day+' · '+a.localDate)+
    '<div class="actions">'+link('history',l('All sessions','همه جلسات'))+'<button id="retry">'+l('Re-attempt task','تمرین دوباره')+'</button></div><section class="panel"><h2>'+l('Your submission','پاسخ ثبت‌شده شما')+'</h2>'+
    (writing?'<p>'+esc(a.task.instruction)+'</p>'+visual(a.task.visual)+'<blockquote dir="ltr">'+esc(a.answer)+'</blockquote><small>'+words(a.answer).length+' '+l('words','واژه')+'</small>':a.answers.map((q,i)=>'<h3 dir="ltr">'+esc(q.question)+'</h3><p class="preserve" dir="ltr">'+esc(q.text)+'</p>'+(q.notes?'<small>'+esc(q.notes)+'</small>':'')+(q.audio?'<audio data-audio="'+i+'" controls></audio>':'')).join('')+'<details><summary>'+l('Local speech statistics','آمار محلی گفتار')+'</summary>'+details(a.stats)+'</details>')+'</section>'+
    (previous.length?'<section class="panel"><h2>'+l('Compare versions','مقایسه نسخه‌ها')+'</h2><label>'+l('Other attempt','تلاش دیگر')+'<select id="compare">'+previous.map((p,i)=>'<option value="'+i+'">'+esc(p.localDate)+' · '+(i+1)+'</option>').join('')+'</select></label><div id="comparison"></div></section>':'')+
    '<p class="notice">'+icon('target')+l('Practice band estimates. Official IELTS scores require an accredited examiner.','نمره‌ها تخمینی هستند. نمره رسمی به ممتحن مورد تأیید نیاز دارد.')+'</p>'+
    (f?'<section class="panel"><div class="spread"><h2>'+l('Examiner feedback','بازخورد ممتحن')+'</h2><span class="score">'+band(f.overall)+'</span></div>'+(!writing?'<p class="callout">'+l('Pronunciation is a rough estimate from text only.','تلفظ تنها بر اساس متن تخمین زده شده است.')+'</p>':'')+details(f)+'</section>':'<div id="bridge"></div>');
  for(const el of $$('[data-audio]')){
    getAudio(a.answers[+el.dataset.audio].audio).then(blob=>{if(blob&&alive){const u=URL.createObjectURL(blob);urls.push(u);el.src=u;}});
  }
  $('#retry').onclick=async()=>{await edit(s=>{s.profile.track=a.track;s.day=a.day;});go(a.mode+'/'+a.index);};
  if(previous.length){
    function compare(){const p=previous[+$('#compare').value];$('#comparison').innerHTML='<div class="two-col comparisons">'+[p,a].map((x,i)=>'<article><h3>'+(i?l('This attempt','این تلاش'):l('Selected attempt','تلاش منتخب'))+' · '+(x.feedback?band(x.feedback.overall):'—')+'</h3><p class="preserve" dir="ltr">'+esc(transcript(x))+'</p>'+(x.feedback?details(Object.fromEntries(Object.entries(x.feedback.criteria).map(([k,v])=>[k,v.band]))):'')+'</article>').join('')+'</div>';}$('#compare').onchange=compare;compare();
  }
  if(!f){
    const data=writing?{track:a.track,taskNumber:a.taskNumber,task:a.task,essay:a.answer,words:words(a.answer).length,minimumWords:a.minimumWords}:{task:a.task,answers:a.answers.map(({question,text})=>({question,text})),stats:a.stats,pronunciationSource:'text only'};
    bridge($('#bridge'),a.mode,data,async result=>{
      await edit(s=>{s.attempts.find(x=>x.id===id).feedback=result;addCards(s,result);});
      window.dispatchEvent(new Event('bandfolio:render'));
    },result=>{
      const mean=Object.values(result.criteria).reduce((n,c)=>n+c.band,0)/4;
      return Math.round(mean*2)/2===result.overall?[]:['Overall must equal the four-criterion mean rounded to the nearest 0.5'];
    });
  }
  return ()=>{alive=false;urls.forEach(u=>URL.revokeObjectURL(u));};
}
export function notebook(root){
  const cards=Object.entries(state.cards),due=cards.filter(([,c])=>c.due<=dateKey()),next=due[0];
  root.innerHTML=title(l('Mistake notebook','دفتر خطاها'),l('Recall the correction before revealing your answer.','پیش از نمایش پاسخ، شکل درست را به خاطر بیاورید.'))+
    '<section class="panel"><span class="tag lavender">'+due.length+' '+l('due today','مرور امروز')+'</span>'+(next?'<h2>'+esc(next[1].type)+'</h2><blockquote>'+esc(next[1].quote)+'</blockquote><details><summary>'+l('Reveal correction','نمایش اصلاح')+'</summary><h3>'+esc(next[1].correction)+'</h3><p>'+esc(next[1].explanation)+'</p><div class="actions">'+[[1,l('Again','دوباره')],[3,l('Hard','سخت')],[4,l('Good','خوب')],[5,l('Easy','آسان')]].map(([n,k])=>'<button data-q="'+n+'">'+k+'</button>').join('')+'</div></details>':'<h2>'+l('All caught up','مرور امروز کامل است')+'</h2><p>'+l('Corrections from saved feedback become review cards.','اصلاحات بازخورد ذخیره‌شده به کارت مرور تبدیل می‌شوند.')+'</p>')+'</section>'+
    '<details class="panel"><summary>'+l('All cards','همه کارت‌ها')+' · '+cards.length+'</summary>'+cards.map(([,c])=>'<p><b>'+esc(c.type)+'</b> · '+esc(c.quote)+' → '+esc(c.correction)+'<small>'+l('Next review ','مرور بعدی ')+esc(c.due)+'</small></p>').join('')+'</details>';
  $$('[data-q]').forEach(btn=>btn.onclick=async()=>{await edit(s=>{s.cards[next[0]]=schedule(s.cards[next[0]],+btn.dataset.q);});notebook(root);});
}
export function progressView(root,embedded=false){
  const all=state.attempts,graded=all.filter(a=>a.feedback),timed=all.filter(a=>a.mode==='speaking').flatMap(a=>a.stats.answers.filter(r=>r.words&&r.seconds));
  const avg=timed.length?Math.round(timed.reduce((n,r)=>n+r.words,0)*60/timed.reduce((n,r)=>n+r.seconds,0)):'—';
  const stats=[[l('Current streak','تداوم فعلی'),streak()+' '+l('days','روز')],[l('Days completed','روزهای تکمیل‌شده'),plan.filter(d=>completed(d.day,'academic')||completed(d.day,'general')).length+' / 60'],[l('Average WPM','میانگین واژه در دقیقه'),avg],[l('Vocabulary learned','واژگان آموخته'),Object.keys(state.words).length],[l('Time practised','زمان تمرین'),Math.round((all.reduce((n,a)=>n+a.seconds,0)+Object.values(state.extras).reduce((n,x)=>n+(x.seconds||0),0))/60)+' '+l('min','دقیقه')]];
  root.innerHTML=(embedded?'':title(l('Your progress','پیشرفت شما')))+'<div class="metrics">'+stats.map(([name,value])=>'<div class="panel"><small>'+name+'</small><strong>'+value+'</strong></div>').join('')+'</div><section class="panel"><h2>'+l('Band trends','روند نمره‌ها')+'</h2><label>'+l('Chart','نمودار')+'<select id="chart-mode"><option value="overall">'+l('Writing vs speaking · overall','نوشتن و گفتار · کل')+'</option><option value="writing">'+l('Writing criteria','معیارهای نوشتن')+'</option><option value="speaking">'+l('Speaking criteria','معیارهای گفتار')+'</option></select></label><div id="trends"></div></section><section class="panel"><h2>'+l('Top recurring errors','خطاهای پرتکرار')+'</h2>'+(errorsOf().map(([cat,n])=>'<div class="list-row">'+esc(cat)+'<b>'+n+'</b></div>').join('')||'<p>'+l('Save graded feedback to see error patterns.','برای مشاهده الگوهای خطا، بازخورد را ذخیره کنید.')+'</p>')+'</section><section class="panel"><h2>'+l('Saved reviews','مرورهای ذخیره‌شده')+'</h2>'+(state.reviews.length?state.reviews.map(r=>'<details><summary>'+l('Day ','روز ')+r.day+' · '+esc(r.track)+' · '+esc(r.created.slice(0,10))+'</summary>'+details(r.feedback)+'</details>').join(''):'<p>'+l('Weekly and milestone reviews appear here.','مرورهای هفتگی و جامع اینجا نمایش داده می‌شوند.')+'</p>')+'</section>';
  function draw(){
    const mode=$('#chart-mode').value,rows=graded.filter(a=>mode==='overall'||mode===a.mode);
    if(!rows.length){$('#trends').innerHTML='<p class="empty">'+l('Your first graded session will start this chart.','با ثبت اولین بازخورد، نمودار آغاز می‌شود.')+'</p>';return;}
    const keys=mode==='overall'?['writing','speaking']:['overall',...Object.keys(rows[0].feedback.criteria)];
    const colors=['#7655a8','#278674','#cf794a','#5a84be','#b25282'];
    const scores=(a,k)=>mode==='overall'?(k===a.mode?a.feedback.overall:null):k==='overall'?a.feedback.overall:a.feedback.criteria[k].band;
    const x=i=>36+i*450/Math.max(1,rows.length-1),y=v=>170-16*v;
    const lines=keys.map((k,j)=>{
      const points=rows.map((a,i)=>[i,scores(a,k)]).filter(([,v])=>v!==null);
      return '<polyline fill="none" stroke="'+colors[j]+'" stroke-width="2.5" points="'+points.map(([i,v])=>x(i)+','+y(v)).join(' ')+'"/>'+points.map(([i,v])=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+colors[j]+'"><title>'+esc(k)+' '+v+'</title></circle>').join('');
    }).join('');
    $('#trends').innerHTML='<svg class="trend" role="img" aria-label="'+l('Band scores by attempt','نمره بر اساس تلاش')+'" viewBox="0 0 510 195">'+[0,3,6,9].map(v=>'<text x="12" y="'+(y(v)+4)+'">'+v+'</text><path d="M32 '+y(v)+'h462" stroke="currentColor" opacity=".14"/>').join('')+lines+'</svg><div class="legend">'+keys.map((k,i)=>'<span><i style="background:'+colors[i]+'"></i>'+esc(fieldLabel(k))+'</span>').join('')+'</div><details><summary>'+l('Score data by attempt','داده نمره هر تلاش')+'</summary>'+rows.map(a=>'<p>'+esc(a.localDate)+' · '+labelMode(a)+' · '+keys.map(k=>scores(a,k)===null?'':esc(fieldLabel(k))+' '+band(scores(a,k))).filter(Boolean).join(' / ')+'</p>').join('')+'</details>';
  }$('#chart-mode').onchange=draw;draw();
}
