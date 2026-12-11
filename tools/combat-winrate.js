// Quick combat win-rate sim: a "normal" player (same habits as progress-sim) fights genEnemy(rank) via auto-resolve (AI picks moves) at every year of life.
// Reports win/lose/flee/draw per mission rank, at the rank the player would actually take. State is snapshot/restored around the test fights.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APP||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ST=D.meta.stats;
const RI={child:0,student:1,genin:2,chunin:3,jonin:4,anbu:5,kage:6};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const MIS=ctx.MISSIONS||{D:{minR:2},C:{minR:2},B:{minR:3},A:{minR:4,minLv:22},S:{minR:4,minLv:35}};
function learnBest(S){const c=D.clans.find(x=>x.id===S.clan);for(let p=0;p<6;p++){const o=c.nodes.filter(n=>G.nodeVisible(n)&&!G.nodeBlock(n)).sort((a,b)=>('DCBAS'.indexOf(b.rank)-'DCBAS'.indexOf(a.rank))||(a.sp_cost-b.sp_cost));if(!o.length)break;G.learn(o[0].id);}}
// PIN=1: 400 auto-resolve fights at the unlock levels (C Lv8, B Lv15, A Lv22 and Lv25, S Lv35).
if(process.env.PIN){
  const Npin=+process.env.PINN||400;
  const cases=[['C',8,'genin'],['B',15,'chunin'],['A',22,'jonin'],['A',25,'jonin'],['S',35,'jonin']];
  function prep(lv,rank){
    G.newLife({name:'Sim',clan:'clan_hatake',village:'village_konoha'});
    const S=G.state();
    S.age=Math.max(8,Math.round(6+lv*0.25));
    S.level=lv; S.rank=rank; S.sp=400; S.health=100;
    const stat=Math.min(90,Math.round(30+lv*0.45));
    ST.forEach(k=>S.stats[k]=stat);
    learnBest(S);
    return S;
  }
  for(const [rk,lv,rank] of cases){
    const S=prep(lv,rank);
    const snap=JSON.stringify(S);
    const tally={win:0,lose:0,flee:0,draw:0,n:0};
    for(let i=0;i<Npin;i++){
      S.health=100; S.alive=true;
      const c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy(rk),lethal:false});
      G.combat.autoResolve(c);
      tally[c.res]=(tally[c.res]||0)+1; tally.n++;
      const o=JSON.parse(snap); Object.keys(S).forEach(k=>delete S[k]); Object.assign(S,o);
    }
    const pct=k=>(100*(tally[k]||0)/tally.n).toFixed(1);
    console.log(rk+' Lv'+lv+' '+rank+': win '+pct('win')+'% lose '+pct('lose')+'% flee '+pct('flee')+'% draw '+pct('draw')+'% n='+tally.n);
  }
  process.exit(0);
}
const lvl=ctx.__lvl||null;
function pickRank(S){const rk=['S','A','B','C','D'].filter(k=>({D:2,C:2,B:3,A:4,S:4})[k]<=RI[S.rank]&&S.level>=({D:0,C:0,B:0,A:+process.env.AMIN||22,S:+process.env.SMIN||35})[k]);const pref=S.level<8?'D':S.level<15?'C':S.level<24?'B':S.level<40?'A':'S';return rk.includes(pref)?pref:rk[rk.length-1];}
function year(S){
  for(let i=0;i<3&&S.age>=4;i++)G.train(rnd(ST));
  for(let i=0;i<4&&S.alive;i++){
    if(S.rank==='genin'&&S.level>=G.RANK_RULES.chunin.minLevel&&S.age>=(G.RANK_RULES.chunin.minAge||12)&&S.examTried!==S.age&&Math.random()<0.8){G.chuninExam();continue;}
    const pick=pickRank(S);if(pick&&S.health>35)G.mission(pick);else if(S.health<=35)G.rest();
  }
  learnBest(S);
}
const N=+process.argv[2]||40,K=+process.argv[3]||12;
const res={},byLv={};let soft=0,fights=0;
function rec(rk,r){(res[rk]=res[rk]||{win:0,lose:0,flee:0,draw:0,n:0,lvs:[]});res[rk][r]++;res[rk].n++;}
for(let n=0;n<N;n++){
  G.newLife({name:'Sim',clan:'clan_hatake',village:'village_konoha'});let S=G.state();
  for(let g=0;g<45&&S.alive;g++){year(S);G.ageUp();S=G.state();
    if(!S.alive||RI[S.rank]<2)continue; const rk=pickRank(S); if(!rk)continue;
    const snap=JSON.stringify(S);
    for(let k=0;k<K;k++){
      S.health=Math.max(S.health,75);
      let c;try{c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy(rk),lethal:false});G.combat.autoResolve(c);}catch(e){soft++;console.log('ERR',e.message);continue;}
      fights++;if(!c.over)soft++;rec(rk,c.res);{const b=rk+':L'+(Math.floor(S.level/10)*10);(byLv[b]=byLv[b]||{w:0,n:0});byLv[b].n++;if(c.res==='win')byLv[b].w++;} if(res[rk].lvs.length<2000)res[rk].lvs.push(S.level);
      const o=JSON.parse(snap);Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);
    }
  }
}
console.log('fights',fights,'softlocks',soft);
['D','C','B','A','S'].forEach(rk=>{const r=res[rk];if(!r)return;const l=r.lvs.sort((a,b)=>a-b);console.log(rk+'-rank: win '+(100*r.win/r.n).toFixed(0)+'% lose '+(100*r.lose/r.n).toFixed(0)+'% flee '+(100*r.flee/r.n).toFixed(0)+'% draw '+(100*r.draw/r.n).toFixed(0)+'%  (n='+r.n+', player lv median '+l[l.length>>1]+')');});

if(process.env.BYLV)Object.keys(byLv).sort().forEach(b=>console.log(' ',b,(100*byLv[b].w/byLv[b].n).toFixed(0)+'% n='+byLv[b].n));
