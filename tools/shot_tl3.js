// tl3 screenshot: 390px year bar in a war year (Second Shinobi World War). Usage: node tools/shot_tl3.js [outdir]
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..'),OUT=process.argv[2]||'/workspace/shinobi/app-tl3-shots';fs.mkdirSync(OUT,{recursive:true});
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',style:{},classList:{add(){},remove(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
const els={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife;G.newLife({name:'Aoi',sex:'f',clan:'clan_senju',village:'village_konoha',by:0});const S=G.state();
S.by=20;S.age=19;S.rank='chunin';S.level=14;S.actions=3;S.rp=6;S.war={on:'Second Shinobi World War',squad:[],ev:-1,early:0,cas:1};
const save=JSON.stringify(S);
const boot='<script>localStorage.setItem("shinobiLifeSave_v2",'+JSON.stringify(save)+');</script>';
const h=html.replace(/<script>\s*window\.SHINOBI_DATA/,boot+'<script>window.SHINOBI_DATA');
const f=path.join(OUT,'tl3-year-bar-war.html');fs.writeFileSync(f,h);const png=path.join(OUT,'tl3-year-bar-war-390.png');
cp.execFileSync('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=390,844','--virtual-time-budget=4000','--screenshot='+png,'file://'+f],{stdio:'ignore',timeout:60000});
fs.unlinkSync(f);console.log('shot',png);
