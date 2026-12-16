import * as T from 'three';
import {group,ico,tube,bake,surface,seeded,TAU,clamp} from './shapes.js';

export function clearing(scene){
  const rand=seeded(637),range=(lo,hi)=>lo+(hi-lo)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const terrain=group(scene);terrain.scale.set(2.38,1.88,2.38);
  scene.fog=new T.Fog(0xe4efea,30,76);
  scene.add(new T.HemisphereLight(0xfffffb,0xffe4d7,1.86));
  const sun=new T.DirectionalLight(0xfff0d9,2.29);sun.position.set(-21,32,14);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-21,right:21,top:20,bottom:-20,near:.5,far:84});
  sun.shadow.bias=-.00023;sun.shadow.normalBias=.018;sun.shadow.radius=2;
  scene.add(sun);
  const rim=new T.DirectionalLight(0xe0faff,.85);rim.position.set(3,4,-5);scene.add(rim);
  const cut=scene.userData.cut=new T.Plane(new T.Vector3(0,0,-1),16.52);
  function trim(mesh){mesh.material=mesh.material.clone();mesh.material.clippingPlanes=[cut]}
  // Overlapping ridgelines, with snow cut into irregular facets at the summits.
  const far=group(terrain);
  for(let k=0;k<28;k++){
    const a=k*TAU/28+.06,r=range(35,45);
    const g=group(far,Math.sin(a)*r,0,-Math.cos(a)*r);
    g.rotation.y=-a;
    const h=range(5.5,8.15),w=range(6.5,12.2),n=9;
    const vs=[],cs=[];
    function face(p,q,r,c){
      vs.push(...p,...q,...r);const col=new T.Color(c);
      for(let j=0;j<3;j++)cs.push(col.r,col.g,col.b);
    }
    const tip=[range(-2.7,2.7),h,0],ring=[],snow=[];
    for(let i=0;i<n;i++){
      const t=TAU*i/n,b=[Math.sin(t)*w,-.2,Math.cos(t)*w*.61];
      ring.push(b);const f=range(.135,.345);
      snow.push(b.map((v,j)=>tip[j]+f*(v-tip[j])));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,left=ring[i][0]<tip[0];
      const c=left?pick([0xb5cecf,0xc1d5d6]):pick([0x93b3c3,0x9dbbc7]);
      face(tip,snow[i],snow[j],left?0xfffef9:0xdbe6e8);
      face(ring[i],snow[i],snow[j],c);face(ring[i],ring[j],snow[j],c);
    }
    surface(g,vs,cs,false);
  }
  const background=bake(far,false,false);
  background.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
  const foothills=group(terrain);
  for(let i=0;i<44;i++){
    const a=i*TAU/44,r=range(17,26);
    ico(foothills,pick([0x639388,0x72a095,0x78a6a0]),Math.sin(a)*r,-1.6,-Math.cos(a)*r,
      range(5.5,9),range(3.7,5.38),range(4,6),1);
  }
  trim(bake(foothills,false,false));
  const positions=[],colors=[];
  function triangle(a,b,c,color){
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  const field=[];
  for(let i=-14;i<=14;i++){
    const row=[];
    for(let j=-14;j<=14;j++)row.push([j*1.48+range(-.42,.42),0,i*1.48+range(-.42,.42)]);
    field.push(row);
  }
  for(let i=0;i<28;i++)for(let j=0;j<28;j++){
    const a=field[i][j],b=field[i][j+1],c=field[i+1][j+1],d=field[i+1][j];
    const edge=clamp((Math.hypot(a[0],a[2])-5)/7,0,1);
    const grass=()=>new T.Color(0xb2cb87).lerp(new T.Color(0x77a78a),edge).multiplyScalar(range(.966,1.037));
    triangle(a,c,b,grass());triangle(a,d,c,grass());
  }
  surface(terrain,positions,colors);
  const forest=group(terrain),outer=group(terrain),details=group(terrain);
  function pine(parent,x,z,h,palette){
    const g=group(parent,x,-.066,z);g.scale.setScalar(h);g.rotation.y=range(-.36,.36);
    tube(g,0x755745,0,.22,0,.022,.037,.46,7);
    for(let k=0;k<3;k++)tube(g,palette[k],0,.363+.206*k,0,0,.222-.041*k,.508,7);
  }
  const green=[0x386551,0x477e68,0x57937a],blue=[0x32625c,0x3b776f,0x4f897e],moss=[0x3f7250,0x578861,0x679a69];
  for(let k=0;k<185;k++){
    const a=k*TAU/185+range(-.017,.017),r=range(13,23);
    pine(outer,Math.sin(a)*r,-Math.cos(a)*r,range(1.77,4.75),pick([green,blue,moss]));
  }
  trim(bake(outer,false,false));
  for(const s of [-1,1]){
    for(const [x,z,h] of [[9,-4,5.2],[8,-6.4,6.2],[6.8,-7,3.3],[9,-1.5,4.3],[10.3,2,4.5],[6.7,-10.5,4.45],[10.8,-7.4,5.8]]){
      pine(forest,s*(x+range(-.29,.27)),z+range(-.4,.3),h*range(.72,.815),pick([green,blue,moss]));
    }
  }
  for(let k=0;k<14;k++){
    const a=1.93+k*.18;
    pine(forest,Math.sin(a)*10.9,-Math.cos(a)*10.9,range(2.1,4.1),pick([green,blue,moss]));
  }
  for(let k=0;k<106;k++){
    const a=range(0,TAU),r=range(8.3,12.6),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.abs(x)<3.3&&z<0)continue;
    const w=range(.31,1.03);
    ico(forest,pick([0x618c56,0x73a262,0x829f60,0x9ca69d]),x,-.03,z,w,w*range(.48,.93),w*.83);
  }
  trim(bake(forest,true,true));
  for(let k=0;k<580;k++){
    const x=range(-11,11),z=range(-8,7),r=Math.hypot(x,z*1.21);
    if(r<5.9&&rand()<.51)continue;
    const h=range(.058,.172)*(r<6?.62:1);
    if(k%4===0){
      ico(details,pick([0x9ea990,0xabb5a0,0xc5c4a4]),x,.014,z,h*1.12,h*.48,h*.79);
      continue;
    }
    for(let j=-1;j<2;j++){
      const m=tube(details,pick([0x7ea55a,0x92b762,0xcbd686]),x+j*.39*h,.42*h,z,0,h*.176,h*range(.85,1.27),4);
      m.rotation.z=-j*.5;
    }
    if(k%9===0){
      for(let j=0;j<3;j++)ico(details,0xfff7db,x+j*.06,h*range(.9,1.41),z,.037,.038,.04);
    }
  }
  bake(details,false,true);
  const pollen=new T.InstancedMesh(new T.OctahedronGeometry(.022),new T.MeshBasicMaterial({color:0xfff8ce,transparent:true,opacity:.8}),21);
  const specks=Array.from({length:pollen.count},()=>[range(-8,8),range(.4,4),range(-5,2),range(.11,.29)]);
  terrain.add(pollen);
  const m=new T.Matrix4();
  return t=>{
    specks.forEach(([x,y,z,v],i)=>pollen.setMatrixAt(i,m.makeTranslation(x+Math.sin(t*v+i)*.74,y+.34*Math.cos(t*v*2+i),z)));
    pollen.instanceMatrix.needsUpdate=true;
  };
}
