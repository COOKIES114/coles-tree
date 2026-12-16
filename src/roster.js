import {group,box,rock,tube,branch,bake,TAU} from './shapes.js';
export const villains=[
  ['King Caw','heavy','crown',0xe5ad0a,0xf15823],
  ['Featherbeard','bird','beard',0x303d6b,0x617999],
  ['Frostbite','bird','crystals',0x45cdeb,0xdbfaff],
  ['Drake Dracula','bird','bat',0x372542,0xe84372],
  ['Honey Heist','bird','bee',0xffb11c,0x292435],
  ['Toadstool','bird','fungus',0xb533ab,0xbdff2b],
  ['Baron Booger','goblin','crown',0xffca20,0x2b9edd],
  ['Hex Pepper','goblin','witch',0x382d61,0xf28230],
  ['Captain Pickle','goblin','pirate',0xd12d29,0x4a242d],
  ['Grim Grin','goblin','horns',0xf64319,0xffffaf],
  ['Sporelord','goblin','fungus',0xf32c27,0xffefcf],
  ['Sir Stink','goblin','knight',0x7b859e,0xf4432c],
  ['Disco Gremlin','goblin','disco',0xf02983,0x302348]
];
const hats=new Map();
export function dress(unit,id){
  const [name,type,style,c,d]=villains[id],bird=type==='bird',heavy=type==='heavy';
  if(!hats.has(id)){
    const g=group(),top=group(g,0,heavy?.412:bird?.31:.334,heavy?.134:0),y=bird?.05:.028,z=bird?.582:.469;
    top.scale.setScalar(heavy?1.27:bird?.88:1);
    if(style==='crown'){
      tube(top,c,0,.126,0,.432,.38,.274,10);
      for(let i=0;i<8;i++)tube(top,c,.345*Math.sin(i*TAU/8),.338,.345*Math.cos(i*TAU/8),0,.167,.337,5);
      rock(top,d,0,.182,.427,.093,.119,.056);
    }else if(style==='beard'){
      for(let i=-3;i<=3;i++)tube(g,i%2?c:d,.122*i,-.528+Math.abs(i)*.029,.474,.154,0,.519-.052*Math.abs(i),6);
      for(const s of [-1,1])rock(g,d,.211*s,-.174,.612,.263,.091,.075).rotation.z=-s*.18;
    }else if(style==='crystals'||style==='horns'||style==='bat'){
      for(const s of [-1,1]){
        branch(top,c,[.23*s,-.15,0],[.596*s,.225,0],.156,.094);
        branch(top,d,[.596*s,.225,0],[.54*s,.573,.093],.112,.004);
        if(style==='bat')tube(g,0xffefd8,s*.191,-.328,.527,.046,.001,.216,6);
      }
      if(style==='crystals')tube(top,c,0,.295,0,.005,.186,.817,5);
    }else if(style==='bee'){
      tube(top,c,0,.112,0,.34,.506,.354,9);
      tube(top,d,0,.137,0,.371,.426,.102,9);
      for(const s of [-1,1]){
        branch(top,d,[.18*s,.215,0],[.358*s,.536,0],.025);
        rock(top,c,.358*s,.536,0,.112,.112,.112);
      }
    }else if(style==='fungus'){
      rock(top,c,0,.116,0,.702,.39,.68);
      for(let i=0;i<6;i++)rock(top,d,Math.sin(i*TAU/6)*.453,.334,Math.cos(i*TAU/6)*.431,.108,.086,.105);
      rock(top,d,0,.468,0,.162,.055,.121);
    }else if(style==='witch'){
      tube(top,c,0,.03,0,.668,.65,.094,11);tube(top,c,0,.33,0,.041,.431,.66,9);
      tube(top,d,0,.153,0,.39,.439,.122,9);
      tube(top,c,.139,.656,0,.012,.128,.434,6).rotation.z=-1.141;
    }else if(style==='pirate'){
      tube(top,c,0,.052,0,.487,.524,.173,10);
      box(g,d,.204,.013,.47,.264,.214,.074,.24);
      box(g,d,0,.076,.453,.906,.056,.034).rotation.z=-.321;
      rock(g,c,-.52,.319,0,.141,.151,.132);
    }else if(style==='knight'){
      rock(top,c,0,.011,0,.596,.341,.541);tube(top,0x38435c,0,-.104,0,.55,.568,.107,10);
      box(g,c,0,.073,.474,.081,.407,.115,.12);
      rock(top,d,0,.351,-.124,.094,.192,.373);
    }else{
      for(const s of [-1,1]){
        box(g,c,.21*s,y,z,.402,.252,.097,.2);box(g,d,.21*s,y,z+.056,.335,.194,.051,.21);
        box(g,0x81f4ff,.22*s,y,z+.086,.034,.168,.011).rotation.z=-.54;
      }
      rock(top,0x392341,0,.135,0,.626,.441,.522);
    }
    bake(g);hats.set(id,g);
  }
  unit.head.add(hats.get(id).clone());
}
