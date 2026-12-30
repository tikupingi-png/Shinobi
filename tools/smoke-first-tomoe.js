// A Sharingan starts with one tomoe: awakened, taken from somebody, or loaded from an older life.
const T=require('./engine-play.js'),path=require('path'),c=T.load(process.argv[2]||path.join(__dirname,'..','index.html')),G=c.ShinobiLife,ev=c.__ev;
const ok=(x,m)=>{if(!x){console.error('SMOKE-FIRST-TOMOE FAIL: '+m);process.exit(1);}};
const life=clan=>{G.newLife({name:'Aoi',clan,village:'village_konoha',sex:'f',by:52});const S=G.state();S.age=12;delete S.kg.kg_sharingan;return S;};
let S=life('clan_uchiha');G.awaken('kg_sharingan','test');ok(S.kg.kg_sharingan.stage===1&&S.kg.kg_sharingan.mastery===20,'awakened at stage '+S.kg.kg_sharingan.stage);
ok(ev("EYEFX.mine('kg_sharingan')")==='s1','the animation shows '+ev("EYEFX.mine('kg_sharingan')"));
ev("addMastery('kg_sharingan',24)");ok(S.kg.kg_sharingan.stage===1,'the second tomoe comes too early');ev("addMastery('kg_sharingan',1)");ok(S.kg.kg_sharingan.stage===2,'no second tomoe');
let got=0;for(let i=0;i<60;i++){S=life('clan_nara');S.age=25;ev("takeEyes('kg_sharingan','Ren')");if(!S.kg.kg_sharingan)c.__ev("eyRestore('kg_sharingan',{ent:{stage:0,mastery:5},taken:true})");else got++;ok(S.kg.kg_sharingan.stage>=1,'a taken eye is empty');}
S=life('clan_uchiha');S.kg.kg_sharingan={stage:0,mastery:7};G.mku.ensure(S);ok(S.kg.kg_sharingan.stage===1&&S.kg.kg_sharingan.mastery===20,'an older life stays empty');
for(const [st,m] of [[1,33],[2,50],[3,90]]){S.kg.kg_sharingan={stage:st,mastery:m};G.mku.ensure(S);ok(S.kg.kg_sharingan.stage===st&&S.kg.kg_sharingan.mastery===m,'loading changes stage '+st);}
S=life('clan_nara');G.mku.ensure(S);ok(!S.kg.kg_sharingan,'somebody without the eye gets one');
console.log('SMOKE-FIRST-TOMOE OK, '+got+' of 60 eyes transplanted at once');
