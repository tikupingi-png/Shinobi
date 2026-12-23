// War missions: the story that leads to the battle of the year.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-WARROAD FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;ctx.SL_FRONT_MANUAL=true;
const W=ctx.WARROAD,WT=ctx.WT,AO=ctx.AO;if(!W)fail('no API');const ids=new Set(W.M.flat().map(m=>m.id));if(ids.size!==12)fail('missions '+ids.size);
ctx.__q=[];ev('queueModal=function(m){window.__q.push(m)}');ev("window.__fights=0;wtFight=function(x){window.__fights++;if(!x.enemy||!x.enemy.name)throw Error('no enemy');x.onEnd(Math.random()<0.6?'win':'lose')}");
const pop=()=>{let m=ctx.__q.shift(),g=0;while(m&&m.build&&g++<5)m=m.build();return m;},good=t=>{if(/[{}]|undefined|null|NaN|\[object/.test(t)||/\b(\w{3,}) \1\b/.test(t.replace(/BONG/g,'')))fail('text: '+t);return t;};
const seen=new Set();let battles=0,years=0;
for(let life=0;life<60;life++){const v=['village_konoha','village_suna','village_iwa','village_kumo','village_kiri'][life%5];G.newLife({name:'Rin',clan:v==='village_konoha'?'clan_nara':(ctx.SHINOBI_DATA.clans.find(c=>c.village===v)||ctx.SHINOBI_DATA.clans[0]).id,village:v,sex:life%2?'f':'m',by:22});let S=G.state();S.age=24;S.village=v;ctx.P4.ensure(S);S.rank=['genin','chunin','jonin','kage'][life%4];S.level=40;
  for(let y=0;y<3;y++){S=G.state();if(!S.alive)break;const war=WT.wars().find(w=>w.fronts.length);if(!war)break;const f=war.fronts[0];WT.setPost(war.k,f);S.wt.aoP={k:war.k,v:f,y:G.curYear(),fb:1};ctx.__q.length=0;years++;
    if(!/War mission|orders/.test(WT.html()))fail('the War tab does not show the missions');
    for(let s=0;s<3;s++){AO.offer();const m=pop();if(!m||!/War mission/.test(m.title))fail('mission '+(s+1)+' is missing: '+(m&&m.title));good(m.title+' '+m.text);m.choices.forEach(c=>good(c.text));if(m.choices.length!==5)fail('choices');
      const g0=S.wr.g,i=(life+s+y)%3,id=S.wr.id;m.choices[i].fn();seen.add(id+i);const r=pop();if(!r||W.step()!==s+1)fail('no result: '+id+i);good(r.text);if(r.text.length<60)fail('empty result '+id+i);if(Math.abs(S.wr.g-g0)!==1)fail('no points');m.choices[i].fn();if(W.step()!==s+1)fail('counted twice');
      if(s===1){S.wr=JSON.parse(JSON.stringify(S.wr));}}
    if(new Set(Object.keys(S.wr.seen)).size!==3*(y+1))fail('a mission came twice: '+Object.keys(S.wr.seen));
    AO.offer();const b=pop();if(!b||!/battle of the year/.test(b.title))fail('no battle after the missions: '+(b&&b.title));
    const g=S.wr.g,said=[],add={},ap=W.apply,h0=(S.fb&&S.fb.h||[]).length;W.apply=(X,f)=>ap({year:X.year,add:(k,n)=>{add[k]=n;X.add(k,n);},say:t=>{said.push(t);X.say(t);}},f);b.choices[0].fn();W.apply=ap;
    if(!(S.crisis&&S.crisis.active)&&S.fb.h.length!==h0+1)fail('the battle does not start');if(g&&(!said.length||add.goal!==g*4||add.line!==g*4||/pay off/.test(said[0])!==g>0))fail('the battle does not know the missions: '+g+JSON.stringify(add));battles++;if(S.crisis)S.crisis.active=null;S.age++;}
}
if(seen.size!==36)fail('not every way seen: '+seen.size+'/36');if(!ctx.__fights)fail('no fights');
console.log('years '+years+', battles '+battles+', ways '+seen.size+', fights '+ctx.__fights);console.log('SMOKE-WARROAD OK');
