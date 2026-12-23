// Cross-feature release checks against the actual bundled index (no browser dependency).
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
const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
let s=life('clan_senju',75,13);s.rp=20;
const id=ev("D.chars.find(c=>courtable(c)&&rxAge(c)===13).id");
ev("npc('"+id+"').met=1;npc('"+id+"').mt={how:'school',y:75};npc('"+id+"').rel=90");
assert.equal(ctx.RX.block(D.chars.find(c=>c.id===id)),'');
assert.equal(ev('r154Peer(16)'),false);assert.equal(ev('r154Peer(12)'),false);assert.equal(ev('r154Peer(18)'),false);
assert.ok(ctx.RX.date(id));assert.equal(s.partner.age,13);
assert.equal(s.partner.status,'dating');assert.match(ev('famPeopleHTML()'),/data-rel154="date"/);
ev('clMigrate(S);marry(true);propose()');assert.equal(s.partner.status,'dating');assert.equal(ev('r154Brief()'),false);
ev('S=JSON.parse(JSON.stringify(S));clMigrate(S)');s=G.state();assert.equal(s.partner.status,'dating');
s.age=18;ev("rxSync()");assert.equal(s.partner.age,18);assert.ok(ev("r154Ready(S.partner)"));
ev('marry(true)');assert.equal(s.partner.status,'married');assert.match(ev('famPeopleHTML()'),/Divorce/);
const kid=ev('birth()'),other=s.partner.node;assert.ok(ev("r154End('married')"));assert.equal(s.partner,null);
assert.equal(s.tree[other].spouse,null);assert.equal(s.tree[s.myNode].spouse,null);assert.ok(s.tree[kid.node].parents.includes(other));
assert.equal(ev("r154Parent(S,S.kids[0]).node"),other);
console.log('Dating, age guards, save, marriage, divorce and parent records passed');
s.rp=20;
assert.ok(ctx.RX.date(id));
ev("var keep154=R;R=function(){R=keep154;return 0.01;};r154Brief()");
assert.equal(s.partner,null);
assert.ok(s.kids.length>=2);
assert.equal(ev('r154Parent(S,S.kids[1]).charId'),id);
console.log("Adult brief relationship and co-parent passed");
// Dating → engaged → married: nobody is called wife before the wedding, and an adult couple can have a child at every step.
s=life('clan_senju',75,24);s.rp=50;
const her=ev("D.chars.find(c=>courtable(c)&&rxAge(c)>=20).id");
ev("npc('"+her+"').met=1;npc('"+her+"').mt={how:'school',y:75};npc('"+her+"').rel=95");
assert.ok(ctx.RX.block(D.chars.find(c=>c.id===her))==='');
ev("courtChar('"+her+"')");s=G.state();
assert.equal(s.partner.status,'dating','asking out never marries');assert.equal(s.partner.role,'Dating');
ev("S.partner.rel=20;marry(true);rxSync()");assert.equal(s.partner.status,'dating');assert.equal(s.partner.role,'Dating','a wedding that fails leaves no wife label');
assert.notEqual(ev('knLoveBlock()'),'');ev('S.partner.rel=70');assert.equal(ev('knLoveBlock()'),'');
assert.match(ev('famPeopleHTML()'),/data-rel154="propose"/);assert.match(ev('famPeopleHTML()'),/data-rel154="love"/);assert.doesNotMatch(ev('famPeopleHTML()'),/Wife|Your wife/);
ev('knS().forceLove=1;knLove()');assert.equal(s.kids.length,1);const mum=s.partner.node;assert.ok(s.tree[s.kids[0].node].parents.includes(mum));assert.equal(s.tree[mum].spouse,null);
assert.equal(ev('r154Wed(false)'),false,'no wedding without an engagement');
ev("var k154=R;R=function(){return 0.01;};propose();R=k154");assert.equal(s.partner.status,'engaged');assert.match(s.partner.role,/^Fianc/);
assert.match(ev('famPeopleHTML()'),/data-rel154="wed"/);assert.doesNotMatch(ev('famPeopleHTML()'),/data-rel154="propose"/);
ev('S=JSON.parse(JSON.stringify(S))');s=G.state();assert.equal(s.partner.status,'engaged');
const purse=s.ryo;assert.ok(ev('r154Wed(true)'));assert.equal(purse-s.ryo,3000);assert.equal(s.partner.status,'married');assert.equal(s.partner.role,'Wife');
assert.equal(s.partner.node,mum,'one tree entry per person');assert.equal(s.tree[mum].spouse,s.myNode);assert.equal(s.tree[s.myNode].spouse,mum);
assert.equal(ev('r154Wed(true)'),false,'a wedding happens once');
ev("S.partner.age=17");assert.match(ev('knLoveBlock()'),/18/);ev("S.partner.age=24;S.age=17");assert.match(ev('knLoveBlock()'),/18/);assert.equal(ev('knLove()'),false);
console.log('Dating, engagement, wedding, children and adult-only guard passed');
