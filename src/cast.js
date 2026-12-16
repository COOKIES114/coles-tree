import * as T from 'three';
import {group,box,ico,rock,tube,branch,bake,patch,TAU} from './shapes.js';
const ink=0x2b1b29, white=0xfff7dc,skin=0xffb680, gold=0xffc72a,grass=0x80cb37;
const sides=[-1,1];
function eyes(g,y,z,x,w,h,tilt,pupil=ink,eye=white,brow=ink) {
  for(const s of sides){
    const a=group(g,s*x,y,z);a.rotation.z=s*tilt;
    box(a,eye,0,0,0,w,h,.065,.21);
    box(a,pupil,-s*.018,0,.034,w*.45,h*.92,.048,.28);
    box(a,white,-s*.03,h*.23,.062,.022,.025,.009,.3);
    box(a,brow,0,h*.5,.041,w*1.32,h*.29,.09,.11).rotation.z=s*.085;
  }
}
function cole(body,head,arm,leg){
  box(body,0x422837,0,.81,0,.63,.23,.43,.15);
  box(body,0x744027,0,1.21,0,.78,.77,.54,.2);
  box(body,0x552d23,0,.893,0,.747,.13,.53,.16);
  box(body,0x965733,0,1.04,.257,.49,.195,.069,.2);
  box(body,0x5e3222,0,1.044,.296,.29,.016,.012);
  rock(body,0x6b3827,0,1.405,-.264,.54,.43,.338);
  rock(body,0x894d2e,0,1.535,-.114,.555,.247,.41);
  tube(body,skin,0,1.597,0,.18,.18,.24);
  for(const s of sides){
    branch(body,0xffdfaa,[.091*s,1.52,.267],[.13*s,1.237,.303],.017);
    box(body,0xdb9a54,s*.13,1.229,.302,.042,.065,.04);
    const a=arm(s,.41,1.435),l=leg(s,.185,.811);
    box(a,0x83462b,0,-.255,0,.295,.675,.347,.22);
    box(a,0x593024,0,-.527,.012,.28,.12,.32,.18);
    box(a,skin,0,-.69,.033,.29,.292,.313,.26);
    box(a,0xf3a26b,-s*.083,-.636,.181,.147,.14,.134,.28);
    box(l,0x315b99,0,-.257,0,.307,.53,.387,.115);
    box(l,0x527ebb,0,-.433,.002,.313,.105,.4,.105);
    box(l,0xfff9e7,0,-.54,0,.267,.212,.313,.18);
    box(l,0xf1e1c4,0,-.506,0,.285,.032,.334,.18);
    box(l,0x62351e,0,-.748,.088,.387,.124,.616,.186);
    box(l,0x93552c,0,-.677,.19,.383,.194,.425,.29);
    box(l,0x804326,0,-.659,-.123,.368,.089,.162,.21);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)
      rock(l,0x392022,(i-1)*.092,-.581,.147+j*.087,.024,.011,.028);
    for(const side of sides){
      branch(l,0x6b3422,[side*.169,-.625,-.16],[side*.181,-.679,.101],.033);
      rock(l,0xd39145,side*.189,-.662,.071,.019,.037,.037);
    }
  }
  const h=head(1.99);
  box(h,skin,0,0,0,.99,.878,.853,.216);
  for(const s of sides){
    box(h,0xf79a67,s*.498,-.046,-.003,.172,.236,.171,.33);
    box(h,0xf5865e,s*.322,-.145,.417,.112,.051,.021,.3);
  }
  eyes(h,-.012,.421,.205,.17,.213,.148,0x222039,white,0x633416);
  box(h,0xef8c59,0,-.121,.441,.111,.088,.079,.25);
  patch(h,ink,[[-.131,-.217],[.039,-.224],[.146,-.179],[.108,-.245],[.03,-.274],[-.079,-.25]],.425,.013,.003);
  // Swept, layered fringe and a pair of cowlicks.
  box(h,0xe99718,0,.172,-.244,1.056,.662,.508,.21);
  box(h,gold,-.017,.374,-.035,1.125,.443,.945,.22).rotation.z=.023;
  for(const s of sides)box(h,0xf5ad15,s*.473,.215,.133,.158,.428,.441,.22).rotation.x=-.294;
  patch(h,0xf6aa11,[[-.555,.021],[-.59,.464],[.352,.57],[.575,.315],[.574,.001],[.365,.19],[.221,.283],[-.066,.162],[-.066,.239],[-.385,.101],[-.356,.21]],.341,.151,.02);
  patch(h,0xffcf30,[[-.605,.182],[-.521,.509],[-.08,.655],[-.198,.769],[.178,.72],[.394,.522],[.315,.369],[.019,.226],[.061,.329],[-.305,.174],[-.244,.302]],.378,.121,.021);
  patch(h,0xffdf56,[[-.644,.377],[-.332,.615],[.169,.645],[-.046,.483],[-.384,.334],[-.325,.43]],.492,.026,.011);
  patch(h,0xffdb48,[[.21,.528],[.578,.625],[.49,.493],[.625,.261],[.405,.328]],.229,.257,.02);
}
function goblin(body,head,arm,leg){
  box(body,0x69358d,0,.752,0,.62,.583,.457,.219);
  box(body,0x472332,0,.563,0,.681,.138,.476,.1);
  box(body,0xffb922,0,.559,.25,.16,.109,.069,.094);
  box(body,0x573469,0,.448,0,.672,.149,.515,.1);
  box(body,0xff7729,0,.81,.225,.115,.637,.055,.15).rotation.z=.873;
  for(const s of sides){
    const a=arm(s,.343,.927),l=leg(s,.16,.467);
    box(a,grass,0,-.209,0,.234,.546,.264,.19);
    box(a,0x442634,0,-.368,0,.27,.154,.289,.144);
    box(a,0xca773a,0,-.339,0,.28,.036,.299,.11);
    box(a,0x98d638,0,-.552,.019,.308,.298,.31,.204);
    box(l,0x598e27,0,-.179,0,.228,.368,.256,.15);
    box(l,0x442530,0,-.359,.044,.251,.207,.358,.17);
    box(l,0x874632,0,-.276,.013,.264,.081,.298,.069);
  }
  const h=head(1.285);
  box(h,grass,0,0,0,.917,.721,.786,.254);
  for(const s of sides){
    const ear=group(h,.369*s,.002,0);ear.scale.x=s;
    patch(ear,grass,[[0,.076],[.462,.264],[.367,-.069],[.124,-.168],[-.014,-.12]],-.116,.198,.016);
    patch(ear,0x487930,[[.09,.05],[.388,.18],[.307,-.035],[.149,-.109]],.089,.014,.005);
    if(s===-1) {
      const hoop=new T.TorusGeometry(.081,.02,5,10);
      const ring=new T.Mesh(hoop);ring.position.set(.237,-.141,.091);ring.userData.tint=new T.Color(0xffb520);ear.add(ring);
    }
  }
  box(h,0x9bda43,0,-.224,.273,.661,.304,.379,.245);
  eyes(h,.025,.389,.202,.22,.159,.246,ink,0xffef97,0x263b23);
  box(h,0x69ad2b,0,-.054,.437,.173,.124,.146,.295);
  box(h,ink,0,-.213,.466,.456,.073,.024,.26);
  for(const s of sides)tube(h,white,s*.164,-.19,.484,.009,.051,.167,5).rotation.z=s*.137;
  for(let k=0;k<4;k++){
    const spike=tube(h,k===0?0xb45bd5:0x8438a7,0,.394,.201-k*.169,.01,.169,.382-k*.021,5);
    spike.rotation.x=-.36-k*.158;
  }
}
function tree(body,head,arm,leg){
  const bark=0x8f4c2c,light=0xb76933,dark=0x562921;
  tube(body,bark,0,.739,0,.476,.554,.751,9);
  for(const s of sides){
    const a=arm(s,.508,1.457),l=leg(s,.273,.604);
    branch(a,light,[0,0,0],[s*.256,-.42,.077],.17,.142);
    branch(a,bark,[s*.251,-.393,.07],[s*.203,-.84,.184],.151,.189);
    branch(a,bark,[s*.194,-.513,.091],[s*.561,-.252,.01],.092,.045);
    rock(a,0x89bd22,.552*s,-.242,.017,.2,.102,.164).rotation.z=s*.512;
    box(a,0x71391e,s*.205,-.87,.197,.368,.334,.395,.159);
    for(let k=0;k<3;k++)box(a,light,s*(.094+.111*k),-.94,.361,.097,.259,.164,.137);
    tube(l,0x713921,0,-.256,0,.166,.229,.49);
    box(l,bark,0,-.462,.036,.439,.281,.532,.16);
    for(let k=0;k<3;k++)branch(l,light,[s*(k-1)*.147,-.427,.151],[s*(k-1)*.21,-.554,.479-Math.abs(k-1)*.092],.123,.056);
  }
  const h=head(1.533);
  box(h,light,0,-.051,0,1.065,1.284,.958,.174);
  for(const s of sides) {
    box(h,bark,s*.487,-.064,.051,.148,1.28,.711,.12).rotation.z=-s*.055;
    branch(h,bark,[s*.32,.14,0],[s*.866,.613,-.066],.168,.105);
    branch(h,light,[s*.841,.59,-.07],[s*1.052,1.14,-.083],.122,.061);
    branch(h,bark,[s*.955,.884,-.045],[s*1.221,.916,-.035],.078,.045);
    const knot=rock(h,dark,s*.536,-.303,.058,.077,.178,.135);knot.rotation.x=-.265;
    rock(h,0xe4934d,s*.583,-.303,.058,.045,.119,.085).rotation.x=-.265;
    for(let k=0;k<3;k++){
      const x=s*(.12+k*.118);
      patch(h,bark,[[x,.19],[x+.047,.584],[x-.01,.542]],.477,.008,0);
      patch(h,bark,[[x,-.351-k*.063],[x+.037,-.697],[x-.029,-.679]],.474,.007,0);
    }
    box(h,0x6f381d,.374*s,-.017,.483,.082,.39,.068,.09).rotation.z=s*.09;
  }
  eyes(h,.039,.491,.225,.25,.179,.32,0x341b18,0xffcf24,0x48251c);
  box(h,bark,0,-.081,.529,.188,.144,.15,.21);
  patch(h,0x412024,[[-.354,-.259],[-.215,-.201],[-.076,-.257],[.074,-.19],[.196,-.23],[.336,-.194],[.243,-.329],[.082,-.304],[-.086,-.362],[-.217,-.29],[-.308,-.332]],.489,.023,.006);
  // Faceted overlapping foliage. Keep the eyes visible from the high camera.
  for(const [x,y,z,r,c] of [
    [0,.667,-.077,.799,0x3a8d27],[-.547,.653,.021,.526,0x56a322],[.582,.744,.034,.579,0x6db71e],
    [-.299,1.131,-.058,.653,0x82c21c],[.299,1.153,-.212,.535,0xa8cc18],
    [-.085,.756,.315,.48,0x7abd1f],[-.704,1.029,-.056,.326,0x90cd21],[.289,1.038,.287,.358,0xa5d626]
  ])rock(h,c,x,y,z,r,r*.822,r*.813).rotation.y=y*4;
  for(const s of sides)rock(h,0xc2e342,.24*s,1.6,0,.251,.096,.137).rotation.z=s*.613;
}
const models={cole,goblin,tree},templates=new Map();
export function actor(type){
  if(!templates.has(type)){
    const g=group(),bones=[];
    const bone=(n,x,y,z)=>{let b=group(g,x,y,z);b.name=n;bones.push(b);return b};
    const body=bone('body',0,0,0);
    models[type](body,y=>bone('head',0,y,0),(s,x,y)=>bone('arm'+s,s*x,y,0),(s,x,y)=>bone('leg'+s,s*x,y,0));
    bones.forEach(b=>bake(b));
    templates.set(type,g);
  }
  const puppet=templates.get(type).clone(),root=group(),pivot=group(root);
  const mid={cole:1.25,goblin:.81,tree:1.41}[type];
  pivot.position.y=mid;puppet.position.y=-mid;pivot.add(puppet);
  const [body,head,leftArm,leftLeg,rightArm,rightLeg]=['body','head','arm-1','leg-1','arm1','leg1'].map(name=>puppet.getObjectByName(name));
  return {root,pivot,body,head,mid,arms:[leftArm,rightArm],legs:[leftLeg,rightLeg]};
}
