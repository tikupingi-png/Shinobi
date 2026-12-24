// Strong enemies and bosses (src/hardfoe.js): who counts, what changes, and that ordinary fights stay the same.  node tools/smoke-hardfoe.js index.html
const T=require('./engine-play.js'),c=T.load(process.argv[2]||'index.html'),G=c.ShinobiLife;let n=0,bad=0;const ok=(x,m)=>{n++;if(!x){bad++;console.log('SMOKE-HARDFOE FAIL: '+m);}};
c.SL_EN_MANUAL=true;c.SL_DEBUG=true;
const life=(rank,lv)=>{G.newLife({name:'H',sex:'f',clan:'clan_nara',village:'village_konoha',by:50});c.__r=[rank,lv];c.__ev('S.age=26;S.rank=__r[0];S.level=__r[1];Object.keys(S.stats).forEach(function(k){S.stats[k]=60;});S.techs=Object.keys(D.techs).filter(function(t){return !/@/.test(t)&&/^[CBA]$/.test(D.techs[t].rank)&&mkMove(t);}).slice(0,14);');};
c.__ev(`window.__c=function(r,en,x){var s={kind:'mission',rank:r,title:'t',onEnd:function(){}};for(var k in x)s[k]=x[k];s.enemy=en||genEnemy(r);return newCombat(s);}`);
const lev=(r,en,x)=>{c.__a=[r,x||{}];return c.__ev(`__c(__a[0],${en||'null'},__a[1])`);};
life('jonin',45);
for(let i=0;i<20;i++){ok(lev('A').hard===0,'a mission of your own rank is ordinary');ok(lev('B').hard===0,'a mission below your rank is ordinary');}
ok(lev('S').hard===1,'S rank is strong');ok(lev('S',null,{spar:true}).hard===0,'a spar stays a spar');ok(lev('A',null,{lesson:1}).hard===0,'a lesson stays a lesson');
life('genin',12);ok(lev('C').hard===0,'a genin on a C mission');{const x=lev('A');ok(x.hard===1||x.outmatched,'two ranks above you');if(x.outmatched)ok(x.hard===0,'outmatched stays outmatched');}
life('kage',70);const B="(function(){var e=genEnemy('S');e.kage=1;return e;})()";
{const x=lev('S',B);ok(x.hard===2,'a Kage is a boss');ok(x.e.maxhp>=x.p.maxhp*1.29,'a boss has staying power');ok(x.log.some(l=>/👑/.test(l)),'you are told');}
{const x=lev('S',B,{wm:{ph:1}});ok(x.hard===2&&x.e.maxhp<x.p.maxhp*1.2,'a phase of a war boss is no whole boss');}
/* the second wind: once, not after the end, not in a phase */
let up=0,again=0,ph=0,read=0,fr=0,plans=0;for(let i=0;i<40;i++){for(const wm of [0,1]){c.__x=lev('S',B,wm?{wm:{ph:1}}:{});const r=c.__ev(`(function(c){var q=0,f=0,n=0,was=0,tw=0;while(!c.over&&n++<80){var P=itPlan(c);if(P&&P.act){if(P.last){q++;if(was===n-1)tw++;was=n;var L=legal(c,c.e);if(!L.some(function(x){return x.id===P.act;}))tw+=100;}if(P.show!==P.kind)f++;}var L2=legal(c,c.p).filter(function(x){return x.id!=='flee'&&x.id!=='hold';});step(c,aiPick(c,c.p,c.e,false));}return [q,f,n,tw,c.log.filter(function(l){return /stands up straight/.test(l);}).length,c.res];})(__x)`);
 read+=r[0];fr+=r[1];plans+=r[2];ok(r[3]===0,'an answer twice in a row, or one they cannot do ('+r[3]+')');if(wm)ph+=r[4];else{if(r[4])up++;if(r[4]>1)again++;}}}
ok(up>10,'a boss gets up again ('+up+' of 40)');ok(!again,'only once');ok(!ph,'not in a phase');ok(read/plans>.05&&read/plans<.5,'they answer you now and then: '+(read/plans).toFixed(2));ok(fr>0,'they feint');
/* the same dice give the same ordinary enemy as without the module */
life('jonin',45);for(let i=0;i<10;i++){const x=lev('A');ok(!x.log.some(l=>/🎯 A strong|👑/.test(l)),'no warning before an ordinary fight');c.__x=x;const t=c.__ev(`(function(c){for(var n=0;n<12&&!c.over;n++){itPlan(c);if(c.plan&&c.plan.last)return 1;step(c,'basic');}return c.hfWind?1:0;})(__x)`);ok(!t,'an ordinary enemy behaves as before');}
console.log(bad?'SMOKE-HARDFOE: '+bad+' failed':'SMOKE-HARDFOE OK, '+n+' checks, up again '+up+'/40, answers '+(read/plans*100).toFixed(0)+'% of the rounds');process.exit(bad?1:0);
