import {state} from '../storage/db.js';
import {content,slot,kind,typeName,draftKey,saveDraft,submitAttempt} from './course.js';
import {$,esc,l,title,words,go,notify,icon,link} from '../ui/common.js';
import {visual} from '../ui/charts.js';
export async function writing(root,index=0,version=''){
  const day=state.day,s=slot(),d=content(),task=d.writing[index],n=kind(s,index);
  const min=n===1?150:250,limit=n===1?20:40,key=draftKey('writing',day,index,version);
  const draft=state.drafts[key]||{},focus=s.focus?'<p>'+esc(s.focus)+'</p>':'';
  root.innerHTML=title(l('Writing studio','کارگاه نوشتن'),l('Day ','روز ')+day+' · '+typeName(s,index))+
    (s.mock?'<div class="actions">'+[0,1].map(i=>link('writing/'+i,l('Task ','تکلیف ')+(i+1),i===index?'btn selected':'btn')).join('')+'</div>':'')+
    '<section class="panel"><span class="tag lavender">Writing · Task '+n+'</span><h2 lang="en">'+esc(task.title)+'</h2><p dir="ltr" lang="en">'+esc(task.instruction)+'</p>'+visual(task.visual)+focus+'</section><section class="panel"><div class="spread"><h2>'+l('Your response','پاسخ شما')+'</h2><span class="timer">'+icon('clock')+'<b id="remaining"></b></span></div><div class="actions"><button id="timer"></button><label class="inline"><input id="timed" type="checkbox" '+(draft.timed===false?'':'checked')+'>'+l('Time limit','محدودیت زمانی')+'</label></div><label class="sr" for="essay">'+l('Essay draft','پیش‌نویس')+'</label><textarea id="essay" rows="13" dir="ltr" lang="en" placeholder="'+l('Write your response here…','پاسخ انگلیسی خود را بنویسید…')+'">'+esc(draft.text||'')+'</textarea><div class="spread muted"><span id="count"></span><small id="status"></small></div><div class="actions"><button class="primary" id="submit">'+l('Submit for feedback','ارسال برای بازخورد')+icon('arrow')+'</button></div></section>';
  const essay=$('#essay',root),timed=$('#timed'),timer=$('#timer'),status=$('#status');
  let end=draft.end||0,left=draft.left??limit*60,elapsed=draft.elapsed||0,tick=Date.now(),dirty=false,submitted=false,savePromise=Promise.resolve();
  function accrue(){const now=Date.now();if(!document.hidden)elapsed+=Math.min(3,(now-tick)/1000);tick=now;}
  function clock(){return end?Math.max(0,Math.ceil((end-Date.now())/1000)):left;}
  function save(){
    dirty=false;
    const snapshot={text:essay.value,timed:timed.checked,end,left,elapsed};
    savePromise=saveDraft(key,snapshot).then(()=>{status.textContent=l('Saved locally','ذخیره شد');}).catch(e=>{dirty=true;status.textContent=e.message;throw e;});
    return savePromise;
  }
  function display(){
    const sec=clock();
    $('#remaining').textContent=timed.checked?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'—';
    essay.readOnly=timed.checked && sec===0;
    timer.disabled=!timed.checked;
    timer.textContent=end?l('Pause timer','توقف زمان‌سنج'):sec===0?l('Restart timer','شروع دوباره زمان‌سنج'):l('Start timer','شروع زمان‌سنج');
    if(end&&sec===0){left=0;end=0;dirty=true;notify(l('Time is up. Your draft is saved.','زمان تمام شد. پیش‌نویس ذخیره می‌شود.'));}
    const count=words(essay.value).length;
    $('#count').textContent=count+' / '+min+' '+l('words','واژه')+(count<min?' · '+l('Below minimum','کمتر از حداقل'):'');
  }
  essay.oninput=()=>{dirty=true;status.textContent=l('Saving…','در حال ذخیره…');display();};
  timed.onchange=()=>{left=clock();end=0;dirty=true;display();save();};
  timer.onclick=()=>{if(end){left=clock();end=0;}else{if(left===0)left=limit*60;end=Date.now()+left*1000;}dirty=true;display();save();};
  function flush(){if(!submitted && dirty)return save();return savePromise;}
  const hide=()=>{if(document.hidden)flush();tick=Date.now();};
  document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',flush);
  display();
  const interval=setInterval(()=>{accrue();display();if(dirty)save();},750);
  $('#submit').onclick=async e=>{
    if(!essay.value.trim()){essay.focus();notify(l('Write a response first.','ابتدا پاسخ بنویسید.'));return;}
    const btn=e.currentTarget;btn.disabled=true;
    try{await flush();submitted=true;const id=await submitAttempt(key,{mode:'writing',day,index,task,taskNumber:n,answer:essay.value,seconds:Math.round(elapsed),minimumWords:min});go('attempt/'+id);}
    catch(err){submitted=false;btn.disabled=false;notify(err.message);}
  };
  return async()=>{clearInterval(interval);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',flush);if(!submitted){accrue();await save();}};
}
