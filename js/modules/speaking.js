import {state,edit,getAudio} from '../storage/db.js';
import {content,draftKey,saveDraft,submitAttempt,statistics} from './course.js';
import {$,esc,l,title,notify,icon,go} from '../ui/common.js';
import {bridge} from '../ui/bridge.js';
export async function speaking(root,version=''){
  const day=state.day,d=content(),key=draftKey('speaking',day,0,version);
  const old=state.drafts[key]||{};
  const answers=old.answers||d.speaking.flatMap(p=>p.questions.map(question=>({part:p.part,question,text:'',notes:'',seconds:0,audio:''})));
  let pos=old.pos||0,rec=null,stream=null,context=null,raf=0,recognition=null,url='',alive=true,busy=false;
  let start=0,finish=Promise.resolve(),phase='',deadline=0,interval=0;
  let submitted=false,dirty=false,serial=0;
  const answer=()=>answers[pos];
  function snapshot(){return {answers:structuredClone(answers),pos};}
  function save(){dirty=false;return saveDraft(key,snapshot());}
  function stopClock(){phase='';deadline=0;clearInterval(interval);}
  function stopMedia(){
    try{recognition?.stop();}catch{/* Recognition may already have ended. */}
    recognition=null;
    stream?.getTracks().forEach(t=>t.stop());stream=null;
    cancelAnimationFrame(raf);if(context&&context.state!=='closed')context.close().catch(()=>{});context=null;
  }
  async function stop(){
    if(rec && rec.state!=='inactive')rec.stop();
    await finish;
  }
  function toggleRecording(on){
    $('#record').disabled=on;$('#stop').disabled=!on;
    for(const id of ['prev','next','send','read','prep','manualtalk','exam']){const el=$('#'+id);if(el)el.disabled=on||(id==='prev'&&pos===0)||(id==='next'&&pos===answers.length-1);}
    $('#duration').disabled=on;
  }
  function clock(which,seconds){
    stopClock();phase=which;deadline=Date.now()+seconds*1000;
    function update(){
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      $('#clock').textContent=(phase==='prep'?l('Preparation','آماده‌سازی'):l('Speaking','گفتار'))+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      if(!left){const prev=phase;stopClock();if(prev==='talk')stop();notify(prev==='prep'?l('Preparation complete. Start speaking.','آماده‌سازی پایان یافت. شروع کنید.'):l('Speaking time complete.','زمان گفتار تمام شد.'));}
    }
    update();interval=setInterval(update,250);
  }
  async function playback(){
    const a=answer(),ticket=++serial;
    if(url)URL.revokeObjectURL(url);url='';
    if(!a.audio)return;
    const blob=await getAudio(a.audio);
    if(!alive||ticket!==serial||!blob)return;
    url=URL.createObjectURL(blob);$('#play').src=url;$('#play').hidden=false;
  }
  function refreshStats(){
    const stats=statistics(answers);
    $('#stats').textContent=(stats.wpm??'—')+' WPM · '+stats.fillers+' '+l('fillers','واژه پرکننده')+' · '+stats.repetitionPercent+'% '+l('immediate repetitions','تکرار متوالی');
  }
  function paint(){
    const a=answer(),part2=a.part===2;
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;
    const local=R && 'processLocally' in R.prototype;
    root.innerHTML=title(l('Speaking studio','کارگاه گفتار'),l('Day ','روز ')+day+' · '+d.speakingTitle)+
      '<section class="panel"><div class="spread"><span class="tag mint">Speaking · Part '+a.part+'</span><span class="muted">'+(pos+1)+' / '+answers.length+'</span></div><h2 lang="en" dir="ltr">'+esc(a.question)+'</h2><div class="actions"><button id="read">'+icon('headphones')+l('Read aloud','خواندن با صدا')+'</button>'+(part2?'<button id="prep">'+icon('clock')+l('Start 1-minute preparation','آماده‌سازی یک دقیقه‌ای')+'</button><button id="manualtalk">'+l('Start 2-minute speaking timer','شروع زمان‌سنج دو دقیقه‌ای گفتار')+'</button>':'')+'</div>'+(part2?'<label>'+l('Cue-card notes','یادداشت کارت')+'<textarea id="notes" rows="2" dir="auto">'+esc(a.notes)+'</textarea></label>':'')+'<p class="timer" id="clock">'+(part2?l('1 min preparation · 2 min speaking','۱ دقیقه آماده‌سازی · ۲ دقیقه گفتار'):'')+'</p></section>'+
      '<section class="panel"><h2>'+l('Your answer','پاسخ شما')+'</h2><div class="actions"><button class="primary" id="record">'+icon('mic')+(a.audio?l('Record again','ضبط مجدد'):l('Record answer','ضبط پاسخ'))+'</button><button id="stop" disabled>'+l('Stop recording','توقف ضبط')+'</button></div><label class="inline">'+l('Microphone level','سطح میکروفون')+' <meter id="meter" min="0" max="1" value="0"></meter></label><p class="muted" id="micinfo" role="status"></p><audio id="play" controls hidden></audio><label class="inline"><input id="live" type="checkbox" '+(local?'':'disabled')+'>'+l('On-device live transcript','رونویسی زنده روی دستگاه')+'</label><small class="muted">'+(local?l('Requires an installed English recognition model.','به مدل انگلیسی نصب‌شده نیاز دارد.'):l('Local recognition unavailable. Type or paste your transcript below.','رونویسی محلی در دسترس نیست. متن را وارد کنید.'))+'</small><label>'+l('Editable transcript','متن قابل ویرایش')+'<textarea id="transcript" dir="ltr" lang="en" rows="6">'+esc(a.text)+'</textarea></label><label>'+l('Answer duration (seconds)','مدت پاسخ (ثانیه)')+'<input id="duration" type="number" step="0.1" min="0" value="'+esc(a.seconds)+'"></label><p class="muted" id="stats"></p><div class="actions"><button id="prev">'+l('Previous','قبلی')+'</button><button id="next">'+l('Next question','پرسش بعدی')+icon('arrow')+'</button></div></section><section class="panel"><div class="actions"><button id="send" class="primary">'+l('Submit speaking session','ثبت جلسه گفتار')+'</button><button id="exam">'+l('Examiner follow-up','پرسش تکمیلی ممتحن')+'</button></div><p class="muted">'+l('Upload your recording to ChatGPT too if it accepts audio, for pronunciation feedback.','اگر ChatGPT فایل صوتی می‌پذیرد، برای بازخورد تلفظ فایل را هم بارگذاری کنید.')+'</p><div id="follow"></div></section>';
    playback().catch(e=>notify(e.message));refreshStats();toggleRecording(false);
    const info=$('#micinfo'),tx=$('#transcript'),dur=$('#duration');
    tx.oninput=()=>{a.text=tx.value;dirty=true;refreshStats();};
    dur.oninput=()=>{a.seconds=Math.max(0,Number(dur.value)||0);dirty=true;refreshStats();};
    if(part2){$('#notes').oninput=e=>{a.notes=e.target.value;dirty=true;};$('#prep').onclick=()=>clock('prep',60);$('#manualtalk').onclick=()=>clock('talk',120);}
    $('#read').onclick=()=>{
      if(!window.speechSynthesis){notify(l('Speech playback unavailable.','پخش گفتار در دسترس نیست.'));return;}
      speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(a.question);u.lang='en-GB';speechSynthesis.speak(u);
    };
    $('#record').onclick=async()=>{
      if(busy||rec)return;
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){info.textContent=l('Recording unavailable. Enter a transcript and duration.','ضبط ممکن نیست. متن و مدت را وارد کنید.');return;}
      busy=true;toggleRecording(true);$('#stop').disabled=true;
      try{
        const granted=await navigator.mediaDevices.getUserMedia({audio:true});
        if(!alive){granted.getTracks().forEach(t=>t.stop());return;}
        stream=granted;window.speechSynthesis?.cancel();
        const recorder=new MediaRecorder(stream),chunks=[];
        recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        const audioKey=crypto.randomUUID(),oldAudio=a.audio,oldSeconds=a.seconds;
        let resolveStop;
        
        recorder.onstop=async()=>{
          const seconds=Math.max(.1,Math.round((performance.now()-start)/100)/10);
          stopMedia();stopClock();rec=null;
          try{
            const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
            if(!blob.size)throw Error('Empty recording. Please try again.');
            a.audio=audioKey;a.seconds=seconds;
            const data=snapshot();await edit(s=>{s.drafts[key]=data;},{key:audioKey,blob,replaces:oldAudio});
            if(alive){dur.value=seconds;await playback();refreshStats();info.textContent=l('Recording saved locally.','ضبط ذخیره شد.');}
          }catch(e){a.audio=oldAudio;a.seconds=oldSeconds;if(alive)info.textContent=e.message;}finally{if(alive){toggleRecording(false);$('#meter').value=0;}resolveStop();}
        };
        recorder.onerror=()=>{info.textContent=l('Recording interrupted. You can still type your answer.','ضبط قطع شد. می‌توانید پاسخ را بنویسید.');};
        recorder.start();finish=new Promise(resolve=>{resolveStop=resolve;});rec=recorder;start=performance.now();toggleRecording(true);info.textContent=l('Recording…','در حال ضبط…');
        if(part2)clock('talk',120);
        try{
          const AC=window.AudioContext||window.webkitAudioContext;context=new AC();
          const analyser=context.createAnalyser();context.createMediaStreamSource(stream).connect(analyser);analyser.fftSize=256;
          const values=new Uint8Array(analyser.fftSize);
          function level(){analyser.getByteTimeDomainData(values);$('#meter').value=Math.min(1,Math.max(...values.map(x=>Math.abs(x-128)))/60);raf=requestAnimationFrame(level);}level();
        }catch{/* Recording can continue without metering. */}
        if(local&&$('#live').checked){
          try{
            recognition=new R();recognition.processLocally=true;recognition.lang='en-US';recognition.continuous=true;recognition.interimResults=false;
            recognition.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal){a.text=(a.text+' '+e.results[i][0].transcript).trim();tx.value=a.text;dirty=true;}}refreshStats();};
            recognition.onerror=()=>{info.textContent=l('Local transcription unavailable. Recording continues.','رونویسی محلی در دسترس نیست. ضبط ادامه دارد.');};
            recognition.start();
          }catch{info.textContent=l('Type the transcript after recording.','پس از ضبط متن را وارد کنید.');}
        }
      }catch(e){stopMedia();if(alive){toggleRecording(false);info.textContent=e.name==='NotAllowedError'?l('Microphone permission denied. Allow it in your browser or enter a transcript.','دسترسی میکروفون رد شد. اجازه دهید یا متن را وارد کنید.'):e.message;}}
      finally{busy=false;}
    };
    $('#stop').onclick=()=>stop();
    async function move(delta){stopClock();window.speechSynthesis?.cancel();pos+=delta;paint();await save();}
    $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
    $('#exam').onclick=()=>{
      if(!a.text.trim()){tx.focus();notify(l('Enter your answer first.','ابتدا پاسخ خود را وارد کنید.'));return;}
      bridge($('#follow'),'examiner',{part:a.part,question:a.question,answer:a.text,previous:state.followups[key]||[]},async result=>{
        await edit(s=>{(s.followups[key]??=[]).push({...result,answer:a.text,previousQuestion:a.question});});
        $('#follow').innerHTML='<p class="callout" dir="ltr">'+esc(result.question)+'</p>';
      });
    };
    if(state.followups[key]?.length)$('#follow').innerHTML='<p class="callout">'+esc(state.followups[key].at(-1).question)+'</p>';
    $('#send').onclick=async e=>{
      const missing=answers.findIndex(a=>!a.text.trim());
      if(missing>=0){pos=missing;await save();paint();notify(l('Add a transcript for this question before grading.','برای این پرسش متن پاسخ را وارد کنید.'));return;}
      const btn=e.currentTarget;btn.disabled=true;
      try{submitted=true;const id=await submitAttempt(key,{mode:'speaking',day,index:0,task:{title:d.speakingTitle,parts:d.speaking},answers:structuredClone(answers),stats:statistics(answers),seconds:Math.round(answers.reduce((v,a)=>v+a.seconds,0))});go('attempt/'+id);}
      catch(err){submitted=false;btn.disabled=false;notify(err.message);}
    };
  }
  paint();const autosave=setInterval(()=>{if(dirty&&!submitted)save().catch(e=>notify(e.message));},600);
  const hide=()=>{if(!submitted&&dirty)save();};
  window.addEventListener('pagehide',hide);
  return async()=>{alive=false;stopClock();clearInterval(autosave);window.removeEventListener('pagehide',hide);window.speechSynthesis?.cancel();await stop();stopMedia();if(url)URL.revokeObjectURL(url);if(!submitted)await save();};
}
