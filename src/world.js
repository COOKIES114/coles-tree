import * as T from 'three';
import {group,box,ico,rock,tube,branch,bake,surface,seeded,TAU,clamp} from './shapes.js';
export function lights(scene){
  scene.add(new T.HemisphereLight(0xfff8ef,0xf5deff,1.72));
  const sun=new T.DirectionalLight(0xffefcd,2.22);sun.position.set(-8,14,6);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-12,near:1,far:46});
  sun.shadow.bias=-.00031;sun.shadow.normalBias=.023;sun.shadow.radius=2;
  scene.add(sun);
  const rim=new T.DirectionalLight(0xfff3c3,.79);rim.position.set(3,5,-6);scene.add(rim);
}
export function clearing(scene){
  const rnd=seeded(529),R=(a,b)=>a+(b-a)*rnd(),pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const layers=group(scene),land=group(scene),woods=group(scene),near=group(scene),flowers=group(scene);
  scene.fog=new T.FogExp2(0xb4e5ed,.019);
  lights(scene);
  const vs=[],cs=[];
  function tri(a,b,c,col){
    vs.push(...a,...b,...c);const color=new T.Color(col);
    for(let k=0;k<3;k++)cs.push(color.r,color.g,color.b);
  }
  // Triangulated meadow with a loose path crossing the clearing.
  const field=[];
  for(let i=-32;i<=32;i++){
    const row=[];
    for(let j=-32;j<=32;j++)row.push([j*.865+R(-.26,.26),0,i*.865+R(-.26,.26)]);
    field.push(row);
  }
  for(let i=0;i<64;i++)for(let j=0;j<64;j++){
    const a=field[i][j],b=field[i][j+1],c=field[i+1][j+1],d=field[i+1][j];
    const x=a[0],z=a[2],edge=clamp((Math.hypot(x,z)-6)/5,0,1);
    const grass=()=>new T.Color(0x9bce48).lerp(new T.Color(0x62ac48),edge).multiplyScalar(R(.93,1.049));
    tri(a,c,b,grass());tri(a,d,c,grass());
  }
  function oval(x,y,z,w,d,col,n=8){
    const pts=Array.from({length:n},(_,k)=>[x+Math.cos(k*TAU/n)*w*R(.83,1.18),y,z+Math.sin(k*TAU/n)*d*R(.84,1.16)]);
    for(let k=0;k<n;k++)tri([x,y,z],pts[(k+1)%n],pts[k],col);
  }
  for(let k=0;k<620;k++){
    const x=R(-11,11),z=R(-9,8);
    oval(x,R(.003,.007),z,R(.058,.37),R(.04,.21),pick([0x8cc541,0xadd24c,0xb7d752,0x82bf46]),6);
  }
  for(let i=-40;i<41;i++){
    const z=i*.24,x=Math.sin(z*.55)*1.86+.45+z*.19,w=R(.89,1.42);
    oval(x,.009+i*.00002,z,w*1.19,.42,0xbad34e);
    oval(x,.013+i*.00002,z,w,.43,pick([0xe6c472,0xeac877,0xeaca7e]));
    for(const s of [-1,1])oval(x+s*w*R(.9,1.4),.016+i*.00002,z+R(-.13,.13),R(.056,.221),R(.07,.2),0xdfc16e,6);
    const xx=x+R(-.74,.74);
    oval(xx,.018+i*.00002,z,R(.06,.2),R(.045,.092),pick([0xdeae60,0xfce195]),6);
  }
  surface(land,vs,cs);
  // A full ring of foothills leaves the camera free to orbit.
  for(let k=0;k<30;k++){
    const angle=k*TAU/30,r=R(38,54),x=r*Math.sin(angle),z=-r*Math.cos(angle),h=R(7.1,12.1),w=R(6,13);
    const g=group(layers,x,-2,z);g.rotation.y=-angle;
    const snow=R(.15,.34);
    tube(g,pick([0x6483af,0x7f8dc0,0x6e9abc]),0,h*(1-snow)*.5,0,w*snow,w,h*(1-snow),6);
    tube(g,0xe4f4ff,0,h*(1-snow*.5),0,0,w*snow,h*snow,6);
    for(let j=0;j<3;j++)ico(g,pick([0x639dae,0x7ab5af,0x7daca2]),R(-6,6),0,14,R(5,12),R(4,8),R(6,10));
  }
  bake(layers,false,false);
  const clouds=group(scene);
  for(let i=0;i<24;i++){
    const t=i*TAU/24+.096,g=group(clouds,Math.sin(t)*52,R(8,16),Math.cos(t)*52);g.rotation.y=t;
    for(let k=0;k<5;k++)rock(g,0xfffdfa,k*1.9-4,k===2?1.3:0,0,R(2,3.5),R(.68,1.9),2);
  }
  const cloudMesh=bake(clouds,false,false);
  cloudMesh.material=new T.MeshBasicMaterial({color:0xfffcf0,fog:false});
  function pine(p,x,z,h){
    const g=group(p,x,-.14,z);g.scale.setScalar(h);g.rotation.y=R(0,6);
    tube(g,0x7d4831,0,.232,0,.029,.061,.51,6);
    const colors=pick([[0x175c42,0x19704d,0x268356],[0x175347,0x236a53,0x2d8160],[0x296733,0x448635,0x69a939]]);
    for(let k=0;k<3;k++)tube(g,colors[k],0,.409+.192*k,0,0,.273-.05*k,.473,7);
  }
  function oak(p,x,z,h,pal){
    const g=group(p,x,0,z);g.scale.setScalar(h);g.rotation.y=R(-1,1);
    tube(g,0x70422d,0,.267,0,.054,.092,.571,7);
    for(const s of [-1,1])branch(g,0x79452d,[0,.307,0],[s*.216,.607,.054],.041,.023);
    for(let k=0;k<7;k++){
      const t=TAU*k/6,rad=k===6?0:.19;
      ico(g,pal[k%3],Math.sin(t)*rad,k===6?.858:R(.571,.731),Math.cos(t)*rad,.262,.27,.237,1).rotation.y=R(0,5);
    }
  }
  for(let k=0;k<146;k++){
    const a=R(0,TAU),r=R(13,25);
    pine(woods,Math.sin(a)*r,Math.cos(a)*r,R(2.4,5.7));
  }
  for(let k=0;k<42;k++){
    const a=k*TAU/42,r=R(9.5,12.5),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(x)<4) continue;
    if(k%4)pine(near,x,z,R(2.6,6.8));
    else oak(near,x,z,R(2.8,5.4),pick([[0xff981e,0xffba20,0xff7417],[0xaacc1f,0x76b412,0x84c707],[0xffbf21,0xffd139,0xed9a15]]));
  }
  const autumn=[0xe66b18,0xffae1b,0xf88915];
  oak(near,-7.51,-5.9,5.31,autumn);oak(near,7.98,-6.01,5.68,[0xffcb21,0xfdaa1c,0xf68a14]);
  for(let i=0;i<134;i++){
    const t=R(0,TAU),r=R(8.33,12.3),x=Math.sin(t)*r,z=Math.cos(t)*r;
    if(Math.abs(x)<2)continue;
    if(i%3===1)ico(near,pick([0x79818b,0x939198,0x817b86]),x,0,z,R(.38,1.3),R(.48,1.45),R(.31,.97));
    else rock(near,pick([0x579e22,0x6abd21,0x80bc1a,0x38852a]),x,.05,z,R(.53,1.49),R(.25,1.08),R(.494,1.13));
  }
  const cut=scene.userData.cut=new T.Plane(new T.Vector3(0,0,-1),6.18);
  function clip(m){m.material=m.material.clone();m.material.clippingPlanes=[cut]}
  clip(bake(woods,false,false));
  // Split rails either side of the trail.
  for(let k=0;k<4;k++){
    const fence=group(near);fence.rotation.y=k*Math.PI/2;
    for(const s of [-1,1]){
      let prev;
      for(let j=0;j<5;j++){
        const x=s*(1.89+j*1.419),z=-7.57+j*j*.092,h=R(.81,1.09);
        box(fence,0x895132,x,h/2,z,.203,h,.189,.043).rotation.z=R(-.073,.073);
        box(fence,0xcd8b4b,x,h-.036,z,.22,.088,.211);
        if(prev)for(const y of [.266,.634]){
          branch(fence,0xa76335,[prev.x,y,prev.z],[x,y+.02,z],.104,.105,5);
        }
        prev={x,z};
      }
    }
  }
  clip(bake(near,true,true));
  for(let i=0;i<640;i++){
    const x=R(-10,10),z=R(-9,7),dist=Math.hypot(x,z*1.3);
    if(Math.abs(x-Math.sin(z*.55)*1.86-.45-z*.19)<1.24)continue;
    if(dist<5.5&&rnd()<.95)continue;
    const h=R(.068,.268)*(dist<5.5?.6:1);
    for(let j=0;j<3;j++){
      const m=tube(flowers,pick([0x64a71d,0x95cf24,0x78b820,0xc0db32]),x+(j-1)*h*.412,h*.4,z,0,h*.293,h*R(.76,1.37),4);
      m.rotation.z=(1-j)*.54;
    }
    if(i%4===0){
      const c=pick([0xfffbdb,0xffb912,0xffef77,0xff9177,0xffffff]);
      for(let j=0;j<2;j++){
        const a=x+R(-.16,.16),b=h*R(1.1,1.57);
        branch(flowers,0x52882e,[a,.02,z],[a,b,z],.015,.011,4);
        for(let k=0;k<5;k++)ico(flowers,c,a+.061*Math.cos(k*1.257),b+.046*Math.sin(k*1.257),z-.033*Math.sin(k*1.257),.047,.046,.044);
        ico(flowers,0xff9b0e,a,b+.008,z+.028,.042,.042,.04);
      }
    }
    if(i%7===0)ico(flowers,pick([0xb9aa80,0x91806b,0xc7bd98]),x,.04,z+.241,h*.71,h*.46,h*.76);
  }
  for(const [x,z] of [[-5.6,2.6],[5.8,2.45],[-5,-3.8],[3,-5.37],[6.4,-1.5],[-6.5,-.46]]){
    for(let i=0;i<3;i++){
      const a=x+i*.24,b=z+R(-.2,.2),h=R(.18,.38);
      tube(flowers,0xffe2b5,a,h/2,b,.058,.076,h,6);
      const cap=rock(flowers,0xeb4420,a,h,b,h*.646,h*.45,h*.646);
      cap.rotation.y=R(0,3);
      for(let j=0;j<3;j++)ico(flowers,0xffeedc,a+h*.32*Math.sin(j*2),h*1.34,b+h*.32*Math.cos(j*2),.038,.023,.036);
    }
  }
  bake(flowers,false,true);
  const floaters=[];
  for(let j=0;j<34;j++){
    const m=new T.Mesh(new T.OctahedronGeometry(R(.024,.065)),new T.MeshBasicMaterial({color:pick([0xfff497,0xffbb2a,0xffdd58,0xfbfbbc])}));
    scene.add(m);floaters.push({m,x:R(-9,9),y:R(0,5),z:R(-7,4),v:R(.18,.55)});
  }
  return t=>{
    clouds.rotation.y=t*.0015;
    floaters.forEach(({m,x,y,z,v},i)=>{
      m.position.set(x+Math.sin(t*v+i)*.89,(y+5-t*v%5)%5,z+Math.cos(t*v+i)*.63);
      m.rotation.set(t*v*3,i,t);m.scale.set(1.52,.42,.77);
    });
  };
}
