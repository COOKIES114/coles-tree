// A roster row describes an entire supply of one fighter. Only the slots that fit
// on the field get models. Each slot can stock replacements or run indefinitely.
import {presets} from './presets.js';
import {isGuest} from './profiles.js';
import {villains} from './roster.js';
import {limit,check,formation} from './field.js';

export const options=[
  ...presets.map(([name,ability,description],id)=>({
    name,ability,description,id,type:isGuest(id)?'guest':villains[id][1]
  })),
  {name:'Little bird',type:'bird',ability:'Quick peck'},
  {name:'Big bird',type:'heavy',ability:'Body slam'},
  {name:'Goblin',type:'goblin',ability:'Leaping strike'}
];
export const keyOf=p=>p.id??p.type;
export const labelOf=p=>options.find(q=>keyOf(p)===keyOf(q))?.name??'Cole';
export const maxQuantity=Math.floor(Number.MAX_SAFE_INTEGER/options.length);
export const defaultWave=12;
export function loadMatch(layout,opponent){
  if(!opponent)return false;
  const rows=rosterOf([]);
  const row=rows.find(r=>r.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===opponent);
  if(!row)return false;
  row.repeat=true;row.count=defaultWave;
  layout.splice(0,layout.length,{type:'cole',x:-6,z:0});
  deploy(layout,rows);
  return true;
}
export function rosterOf(layout){
  return options.map(opt=>{
    const group=layout.filter(p=>keyOf(p)===keyOf(opt));
    return {...opt,count:group.reduce((sum,u)=>sum+(u.copies??1),0),repeat:group.some(p=>p.repeat)};
  });
}
export function deploy(layout,rows){
  const blue=layout.filter(p=>p.type==='cole');
  const slots=rows.map(()=>0);
  let assigned=0;
  // A round-robin allocation leaves space for new entries even after one
  // opponent has been set to a very large count.
  for(let turn=0;assigned<limit;turn++){
    const start=assigned;
    for(let i=0;i<rows.length&&assigned<limit;i++){
      if(rows[i].count>turn){slots[i]++;assigned++}
    }
    if(start===assigned)break;
  }
  const red=[],newcomers=[];
  rows.forEach((row,i)=>{
    const group=layout.filter(p=>keyOf(p)===keyOf(row));
    for(let j=0;j<slots[i];j++){
      const u={type:row.type,id:row.id,repeat:row.repeat,
        copies:Math.floor(row.count/slots[i])+(j<row.count%slots[i]?1:0)};
      if(j<group.length)red.push({...u,x:group[j].x,z:group[j].z});
      else newcomers.push(u);
    }
  });
  // Preserve hand-placed units for small edits. Large additions go into ranks.
  let line=newcomers.length>6;
  for(const u of newcomers){
    if(!line){
      let found=false;
      for(const x of [2.25,4.35,6.45,8.55,10.65,12.75,14]){
        for(const z of [0,2.05,-2.05,4.1,-4.1,6.15,-6.15,8.2,-8.2]){
          if(!check(red,u.type,x,z)){Object.assign(u,{x,z});found=true;break}
        }
        if(found)break;
      }
      if(!found)line=true;
    }
    red.push(u);
  }
  if(line)formation(red,'line');
  layout.splice(0,layout.length,...blue,...red);
  return line;
}
