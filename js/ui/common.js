import {state} from '../storage/db.js';
export const l=(en,fa)=>state.lang==='fa'?fa:en;
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(selector,root=document)=>root.querySelector(selector);
export const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const paths={
 book:'M3 4.5c3-1 6-.6 9 1.5 3-2.1 6-2.5 9-1.5v14c-3-1-6-.6-9 1.5-3-2.1-6-2.5-9-1.5z M12 6v14',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 plan:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2 M8 17h2',
 write:'m4 16 11-11 4 4L8 20l-5 1z M13 7l4 4 M15 5l2-2q1-1 2 0l2 2q1 1 0 2l-2 2',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3 M8 22h8',
 chart:'M3 3v17h18 M7 15l4-5 4 2 5-7',history:'M3 10a9 9 0 1 1 1 7 M3 4v6h6 M12 7v6l4 2',
 cards:'M5 8h14v13H5z M7 4h12l2 2 M9 1h10',library:'M3 4h4v16H3z M10 4h3v16h-3z m5 2 3-1 4 14-3 1z',
 settings:'M3 7h8m4 0h6M3 17h3m4 0h11 M15 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M10 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 fire:'M12 2c1 6 7 7 7 13a7 7 0 0 1-14 0c0-4 3-6 4-9 0 3 1 4 2 4 1-3 1-5 1-8z',
 target:'M22 12a10 10 0 1 1-10-10 M18 12a6 6 0 1 1-6-6 M12 12l8-8 M17 3h4v4',
 clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M12 6v6l4 2',
 arrow:'M4 12h15m-6-6 6 6-6 6',chev:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
 sun:'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
 moon:'M19 15A8 8 0 0 1 9 4a9 9 0 1 0 10 11z',check:'m4 12 5 5L20 6',
 leaf:'M4 19c-2-9 2-14 16-14-1 12-6 16-14 13 M4 21l10-11',
 layers:'m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5', flag:'M5 22V3q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
 menu:'M3 6h18M3 12h18M3 18h18',close:'m5 5 14 14M19 5 5 19',wave:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 spark:'m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
 copy:'M8 8h12v13H8z M5 16H3V3h12v2',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',headphones:'M3 15v-4a9 9 0 0 1 18 0v4 M3 12h4v8H3z M17 12h4v8h-4z',
 user:'M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M4 21v-2a8 8 0 1 1 16 0v2', globe:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18'
};
export const icon=(name,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
export const go=route=>{location.hash=route;};
export const link=(route,body,cls='btn')=>'<a class="'+cls+'" href="#'+esc(route)+'">'+body+'</a>';
export const title=(h,sub='')=>'<div class="page-title"><h1>'+esc(h)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
export function notify(msg) {const box=$('#toast');box.textContent=msg;box.hidden=false;clearTimeout(notify.id);notify.id=setTimeout(()=>box.hidden=true,4000);}
export const words=text=>(String(text).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]);
export const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export const band=n=>Number(n).toFixed(1);
// Keep protocol keys stable while presenting readable examiner labels in both languages.
const feedbackLabels={
  TA_TR:['Task Achievement / Task Response','تحقق تکلیف / پاسخ به سؤال'],
  CC:['Coherence and Cohesion','انسجام و پیوستگی'],LR:['Lexical Resource','دامنه واژگان'],
  GRA:['Grammatical Range and Accuracy','دامنه و دقت دستوری'],FC:['Fluency and Coherence','روانی و انسجام'],
  pronunciationTextEstimate:['Pronunciation · rough text-only estimate','تلفظ · تخمین تقریبی بر اساس متن'],
  overall:['Overall band','نمره کل'],criteria:['Assessment criteria','معیارهای ارزیابی'],
  band:['Band','نمره'],justification:['Examiner’s reasoning','دلیل ممتحن'],errors:['Errors','خطاها'],
  quote:['Your words','عبارت شما'],type:['Error category','نوع خطا'],correction:['Correction','اصلاح'],
  explanation:['Explanation','توضیح'],correctedEssay:['Minimally corrected essay','نسخه اصلاح‌شده متن'],
  modelAnswer:['Model answer','پاسخ نمونه'],priorities:['Tomorrow’s priorities','اولویت‌های فردا'],
  vocabulary:['Reusable vocabulary','واژگان قابل استفاده'],rephrasings:['Band 7+ rephrasings','بازنویسی سطح ۷ به بالا'],
  original:['Original','عبارت اصلی'],improved:['Rephrasing','بازنویسی'],pronunciationTips:['Pronunciation practice','تمرین تلفظ'],
  analysis:['Progress analysis','تحلیل پیشرفت'],strengths:['Strengths','نقاط قوت'],weaknesses:['Persistent weaknesses','ضعف‌های مداوم'],
  issue:['Area to improve','زمینه بهبود'],evidence:['Evidence','شواهد'],estimatedRange:['Estimated band range','بازه نمره تخمینی'],
  changes:['Plan changes','تغییرات برنامه'],focus:['Focus','تمرکز'],grammar:['Grammar drill','تمرین دستور'],day:['Day','روز'],
  afterDay60:['After day 60','پس از روز ۶۰'],wpm:['Words per minute','واژه در دقیقه'],seconds:['Seconds','ثانیه'],
  fillers:['Filler count','تعداد واژه‌های پرکننده'],repetitionPercent:['Immediate repetition (%)','تکرار متوالی (درصد)'],
  repetitions:['Repeated words','تکرار واژه'],answers:['Answers','پاسخ‌ها'],question:['Question','پرسش'],words:['Words','واژه‌ها'],
  writing:['Writing','نوشتن'],speaking:['Speaking','گفتار']
};
export const fieldLabel=k=>Object.hasOwn(feedbackLabels,k)?l(...feedbackLabels[k]):k;
export function details(data) {
  if(Array.isArray(data))return '<ul>'+data.map(x=>'<li>'+details(x)+'</li>').join('')+'</ul>';
  if(data && typeof data==='object')return '<dl>'+Object.entries(data).map(([k,v])=>'<dt>'+esc(fieldLabel(k))+'</dt><dd>'+details(v)+'</dd>').join('')+'</dl>';
  return '<span dir="auto">'+esc(data??'—')+'</span>';
}
