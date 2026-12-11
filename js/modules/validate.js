export function parse(text) {
  const clean=text.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,'');
  try {return JSON.parse(clean);} catch(e){throw Error('Invalid JSON. '+e.message);}
}
export function validate(data,s,path='$',errors=[]) {
  const error=message=>errors.push(path+' '+message);
  const type=Array.isArray(data)?'array':data===null?'null':typeof data;
  if(s.type==='integer'?!Number.isInteger(data):s.type!==type) {error('must be '+s.type);return errors;}
  if(s.enum && !s.enum.includes(data))error('must be one of '+s.enum.join(', '));
  if(type==='object'){
    for(const k of s.required)if(!Object.hasOwn(data,k))error('is missing '+k);
    for(const [k,v] of Object.entries(data)){
      if(!Object.hasOwn(s.properties,k))error('has unexpected field '+k);
      else validate(v,s.properties[k],path+'.'+k,errors);
    }
  }
  if(type==='array'){
    if(data.length<s.minItems||data.length>s.maxItems)error('needs '+s.minItems+'–'+s.maxItems+' entries');
    data.forEach((v,i)=>validate(v,s.items,path+'['+i+']',errors));
  }
  if(type==='string' && data.trim().length<s.minLength)error('must contain text');
  if(type==='number' && (!Number.isFinite(data)||data<s.minimum||data>s.maximum||(s.multipleOf&&data%s.multipleOf!==0)))error('has an invalid value or band increment');
  return errors;
}
export function checkPack(pack,slots,track,used=[]) {
  const issues=[],seen=new Set(used.map(x=>x.trim().toLowerCase()));
  function unique(v){ const key=v.trim().toLowerCase();if(seen.has(key))issues.push('Repeated task or question: '+v);seen.add(key);}
  if(pack.days.length!==slots.length)issues.push('Expected '+slots.length+' days');
  pack.days.forEach((d,i)=>{
    const slot=slots[i];if(!slot)return;
    const err=msg=>issues.push('Day '+slot.day+' '+msg);
    if(slot.day!==d.day)err('has the wrong day number');
    if(d.writing.length!==(slot.mock?2:1))err('has the wrong number of writing tasks');
    const parts=slot.mock?[1,2,3]:[slot.part];
    if(d.speaking.map(p=>p.part).join()!==parts.join())err('must contain speaking parts '+parts.join(', '));
    for(const p of d.speaking){
      if(p.part===2?p.questions.length!==1:p.questions.length<4)err('has an incorrect question count');
      p.questions.forEach(unique);
    }
    if(new Set(d.vocabulary.map(v=>v.term.trim().toLowerCase())).size!==10)err('needs ten different terms');
    d.writing.forEach((w,index)=>{
      unique(w.instruction+(w.visual?JSON.stringify(w.visual):''));
      const task=slot.mock?index+1:slot.task;
      const v=w.visual;
      if(track==='academic' && task===1){
        const expected=(slot.mock?slot.mockAcademic:slot.academic).split(' ')[0].toLowerCase();
        if(v?.kind!==expected)err('requires a '+expected+' visual');
      }
      if(!v)return;
      if(v.kind==='process'){if(!v.steps)err('needs process steps');}
      else if(v.kind==='map'){
        if(!v.panels || v.panels.some(p=>p.rows.length!==v.panels[0].rows.length||p.rows.some(r=>r.length!==v.panels[0].rows[0].length)))err('needs consistent map grids');
      }else if(!v.labels||!v.unit||!v.series||v.series.some(s=>s.values.length!==v.labels.length))err('needs matching labels, units and data series');
      else if(v.kind==='pie' && (v.series.length!==1||v.series[0].values.some(x=>x<0)||Math.abs(v.series[0].values.reduce((a,b)=>a+b,0)-100)>.01))err('pie percentages must sum to 100');
    });
  });
  return issues;
}
