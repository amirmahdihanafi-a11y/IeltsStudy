import {state} from '../storage/db.js';
import {$,esc,l,icon,notify} from './common.js';
import {schemas,prompt,fixPrompt} from '../prompts/prompts.js';
import {parse,validate} from '../modules/validate.js';
export async function copyText(value){
  try{await navigator.clipboard.writeText(value);return true;}catch{
    const area=document.createElement('textarea');area.value=value;document.body.append(area);
    area.select();let ok=false;try{ok=document.execCommand('copy');}catch{}area.remove();return ok;
  }
}
export function bridge(root,job,data,save,check=()=>[]){
  const original=prompt(job,data,state.feedbackLang);
  root.innerHTML='<section class="panel bridge"><div class="section-title"><span class="tile">'+icon('layers')+'</span><h2>'+l('Manual Bridge','پل دستی')+'</h2></div><ol class="steps"><li><strong>'+l('Step 1','مرحله ۱')+'</strong> '+l('Copy prompt','کپی دستور')+'</li><li><strong>'+l('Step 2','مرحله ۲')+'</strong> '+l('Paste into ChatGPT','در ChatGPT بچسبانید')+'</li><li><strong>'+l('Step 3','مرحله ۳')+'</strong> '+l('Paste reply here','پاسخ را اینجا بچسبانید')+'</li></ol><details><summary>'+l('View prompt','نمایش دستور')+'</summary><textarea class="prompt" readonly dir="auto" aria-label="Prompt">'+esc(original)+'</textarea></details><button class="primary copy">'+icon('copy')+l('Copy prompt','کپی دستور')+'</button><label>'+l('JSON reply','پاسخ JSON')+'<textarea class="reply" dir="auto" rows="7" spellcheck="false" placeholder="{ … }"></textarea></label><div class="actions"><button class="paste">'+l('Paste from clipboard','چسباندن از حافظه')+'</button><button class="primary save">'+l('Validate & save','اعتبارسنجی و ذخیره')+'</button></div><div class="issue" role="alert" hidden></div><button class="fix" hidden>'+l('Copy fix prompt','کپی دستور اصلاح')+'</button></section>';
  const reply=$('.reply',root),issue=$('.issue',root),fix=$('.fix',root);
  let errors=[];
  async function copy(value){
    const ok=await copyText(value);
    notify(ok?l('Copied to clipboard','کپی شد'):l('Select the prompt and copy manually.','متن دستور را انتخاب و کپی کنید.'));
    if(!ok){$('details',root).open=true;$('.prompt',root).value=value;$('.prompt',root).select();}
  }
  $('.copy',root).onclick=()=>copy(original);
  $('.paste',root).onclick=async()=>{try{reply.value=await navigator.clipboard.readText();reply.focus();}catch{notify(l('Paste manually with Ctrl/Cmd + V or long press.','با نگه داشتن انگشت یا Ctrl+V بچسبانید.'));reply.focus();}};
  $('.save',root).onclick=async e=>{
    let result;
    try{result=parse(reply.value);errors=validate(result,schemas[job]);if(!errors.length)errors=check(result);}catch(err){errors=[err.message];}
    if(errors.length){issue.textContent=errors.slice(0,12).join('\n');issue.hidden=false;fix.hidden=false;return;}
    issue.hidden=fix.hidden=true;
    const btn=e.currentTarget;btn.disabled=true;
    try{await save(result);notify(l('Saved on this device','در این دستگاه ذخیره شد'));}catch(err){issue.textContent=err.message;issue.hidden=false;}finally{btn.disabled=false;}
  };
  fix.onclick=()=>copy(fixPrompt(job,errors,reply.value,original));
}
