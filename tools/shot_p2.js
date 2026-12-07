// Renders skill-tree screenshots at phone width with headless Chrome. Usage: node tools/shots.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..'),OUT=path.resolve(APP,'..','app-p2-shots');fs.mkdirSync(OUT,{recursive:true});
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
function lifeFor(clan,opts){
  const els={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
  const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,c=D.clans.find(x=>x.id===clan);
  G.newLife({name:opts.name||'Hana',clan,village:c.villages[0].id});const S=G.state();
  S.age=opts.age;S.rank=opts.rank;S.level=opts.level;S.sp=opts.sp;S.xp=Math.round(G.needXP()*0.4);S.rep=40;S.missions={D:6,C:4,B:2,A:0,S:0};
  Object.keys(S.stats).forEach(k=>S.stats[k]=Math.max(S.stats[k],45));
  if(opts.kg){S.kg.kg_sharingan={stage:2,mastery:40};}
  const ns=c.nodes.filter(n=>G.nodeVisible(n)&&!/^mangekyo_/.test(n.branch||''));
  for(let p=0;p<(opts.learnPasses||2);p++){let k=0;ns.forEach(n=>{if(k<opts.learnN&&!G.nodeBlock(n)&&'DC'.includes(n.rank)){const sp=S.sp;S.sp=99;if(G.learn(n.id))k++;S.sp=sp;}});}
  S.sp=opts.sp;S.tp=2;S.actions=3;
  return JSON.stringify(S);
}
const shots=[
 {name:'p2-locked-jutsu-sheet',clan:'clan_uchiha',o:{age:9,rank:'genin',level:5,sp:9,learnN:3},view:null,sel:'__S__'},
 {name:'p2-locked-jutsu-tree-lv',clan:'clan_uchiha',o:{age:9,rank:'genin',level:5,sp:9,learnN:3},view:'open_ninjutsu'},
];
shots.forEach(s=>{
  const save=lifeFor(s.clan,s.o); if(s.sel==='__S__'){s.sel=JSON.parse(fs.readFileSync(path.join(OUT,'_sel.json'),'utf8')).id;}
  const boot=`<script>localStorage.setItem('shinobiLifeSave_v2',${JSON.stringify(save)});</script>`;
  const after=`<script>(function(){var G=window.ShinobiLife;G.TR.forKey='';G.setTab('skills');${s.view?`G.TR.branch=${JSON.stringify(s.view)};`:''}${s.sel?`G.TR.sel=${JSON.stringify(s.sel)};G.TR.focus=true;`:''}G.TR.key='';G.setTab('skills');document.querySelectorAll('.tab').forEach(function(t){t.classList.toggle('on',t.getAttribute('data-t')==='skills');});})();</script>`;
  let h=html.replace(/<script>\s*window\.SHINOBI_DATA/,boot+'<script>window.SHINOBI_DATA');
  h=h.replace(/<\/body>/,after+'</body>');
  const f=path.join(OUT,s.name+'.html');fs.writeFileSync(f,h);
  const png=path.join(OUT,s.name+'.png');
  cp.execFileSync('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=390,844','--virtual-time-budget=4000','--screenshot='+png,'file://'+f],{stdio:'ignore',timeout:60000});
  console.log('shot',png);
});
