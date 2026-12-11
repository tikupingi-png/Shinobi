// Screenshots for piece 3: (1) combat category menu, (2) win with 'You learned X!' banner + reward summary. Usage: node tools/shot_p3.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..'),OUT=path.resolve(APP,'..','app-tl2-shots');fs.mkdirSync(OUT,{recursive:true});
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
function lifeSave(){
  const els={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
  const G=ctx.ShinobiLife;
  G.newLife({name:'Aoi',sex:'f',clan:'clan_uchiha',village:'village_konoha',by:56});const S=G.state();
  S.age=13;S.rank='genin';S.level=9;S.actions=3;S.rp=6;S.npc={char_itachi_uchiha:{rel:35,st:'friend',met:1,mt:{how:'Clan gathering',y:66}},char_fugaku_uchiha:{rel:20,st:'',met:1,mt:{how:'Chūnin Exam',y:68}},char_shisui_uchiha:{rel:30,st:'',met:1,mt:{how:'Village life in Konohagakure',y:67}}};
  return JSON.stringify(S);
}
const save=lifeSave();
const WIN="var G=window.ShinobiLife,tries=0;function go(){var en=G.combat.genEnemy('B');en.tough=true;en.techs=['tq_hatake_lightning_edge','tq_hatake_chakra_blade_light'];en.lv=Math.max(1,G.state().level-8);en.dmgBonus=-0.9;G.fight({kind:'feud',rank:'B',title:'Clan feud: Young Uchiha fighter',enemy:en,lethal:false,spar:false});setTimeout(function(){var b=document.getElementById('cb-auto');if(b)b.click();setTimeout(function(){if(!document.querySelector('.rw-banner')&&tries++<60){var d=document.getElementById('cb-done');if(d)d.click();go();}},10);},10);}go();";
const shots=[{name:'tl2-people-met',js:"window.ShinobiLife.setTab('people');var m=document.getElementById('main');var h=[...m.querySelectorAll('h3')].find(function(x){return /Shinobi you can meet/.test(x.textContent);});if(h)m.scrollTop=h.offsetTop-10;"},{name:'tl2-age-up-world',js:"document.getElementById('age-btn').click();var n=0;(function nx(){var b=document.querySelector('#mbox button');if(b&&!/Continue/.test(b.textContent)&&n++<6){b.click();setTimeout(nx,200);}})();"}];
shots.forEach(s=>{
  const boot=`<script>localStorage.setItem('shinobiLifeSave_v2',${JSON.stringify(save)});</script>`;
  const after=`<script>(function(){${s.js}})();</script>`;
  let h=html.replace(/<script>\s*window\.SHINOBI_DATA/,boot+'<script>window.SHINOBI_DATA');
  h=h.replace(/<\/body>/,after+'</body>');
  const f=path.join(OUT,s.name+'.html');fs.writeFileSync(f,h);
  const png=path.join(OUT,s.name+'.png');
  cp.execFileSync('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=473,900','--virtual-time-budget=4000','--screenshot='+png,'file://'+f],{stdio:'ignore',timeout:60000});
  fs.unlinkSync(f);console.log('shot',png);
});
