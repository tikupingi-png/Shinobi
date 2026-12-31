// Adapt the existing battlefield definitions once. They own the clock and outcome.
(function(){
  const flags=()=>S.ledger?.flags||{};
  for(const [name,meter,a,b,lineA,lineB] of [
    ['kawarama','warn',['thedrain','threeknocks','culvert'],['youvewon','acorns','nicewithtwo','behindthecoat','fishguts','tofifty','soot'],'You know that drain. He drew it for you once, in the salt.','You know how he hides. You know where nobody would WANT to look.'],
    ['itama','crossing',['barkboat','likewater','threeintwo','soupinthepot','eddy'],['biggerhalf','onecuts','cutinthree','twoheads','halfaflag','thirdofastroke','riveronamap','fishhook','whistle'],'You know this landing. You know where the water carries things across.','He’s got half of something in his pocket. You know him. It’ll be the half for you.']
  ]){
    const d=CRISIS.defs[name],begin=d.begin;
    d.begin=function(X){
      begin.call(d,X);
      const mem=S.quests?.stories?.['canon-'+name+'_senju'];
      const first=a.find(k=>mem?.[k]),second=b.find(k=>mem?.[k]);
      if(!first&&!second)return;
      X.f.childhood=first||second;
      X.say(first?lineA:lineB);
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
