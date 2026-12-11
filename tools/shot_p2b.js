// ph1 screenshots (age-up summary). Usage: node tools/shot_ph1.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..'),OUT=path.resolve(APP,'..','app-p2b-shots');fs.mkdirSync(OUT,{recursive:true});
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
function lifeSave(){
  const els={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
  const G=ctx.ShinobiLife;
  G.newLife({name:'Aoi',sex:'f',clan:'clan_hyuga',village:'village_konoha'});const S=G.state();
  S.age=12;S.rank='genin';S.level=10;S.sp=4;S.rep=8;S.nature='water';Object.keys(S.stats).forEach(k=>S.stats[k]=60);
  const L=G.lib;const c=L.list().filter(n=>n.rank==='C'&&!L.block(n));if(c[0])L.take(c[0].id);S.age=12;return JSON.stringify(S);
}
const save=lifeSave();
const WIN="var G=window.ShinobiLife,tries=0;function go(){var en=G.combat.genEnemy('B');en.tough=true;en.techs=['tq_hatake_lightning_edge','tq_hatake_chakra_blade_light'];en.lv=Math.max(1,G.state().level-8);en.dmgBonus=-0.9;G.fight({kind:'feud',rank:'B',title:'Clan feud: Young Uchiha fighter',enemy:en,lethal:false,spar:false});setTimeout(function(){var b=document.getElementById('cb-auto');if(b)b.click();setTimeout(function(){if(!document.querySelector('.rw-banner')&&tries++<60){var d=document.getElementById('cb-done');if(d)d.click();go();}},10);},10);}go();";
const shots=[{name:'p2b-library',js:"setTimeout(function(){var G=window.ShinobiLife;G.setTab('skills');G.TR.lib=true;G.setTab('skills');var b=document.querySelector('[data-g=\"C\"]');if(b)b.click();},300);"},{name:'p2b-skills-bar',js:"setTimeout(function(){var G=window.ShinobiLife;G.TR.lib=false;G.setTab('skills');},300);"}];
shots.forEach(s=>{
  const boot=`<script>localStorage.setItem('shinobiLifeSave_v2',${JSON.stringify(save)});</script>`;
  const after=`<script>(function(){${s.js}})();</script>`;
  let h=html.replace(/<script>\s*window\.SHINOBI_DATA/,boot+'<script>window.SHINOBI_DATA');
  h=h.replace(/<\/body>/,after+'</body>');
  const f=path.join(OUT,s.name+'.html');fs.writeFileSync(f,h);
  const png=path.join(OUT,s.name+'.png');
  cp.execFileSync('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=473,1000','--virtual-time-budget=4000','--screenshot='+png,'file://'+f],{stdio:'ignore',timeout:60000});
  if(!process.env.KEEP)fs.unlinkSync(f);console.log('shot',png);
});
