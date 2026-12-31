// The case changes hands once. A child's own awakening is independent of the case.
var FordEyes=(function(){
  'use strict';
  const I='char_izuna_uchiha',M='char_madara_uchiha',SH='kg_sharingan',MS='kg_mangekyo_sharingan';
  const child=()=>S.cc?.pair==='izuna';
  const inJar=()=>S?.ey?.jar?.some(j=>j.cid===I);
  function owner(){
    const o=S?.ford?.eyeOwner;
    if(o==='keep'&&!inJar())return 'taken';
    return o||(inJar()?'keep':null);
  }
  function madaraEMS(){
    if(!S)return false;
    const o=owner();
    if(o)return o==='madara';
    // Lives begun after the battle inherit the ordinary history.
    return curYear()>-3&&!S.ford?.saved&&S.saved?.[I]==null&&!canonAlive(I);
  }
  const promise=X=>X.f.promise||S.ford?.promise;
  const canKeep=X=>S.alive&&(child()||X.kin(I)||X.f.near&&S.clan==='clan_uchiha');
  const choices=[
    {id:'keep',t:'Keep the sealed case for yourself',final:true,hide:X=>!!owner()||!canKeep(X)||!!promise(X),
     ok:X=>{X.f.bequest='keep';return 'The medic knots the cord twice and slips the case into your bag.';}},
    {id:'madara',who:M,t:X=>promise(X)?'Keep your promise to Madara':'Put the case in Madara’s hands',final:true,hide:()=>!!owner(),
     ok:X=>{X.f.bequest='madara';return 'Madara sits with the case on his knees until the lamps burn down.';}},
    {id:'seal',t:()=>owner()?'Close the empty case':'Bury the case with Izuna',final:true,hide:X=>!owner()&&!!promise(X)&&X.up(M),
     ok:X=>{X.f.bequest='seal';return owner()?'Someone has already taken the eyes.':'The medic snaps the key in the lock.';}}
  ];
  let sides=null;
  function awakenChild(X){
    if(!X.f.witness||!child()||!S.alive||S.blind||S.mk||hasKG(MS)||hasKG('kg_eternal_mangekyo_sharingan')||
        !hasKG(SH)||kgStage(SH)<3||S.eyeTaken?.[SH])return false;
    const sk=eySock();
    if(sk.L!==SH&&sk.R!==SH)return false;
    sides=sk.L===sk.R?'both':sk.L===SH?'L':'R';
    try{return awaken(MS,'Your father’s last signal hangs in the air above the river.');}
    finally{sides=null;}
  }
  function resolve(X){
    if(X.alive(I)||S.ford?.saved||S.ford?.eyeOwner)return [];
    const d=S.ford??={},lines=[];
    const requested=X.f.witness&&!promise(X)&&X.f.bequest;
    let o=owner()||(requested==='keep'&&canKeep(X)?'keep':requested==='seal'||!X.up(M)?'seal':'madara');
    if(o==='keep'&&!inJar()){
      const st=MKU_SETS.izuna;
      eyJarAdd(SH,'Izuna Uchiha',{cid:I,kgs:[SH,MS],lv:60,stage:3,mkSet:'izuna',mkAb:[st.L,st.R],kin:child()||X.kin(I)});
    }
    d.eyeOwner=o;
    WLEDGER.setFlag('ford.eyes',o);
    lines.push(o==='keep'?'Izuna’s Mangekyō stays sealed in your jar. You can decide on a transplant in Bloodline.':
      o==='madara'?'Madara takes his brother’s eyes. When the bandages come off, his sight is clear again.':'Izuna’s eyes go to the grave with him.');
    if(awakenChild(X)){
      d.awakened=true;
      lines.push('In the dark water you see your father’s pattern turning in your own reflection.');
    }
    return lines;
  }
  // Suppress the generic family transplant offer for the same pair.
  const offer=emsOffer;
  emsOffer=function(donor){
    if(donor?.charId===I&&(owner()||S?.crisis?.active?.id==='ford'))return;
    return offer.apply(this,arguments);
  };
  return {owner,madaraEMS,choices,resolve,awakening:()=>sides};
})();
