// Screenshots for piece 3: (1) combat category menu, (2) win with 'You learned X!' banner + reward summary. Usage: node tools/shot_p3.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..'),OUT=path.resolve(APP,'..','app-p3-shots');fs.mkdirSync(OUT,{recursive:true});
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
function lifeSave(){
  const els={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
  const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,c=D.clans.find(x=>x.id==='clan_hatake');
  G.newLife({name:'Kaito',clan:'clan_hatake',village:'village_konoha'});const S=G.state();
  S.age=14;S.rank='chunin';S.level=16;S.sp=0;S.rep=40;Object.keys(S.stats).forEach(k=>S.stats[k]=Math.max(S.stats[k],90));
  let k=0;for(let p=0;p<4;p++)c.nodes.forEach(n=>{if(k<9&&n.type==='technique'&&G.nodeVisible(n)&&!/lightning_edge|chakra_blade_light/.test(n.id)&&'DC'.includes(n.rank)){S.sp=9;if(G.learn(n.id))k++;}});
  // a few bonus items so the satchel is not empty
  const iv=G.inv();iv.gear.weapon={n:'Steel kunai set',v:4.2,r:'C'};iv.buffs.push({n:'Soldier pill',k:'atk',v:14,f:2});
  S.sp=0;S.actions=3;return JSON.stringify(S);
}
const save=lifeSave();
const WIN="var G=window.ShinobiLife,tries=0;function go(){var en=G.combat.genEnemy('B');en.tough=true;en.techs=['tq_hatake_lightning_edge','tq_hatake_chakra_blade_light'];en.lv=Math.max(1,G.state().level-8);en.dmgBonus=-0.9;G.fight({kind:'feud',rank:'B',title:'Clan feud: Young Uchiha fighter',enemy:en,lethal:false,spar:false});setTimeout(function(){var b=document.getElementById('cb-auto');if(b)b.click();setTimeout(function(){if(!document.querySelector('.rw-banner')&&tries++<60){var d=document.getElementById('cb-done');if(d)d.click();go();}},10);},10);}go();";
const shots=[
 {name:'p3-category-menu',js:"var G=window.ShinobiLife;var en=G.combat.genEnemy('C');G.fight({kind:'mission',rank:'C',title:'C-rank mission — '+en.name,enemy:en,lethal:false});"},
 {name:'p3-win-learned-jutsu',js:WIN}
];
shots.forEach(s=>{
  const boot=`<script>localStorage.setItem('shinobiLifeSave_v2',${JSON.stringify(save)});</script>`;
  const after=`<script>(function(){${s.js}})();</script>`;
  let h=html.replace(/<script>\s*window\.SHINOBI_DATA/,boot+'<script>window.SHINOBI_DATA');
  h=h.replace(/<\/body>/,after+'</body>');
  const f=path.join(OUT,s.name+'.html');fs.writeFileSync(f,h);
  const png=path.join(OUT,s.name+'.png');
  cp.execFileSync('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=390,844','--virtual-time-budget=4000','--screenshot='+png,'file://'+f],{stdio:'ignore',timeout:60000});
  fs.unlinkSync(f);console.log('shot',png);
});
