// Progression sim: a "normal" player (spends training points, takes the best missions, takes the Chunin exam, learns nodes). Prints level/rank by age.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ST=D.meta.stats;
const RI={child:0,student:1,genin:2,chunin:3,jonin:4,anbu:5,kage:6};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function learnBest(S){const c=D.clans.find(x=>x.id===S.clan);for(let p=0;p<6;p++){const o=c.nodes.filter(n=>G.nodeVisible(n)&&!G.nodeBlock(n)).sort((a,b)=>('DCBAS'.indexOf(b.rank)-'DCBAS'.indexOf(a.rank))||(a.sp_cost-b.sp_cost));if(!o.length)break;G.learn(o[0].id);}}
function year(S,mode){
  for(let i=0;i<3&&S.age>=4;i++)G.train(rnd(ST));
  for(let i=0;i<4&&S.alive;i++){
    if(S.rank==='genin'&&S.level>=G.RANK_RULES.chunin.minLevel&&S.age>=G.RANK_RULES.chunin.minAge&&S.examTried!==S.age&&Math.random()<0.8){G.chuninExam();continue;}
    const rk=['S','A','B','C','D'].filter(k=>({D:2,C:2,B:3,A:4,S:4})[k]<=RI[S.rank]&&S.level>=({D:0,C:0,B:0,A:22,S:35})[k]);
    // normal player: pick a rank near their level, not always the deadliest
    const pref=S.level<8?'D':S.level<15?'C':S.level<24?'B':'A';
    const pick=rk.includes(pref)?pref:rk[rk.length-1];
    if(pick&&S.health>35)G.mission(pick); else if(S.health<=35)G.rest();
  }
  learnBest(S);
}
const N=+process.argv[2]||60, clan=process.argv[3]||'clan_hatake', mark=[8,10,13,16,20,25,30,35,40,50,60];
const acc={};mark.forEach(a=>acc[a]=[]);const rk={genin:[],chunin:[],jonin:[],anbu:[],kage:[]},dead=[];
for(let n=0;n<N;n++){
  G.newLife({name:'Sim',clan,village:D.clans.find(x=>x.id===clan).villages[0].id});let S=G.state(),seen={};
  for(let g=0;g<90&&S.alive;g++){year(S,0);G.ageUp();S=G.state();
    if(mark.includes(S.age))acc[S.age].push(S.level);
    if(!seen[S.rank]){seen[S.rank]=1;if(rk[S.rank])rk[S.rank].push(S.age);}
  }
  dead.push(S.age);
}
const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-';
console.log('clan',clan,'lives',N,'avg death age',avg(dead));
mark.forEach(a=>console.log(' age',a,'avg level',avg(acc[a]),'(n='+acc[a].length+')'));
Object.keys(rk).forEach(r=>console.log(' first',r,'at age',avg(rk[r]),'(n='+rk[r].length+')'));
