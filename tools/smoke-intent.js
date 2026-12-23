// intent.js: the enemy shows a plan and keeps to it, reactions do what they say, and good reading wins more fights
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,I=ctx.INTENT,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-INTENT FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!I||!ev)fail('no INTENT api');
G.newLife({name:'It',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=22;S.rank='jonin';S.level=45;Object.keys(S.stats).forEach(k=>S.stats[k]=60);
const mk=(rk='B')=>{S.health=100;S.strain=0;return ev('newCombat')({kind:'mission',title:'T',enemy:ev("genEnemy('"+rk+"',{generic:1})")});},step=ev('step'),ai=ev('aiPick');
// 1. every plan has words, and the enemy does what was planned
const seen={},shown={};let kept=0,tot=0;
for(let i=0;i<150;i++){const c=mk('BAS'[i%3]);for(let t=0;t<25&&!c.over;t++){const P=I.plan(c);if(I.plan(c)!==P)fail('the plan changes while you look');const T=I.text(c);if(!T||!T.t||!T.d||/undefined|null/.test(T.t+T.d))fail('no text for '+JSON.stringify(P));seen[P.kind]=1;shown[P.show||P.kind]=1;
  const m=P.act&&c.e.moves.find(x=>x.id===P.act);c.p.hp=c.p.maxhp;c.e.hp=Math.round(c.e.maxhp*(i%4?1:.25));const n=c.log.length;step(c,'guard');if(m&&!c.over){tot++;if(c.log.slice(Math.max(0,n-3)).some(l=>l.includes(m.name)))kept++;}}}
for(const k of ['strike','heavy','open','guard','trick'])if(!seen[k])fail('never seen: '+k);if(kept/tot<0.8)fail('the enemy does something else: '+kept+'/'+tot);
// 2. what the reactions do
const rnd=Math.random;function forced(kind,act,hit){for(let i=0;i<300;i++){const c=mk('A');c.p.dodge=-99;c.e.dodge=-99;const P=I.plan(c);if(P.kind!==kind)continue;const ch=I.chance(c,act.slice(3));const hp=c.p.hp,eh=c.e.hp;step(c,act);const ok=c.log.some(l=>act==='it:int'?/before .* is finished/.test(l):/past you|just standing/.test(l));if(ok===hit)return {c,hp,eh,ch};}return null;}
{let r=forced('heavy','it:int',true);if(!r)fail('no interrupt');if(r.c.p.hp<r.hp&&!r.c.p.dots.length)fail('hurt although interrupted');if(!(r.c.e.hp<r.eh))fail('interrupt does no damage');
 r=forced('strike','it:dod',true);if(!r)fail('no dodge');if(r.c.p.hp<r.hp)fail('hurt although dodged');if(!(r.c.e.hp<r.eh))fail('no counter');
 if(forced('open','it:dod',true)||forced('guard','it:dod',true))fail('dodged nothing');}
{let c,P,g=0;do{c=mk('A');P=I.plan(c);}while(P.kind!=='heavy'&&++g<300);const a=I.chance(c,'int');c.itLast='int';if(!(I.chance(c,'int')<a))fail('repeating is not read');}
// 3. reading them pays, but nobody becomes untouchable; auto-resolve is unchanged
const best=k=>({heavy:'it:int',eye:'it:int',strike:'it:dod',trick:'it:dod'})[k];
const run=(n,pick,rk)=>{let w=0;for(let i=0;i<n;i++){const c=mk(rk);let g=0;while(!c.over&&g++<80)step(c,pick(c));if(c.res==='win')w++;}return w/n;};
const atk=c=>ai(c,c.p,c.e,false);let out=[];
for(const rk of ['B','A','S']){const plain=run(120,atk,rk),smart=run(120,c=>{const P=I.plan(c),b=best(P.show);return b&&c.itLast!==b.slice(3)?b:atk(c);},rk),dumb=run(120,c=>{I.plan(c);return 'it:dod';},rk);out.push(rk+': attack only '+Math.round(plain*100)+'%, reading '+Math.round(smart*100)+'%, only dodging '+Math.round(dumb*100)+'%');if(smart<plain-0.08)fail('reading does not pay: '+out);if(dumb>Math.max(plain,smart)+0.04)fail('only dodging is best: '+out);}
{const c=mk('B');I.plan(c);ev('autoResolve')(c);if(c.plan||!c.over)fail('auto-resolve uses plans');}
console.log('kinds '+Object.keys(seen).join(', ')+'; kept '+kept+'/'+tot);console.log(out.join(' | '));console.log('SMOKE-INTENT OK');process.exit(0);
