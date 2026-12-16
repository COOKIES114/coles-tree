import {rosterOf,deploy,keyOf,maxQuantity,defaultWave} from './army.js';
import {limit} from './field.js';
import {presets} from './presets.js';

const $=id=>document.getElementById(id);
function button(label,text,click){
  const b=document.createElement('button');
  b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);
  b.onclick=click;return b;
}
export function openRoster(layout,portrait,save){
  const rows=rosterOf(layout),refresh=[];
  const menu=$('members');
  menu.replaceChildren();
  function summary(){
    const total=rows.reduce((sum,r)=>sum+r.count,0),infinite=rows.some(r=>r.repeat);
    const onField=Math.min(limit,total);
    $('capacity').textContent=onField+' on field'+(infinite?'  ·  ∞ Endless':
      total>limit?'  ·  '+(total-limit).toLocaleString()+' in reserve':'');
    $('remove').disabled=!total;
  }
  const maximum=r=>r.repeat?limit:maxQuantity;
  rows.forEach(r=>{
    const row=document.createElement('div');
    row.className='entry';row.dataset.unit=keyOf(r);
    const input=document.createElement('input');
    input.type='text';input.inputMode='numeric';input.autocomplete='off';input.spellcheck=false;
    input.setAttribute('aria-label',r.name+' count');
    input.title='Number of '+r.name+' fighters';input.maxLength=String(maxQuantity).length;
    const adjust=n=>{
      r.count=Math.max(0,Math.min(maximum(r),n));
      if(!r.count)r.repeat=false;
      update();summary();
    };
    const inc=e=>adjust(r.count+(e.shiftKey?10:1));
    const info=button('Add '+r.name,r.name,inc);
    info.className='identity';info.title=r.description??r.ability;
    const sub=document.createElement('small');sub.textContent=r.ability;
    info.prepend(portrait(r.type,r.id));info.append(sub);
    const minus=button('Remove one '+r.name,'−',e=>adjust(r.count-(e.shiftKey?10:1)));
    const plus=button('Add one '+r.name,'+',inc);
    const loop=button('Endless '+r.name,'∞',()=>{
      r.repeat=!r.repeat;
      adjust(r.count||defaultWave);
    });
    loop.className='endless';
    function update(typing=false){
      if(!typing)input.value=String(r.count);
      row.classList.toggle('filled',!!r.count);
      row.classList.toggle('repeat',r.repeat);
      loop.setAttribute('aria-pressed',r.repeat);
      minus.disabled=!r.count;plus.disabled=r.count>=maximum(r);
    }
    refresh.push(update);
    input.onfocus=()=>input.select();
    input.oninput=()=>{
      input.value=input.value.replace(/[^0-9]/g,'');
      r.count=Math.min(maximum(r),Number(input.value));
      if(Number(input.value)>r.count)input.value=String(r.count);
      if(!r.count&&input.value)r.repeat=false;
      update(true);summary();
    };
    input.onblur=()=>adjust(r.count);
    input.onkeydown=e=>{
      if(e.key==='Enter'){$('done').click();e.preventDefault()}
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();adjust(r.count+(e.key==='ArrowUp'?1:-1));
      }
    };
    row.append(info,minus,input,plus,loop);menu.append(row);update();
  });
  $('all').onclick=()=>{
    for(const r of rows)if(r.id!=null)r.count=Math.min(r.count+1,maximum(r));
    refresh.forEach(fn=>fn());summary();
  };
  $('all').textContent='Add all '+presets.length;
  $('remove').onclick=()=>{
    for(const r of rows){r.count=0;r.repeat=false}
    refresh.forEach(fn=>fn());summary();
  };
  $('done').onclick=()=>{
    const prior=rosterOf(layout);
    $('dialog').close();
    if(rows.some((r,i)=>r.count!==prior[i].count||r.repeat!==prior[i].repeat)){
      save(()=>deploy(layout,rows));
    }
  };
  summary();
  $('heading').textContent='Roster';
  $('instructions').hidden=$('choices').hidden=true;$('roster').hidden=false;
  $('dialog').showModal();$('dialog').scrollTop=menu.scrollTop=0;
}
