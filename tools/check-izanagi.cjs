// Being killed asks whether to spend an eye; both answers, a reload in between, and deaths Izanagi cannot undo.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),pw=require('playwright');
(async()=>{const b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}}),errs=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
let h=fs.readFileSync(process.argv[2]||'index.html','utf8');const n=h.lastIndexOf('boot();\n})();');assert(n>0,'hook');h=h.slice(0,n)+'window.__ev=function(x){return eval(x)};'+h.slice(n);
// over http: a page opened as a file can lose its localStorage in a reload
const srv=http.createServer((q,r)=>{const at=q.url.split('?')[0]==='/';r.writeHead(at?200:404,{'content-type':'text/html'});r.end(at?h:'');}).listen(0);
try{await p.addInitScript(()=>{localStorage.setItem('shindai.intro','off');localStorage.setItem('shindaiEyeFx','off');});await p.goto('http://127.0.0.1:'+srv.address().port+'/');
const life=(o)=>p.evaluate(o=>{ShinobiLife.newLife({name:'Akane',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});__ev('modalQ=[];modalOn=false;$("modal").classList.remove("on")');const S=ShinobiLife.state();S.age=24;S.rank='jonin';S.kg.kg_sharingan={stage:o.stage||3,mastery:80};ShinobiLife.eyes.sock();S.ey.arm=o.arm||0;__ev('render()');},o);
const die=c=>p.evaluate(c=>__ev('die('+JSON.stringify(c)+')'),c),st=()=>p.evaluate(()=>{const S=ShinobiLife.state();return {alive:S.alive,hp:S.health,arm:S.ey.arm,iz:S.ey.iz||0,ask:S.ey.izAsk||null,uses:ShinobiLife.eyes.izUses(),box:document.getElementById('mbox').innerText,on:document.getElementById('modal').classList.contains('on')};});
// sometimes the one breath (an awakening) saves you first. Then it's the next life's turn
const killed=async o=>{for(let i=0;i<12;i++){await life(o);await die('Killed by a test foe');const q=await st();if(!/One breath/.test(q.box))return;}};
await killed({arm:1});let s=await st();assert(s.alive&&s.on&&/You are dead/i.test(s.box)&&s.arm===1&&s.iz===0,'it asks first');if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await die('Killed again');s=await st();assert(s.alive&&s.arm===1,'asked once');
await p.click('#mbox button:has-text("Use Izanagi")');s=await st();assert(s.alive&&s.hp===40&&s.arm===0&&s.iz===1&&!s.ask,'one eye, one life');
await killed({arm:0});await p.click('#mbox button:has-text("Let it end")');s=await st();assert(!s.alive&&s.iz===0&&s.uses===2,'no means no');
await killed({arm:0});await p.evaluate(()=>__ev('save()'));await p.reload();await p.waitForTimeout(500);
for(let i=0;i<8;i++){s=await st();if(/You are dead/i.test(s.box))break;if(s.on)await p.locator('#mbox button').last().click();}
assert(s.alive&&/You are dead/i.test(s.box),'still asked after a reload: '+s.box.slice(0,80));await p.click('#mbox button:has-text("Use Izanagi")');s=await st();assert(s.alive&&s.uses===1);
for(const c of ['Died peacefully of old age','Died of illness']){await life({arm:1});await die(c);s=await st();assert(!s.alive&&s.arm===1,c);}
await life({stage:1});await die('Killed by a test foe');s=await st();assert(!s.alive,'one tomoe is not enough');
const html=await p.evaluate(()=>{ShinobiLife.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=ShinobiLife.state();S.kg.kg_sharingan={stage:3,mastery:80};ShinobiLife.eyes.sock();return __ev('eyHTML()');});assert(/Izanagi/.test(html)&&!/turn it (on|off)/.test(html),'no switch');
assert.deepEqual(errs,[]);console.log('Izanagi passed: asked, used, declined, reloaded, and not for old age or illness.');
}finally{srv.close();await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
