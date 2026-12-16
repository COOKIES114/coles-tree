// Indices match the ability list. Color palettes and shapes are procedural.
export const profiles={
  1:{skin:0xe9b48e,hair:0x271f22,top:0x828780,pants:0x464949,style:'part',brow:.26},
  4:{skin:0xe49671,hair:0x8f8886,top:0x192845,pants:0x588ac0,style:'quarterzip',width:1.04}
};
export const isGuest=id=>Object.hasOwn(profiles,id);
