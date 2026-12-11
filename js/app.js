import {init,state,edit} from './storage/db.js';
import {loadCourse,content,week,plan,slot} from './modules/course.js';
import {$,$$,l,esc,icon,link,go,notify} from './ui/common.js';
import {dashboard,planView,drillView} from './ui/studio.js';
import {writing} from './modules/writing.js';
import {speaking} from './modules/speaking.js';
import {reviewView,packView,historyView,attemptView,progressView,notebook} from './ui/results.js';
import {settings} from './ui/settings.js';
import {library} from './ui/library.js';
const groups=[
 [['home','home','Dashboard','میز تمرین'],['plan','plan','Study plan','برنامه مطالعه'],['writing','write','Writing studio','کارگاه نوشتن'],['speaking','mic','Speaking studio','کارگاه گفتار']],
 [['progress','chart','Progress','پیشرفت'],['history','history','Practice history','تاریخچه تمرین'],['notebook','cards','Mistake notebook','دفتر خطاها'],['library','library','Study library','کتابخانه مطالعه']]
];
let cleanup=null,queue=Promise.resolve(),returnAfterSetup='',lastRoute='';
function shell(page){
  const current=groups.flat().find(x=>x[0]===page);
  const names={settings:l('Settings','تنظیمات'),drill:l('Daily drills','تمرین‌های کوتاه'),attempt:l('Practice history','تاریخچه تمرین'),review:l('Progress review','مرور پیشرفت'),pack:l('Task pack','بسته تمرین')};
  const pageName=current?l(current[2],current[3]):names[page]||l('Dashboard','میز تمرین');
  document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='fa'?'rtl':'ltr';document.documentElement.dataset.theme=state.theme;
  document.title=pageName+' · Bandfolio';document.body.classList.remove('nav-open');
  $('#sidebar').innerHTML='<div class="brand-row">'+link('home','<img src="./assets/icon.svg" width="38" height="38" alt=""><span>Bandfolio<small>IELTS PRACTICE STUDIO</small></span>','brand')+'<button class="mobile close-nav icon-btn" aria-label="'+l('Close menu','بستن منو')+'">'+icon('close')+'</button></div><nav aria-label="'+l('Main navigation','ناوبری اصلی')+'">'+groups.map((group,i)=>'<div class="nav-group"><h2>'+(i?l('MY LEARNING','یادگیری من'):l('WORKSPACE','فضای تمرین'))+'</h2>'+group.map(([r,ic,en,fa])=>{
    const active=page===r||(r==='history'&&page==='attempt')||(r==='plan'&&['pack','review'].includes(page))||(r==='home'&&page==='drill');
    return '<a href="#'+r+'" '+(active?'aria-current="page"':'')+'>'+icon(ic,19)+l(en,fa)+'</a>';
  }).join('')+'</div>').join('')+'</nav><div class="side-bottom">'+link('settings',icon('settings',19)+l('Settings','تنظیمات'),page==='settings'?'side-setting active':'side-setting')+'<div class="local-profile"><span class="avatar">'+icon('user',19)+'</span><div><b>'+l('Personal workspace','فضای شخصی')+'</b><small><i class="status-dot"></i>'+l('Local storage','ذخیره‌سازی محلی')+'</small></div></div></div>';
  $('#top').innerHTML='<div class="crumb"><button class="mobile icon-btn menu-toggle" aria-controls="sidebar" aria-expanded="false" aria-label="'+l('Open menu','باز کردن منو')+'">'+icon('menu')+'</button><span class="crumb-parent">'+l('Workspace','فضای تمرین')+'</span><span class="crumb-parent">'+icon('chev',13)+'</span><strong>'+esc(pageName)+'</strong></div><div class="tools"><span id="net"></span><button class="lang-btn" id="lang" aria-label="'+l('Switch to Persian','تغییر زبان به انگلیسی')+'">'+icon('globe',16)+(state.lang==='en'?'فارسی':'English')+'</button><button class="icon-btn" id="theme" aria-label="'+l('Switch colour theme','تغییر حالت رنگ')+'">'+icon(state.theme==='light'?'moon':'sun',17)+'</button></div>';
  function menu(on){document.body.classList.toggle('nav-open',on);$('.menu-toggle').setAttribute('aria-expanded',on);if(on)$('nav a').focus();else $('.menu-toggle').focus();}
  $('.menu-toggle').onclick=()=>menu(true);$('.close-nav').onclick=()=>menu(false);
  $('#lang').onclick=async()=>{await edit(s=>{s.lang=s.lang==='en'?'fa':'en';});render();};
  $('#theme').onclick=async()=>{await edit(s=>{s.theme=s.theme==='light'?'dark':'light';});document.documentElement.dataset.theme=state.theme;$('#theme').innerHTML=icon(state.theme==='light'?'moon':'sun',17);};
  $('#skip').textContent=l('Skip to content','رفتن به محتوا');$('#skip').onclick=e=>{e.preventDefault();$('#main').focus();};
  network();
}
function network(){if($('#net'))$('#net').textContent=navigator.onLine?'':l('Offline','آفلاین');}
async function route(){
  if(cleanup){const fn=cleanup;cleanup=null;await fn();}
  const raw=location.hash.slice(1)||'home';let [page,arg,version]=raw.split('/');
  const root=$('#main');
  if(['writing','speaking','drill'].includes(page)&&!state.profile.ready){returnAfterSetup=raw;page='settings';}
  if(['writing','speaking','drill'].includes(page)&&!content()){page='pack';arg=week();}
  shell(page);
  if(lastRoute!==raw){window.scrollTo(0,0);root.focus({preventScroll:true});}lastRoute=raw;
  const n=Number(arg),validDay=Number.isInteger(n)&&n>=1&&n<=60;
  switch(page){
    case 'home':dashboard(root);break;
    case 'plan':planView(root);break;
    case 'writing':cleanup=await writing(root,slot().mock&&n===1?1:0,version);break;
    case 'speaking':cleanup=await speaking(root,version);break;
    case 'drill':cleanup=drillView(root,Number.isInteger(n)&&n>=0&&n<=3?n:0);break;
    case 'progress':progressView(root);break;
    case 'history':historyView(root);break;
    case 'attempt':cleanup=await attemptView(root,arg);break;
    case 'notebook':notebook(root);break;
    case 'library':library(root);break;
    case 'review':if(validDay&&plan[n-1].review)reviewView(root,n);else go('plan');break;
    case 'pack':packView(root,Number.isInteger(n)&&n>=1&&n<=9?n:week());break;
    case 'settings':settings(root,()=>{const dest=returnAfterSetup||'home';returnAfterSetup='';if(location.hash==='#'+dest)render();else go(dest);});break;
    default:go('home');
  }
}
function render(){queue=queue.then(route).catch(e=>{console.error(e);$('#main').innerHTML='<section class="panel"><h1>'+l('Unable to open this view','باز کردن این صفحه ممکن نیست')+'</h1><p>'+esc(e.message)+'</p>'+link('home',l('Dashboard','میز تمرین'))+'</section>';});return queue;}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('nav-open')){$('.close-nav').click();return;}
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['1','2','3'].includes(e.key)){e.preventDefault();go(['home','writing','speaking'][+e.key-1]);}
});
window.addEventListener('online',network);window.addEventListener('offline',network);
window.addEventListener('unhandledrejection',e=>notify(e.reason?.message||l('Local operation failed.','عملیات محلی ناموفق بود.')));
try{
  await Promise.all([init(),loadCourse()]);
  window.addEventListener('hashchange',render);window.addEventListener('bandfolio:render',render);
  await render();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notify(l('Offline installation unavailable.','نصب آفلاین ممکن نیست.')));
}catch(e){$('#main').innerHTML='<h1>Bandfolio</h1><p>Cannot open local storage or course files. Allow IndexedDB and open the site over HTTPS or localhost.</p><p>'+esc(e.message)+'</p>';}
