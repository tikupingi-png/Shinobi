// Every nameless enemy gets a real name when the fight starts; named and canon enemies keep theirs. Usage: node -r ./tools/smoke-shim.js tools/smoke-foe-names.js index.html
const fs=require('fs'),path=require('path'),pw=require('playwright');
(async()=>{const b=await pw.chromium.launch(),pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
let h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const k='window.canonEnemy=canonEnemy;';if(h.split(k).length!==2)throw new Error('hook');
h=h.replace(k,k+'window.__F={gen:genEnemy,name:foeName,less:foeNameless,fight:fight,feud:feudFight,q:()=>modalQ,cn:cname};');const t=path.join(require('os').tmpdir(),'foe-'+process.pid+'.html');fs.writeFileSync(t,h);
try{await pg.goto('file://'+t);const r=await pg.evaluate(()=>{ShinobiLife.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});const S=ShinobiLife.state();S.age=20;S.level=95;S.rank='jonin';const bad=[],seen={},ex=[];
  const canon=new Set(SHINOBI_DATA.chars.map(c=>c.name));
  for(const rk of 'DCBAS')for(let i=0;i<150;i++){const e=__F.gen(rk,{generic:1}),old=e.name,sp={title:'War front — '+old};__F.name(e,sp);seen[e.name.split(' (')[0]]=1;if(i<1)ex.push(e.name);
   if(!/^\S+ \S+ \(.+\)$/.test(e.name)||/Tough/.test(e.name)||sp.title.includes(old)||canon.has(e.name.split(' (')[0]))bad.push(old+' -> '+e.name);}
  for(const n of ['Jōnin of Iwagakure','Veteran Jōnin of Kumogakure','Iwa rebel jōnin','Kiri hunter-nin','Iwa garrison commander','Traitor chūnin']){const e={name:n};__F.name(e);ex.push(e.name);if(e.name===n)bad.push(n);}
  for(const n of ['Kaito Senju','Enemy jōnin squad','Itachi Uchiha','A blade collector (Raizen)','Training dummy','Wild boar']){const e={name:n};__F.name(e);if(e.name!==n)bad.push('changed '+n+' -> '+e.name);}
  const c={name:'Jōnin',canon:1};__F.name(c);if(c.name!=='Jōnin')bad.push('canon changed');
  const e=__F.gen('S',{generic:1});e.lv=99;e.name='Jōnin of Iwagakure';__F.fight({kind:'duel',rank:'S',title:'Test',enemy:e,lethal:false});
  let clans=0;for(const c of SHINOBI_DATA.clans){if(c.id==='clanless')continue;S.rel[c.id]=-100;const q=__F.q(),n0=q.length;__F.feud(c.id,S.rel[c.id]);const sp=q.length>n0?q.pop().combatSpec:null;if(!sp){bad.push('no feud fight '+c.id);continue;}clans++;const all=sp.title+' '+sp.enemy.name+' '+sp.deathCause;if(/\d|undefined|null|Young/.test(all)||!sp.deathCause.includes(__F.cn(c.id)))bad.push(c.id+': '+all);if(clans===1)ex.push(sp.title);}
  if(clans!==SHINOBI_DATA.clans.filter(c=>c.id!=='clanless').length)bad.push('only '+clans+' clans');
  return {bad,n:Object.keys(seen).length,ex,name:e.name};});
 await pg.waitForTimeout(500);const txt=await pg.evaluate(()=>document.body.innerText);if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
 console.log(r.n+' different names, for example: '+r.ex.join(' | '));if(r.n<300)r.bad.push('too few names');if(!txt.includes(r.name))r.bad.push('name not on the fight screen');if(errs.length)r.bad.push(errs.join());
 if(r.bad.length){console.log('SMOKE-FOE-NAMES FAIL: '+r.bad.slice(0,8).join('; '));process.exitCode=1;}else console.log('SMOKE-FOE-NAMES OK');
}finally{fs.unlinkSync(t);await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
