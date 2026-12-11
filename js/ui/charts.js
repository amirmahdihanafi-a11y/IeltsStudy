import {esc,l} from './common.js';
const colors=['#7855aa','#258777','#c67a38','#6979b3','#9c537c','#687e40'];
export function visual(v){
  if(!v)return '';
  const wrap=body=>'<figure class="figure" dir="ltr"><figcaption>'+esc(v.title)+'</figcaption>'+body+'</figure>';
  if(v.kind==='process')return wrap('<svg role="img" aria-label="'+esc(v.title)+'" viewBox="0 0 640 '+(60*v.steps.length)+'">'+v.steps.map((s,i)=>'<rect x="10" y="'+(i*60+2)+'" width="620" height="44" rx="8" fill="#e9ddf7"/><foreignObject x="20" y="'+(i*60+3)+'" width="600" height="43"><div xmlns="http://www.w3.org/1999/xhtml" class="svg-step">'+(i+1)+'. '+esc(s)+'</div></foreignObject>'+(i<v.steps.length-1?'<path d="M320 '+(i*60+46)+'v12m-4-4 4 4 4-4" stroke="#7855aa" fill="none"/>':'')).join('')+'</svg>');
  if(v.kind==='map')return wrap(v.panels.map(p=>'<h4>'+esc(p.name)+'</h4><svg role="img" aria-label="'+esc(p.name)+'" viewBox="0 0 '+p.rows[0].length*140+' '+p.rows.length*55+'">'+p.rows.map((r,y)=>r.map((c,x)=>'<rect x="'+(x*140+1)+'" y="'+(y*55+1)+'" width="138" height="53" fill="'+['#e1eadb','#eee3d1','#dce9ef'][(x+y)%3]+'"/><foreignObject x="'+(x*140+3)+'" y="'+(y*55+2)+'" width="134" height="51"><div xmlns="http://www.w3.org/1999/xhtml" class="svg-step">'+esc(c)+'</div></foreignObject>').join('')).join('')+'</svg>').join(''));
  const table='<div class="scroll"><table><thead><tr><th>'+esc(v.unit)+'</th>'+v.series.map(s=>'<th>'+esc(s.name)+'</th>').join('')+'</tr></thead><tbody>'+v.labels.map((x,i)=>'<tr><th>'+esc(x)+'</th>'+v.series.map(s=>'<td>'+esc(s.values[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  if(v.kind==='table')return wrap(table);
  let img='',legend=[];
  if(v.kind==='pie'){
    let total=0;
    v.series[0].values.forEach((value,i)=>{
      img+='<circle cx="250" cy="102" r="67" fill="none" stroke="'+colors[i%6]+'" stroke-width="55" pathLength="100" stroke-dasharray="'+value+' '+(100-value)+'" stroke-dashoffset="'+(-total)+'" transform="rotate(-90 250 102)"/>';
      total+=value;legend.push(v.labels[i]+' '+value+'%');
    });
  }else{
    const vals=v.series.flatMap(s=>s.values),lo=Math.min(0,...vals),hi=Math.max(1,...vals),span=hi-lo;
    const y=n=>167-(n-lo)*131/span,group=435/v.labels.length;
    const x=i=>48+group*(i+.5);
    for(let i=0;i<5;i++){const value=lo+(hi-lo)*i/4,pos=y(value);img+='<path d="M46 '+pos+'h440" stroke="currentColor" opacity=".14"/><text x="39" y="'+(pos+4)+'" text-anchor="end">'+(+value.toFixed(1))+'</text>';}
    v.labels.forEach((t,i)=>{img+='<text x="'+x(i)+'" y="188" text-anchor="middle">'+esc(t.length>13?t.slice(0,11)+'…':t)+'</text>';});
    v.series.forEach((s,j)=>{
      const color=colors[j%6];legend.push(s.name);
      if(v.kind==='line')img+='<polyline fill="none" stroke="'+color+'" stroke-width="3" points="'+s.values.map((n,i)=>x(i)+','+y(n)).join(' ')+'"/>'+s.values.map((n,i)=>'<circle cx="'+x(i)+'" cy="'+y(n)+'" r="4" fill="'+color+'"/>').join('');
      else{const bw=group*.78/v.series.length;s.values.forEach((n,i)=>{img+='<rect x="'+(x(i)-group*.39+j*bw)+'" y="'+Math.min(y(n),y(0))+'" width="'+(bw*.94)+'" height="'+Math.abs(y(n)-y(0))+'" fill="'+color+'"/>';});}
    });
  }
  return wrap('<small>'+esc(v.unit)+'</small><svg role="img" aria-label="'+esc(v.title)+'" viewBox="0 0 505 200">'+img+'</svg><div class="legend">'+legend.map((s,i)=>'<span><i style="background:'+colors[i%6]+'"></i>'+esc(s)+'</span>').join('')+'</div><details><summary>'+l('Data table','جدول داده')+'</summary>'+table+'</details>');
}
