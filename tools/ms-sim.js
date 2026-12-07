// Tiny Uchiha Mangekyō sim: 200 lives, MS by age 30/50, EMS rates. Usage: node ms-sim.js [N=200] [appDir]
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.argv[3]?path.resolve(process.argv[3]):path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ST=D.meta.stats;
const RI={child:0,student:1,genin:2,chunin:3,jonin:4,anbu:5,kage:6};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function learnBest(S){const c=D.clans.find(x=>x.id===S.clan);for(let p=0;p<6;p++){const nodes=G.clanNodes?G.clanNodes(S.clan):c.nodes;const o=nodes.filter(n=>G.nodeVisible(n)&&!G.nodeBlock(n)).sort((a,b)=>('DCBAS'.indexOf(b.rank)-'DCBAS'.indexOf(a.rank))||(a.sp_cost-b.sp_cost));if(!o.length)break;G.learn(o[0].id);}}
function year(S){
  for(let i=0;i<3&&S.age>=4;i++)G.train(rnd(ST));
  if(S.kg&&S.kg.kg_sharingan&&Math.random()<0.5)try{G.trainKG('kg_sharingan');}catch(e){}
  for(let i=0;i<4&&S.alive;i++){
    if(S.rank==='genin'&&S.level>=G.RANK_RULES.chunin.minLevel&&S.age>=G.RANK_RULES.chunin.minAge&&S.examTried!==S.age&&Math.random()<0.8){G.chuninExam();continue;}
    const rk=['S','A','B','C','D'].filter(k=>({D:2,C:2,B:3,A:4,S:4})[k]<=RI[S.rank]&&S.level>=({D:0,C:0,B:0,A:22,S:35})[k]);
    const pref=S.level<8?'D':S.level<15?'C':S.level<24?'B':'A';
    const pick=rk.includes(pref)?pref:rk[rk.length-1];
    if(pick&&S.health>35)G.mission(pick); else if(S.health<=35)G.rest();
  }
  learnBest(S);
}
function snap(S){
  const st=S.kg&&S.kg.kg_sharingan?S.kg.kg_sharingan.stage:-1;
  return {alive:!!S.alive,age:S.age,tomoe3:st>=3,ms:!!(S.kg&&S.kg.kg_mangekyo_sharingan),ems:!!(S.kg&&S.kg.kg_eternal_mangekyo_sharingan),sharing:!!(S.kg&&S.kg.kg_sharingan)};
}
const N=+process.argv[2]||200;
const at30=[],at50=[],end=[];
let n30=0,n50=0;
for(let n=0;n<N;n++){
  G.newLife({name:'Sim',clan:'clan_uchiha',village:'village_konoha'});
  let S=G.state(), got30=null, got50=null;
  for(let g=0;g<90&&S.alive;g++){
    year(S); G.ageUp(); S=G.state();
    if(S.age===30){got30=snap(S);n30++;}
    if(S.age===50){got50=snap(S);n50++;}
  }
  S=G.state();
  // if died before the mark, record last state at death for "by age X" among all lives
  at30.push(got30||(S.age<30?snap(S):got30));
  at50.push(got50||(S.age<50?snap(S):got50));
  end.push(snap(S));
}
function pct(arr,fn){const a=arr.filter(x=>x);return a.length?((100*a.filter(fn).length/a.length).toFixed(1)+'% (n='+a.length+')'):'-';}
function pctReached(arr,minAge,fn){
  // lives that reached minAge (snap.age>=minAge) or were alive at that age
  const a=arr.filter(x=>x&&x.age>=minAge);
  return a.length?((100*a.filter(fn).length/a.length).toFixed(1)+'% (n='+a.length+' reached '+minAge+')'):'-';
}
function pctAll(arr,fn){return (100*arr.filter(fn).length/arr.length).toFixed(1)+'% of all '+arr.length;}
console.log('app',APP,'lives',N);
console.log('Sharingan ever',pctAll(end,s=>s.sharing),'3-tomoe ever',pctAll(end,s=>s.tomoe3));
console.log('MS by 30 (reached 30)',pctReached(at30,30,s=>s.ms));
console.log('MS by 30 (all lives, early deaths = no unless already MS)',pctAll(at30,s=>s&&s.ms));
console.log('MS by 50 (reached 50)',pctReached(at50,50,s=>s.ms));
console.log('MS by 50 (all lives)',pctAll(at50,s=>s&&s.ms));
console.log('MS ever (end of life)',pctAll(end,s=>s.ms));
console.log('EMS by 50 (reached 50)',pctReached(at50,50,s=>s.ems));
console.log('EMS ever (end of life)',pctAll(end,s=>s.ems));
console.log('EMS among lives that got MS', end.filter(s=>s.ms).length? (100*end.filter(s=>s.ms&&s.ems).length/end.filter(s=>s.ms).length).toFixed(1)+'% (nMS='+end.filter(s=>s.ms).length+')':'-');
console.log('3-tomoe by 30 (reached 30)',pctReached(at30,30,s=>s.tomoe3));
console.log('3-tomoe by 50 (reached 50)',pctReached(at50,50,s=>s.tomoe3));
