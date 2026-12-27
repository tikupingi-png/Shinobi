// Adapt the existing battlefield definitions once. They own the clock and outcome.
(function(){
  const flags=()=>S.ledger?.flags||{};
  for(const [name,meter,a,b,lineA,lineB] of [
    ['kawarama','warn','culvert','soot','You know where the culvert comes out. The search starts below the alder.','You recognise the false smoke. The scouts turn round before they reach the ridge.'],
    ['itama','crossing','eddy','whistle','The fish ladder cuts a bend off the retreat.','Two falling notes. The rear pair leave the water before the first volley.']
  ]){
    const d=CRISIS.defs[name],begin=d.begin;
    d.begin=function(X){
      begin.call(d,X);
      const mem=S.quests?.stories?.['canon-'+name+'_senju'];
      if(!mem||!(mem[a]||mem[b]))return;
      X.f.childhood=mem[a]?a:b;
      X.say(mem[a]?lineA:lineB);
      X.add(meter,12);
    };
  }
  const pact=CRISIS.defs.pact,begin=pact.begin;
  pact.begin=function(X){
    begin.call(pact,X);
    if(flags()['story.canon-mito_uzumaki.defense']&&X.up('char_mito_uzumaki')){
      X.f.defenseOffer=true;
      X.add('uzushio',12);
      X.say('Mito unrolls the shore chart you marked together. “The island keeps its own command. When the beacon goes up, send fighters.”');
    }
  };
})();
