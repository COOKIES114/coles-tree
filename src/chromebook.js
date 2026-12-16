// One solid prop, shared between Cole rigs. The open lid stays at a fixed angle.
import * as T from 'three';
import {group,box,tube,bake,ico} from './shapes.js';
let master;
function display(){
  const paper=new T.MeshBasicMaterial({color:0xbcf0ff});
  if(typeof document==='undefined')return paper;
  const c=document.createElement('canvas');c.width=768;c.height=432;
  const ctx=c.getContext('2d'),sky=ctx.createLinearGradient(0,0,690,440);
  sky.addColorStop(0,'#b1e5ff');sky.addColorStop(.45,'#eefcff');sky.addColorStop(1,'#99deff');
  ctx.fillStyle=sky;ctx.fillRect(0,0,768,432);
  ctx.fillStyle='#153353';ctx.font='bold 32px Arial';ctx.fillText('Welcome to your Chromebook',47,121);
  ctx.font='20px Arial';ctx.fillText('Fast. Secure. Effortless.',48,159);
  ctx.fillStyle='#0877cd';ctx.beginPath();ctx.roundRect(48,318,138,43,22);ctx.fill();
  ctx.fillStyle='white';ctx.fillText('Get started',67,347);
  for(let j=0;j<3;j++){
    ctx.fillStyle=['#67bde7','#4fa6c6','#1267b0'][j];
    ctx.beginPath();ctx.arc(423+j*90,277,61-j*9,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#22405e';ctx.font='17px Arial';ctx.fillText('School edition',609,407);
  paper.map=new T.CanvasTexture(c);paper.map.colorSpace=T.SRGBColorSpace;paper.color.set(0xffffff);
  return paper;
}
export function chromebook(wrist){
  if(!master){
    master=group();master.name='School Chromebook';
    const deck=group(master),lid=group(master,0,.05,-.458);
    lid.rotation.x=-.24;
    box(deck,0x16191f,0,0,0,1.65,.094,1.032,.061);
    box(deck,0x3d4045,0,.041,0,1.607,.026,.992,.041);
    box(deck,0x181b20,0,.056,-.117,1.48,.01,.56,.033);
    for(let j=0;j<5;j++)for(let i=0;i<13;i++){
      if(j===4&&i>3&&i<9)continue;
      const space=i===3&&j===4;
      box(deck,0x35383e,space?-.055:(i-6)*.111,.067,-.339+j*.11,space?.655:.097,.022,.093,.1);
      if(!space)box(deck,0xb8bfca,(i-6)*.111,.079,-.34+j*.11,.022,.003,.012);
    }
    box(deck,0x171a20,0,.055,.329,.567,.009,.299,.063);
    box(deck,0x51545b,0,.06,.329,.547,.01,.28,.061);
    for(const sign of [-1,1])tube(deck,0x11151a,sign*.59,.059,-.458,.051,.051,.25,9).rotation.z=Math.PI/2;
    box(lid,0x272930,0,.509,0,1.65,1.05,.083,.062);
    box(lid,0x0e1117,0,.521,.039,1.502,.839,.021,.026);
    ico(lid,0x020611,0,.983,.046,.022,.022,.012,1);
    ico(lid,0xe7e8ed,0,.058,.045,.041,.037,.006,1);
    // School asset sticker and barcode on the back.
    box(lid,0xf4f3e6,.449,.233,-.044,.497,.172,.01,.026);
    for(let j=0;j<14;j++)box(lid,0x20242b,.258+j*.029,.239,-.052,.01+(j%3)*.005,.094,.004);
    ico(lid,0xaab1b9,0,.55,-.047,.136,.136,.009,1);
    for(let i=-1;i<=1;i++)box(lid,0x33363c,i*.046,.55,-.061,.023,.157,.009).rotation.z=-.28;
    bake(deck);bake(lid);
    const screen=new T.Mesh(new T.PlaneGeometry(1.455,.787),display());
    lid.add(screen);screen.position.set(0,.525,.053);
  }
  const prop=master.clone();wrist.add(prop);
  prop.position.set(0,-.546,.011);
  const mount=group(wrist,0,-.546,.011);mount.name='Grip';
  mount.add(prop);prop.scale.setScalar(.84);prop.position.set(-.39,.13,.14);
  return mount;
}
