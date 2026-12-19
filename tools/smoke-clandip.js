// v0.5.122 clandip.js smoke: feud → war on heir kill, truce, marriage bond, vassalage + tribute, swear, oath breaking, fusions (ancestral + strategic, trees), heirs keep it; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,CDP=ctx.CDP,OC=ctx.OC;const fail=m=>{console.error('SMOKE-CLANDIP FAIL: '+m);process.exit(1);};if(!CDP)fail('no CDP');
function head(clan,vil){G.newLife({name:'H',clan:clan,village:vil,sex:'m',by:40});const S=G.state();S.age=30;S.level=40;S.ryo=100000;S.posts=S.posts||[];S.posts.push('clan_head');CDP.kh().power=90;return S;}
// 1. gating
{G.newLife({name:'N',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});if(CDP.can())fail('non-head can act');if(!CDP.why('feud','clan_akimichi'))fail('no reason given');}
// 2. feud, truce, marriage, vassal, tribute, break oath
{const S=head('clan_senju','village_konoha');const s=CDP.s();s.forceOk=1;
 CDP.act('feud','clan_nara');if(!/feud|war/.test(CDP.state('clan_nara')))fail('feud state '+CDP.state('clan_nara'));
 CDP.act('truce','clan_nara');if(CDP.state('clan_nara')!=='truce'||!s.r.clan_nara.oath)fail('truce');
 CDP.act('marry','clan_hyuga');if(!s.r.clan_hyuga||!s.r.clan_hyuga.mb)fail('no marriage bond');if(!(S.partner&&S.partner.alive))fail('no spouse');
 CDP.kh().ap=3;CDP.act('vassal','clan_aburame');if(CDP.state('clan_aburame')!=='vassal')fail('vassal '+CDP.why('vassal','clan_aburame'));
 const r0=S.ryo;G.ageUp();if(S.ryo<=r0-5000)fail('no tribute');
 CDP.kh().ap=3;const rel=S.rel.clan_akimichi||0;CDP.act('break','clan_nara');if(!s.ob||S.titles.indexOf('Oathbreaker')<0)fail('oathbreak');if((S.rel.clan_akimichi||0)>rel-19)fail('treason penalty');
 console.log('feud/truce/marriage/vassal/tribute/oathbreaker: OK');
 // fusion: ancestral Senju + Uchiha via marriage bond
 CDP.kh().ap=3;s.r.clan_uchiha={st:'ally',oath:true,mb:1};if(CDP.why('fuse','clan_uchiha'))fail('fuse blocked: '+CDP.why('fuse','clan_uchiha'));CDP.act('fuse','clan_uchiha');
 if(!CDP.fused('clan_uchiha')||s.fus[0].k!=='anc')fail('ancestral fusion');if(G.playerClans().indexOf('clan_uchiha')<0)fail('no Uchiha tree');
 // strategic: vassal Aburame
 CDP.kh().ap=3;CDP.act('fuse','clan_aburame');if(!CDP.fused('clan_aburame')||s.fus[1].k!=='str')fail('strategic fusion');
 G.fam.forceMarry&&0;const k=S.kids.find(x=>x.alive)||(G.fam.birth());k.age=16;G.continueAs(k.id);const N=G.state();if(!N.cdp||N.cdp.fus.length!==2)fail('heir lost fusions');if(G.playerClans(N).indexOf('clan_uchiha')<0)fail('heir no Uchiha tree');
 console.log('fusions '+N.cdp.fus.map(f=>f.c+':'+f.k).join(', ')+'; heir keeps trees: OK');}
// 3. swear to stronger clan as own-clan founder
{G.newLife({name:'F',clan:'clanless',village:'village_konoha',sex:'f',by:40});const S=G.state();S.age=25;S.level=20;S.ryo=50000;OC.found({n:'Kiri'});if(!CDP.can())fail('founder cannot act');
 if(CDP.why('swear','clan_uchiha'))fail('swear: '+CDP.why('swear','clan_uchiha'));CDP.act('swear','clan_uchiha');if(CDP.state('clan_uchiha')!=='lord')fail('lord');const r=S.ryo;G.ageUp();if(S.ryo>=r+5000&&S.ryo>r)fail('no tribute paid?');console.log('own clan swears to the Uchiha: OK');}
// 4. kill escalation
{const S=head('clan_uchiha','village_konoha');const x=ctx.SHINOBI_DATA.chars.find(c=>c.clan==='clan_senju'&&'SA'.includes(c.tier||''));if(x){S.rel.clan_senju=-70;S.ks=S.ks||{kills:0,crimes:0,spared:0};S.killed=S.killed||{};
 CDP.kill({lethal:true},{cid:x.id,en:{name:x.name,lv:50},vic:'foe'});if(CDP.state('clan_senju')!=='war')fail('heir kill did not start war: '+CDP.state('clan_senju'));console.log('killing '+x.name+' → total war: OK');}}
// 5. 30 lives
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[0,30,45,60][i%4]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){if(S.age===25){S.level=Math.max(S.level,15);S.ryo+=20000;OC.found({n:'C'+i});}G.ageUp();if(CDP.can()&&y%4==0){const L=CDP.clans();if(L.length){const c=L[y%L.length];['truce','feud','marry','vassal','fuse'].forEach(a=>CDP.act(a,c,true));}}}}
console.log('30 random lives: OK');console.log('SMOKE-CLANDIP OK');
