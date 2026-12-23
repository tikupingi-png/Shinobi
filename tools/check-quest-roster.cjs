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
const testScript=scripts[1]
  .replace(/(function (?:renderJournalTab|renderJournal)\([^)]*\)\{[\s\S]{0,180}?)if\(typeof HEADLESS !== 'undefined' && HEADLESS\) return;/g,'$1');
const exposed=testScript.replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API;

async function checkJournal(){
  const requested=[];
  ctx.__Q_PACK_LOADER__=(key,url)=>{
    requested.push(key);
    return fs.existsSync(url)?JSON.parse(fs.readFileSync(url,'utf8')):{};
  };
  const s=life('clan_senju',65,15,12);
  s.village='village_konoha';
  s.rank='chunin';
  s.team=null;
  s.early={};
  s.family=[];
  s.npc={};
  const modal=els.modal||(els.modal=mkEl());
  modal.classList.contains=()=>true;
  const box=els.mbox||(els.mbox=mkEl());
  box.querySelectorAll=(selector)=>{
    const attr=selector.slice(1,-1);
    return [...box.innerHTML.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(match=>{
      const control={getAttribute:name=>name===attr?match[1]:null};
      if(!box.controls)box.controls={};
      box.controls[attr+'='+match[1]]=control;
      return control;
    });
  };
  await api.openJournal('characters');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal((box.innerHTML.match(/data-arc="[^"]+"/g)||[]).length,11,box.innerHTML.slice(0,800));
  assert(!requested.some(key=>['board','chronicles','pinnacles'].includes(key)));
  box.controls['data-arc=canon-itachi_uchiha'].onclick();
  // An open book: the first two chapters are over by year 65, the third one can be the first meeting.
  assert.match(box.innerHTML,/Not yet met/i);
  assert.equal((box.innerHTML.match(/This page is missing/g)||[]).length,2);
  assert(!/data-qstart="canon-itachi_uchiha-[124]"/.test(box.innerHTML));
  assert.match(box.innerHTML,/data-qstart="canon-itachi_uchiha-3"/);
  box.controls['data-arc='].onclick();
  box.controls['data-arc=canon-fugaku_uchiha'].onclick();
  // Another open book, for every clan: in year 65 five chapters are over, and the sixth can be the first meeting.
  assert(!/Requires the Uchiha clan/.test(box.innerHTML));
  assert.equal((box.innerHTML.match(/This page is missing/g)||[]).length,5);
  assert(!/data-qstart="canon-fugaku_uchiha-[157]"/.test(box.innerHTML));
  assert.match(box.innerHTML,/data-qstart="canon-fugaku_uchiha-6"/);
  box.controls['data-qtab=available'].onclick();
  s.npc.char_itachi_uchiha={met:true,rel:25};
  box.controls['data-qtab=available'].onclick();
  assert.match(box.innerHTML,/data-qstart="canon-itachi_uchiha-3"/);
  console.log('Full roster, locked detail and Available tab passed.');
}
checkJournal().catch(err=>{console.error(err);process.exitCode=1;});
