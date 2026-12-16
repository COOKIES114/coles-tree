// World coordinates: blue deploys west of the river stripe, red to its east.
export const X=14,Z=9,limit=96,blueLimit=8;
export const radius=t=>t==='heavy'?.75:t==='bird'?.515:t==='cole'||t==='guest'?.65:.53;
export function initial(){return []}
export function sample(){
  return [
    {type:'cole',x:-5.55,z:.5},
    {type:'heavy',x:6.7,z:-3.35},{type:'bird',x:7.85,z:1.1},
    {type:'bird',x:5.85,z:4.27},
    {type:'goblin',x:3.7,z:-4.45},{type:'goblin',x:2.34,z:-1.99},
    {type:'goblin',x:4.74,z:-.12},{type:'goblin',x:2.12,z:1.18},
    {type:'goblin',x:3.11,z:3.72}
  ];
}
export function check(layout,type,x,z,skip=-1){
  const blue=type==='cole',r=radius(type);
  if(!Number.isFinite(x+z)||Math.abs(x)>X||Math.abs(z)>Z)return 'Outside the field';
  if((blue?-x:x)<r+.12)return blue?'Place Cole on blue':'Place enemies on red';
  let team=0;
  for(let i=0;i<layout.length;i++){
    if(i===skip)continue;
    const u=layout[i];
    if((u.type==='cole')===blue)team++;
    if(Math.hypot(u.x-x,u.z-z)<r+radius(u.type)+.1)return 'Too close';
  }
  return team>=(blue?blueLimit:limit)?(blue?'Blue team full':'Red team full'):'';
}
export function place(layout,type,id){
  const blue=type==='cole';
  if(layout.filter(u=>(u.type==='cole')===blue).length>=(blue?blueLimit:limit))return null;
  let best,score=-Infinity;
  for(let i=0;i<140;i++){
    const x=(blue?-1:1)*(1+Math.random()*(X-1)),z=(Math.random()*2-1)*Z;
    if(check(layout,type,x,z))continue;
    const nearest=Math.min(...layout.map(u=>Math.hypot(u.x-x,u.z-z)-radius(type)-radius(u.type)));
    if(nearest>score){best={type,x,z,id};score=nearest}
  }
  if(!best){
    for(let x=1;x<=X&&!best;x+=.2)for(let z=-Z;z<=Z;z+=.2){
      const px=blue?-x:x;
      if(!check(layout,type,px,z)){best={type,x:px,z,id};break}
    }
  }
  if(!best){
    best={type,id};layout.push(best);formation(layout,'line');
  }else layout.push(best);
  return best;
}
export function arrange(layout){
  const copy=layout.slice();layout.length=0;
  for(const u of copy){
    const next=place(layout,u.type,u.id);
    if(!next){layout.splice(0,layout.length,...copy);return}
    next.copies=u.copies;next.repeat=u.repeat;
  }
}
export function formation(layout,kind){
  if(kind==='scatter'){arrange(layout);return}
  for(const blue of [true,false]){
    const team=layout.filter(u=>(u.type==='cole')===blue);
    if(team.length>48){
      // Up to eight files by twelve rows, spaced for the broadest unit.
      const deep=kind==='column',width=deep?8:12,depth=Math.ceil(team.length/width);
      team.forEach((u,i)=>{
        const file=Math.floor(i/width),offset=i%width-(Math.min(width,team.length-file*width)-1)/2;
        const z=deep?file-(depth-1)/2:offset;
        const shift=kind==='wedge'?Math.abs(z)*Math.min(.72,(12.84-(depth-1)*1.672)/5.5):0;
        u.x=deep?7.51+offset*1.77:1.12+file*1.672+shift;
        u.z=z*1.62;
      });
      continue;
    }
    if(!team.length)continue;
    const deep=kind==='column',slots=deep?6:Math.ceil(team.length/Math.ceil(team.length/10));
    const ranks=Math.ceil(team.length/slots);
    team.forEach((u,i)=>{
      const rank=Math.floor(i/slots),slot=i%slots;
      const size=Math.min(slots,team.length-rank*slots);
      const offset=slot-(size-1)*.5;
      u.x=(blue?-1:1)*(deep?7.55+offset*2.06:
        (kind==='wedge'?1.62+rank*1.86+Math.abs(offset)*.92:Math.max(3.3,6.1-(ranks-1)*.81)+rank*1.96));
      u.z=deep?(rank-(ranks-1)*.5)*2.14:offset*1.96;
    });
  }
}
