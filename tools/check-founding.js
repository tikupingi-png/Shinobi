// Play the connected books through the bundled quest engine and reload between decisions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2,'two original game scripts expected');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
const store={},els={},math=Object.create(Math);
let seed=74000;
math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
 document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;
vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
const exposed=scripts[1].replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API,wl=ctx.WLEDGER;
ev('nextModal=function(){window.item=modalQ.shift()};save=function(){}');
const C=ctx.CRISIS;
ctx.SL_CRISIS_MANUAL=true;
const keys=['kawarama_senju','itama_senju','hashirama_senju','mito_uzumaki'].map(x=>'canon-'+x);
function load(k){
 const pack=JSON.parse(fs.readFileSync(api.PACK_URLS[k]));
 api.registerPack(k,pack);
 assert.equal(api.getPack(k).quests.length,k===keys[0]?11:10); // Kawarama's has been told anew: check-kawarama-story.cjs plays it
}
let s;
function start(clan='clan_uchiha',by=-30,cc){
 G.newLife({name:'Rei',by,cc,clan,village:'village_konoha',sex:'m'});
 s=G.state();s.rank='jonin';s.level=65;s.health=100;
 ev('stS();p4ensure(S)');api.ensure(s);wl.ensure(s);
}
function chapter(k,i,last=false,choice){
 const id=k+'-'+i,d=api.getQuest(id);
 s.age=d.yearMin-s.by;
 const a=api.accept(id,s);assert(a.ok,id+' '+a.reason);
 ctx.input=JSON.parse(JSON.stringify(s));ev('S=window.input');s=ctx.input;
 const sc=api.liveScene(d,s.quests.active[id],s);
 assert(sc.choices.length>=2,id+' '+sc.reason);
 assert(!/[{}]|undefined/.test(sc.prompt),sc.prompt);
 const c=choice?sc.choices.find(x=>x.id===choice):sc.choices.at(last?-1:0);
 assert(c,id+' '+choice);const r=api.choose(id,c.id,s);assert(r.ok,id+' '+r.reason);
 for(let n=0;k===keys[0]&&s.quests.active[id]&&n<9;n++){const v=api.liveScene(d,s.quests.active[id],s);assert(api.choose(id,v.choices.find(x=>!x.battle).id,s).ok);}
 assert(!api.choose(id,c.id,s).ok);assert.equal(s.quests.resolved[id].status,'completed');
 return sc.prompt;
}
function go(r,c,v){let a=C.choose(r,c,v);assert(a.ok,r+' '+c+' '+a.reason)}
function finish(){for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());}
load(keys[0]);start();chapter(keys[0],1);s.age=-18-s.by;assert(C.start('kawarama'));assert(C.active().f.childhood);
go('ambush','screen','win');go('ambush','breakoff');finish();
assert.equal(s.ledger.flags['kawarama.rescuerId'],'player');
console.log('Kawarama spared',chapter(keys[0],5).slice(0,90));
load(keys[2]);
const regular=(k,last,alive=true)=>{
 start(last?'clan_senju':'clan_uchiha',-26);
 for(const n of ['kawarama','itama']){
   const person='char_'+n+'_senju';
   if(alive||k==='canon-'+n+'_senju'){
    (s.saved??={})[person]=n==='itama'?-15:-18;
    wl.setFlag(n+'.saved',true,s);
   }
 }
 wl.setFlag('pact.success',!last,s);
 for(let i=1;i<=10;i++)chapter(k,i,last);
 console.log('Finished',k,last,alive);
};
function child(k,by){
 start('clan_senju',by,'hashirama_mito');
 assert.equal(s.cc.pair,'hashirama_mito');
 for(let i=1;i<=10;i++){chapter(k,i,by===0);assert.equal(s.age,i+5);}
 console.log('Child',k,by);
}
for(const k of [keys[2]]){
 regular(k,true,false);regular(k,false,true);
 if(k===keys[2])for(const by of [-2,0])child(k,by);
}
load(keys[1]);regular(keys[1],true,false);regular(keys[1],false,true);
start();chapter(keys[1],1);s.age++;assert(C.start('itama'));assert(C.active().f.childhood);
go('ford','douse');go('ford','letRaft');finish();assert(s.itama.saved);
assert.equal(s.ledger.flags['itama.rescuerId'],'player');
for(let i=2;i<=10;i++)chapter(keys[1],i);
for(const k of keys.slice(1,2)){
 start();chapter(k,1);
 const id=api.getQuest(k+'-1').storyActor;
 wl.recordDeath(id,{source:'test',silent:true});s.age=api.getQuest(k+'-2').yearMin-s.by;
 assert(!api.accept(k+'-2',s).ok);assert(!s.quests.resolved[k+'-2']);
}
console.log('Real ambush links and permanent death gates passed');
load(keys[3]);regular(keys[3],true,false);regular(keys[3],false,true);
for(const by of [-2,0])child(keys[3],by);
for(const status of ['married','dating']){
 start('clan_senju',-30);s.partner={name:'Mito Uzumaki',charId:'char_mito_uzumaki',status,alive:true,rel:92};
 const k=keys[3];assert.match(chapter(k,1),status==='married'?/Your wife/:/behind the nets/);
 for(let i=2;i<=7;i++)chapter(k,i,false,i===7?'defense':undefined);
 s.ford={resolved:true,saved:true,tobiramaDead:false};s.age=-2-s.by;
 assert(C.start('pact'));assert(C.active().f.defenseOffer);
 go('landing','wave1_fight','win');go('landing','wave2_fight','win');go('landing','wave3_warlord','win');go('landing','spare_warlord');go('mediate','present_proof');go('mediate','terms_military');go('endpact','finish');
 assert.equal(s.pact.type,'military_defense');assert(s.pact.uzushioDefenseGuaranteed&&s.pact.hashiramaLoyalFriend);assert.equal(s.partner.status,status);
 chapter(k,8,false,'crew');chapter(k,9,false,'home');chapter(k,10,false,'joint');
 console.log('Mito',status,'defense and loyal friend passed');
}
for(const ban of [true,false]){
 start();
 (s.saved??={}).char_itama_senju=-15;
 for(let i=1;i<=5;i++)chapter(keys[1],i);
 wl.setFlag('izanagi.banned',ban,s);
 if(ban)for(const n of ['naka','naori'])wl.recordDeath('char_'+n+'_uchiha',{source:'civilwar',silent:true});
 const trial=chapter(keys[1],6,false,ban?'surety':'pairs');
 if(ban)assert.match(trial,/two coats/);
 for(let i=7;i<=8;i++)chapter(keys[1],i);
 assert.match(chapter(keys[1],9),ban?/smokehouse bolt/:/gunwales/);
}
start('clan_senju');
s.saved={char_itama_senju:-15,char_kawarama_senju:-18};wl.setFlag('story.canon-kawarama_senju.two',true,s);
const picks={'1-10':'ridge','2-7':'rowers','3-8':'channel'};
for(let y=-19;y<=2;y++)for(const [j,k] of keys.entries())if(j)for(let i=1;i<=10;i++){
 if(api.getQuest(k+'-'+i).yearMin===y)chapter(k,i,false,picks[j+'-'+i]);
}
for(const [key,flag] of [['1','ridge'],['3','channel']])assert(s.quests.stories[keys[key]][flag]);
console.log('Civil war branches and simultaneous four-book playthrough passed');
