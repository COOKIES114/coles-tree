// Indices match the ability list. Color palettes and shapes are procedural.
export const profiles={
  12:{skin:0x814734,hair:0x1c171b,top:0x332b45,pants:0x202231,style:'broad',width:1.49},
  8:{skin:0xe14830,hair:0xb12923,top:0xbf2a20,pants:0xae261f,style:'listener',width:1.19,brow:.31},
  6:{skin:0xd18b66,hair:0xc5c4c1,top:0x1c2232,pants:0x222433,style:'tie',width:1.08,brow:.19},
  5:{skin:0x814734,hair:0x1c171b,top:0x221f2c,pants:0x211f2b,style:'tux',width:1.02},
  3:{skin:0xd49664,hair:0x542c29,top:0x158791,pants:0x313967,style:'writer',width:.82},
  2:{skin:0xaf7351,hair:0x282022,top:0xece4d8,pants:0xe4dbca,style:'wrap',width:.96},
  1:{skin:0xe9b48e,hair:0x271f22,top:0x828780,pants:0x464949,style:'part',brow:.26},
  4:{skin:0xe49671,hair:0x8f8886,top:0x192845,pants:0x588ac0,style:'quarterzip',width:1.04}
};
export const isGuest=id=>Object.hasOwn(profiles,id);
