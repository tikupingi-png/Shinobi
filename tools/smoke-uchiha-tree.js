// The Uchiha skill tree is the normal clan tree again, laid out like Senju, Hyūga and the other clans:
// no three-path columns, no folded-away jutsu or passives, the old prerequisites, and the two path jutsu kept as ordinary nodes.
// With Playwright (playwright-core + Google Chrome) it also opens the tree at 390x844 and compares the page with Senju and Hyūga.
//   node tools/smoke-uchiha-tree.js [index.html]
const fs=require('fs'),path=require('path'),vm=require('vm');
const FILE=path.resolve(process.argv.find(x=>/\.html$/.test(x))||path.join(__dirname,'..','index.html'));
let n=0,bad=0;const ok=(x,m)=>{n++;if(!x){bad++;console.log('SMOKE-UCHIHA-TREE FAIL: '+m);}};
function load(){
  const html=fs.readFileSync(FILE,'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const mkEl=()=>({innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},addEventListener(){}});
  const store={},els={};
  const ctx={console,Math:Object.create(Math),JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
    document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},createElement:mkEl,body:mkEl(),head:mkEl()},
    localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;vm.createContext(ctx);
  scripts.forEach(s=>{if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx,{timeout:20000});});
  return ctx;}
const c=load(),ev=c.__ev,G=c.ShinobiLife;
function life(cl,age){G.newLife({name:'Aoi',sex:'m',clan:cl,village:'village_konoha',by:40});const S=G.state();S.clan=cl;if(S.blood){S.blood={};S.blood[cl]=100;}S.age=age||14;S.rank='genin';S.level=12;ev('TR.clan="all";TR.branch="all";TR.sel=null;');return S;}
const hubs=()=>ev('treeLayout("all").hubs').map(h=>h.b);

/* 1. the layout: Uchiha branches are ordinary clan branches, like Senju and Hyūga */
const H={};
for(const cl of ['clan_uchiha','clan_senju','clan_hyuga','clan_nara']){life(cl);H[cl]=hubs();}
ok(H.clan_uchiha.indexOf('fire')>=0&&H.clan_uchiha.indexOf('sharingan')>=0&&H.clan_uchiha.indexOf('blade_and_fan')>=0,'Uchiha branches are Fire Release, Sharingan and Blade and Fan: '+H.clan_uchiha);
ok(!H.clan_uchiha.some(b=>/^pa_/.test(b)),'Uchiha still shows path columns: '+H.clan_uchiha);
ok(!H.clan_senju.some(b=>/^pa_/.test(b))&&!H.clan_hyuga.some(b=>/^pa_/.test(b)),'Senju/Hyūga unexpectedly use paths');
ok(H.clan_nara.some(b=>/^pa_/.test(b)),'Nara keeps its own paths (only Uchiha was asked to change)');
life('clan_uchiha');
const html=ev('treeTab()');
ok(!/The Red Eye|The Lake on Fire|The War Fan|pa-bar|Choose your path/.test(html),'Uchiha tree page still talks about the three paths');
ok(!/undefined|NaN|\[object/.test(html),'Uchiha tree page has broken text');
const cls=h=>[...new Set((h.match(/class="[^"]*"/g)||[]).map(s=>s.replace(/ (sel|mine|shut|on)\b/g,'')))].sort();
const cu=cls(html);life('clan_senju');const cs=cls(ev('treeTab()'));life('clan_hyuga');const ch=cls(ev('treeTab()'));
const extra=cu.filter(x=>cs.indexOf(x)<0&&ch.indexOf(x)<0&&!/tn-k|tn-r/.test(x));
ok(!extra.length,'Uchiha page uses pieces the other trees do not: '+extra);

/* 2. nothing is lost: every older Uchiha jutsu and passive is back in the tree, with its old prerequisites */
life('clan_uchiha');
const nodes=ev('trNodes()'),ids=nodes.map(x=>x.id),byId={};ev('CLAN.clan_uchiha.nodes').forEach(x=>byId[x.id]=x);
const OLD={st_uchiha_kunai_dance:[],st_uchiha_phoenix_sage_fire:['st_uchiha_ember_spark','st_uchiha_shurikenjutsu'],st_uchiha_flame_tether:['st_uchiha_great_fireball'],st_uchiha_flame_armament:['st_uchiha_flame_tether'],
  st_uchiha_blaze_vortex:['st_uchiha_flame_armament'],st_uchiha_sharingan_hypnosis:['st_uchiha_tomoe_sight'],st_uchiha_sharingan_foresight:['st_uchiha_sharingan_copy'],st_uchiha_binding_gaze:['st_uchiha_sharingan_hypnosis'],
  st_uchiha_sharingan_mimicry:['st_uchiha_sharingan_copy','st_uchiha_sharingan_foresight'],st_uchiha_mind_rend:['st_uchiha_binding_gaze'],st_uchiha_sharingan_overdrive:['st_uchiha_sharingan_mimicry'],
  st_uchiha_inferno_sovereign:['st_uchiha_great_fire_annihilation','st_uchiha_blaze_vortex'],st_uchiha_interceptor_fist:['st_uchiha_kunai_dance'],
  st_tr_uchiha_fire_release_dragon_flame:['st_uchiha_great_fireball'],st_tr_uchiha_sharingan_genjutsu_reversal:['st_uchiha_sharingan_copy'],st_tr_uchiha_uchiha_gunbai_sweep:['st_uchiha_interceptor_fist'],st_tr_uchiha_uchiha_flame_formation:['st_uchiha_gunbai_guard'],
  st_uchiha_p_fire_affinity:[],st_uchiha_p_keen_eyes:[],st_uchiha_p_pride:['st_uchiha_p_keen_eyes'],st_uchiha_p_clan_discipline:['st_uchiha_p_fire_affinity'],st_uchiha_p_eye_endurance:['st_uchiha_tomoe_sight'],st_uchiha_p_blood_resolve:['st_uchiha_p_pride']};
Object.keys(OLD).forEach(id=>{const x=byId[id];ok(x&&!x.pf,'folded away or missing: '+id);ok(ids.indexOf(id)>=0||/^st_uchiha_p_/.test(id),'not shown in the Uchiha tree: '+id);
  ok(x&&JSON.stringify((x.requires||[]).slice().sort())===JSON.stringify(OLD[id].slice().sort()),id+' prerequisites changed: '+JSON.stringify(x&&x.requires));});
ok(byId.st_uchiha_great_fireball,'Great Fireball missing');
['st_already_seen','st_uchiha_return'].forEach(id=>{const x=byId[id];ok(x&&ids.indexOf(id)>=0,'path jutsu lost from the tree: '+id);ok(x&&x.branch!=='en'&&!x.en,id+' sits in a separate handed-down branch');});
ok(byId.st_already_seen.branch==='sharingan'&&byId.st_uchiha_return.branch==='blade_and_fan','path jutsu are in the wrong branches');
ok(!ev('CLAN.clan_uchiha.nodes').some(x=>x.pf),'some Uchiha node is still marked as folded');

/* 3. learning works the normal way, and a maxed Uchiha can learn the whole tree */
{const S=life('clan_uchiha',30);S.rank='jonin';S.level=90;S.sp=999;S.clanStanding=95;S.nat={list:['fire','water','wind','earth','lightning']};
  ['kg_sharingan'].forEach(k=>S.kg[k]={stage:3,mastery:100});Object.keys(S.stats||{}).forEach(k=>S.stats[k]=100);
  ev('mtEnsure();Object.keys(S.mast).forEach(function(k){S.mast[k]={lv:5,xp:0}});');
  const mine=ev('trNodes()').filter(x=>/^st_(uchiha|tr_uchiha|already_seen)/.test(x.id));
  for(let p=0;p<12;p++)mine.forEach(x=>{if(!S.learned[x.id]&&!ev('nodeBlock')(x)){c.__id=x.id;ev('learn(__id)');}});
  const left=mine.filter(x=>!S.learned[x.id]),why=left.map(x=>String(ev('nodeBlock')(x)));
  ok(!why.some(w=>/path|Part of|Choose/i.test(w)),'an Uchiha skill is still held back by the paths: '+left.map((x,i)=>x.name+': '+why[i]).join('; '));
  // what is still shut is shut the normal way: it comes from a teacher or a parent, or waits for the skill before it
  left.forEach(x=>{c.__id=x.id;ev('grantNode(findNode(__id))');});
  const still=mine.filter(x=>!S.learned[x.id]);
  ok(!still.length,'granting fails for: '+still.map(x=>x.id));
  console.log('learned '+mine.filter(x=>S.learned[x.id]).length+' of '+mine.length+' Uchiha tree skills ('+(mine.length-left.length)+' straight from the tree, '+left.length+' through a teacher or parent, as for the other clans)');}


/* 4. old saves: skills learned under the paths stay learned, and the saved path choice does no harm */
{const S=life('clan_uchiha',30);S.learned.st_uchiha_great_fireball=1;S.learned.st_uchiha_phoenix_sage_fire=1;S.learned.st_uchiha_p_keen_eyes=1;S.learned.st_already_seen=1;
  S.pa={m:['uchiha_fire'],p:{tq_uchiha_great_fireball:12},own:null};
  const saved=JSON.stringify(S);let back=null;try{back=JSON.parse(saved);}catch(e){}
  ok(back&&back.learned.st_uchiha_phoenix_sage_fire&&back.learned.st_already_seen,'save keeps learned Uchiha skills');
  const h=ev('treeTab()');ok(!/undefined|NaN|\[object/.test(h),'tree breaks on a save from the paths version');
  ok(ev('trState(findNode("st_uchiha_phoenix_sage_fire"))')==='have','a skill learned while it was folded shows as unlocked');}

/* 5. Mangekyō trees still appear for an Uchiha with those eyes */
{const S=life('clan_uchiha',25);S.kg.kg_sharingan={stage:3,mastery:100};
  const ms=ev('CLAN.clan_uchiha.nodes').filter(x=>/^mangekyo_ab_susanoo/.test(x.branch||''));ok(ms.length>=4,'Susanoo tree missing');}

ok(!/boruto/i.test(html),'Boruto mentioned');

/* 6. the phone screen */
(async()=>{
  let pw=null;for(const p of ['playwright-core','playwright','/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.63.0-alpha-2026-08-31/node_modules/playwright-core']){try{pw=require(p);break;}catch(e){}}
  if(!pw){console.log('Playwright not available: phone check skipped');done();return;}
  const exe=['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(f=>fs.existsSync(f));
  const b=await pw.chromium.launch(exe?{executablePath:exe}:{});
  const shape={};
  for(const cl of ['clan_uchiha','clan_senju','clan_hyuga']){
    const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto('file://'+FILE);
    await pg.evaluate(cl=>{localStorage.clear();const G=window.ShinobiLife;G.newLife({name:'Aoi',sex:'m',clan:cl,village:'village_konoha',by:40});const S=G.state();S.clan=cl;if(S.blood){S.blood={};S.blood[cl]=100;}S.age=14;S.rank='genin';S.level=12;localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(S));},cl);
    await pg.reload();await pg.waitForTimeout(700);
    const dismiss=async()=>{for(let i=0;i<8;i++){const btn=await pg.$('#modal.on button, #modal.show button, #mbox button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(150);}};
    await dismiss();await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(600);await dismiss();
    shape[cl]=await pg.evaluate(()=>{const m=document.getElementById('main'),v=m.querySelector('.st-view');
      const top=[...m.children].map(e=>e.tagName.toLowerCase()+'.'+String(e.className).split(' ').filter(Boolean).sort().join('.'));
      const wrap=m.querySelector('.st-wrap');
      return {top:top.join(' '),wrap:wrap?[...wrap.children].map(e=>e.tagName.toLowerCase()+'.'+String(e.className).split(' ').filter(Boolean).sort().join('.')):null,
        hubs:[...m.querySelectorAll('[data-hub]')].map(e=>e.getAttribute('data-hub')),pathBits:m.querySelectorAll('.th.pa,.pa-bar,.pa-card').length,
        nodes:m.querySelectorAll('.tn[data-nid]').length,docW:document.documentElement.scrollWidth,viewW:v?v.scrollWidth:0,viewC:v?v.clientWidth:0,
        text:m.innerText};});
    ok(!errs.length,cl+' page errors: '+errs.join('; '));
    if(cl==='clan_uchiha'){
      // every Uchiha skill can be tapped: select it, and learn it when it is open
      const ids=await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.age=30;S.rank='jonin';S.level=90;S.sp=999;S.clanStanding=95;Object.keys(S.stats||{}).forEach(k=>S.stats[k]=100);S.kg.kg_sharingan={stage:3,mastery:100};return null;});
      const all=await pg.evaluate(()=>[...document.querySelectorAll('.tn[data-nid]')].map(e=>e.getAttribute('data-nid')));
      let tapped=0,learned=0;
      for(let pass=0;pass<10;pass++)for(const id of all){
        const r=await pg.evaluate(id=>{const el=document.querySelector('.tn[data-nid="'+id+'"]');if(!el)return 'missing';el.scrollIntoView({block:'center'});el.click();return document.querySelector('#st-sheet')?'selected':'nosel';},id);
        if(pass===0){if(r==='selected')tapped++;else ok(false,'could not tap '+id+' ('+r+')');}
        const did=await pg.evaluate(id=>{const S=window.ShinobiLife.state();if(S.learned[id])return 'have';const b=[...document.querySelectorAll('#st-sheet [data-a="learn"]')].find(x=>!x.disabled);if(!b)return 'lock';b.click();return S.learned[id]?'learned':'no';},id);
        if(did==='learned')learned++;
      }
      const left=await pg.evaluate(all=>all.filter(id=>!window.ShinobiLife.state().learned[id]),all);
      console.log('phone: tapped '+tapped+' of '+all.length+' Uchiha nodes, learned '+learned+' by tapping through; not learned straight from the tree (teachers, parents or later skills): '+left.length);
      ok(tapped===all.length,'not every Uchiha node could be tapped');
      ok(learned>0,'no Uchiha skill could be unlocked');
      const over=await pg.evaluate(()=>({d:document.documentElement.scrollWidth,v:(document.querySelector('.st-view')||{}).scrollWidth,c:(document.querySelector('.st-view')||{}).clientWidth}));
      ok(over.d<=390,'horizontal overflow on the page: '+over.d);
      ok(over.v<=over.c+1,'the tree scrolls sideways: '+over.v+' > '+over.c);
    }
    await pg.close();
  }
  await b.close();
  const U=shape.clan_uchiha;
  ok(U.pathBits===0,'Uchiha phone page still has path pieces');
  ok(!U.hubs.some(h=>/^pa_/.test(h)),'Uchiha phone page still has path columns');
  ok(U.wrap&&JSON.stringify(U.wrap)===JSON.stringify(shape.clan_senju.wrap)&&JSON.stringify(U.wrap)===JSON.stringify(shape.clan_hyuga.wrap),'Uchiha tree frame differs: '+JSON.stringify(U.wrap)+' vs '+JSON.stringify(shape.clan_senju.wrap));
  ok(U.docW<=390&&shape.clan_senju.docW<=390,'horizontal overflow');
  ok(!/The Red Eye|The Lake on Fire|The War Fan/.test(U.text),'Uchiha phone page names the paths');
  ok(!/boruto/i.test(U.text),'Boruto on the Uchiha page');
  console.log('phone hubs: Uchiha '+U.hubs.join(', ')+' | Senju '+shape.clan_senju.hubs.join(', ')+' | Hyūga '+shape.clan_hyuga.hubs.join(', '));
  done();
})().catch(e=>{console.log('SMOKE-UCHIHA-TREE FAIL: phone check threw '+e.message);bad++;done();});
function done(){console.log(bad?'SMOKE-UCHIHA-TREE: '+bad+' failed of '+n:'SMOKE-UCHIHA-TREE OK, '+n+' checks');process.exit(bad?1:0);}
