/* ---------- What the engine knows (engine-kinds.js): conditions, effects and the built-in kinds of content ----------
   Somebody who needs a new word adds it here, or in their own file: ENGINE.condition(name, {args, say, fn}), ENGINE.effect(name, {args, fn}),
   ENGINE.word(name, {args, fn}), ENGINE.role(name, fn), ENGINE.kind(name, {fields, setup, scenes, block, year, …}).
   Names are written short (uchiha, kakashi_hatake, sharingan); numbers below zero with an m (year.m10). */
(function(){
'use strict';
var E=ENGINE,EP=EPISODE,num=E.num,full=E.full;
function P(id,C){var p=C&&(E.NAMES[id]||/^[A-Z]/.test(id))?C.P[id]:null;return p?p.cid||p.id:full('person',id);} // a slot of the scene, a name like father, or a person of the series
function nm(id,C){var c=CHAR[P(id,C)],p=C&&C.P[id];return c?c.name:p?p.name:id.replace(/_/g,' ');}
function short(id,C){var p=EP.person('npc:'+P(id,C));return p?p.n:nm(id,C).split(' ')[0];}
function rel(id,C){id=P(id,C);var f=(S.family||[]).concat(S.kids||[]).filter(function(x){return x.charId===id||x.id===id;})[0];if(f)return f.rel||0;if(S.partner&&S.partner.charId===id)return S.partner.rel||0;return WLEDGER.relation(id).friendship;}
function there(id,C){var p=C&&(E.NAMES[id]||/^[A-Z]/.test(id))?C.P[id]:null;if(p)return p.ok;id=P(id,C);return !!CHAR[id]&&S.canonId!==id&&canonAlive(id)&&WLEDGER.actorStatus(id).available;}
function known(ref){var t=E.tech(ref);return !!(t&&tcKnown(t));}
function add(s,n){return (n>0?'+':'')+n+' '+s;}

/* ==== conditions ==== */
function span(lo,hi,w){return function(a){return a.map(num).some(function(n){return n<lo||n>hi;})?'there is no such '+w+' (from '+lo+' to '+hi+')':a[1]!=null&&num(a[0])>num(a[1])?'from '+num(a[0])+' to '+num(a[1])+' never comes':'';};}
var CHK={year:span(-60,400,'year'),age:span(0,200,'age'),
  event:function(a){return !a[1]||!CRISIS.defs[a[0]]||E.ending(a[0],a[1])?'':'the event "'+a[0]+'" has no ending "'+a[1]+'"';},
  played:function(a){var L=E.entries(a[0]);return !L.length?'there is no entry "'+a[0]+'"':L.some(function(o){return E.sceneIn(o,a[1]);})?'':'"'+a[0]+'" has no scene "'+a[1]+'"';}};
[
 ['age','int int?',function(a){return S.age>=num(a[0])&&(a[1]==null||S.age<=num(a[1]));},function(a){return 'age '+a.join(' to ');}],
 ['year','int int?',function(a){var y=curYear();return y>=num(a[0])&&(a[1]==null||y<=num(a[1]));},function(a){return 'year '+a.map(num).join(' to ');}],
 ['village','village',function(a){return S.village===full('village',a[0]);},function(a){return 'living in '+vname(full('village',a[0]));}],
 ['clan','clan',function(a){return S.clan===full('clan',a[0]);},function(a){return 'the '+cname(full('clan',a[0]))+' clan';}],
 ['blood','clan int?',function(a){var c=full('clan',a[0]);return ((S.blood||{})[c]||(S.clan===c?100:0))>=(a[1]==null?20:+a[1]);},function(a){return cname(full('clan',a[0]))+' blood';}],
 ['kg','blood int?',function(a){var k=full('blood',a[0]);return hasKG(k)&&kgStage(k)>=(+a[1]||0);},function(a){var k=D.kgs[full('blood',a[0])];return 'the '+(k?k.name:a[0])+(a[1]?' at stage '+a[1]:'');}],
 ['rank','rank',function(a){return (RANK_IDX[S.rank]||0)>=RANK_IDX[a[0]];},function(a){return 'rank '+a[0]+' or higher';}],
 ['level','int',function(a){return S.level>=+a[0];},function(a){return 'level '+a[0];}],
 ['stat','stat int',function(a){return (S.stats[a[0]]||0)>=+a[1];},function(a){return STAT_LABEL[a[0]]+' '+a[1];}],
 ['bond','person int',function(a,C){return rel(a[0],C)>=num(a[1]);},function(a){return 'bond '+a[1]+' with '+nm(a[0]);}],
 ['met','person',function(a,C){var n=S.npc&&S.npc[P(a[0],C)];return !!(n&&n.met);},function(a){return 'knowing '+nm(a[0]);}],
 ['alive','person',function(a,C){var s=WLEDGER.actorStatus(P(a[0],C)).state;return s!=='dead'&&s!=='unborn'&&(!CHAR[P(a[0],C)]||canonAlive(P(a[0],C)));},function(a){return nm(a[0])+' alive';}],
 ['here','person',function(a,C){return there(a[0],C);},function(a){return nm(a[0])+' alive, free and well';}],
 ['dead','person',function(a,C){return WLEDGER.actorStatus(P(a[0],C)).state==='dead'||!canonAlive(P(a[0],C))&&TL[P(a[0],C)]&&curYear()>=TL[P(a[0],C)][0];},function(a){return nm(a[0])+' dead';}],
 ['kin','person',function(a,C){var id=P(a[0],C);return (S.family||[]).concat(S.kids||[],S.partner?[S.partner]:[]).some(function(f){return f.charId===id;});},function(a){return nm(a[0])+' in the family';}],
 ['knows','tech',function(a){return known(a[0]);},function(a){var t=E.tech(a[0]);return 'knowing '+(t?D.techs[t].n:a[0]);}],
 ['path','path int?',function(a){return steps(E.bare(a[0]))>=(+a[1]||1);},function(a){return (a[1]||1)+' step(s) on the path '+a[0];}],
 ['trial','trial word?',function(a){var t=E.state().tr[E.bare(a[0])];return !!t&&t.r===(a[1]||'pass');},function(a){return 'the trial '+a[0]+' '+(a[1]==='fail'?'failed':'passed');}],
 ['price','price int?',function(a){var p=E.state().pr[E.bare(a[0])];return !!p&&!p.c&&p.n>=(+a[1]||0);},function(a){return 'paying the price '+a[0]+(a[1]?', step '+a[1]:'');}],
 ['world','world int?',function(a){var w=E.state().w[E.bare(a[0])];return !!w&&curYear()-w.y>=(+a[1]||0);},function(a){return 'a world in which: '+a[0].replace(/_/g,' ')+(a[1]?' (for '+a[1]+' years)':'');}],
 ['played','word word',function(a){var d=E.state().d;return Object.keys(d).some(function(k){k=k.split('|');return k[1]===a[0]&&k[2]===a[1];});},function(a){return 'the scene '+a[1]+' of '+a[0]+' played';}],
 ['memory','word',function(a){return !!E.line(a[0]);},function(a){return 'the family remembering '+a[0];}],
 ['knew','person',function(a,C){return !!E.state().kn[P(a[0],C)];},function(a){return nm(a[0])+' having known your parent';}],
 ['event','crisis word?',function(a){var r=CRISIS.past(a[0]);return !!r&&(!a[1]||r.end===a[1]);},function(a){return 'the event '+a.join(' ending as ')+' lived through';}],
 ['fact','rest',function(a){var L=S.ledger&&S.ledger.flags;return !!(L&&L[a.join('.')]);},function(a){return 'the fact '+a.join('.');}],
 ['money','int',function(a){return S.ryo>=+a[0];},function(a){return a[0]+' ryō';}],
 ['standing','int',function(a){return (S.clanStanding==null?45:S.clanStanding)>=+a[0];},function(a){return 'clan standing '+a[0];}],
 ['rep','int',function(a){return (S.rep||0)>=+a[0];},function(a){return 'reputation '+a[0];}],
 ['kids','int',function(a){return (S.kids||[]).filter(function(k){return k.alive;}).length>=+a[0];},function(a){return a[0]+' living children';}],
 ['gen','int',function(a){return (S.gen||1)>=+a[0];},function(a){return 'generation '+a[0];}],
 ['partner','',function(){return hasPartner();},function(){return 'a partner';}],
 ['head','',function(){return (S.posts||[]).indexOf('clan_head')>=0;},function(){return 'leading your clan';}],
 ['host','beast?',function(a){return !!(S.jin&&!(window.BEAST&&BEAST.hidden())&&(!a[0]||S.jin.k===a[0]));},function(a){return 'carrying a tailed beast';}],
 ['hurt','',function(){return S.injuries.length>0;},function(){return 'an injury';}]
].forEach(function(c){E.condition(c[0],{args:c[1],fn:c[2],say:c[3],check:CHK[c[0]]&&function(a,env){return E.args(c[1],a,env)||CHK[c[0]](a)||'';}});});
/* the endings of a historical event: resolve() names them */
E.ending=function(id,end){var d=CRISIS.defs[id];return end==='prevented'||!!d&&new RegExp("['\"]"+end+"['\"]").test(String(d.resolve)+(d.told||'')+(d.ends?d.ends():''));};

/* ==== effects ==== */
function eq(a){var i=a.indexOf('=');return [a.slice(0,i),a.slice(i+1)];}
function plus(a){var m=/^(.*?)([+-]\d+)$/.exec(a);return [m[1],+m[2]];}
function n1(id,C){id=P(id,C);if(!CHAR[id])return id;var n=npc(id);n.met=n.met||1;if(!n.mt)n.mt={how:'your story',y:curYear()};return id;}
E.effect('learn',{args:'tech',fn:function(a){return learnT(a);}});
E.effect('awaken',{args:'blood',fn:function(a,C){var k=full('blood',a);if(hasKG(k))return '';var t=C.m?C.m.d.t.replace(/[\[{][^\]}]*[\]}]/g,'').trim():'';awaken(k,t?'“'+t+'”.':'');S.destiny=S.destiny||{};S.destiny[k]=S.destiny[k]||{per:1,cond:[]};return '👁️ '+D.kgs[k].name;}});
E.effect('master',{args:'blood+int',fn:function(a){var p=plus(a),k=full('blood',p[0]);if(!hasKG(k))return '';addMastery(k,p[1]);return '👁️ '+D.kgs[k].name+' +'+p[1];}});
E.effect('step',{args:'path',fn:function(a){return step(E.bare(a));}});
E.effect('trial',{check:function(a){return a==='pass'||a==='fail'?'':'must be trial:pass or trial:fail';},fn:function(a,C){
  var id=C.m&&C.m.kind==='trial'?C.m.en.id:C.th.id,en=E.get('trial',id);E.state().tr[id]={r:a,y:curYear()};if(a==='pass'&&en&&en.data.reward)E.run(en.data.reward,C);return a==='pass'?'⛩️ You passed':'⛩️ Not this time';}});
E.effect('price',{args:'price',fn:function(a){begin(E.bare(a));return '';}});
E.effect('ease',{args:'price+int',fn:function(a){var p=plus(a),r=E.state().pr[E.bare(p[0])];if(!r||r.c)return '';r.d=(r.d||0)+p[1];return '🌿 '+(p[1]>0?p[1]+' years won':'It comes sooner now');}});
E.effect('cure',{args:'price',fn:function(a){var r=E.state().pr[E.bare(a)];if(!r||r.c)return '';r.c=curYear();return '🌿 '+E.get('price',a).data.title+': it is over';}});
E.effect('world',{args:'world',fn:function(a){return change(E.bare(a),'you')?'🌍 The world has changed':'';}});
E.effect('wound',{check:function(a){return /^[^|]+\|\d+\|\d+$/.test(a)?'':'must look like wound:burned hands|2|15 (what, years, health)';},fn:function(a){var p=a.split('|');injure(p[0],+p[1],Math.min(+p[2],Math.max(0,S.health-5)));return '🩹 '+p[0];}});
E.effect('rank',{args:'rank',fn:function(a){if((RANK_IDX[S.rank]||0)>=RANK_IDX[a]||a==='kage')return '';promote(a,'');return '🎖️ '+RANKS[RANK_IDX[a]];}});
E.effect('post',{check:function(a){return a==='clan_head'?'':'only post:clan_head';},fn:function(){if(S.clan==='clanless'||(S.posts||[]).indexOf('clan_head')>=0)return '';p4ensure(S);p4givePost('clan_head');return '👑 You lead your clan';}});
E.effect('standing',{check:function(a){return /^[+-]\d+$/.test(a)?'':'must look like standing+5';},fn:function(a){if(S.clan==='clanless')return '';S.clanStanding=clamp((typeof S.clanStanding==='number'?S.clanStanding:45)+ +a,0,100);return '⛩️ Clan '+a;}});
E.effect('rel',{args:'person+int',fn:function(a,C){var p=plus(a);if(!there(p[0],C))return '';var id=n1(p[0],C);(S.family||[]).concat(S.partner||[]).forEach(function(f){if(f.charId===id)f.rel=clamp((f.rel||0)+p[1],0,100);});WLEDGER.relate(id,{friendship:p[1]},'');return short(p[0],C)+' '+(p[1]>0?'+':'')+p[1];}});
E.effect('trust',{args:'person+int',fn:function(a,C){var p=plus(a);if(there(p[0],C))WLEDGER.relate(n1(p[0],C),{trust:p[1]},'');return '';}});
E.effect('tell',{args:'person=text',fn:function(a,C){var p=eq(a);if(there(p[0],C))WLEDGER.relate(n1(p[0],C),{},EP.text(p[1],C));return '';}});
E.effect('kill',{args:'person=text',fn:function(a,C){var p=eq(a),id=P(p[0],C);if(!E.test('alive.'+p[0],C))return '';WLEDGER.recordDeath(id,{year:curYear(),cause:EP.text(p[1],C),source:'engine',killer:'unknown',killerName:'Unknown'});return '🕯️ '+nm(p[0],C);}});
E.effect('save',{args:'person=text',fn:function(a,C){var p=eq(a),id=P(p[0],C);if(!E.test('alive.'+p[0],C))return '';stSave(id);var L=WLEDGER.ensure(S);L.savedCanon=L.savedCanon||{};
  L.savedCanon['canon_death_'+id.replace(/^char_/,'')]={saved:true,worldLedgerState:'alive_saved',year:curYear(),questId:'engine',npcIds:[id],keepAliveNpcIds:[id],rippleEffect:'',chronicleLog:EP.text(p[1],C)};return '✨ '+nm(p[0],C)+' lives';}});
E.effect('away',{args:'person=text',check:function(a,env){var p=eq(a);if(a.indexOf('=')<0||!/^(captive|missing|injured)\|\d+\|.+$/.test(p[1]))return 'must look like away:person=missing|3|why';if(!env.slots[p[0]])env.en.deps.push({t:'person',id:p[0],f:'effect'});return '';},fn:function(a,C){var p=eq(a),q=p[1].split('|');WLEDGER.setStatus(P(p[0],C),q[0],{until:curYear()+ +q[1],why:q[2]});return '';}});
E.effect('line',{args:'word=text',fn:function(a,C){var p=eq(a);E.remember(p[0],EP.text(p[1],C));return '📖 Your family will remember that';}});
E.effect('title',{check:function(a){return a?'':'needs a title';},fn:function(a){bjTitle(a);return '🏷️ '+a;}});
E.effect('fact',{check:function(a){return /^\w+(\.\w+)*$/.test(a)?'':'must look like fact:river.bridge_built';},fn:function(a){WLEDGER.setFlag(a,true);return '';}});
E.effect('nature',{check:function(a){return /^(fire|water|wind|earth|lightning)$/.test(a)?'':'unknown nature';},fn:function(a){natEnsure(S);if(S.nat.list.indexOf(a)>=0)return '';S.nat.list.push(a);natSync(S);return '🌀 New nature: '+a;}});
E.effect('soon',{check:function(a,env){var p=a.split('|');if(!/^\w+\|\w+\|\w+$/.test(a)||!E.KINDS[p[0]])return 'must look like soon:story|id|scene';env.en.deps.push({t:p[0],id:p[1],f:'soon'});return '';},fn:function(a,C){var e=E.state(),w={};Object.keys(C.P).forEach(function(k){if(C.P[k]&&C.P[k].ref)w[k]=C.P[k].ref;});e.soon=e.soon.filter(function(s){return s.k!==a;}).concat({k:a,w:w,y:curYear()});return '';}});
E.effect('die',{check:function(a){return a?'':'needs a cause';},fn:function(a){die(a);return '';}});

/* ==== words in a text ==== */
E.word('line',{args:'word',fn:function(k){var l=E.line(k);return l?l.t:'';}});
E.word('lineby',{args:'word',fn:function(k){var l=E.line(k);return l?l.n.split(' ')[0]:'somebody';}});
E.word('who',{args:'person',fn:function(k){return short(k);}});
E.word('parent',{fn:function(){var p=(S.family||[]).filter(function(f){return f.id==='f_p1';})[0];return p?p.name.split(' ')[0]:'your parents';}});

/* ==== kinds ==== */
var G={attack:'off',wall:'def',bind:'deb',illusion:'deb',move:'buf',sense:'buf',heal:'hea'};
function refresh(){E.reindex();Object.keys(POOL).forEach(function(k){delete POOL[k];});}

E.kind('person',{order:10,title:'A person',icon:'👤',fields:{name:'str!',sex:'enum:f|m!',village:'village!',clan:'clan',born:'int!',dies:'int',tier:{t:'enum:D|C|B|A|S',d:'B'},traits:{t:'list:str',d:[]},role:'str!',text:'str!',techs:{t:'list:tech',d:[]},blood:{t:'list:blood',d:[]},hello:'str'},
  check:function(en,bad){var d=en.data;if(CHAR['char_'+en.id])bad('id','the game already has this person');if(d.dies!=null&&d.dies<d.born)bad('dies','dies in '+d.dies+' and is born in '+d.born);},
  setup:function(en){var d=en.data,id='char_'+en.id,t=d.techs.map(function(x){return E.tech(x)||'tq_'+x;}),c={id:id,name:d.name,sex:d.sex,clan:d.clan||null,village:d.village,gen:'peer generation',role:d.role,tier:d.tier,cls:'simulator-original',traits:d.traits,kg:d.blood,hooks:d.hello?{greeting:d.hello}:{},rels:[],bio:d.text,techs:t};
    TL[id]=[d.born,d.dies==null?999:d.dies];D.chars.push(c);CHAR[id]=c;caAdopt();}});

E.kind('clan',{order:20,title:'A clan',icon:'⛩️',pr:0,chance:0.5,
  fields:{name:'str',jp:'str',villages:'list:village',text:'str',history:'str',mods:'map',natures:'map',rival:'clan',events:'scenes'},
  check:function(en,bad){var d=en.data;if(!CLAN['clan_'+en.id])['name','villages','text'].forEach(function(k){if(!d[k])bad(k,'is missing (a new clan needs it)');});else if(d.name||d.villages)bad('name','this clan exists; an entry for it can only add events');
    Object.keys(d.mods||{}).forEach(function(k){if(STATS.indexOf(k)<0)bad('mods.'+k,'there is no such stat');});},
  setup:function(en){var d=en.data,id='clan_'+en.id;if(CLAN[id])return;
    var c={id:id,name:d.name,jp:d.jp||'',cls:'simulator-original',summary:d.text,history:d.history||d.text,villages:d.villages.map(function(v,i){return {id:v,primary:!i,note:''};}),mods:d.mods||{},natures:d.natures||{fire:.2,water:.2,earth:.2,wind:.2,lightning:.2},talents:[],kg:[],awakening:[],
      prog:{},branches:{passive:'Passives'},nodes:[],events:[],rival:d.rival?{clan:d.rival,origin:'',intensity:40,events:[]}:null,fam:{kids:[1,3],p_both:.6,p_one:.4,elig:null,gifts:[],traits:[],house:null,gold:null,rinn:null,surname:d.name}};
    'DCBAS'.split('').forEach(function(r,i){c.prog[r]={title:d.name,summary:d.text,standing:['Clan child','Clan regular','Clan elite','Clan pillar','Clan legend'][i],level:[1,15,30,50,75][i]};});
    D.clans.push(c);CLAN[id]=c;refresh();},
  scenes:function(en){return en.data.events;},block:function(en){return S.clan==='clan_'+en.id?'':'only in the '+cname('clan_'+en.id)+' clan';},label:function(m){return cname('clan_'+m.en.id)+' clan';}});

E.kind('bloodline',{order:25,title:'A bloodline',icon:'👁️',fields:{name:'str!',jp:'str',clan:'clan!',text:'str!',stages:{t:'list:str',d:['Awakened','Controlled','Refined','Complete']},bonus:'map'},
  check:function(en,bad){if(D.kgs['kg_'+en.id])bad('id','the game already has this bloodline');Object.keys(en.data.bonus||{}).forEach(function(k){if(['atk','crit','dodge','hp','regen'].indexOf(k)<0)bad('bonus.'+k,'known: atk, crit, dodge, hp, regen');});},
  setup:function(en){var d=en.data,k='kg_'+en.id,n=d.stages.length,c=CLAN[full('clan',d.clan)];
    D.kgs[k]={name:d.name,jp:d.jp||'',type:'kekkei_genkai',cls:'simulator-original',clans:[c.id],desc:d.text,stages:d.stages.map(function(s,i){return {name:s,th:Math.round(i*85/Math.max(1,n-1)),fx:[]};})};
    c.kg=c.kg||[];c.kg.push(k);KGB[k]=d.bonus||{atk:.06};KG_REQ[k]=function(){return false;};}}); // it never comes by itself: an awakening has to be lived

E.kind('technique',{order:30,title:'A technique',icon:'📜',fields:{name:'str!',rank:'enum:D|C|B|A|S!',use:'enum:attack|wall|bind|illusion|move|sense|heal!',text:'str!',clan:'clan',blood:'blood',nature:'enum:fire|water|wind|earth|lightning',power:'int',scale:'stat',cost:'int',wait:'int',
    heal:'int',shield:'int',status:'map',buff:'map',how:{t:'enum:taught|tree',d:'taught'}},
  check:function(en,bad){var d=en.data;if(D.techs['tq_'+en.id])bad('id','the game already has this technique');if(!d.power&&!d.heal&&!d.shield&&!d.status&&!d.buff)bad('','does nothing: give it power, heal, shield, status or buff');
    if(d.status&&['bound','slowed','burning','poisoned','bleeding','stagger','confused','paralysed'].indexOf(d.status.is)<0)bad('status','{is:bound|slowed|burning|poisoned|bleeding|stagger|confused|paralysed, chance:0.5, turns:2}');
    if(d.buff&&STATS.indexOf(d.buff.stat)<0)bad('buff','{stat:"speed", pct:15, turns:3}');},
  setup:function(en){var d=en.data,t='tq_'+en.id,id='st_'+en.id,e=[],s=d.scale||(d.use==='illusion'?'genjutsu':'ninjutsu');
    if(d.power)e.push({k:'d',p:d.power,s:s});if(d.shield)e.push({k:'s',v:d.shield,t:2});if(d.heal)e.push({k:'h',v:d.heal});if(d.status)e.push({k:'t',s:d.status.is,c:d.status.chance==null?.5:d.status.chance,t:d.status.turns||2});if(d.buff)e.push({k:'b',st:d.buff.stat,v:d.buff.pct||10,t:d.buff.turns||3});
    D.techs[t]={n:d.name,r:d.rank,t:d.blood?'kekkei_genkai':d.use==='illusion'?'genjutsu':s==='taijutsu'?'taijutsu':'ninjutsu',na:d.nature||null,c:d.cost==null?null:d.cost,cd:d.wait==null?null:d.wait,e:e,p:d.power||0,d:d.text,cl:'simulator-original',g:d.power&&d.use==='bind'?'off':G[d.use],use:d.use,o:d.clan?0:1};
    var c=d.clan&&CLAN[full('clan',d.clan)],n={id:id,type:'technique',name:d.name,rank:d.rank,branch:'en',technique_ids:[t],requires:[],requirements:{min_level:1,min_stats:{},kekkei_genkai:d.blood?[full('blood',d.blood)]:[]},sp_cost:1,en:en.id};
    if(c){c.branches.en='Handed down';c.nodes.push(n);if(typeof CLAN_TECH!=='undefined')CLAN_TECH[t]=c.id;}
    else{n.branch=d.use==='illusion'?'open_genjutsu':s==='taijutsu'?'open_taijutsu':'open_ninjutsu';n.open=1;n.src='clanless';OPEN_NODES.push(n);OPEN_BY_ID[id]=n;}
    TC_TECH[t]={n:n,cl:c?c.id:null};refresh();}});
function learnT(a){var t=E.tech(a);if(!t||tcKnown(t))return '';var n=tcTarget(t);if(!n)return '';mdUnlock([n.id],'🌀 You learned '+D.techs[t].n+' ('+D.techs[t].r+'-rank).');return '🌀 New: '+D.techs[t].n;}
var _nb=nodeBlock;nodeBlock=function(n){if(n&&n.en&&!S.learned[n.id]){var d=E.get('technique',n.en);if(d&&d.data.how!=='tree')return 'Somebody has to teach you this';}return _nb.apply(this,arguments);};
var _ll=libList;libList=function(){return _ll.apply(this,arguments).filter(function(n){return !n.en||(E.get('technique',n.en)||{data:{how:'tree'}}).data.how==='tree';});};

/* a path is a row of big steps; a step is done when everything it teaches is known (or when a story gave it) */
/* a path with levels in its steps is one of the paths in a clan's tree (paths.js) */
function treePath(en,bad,env){var d=en.data;if(!d.clan)bad('clan','a path in the tree belongs to a clan');if(d.steps.length!==5)bad('steps','a path in the tree has five big steps');
  if(d.rule&&(!PATHS.RULES[d.rule.is]||!d.rule.x))bad('rule','{is: '+Object.keys(PATHS.RULES).join('|')+', x: "…"}');
  function states(at,x){(Array.isArray(x)?x:[x]).forEach(function(s){if(!STS_ALIAS[s.is])bad(at,'no such state: '+s.is);});}function stat(at,x){(Array.isArray(x)?x:[x]).forEach(function(s){if(STATS.indexOf(s.stat)<0)bad(at,'{stat:"speed", pct:15, turns:3}');});}
  d.steps=d.steps.map(function(s,i){var at='steps['+(i+1)+'].',r;s=Object.assign({},s);E.fields(en,s,{t:'str!',x:'str!',art:'tech!',need:'cond',gift:'str',levels:'list!'},at,env);var t=E.tech(s.art);if(!t)return s;s.learn=[t];
    if(D.techs[t].r!=='DCBAS'.charAt(i))bad(at+'art','step '+(i+1)+' is a jutsu of rank '+'DCBAS'.charAt(i));if(!s.levels||s.levels.length!==3)bad(at+'levels','a step has three levels');
    (s.levels||[]).forEach(function(v,j){var a=at+'levels['+(j+1)+'].';E.fields(en,v,{t:'str!',x:'str!',use:'enum:attack|wall|bind|illusion|move|sense|boost|heal',power:'any',shield:'int',shieldTurns:'int',heal:'int',scale:'stat',cost:'int',wait:'int',status:'any',buff:'any',weak:'any',does:'any','with':'list:tech'},a,env);
      if(v.status)states(a+'status',v.status);if(v.buff)stat(a+'buff',v.buff);if(v.weak)stat(a+'weak',v.weak);(v.does||[]).forEach(function(x){if(!PATHS.DOES[x.split(':')[0]]||x==='own')bad(a+'does','unknown: '+x+'. Known: '+Object.keys(PATHS.DOES).join(', '));});
      if(j&&!v.status&&!v.does&&!v.buff&&!v.weak&&!v.shield&&!v.heal&&!v.use)bad(a,'a level changes what the jutsu does, not only how hard it hits');});return s;});}
E.kind('path',{order:40,title:'A path',icon:'⛰️',fields:{title:'str!',icon:'str',text:'str!',clan:'clan',rule:'map',steps:'list!'},
  check:function(en,bad,env){var L=en.data.steps;if(Array.isArray(L)&&L.some(function(s){return s&&s.levels;}))return treePath(en,bad,env);if(!Array.isArray(L)||!L.length)return bad('steps','a path needs steps');en.data.steps=L.map(function(s,i){s=Object.assign({},s);E.fields(en,s,{t:'str!',x:'str!',learn:{t:'list:tech',d:[]},need:'cond'},'steps['+(i+1)+'].',env);return s;});},
  setup:function(en){if(en.data.steps[0].levels){PATHS.add(en);return;}var c=en.data.clan&&CLAN[full('clan',en.data.clan)],b='en_'+en.id,prev=null;if(c)c.branches[b]=en.data.title;
    en.data.steps.forEach(function(s){(s.learn||[]).forEach(function(t){var n=E.nodes().t[E.tech(t)];if(n&&n.en&&c){n.branch=b;if(prev)n.requires=[prev];prev=n.id;}});});}});
function steps(id){var en=E.get('path',id),g=E.state().path[id]||0,n=0;if(!en)return 0;en.data.steps.every(function(s,i){var ok=i<g||s.learn.length&&s.learn.every(known);if(ok)n++;return ok;});return n;}
function step(id){var en=E.get('path',id),e=E.state(),n=steps(id),s=en&&en.data.steps[n];if(!s)return '';if(s.need&&!E.test(s.need)||s.levels&&PATHS.shut(id,n))return '';s.learn.forEach(learnT);e.path[id]=n+1;return '⛰️ '+en.data.title+': '+s.t;}
/* why the next step can't be taken: '' means that it can, null that the path is finished */
function stepWhy(id){var en=E.get('path',id),s=en&&en.data.steps[steps(id)];return !s?null:s.levels&&PATHS.shut(id,steps(id))?PATHS.shut(id,steps(id)):s.need?E.lacks(s.need).join(', '):'';}

/* ---- prices: what a power costs, year after year ---- */
E.kind('price',{order:45,title:'A price',icon:'🩸',chance:0.6,fields:{title:'str!',type:'enum:body|hunt|clan!',blood:'blood',tech:'tech',when:'cond',starts:'text',steps:'list',cure:'cond',scenes:'scenes'},
  check:function(en,bad,env){var d=en.data;if(!d.blood&&!d.tech&&!d.when)bad('blood','say what costs it: blood, tech or when');if(!d.steps&&!d.scenes)bad('steps','a price without steps or scenes costs nothing');var last=-1;
    d.steps=(d.steps||[]).map(function(s,i){s=Object.assign({},s);E.fields(en,s,{after:'int!',x:'text!',fx:{t:'fx',d:[]}},'steps['+(i+1)+'].',env);if(s.after<=last)bad('steps['+(i+1)+'].after','must be later than the step before');last=s.after;return s;});},
  scenes:function(en){return en.data.scenes;},block:function(en){var p=E.state().pr[en.id];return !p?'you don’t pay this price':p.c?'it is over since year '+p.c:'';},label:function(m){return m.en.data.title;},
  year:function(en,e,y){var d=en.data,p=e.pr[en.id];
    if(!p){if((!d.blood||hasKG(full('blood',d.blood)))&&(!d.tech||known(d.tech))&&(!d.when||E.test(d.when)))begin(en.id);return;}
    if(p.c)return;if(d.cure&&E.test(d.cure)){p.c=y;log('🌿 '+d.title+': it is over.','good');return;}
    var s=d.steps[p.n];if(!s||y-p.y-(p.d||0)<s.after)return;p.n++;log((d.type==='hunt'?'🎯 ':d.type==='clan'?'⛩️ ':'🩸 ')+E.text(s.x,E.plain(en.id)),'bad');E.run(s.fx,E.plain(en.id));}});
function begin(id){var e=E.state(),en=E.get('price',id);if(!en||e.pr[id])return;e.pr[id]={y:curYear(),n:0,d:0};if(en.data.starts)log('🩸 '+E.text(en.data.starts,E.plain(id)),'info');}

/* ---- awakenings: scenes from your life in which the blood may stir. Whether it ever does is not certain ---- */
E.kind('awakening',{order:50,title:'An awakening',icon:'👁️',big:true,pr:20,chance:0.4,fields:{blood:'blood!',title:'str',who:'cond',luck:{t:'share',d:.8},scenes:'scenes!'},
  check:function(en,bad){var d=en.data,b=E.bare(d.blood||'');if(!Array.isArray(d.scenes))return;if(!d.scenes.some(function(s){return new RegExp('awaken:(kg_)?'+b+'\\b').test(s.b);}))bad('scenes','no choice ever does awaken:'+b);
    d.scenes.forEach(function(s){s.auto=s.auto||['awaken:'+b];if(s.again==null)s.again=3;});},
  scenes:function(en){return en.data.scenes;},label:function(m){return m.en.data.title||'Something in your blood';},
  block:function(en){var k=full('blood',en.data.blood);if(hasKG(k))return 'it is awake already';
    if(en.data.who?!E.test(en.data.who):!D.kgs[k].clans.some(function(c){return E.test('blood.'+E.bare(c));}))return en.data.who?E.lacks(en.data.who).join(', '):'the blood isn’t in you';
    return E.roll('luck|'+en.id)<en.data.luck?'':'in this life the blood stays asleep (luck '+Math.round(en.data.luck*100)+' in 100)';}});

E.kind('trial',{order:55,title:'A trial',icon:'⛩️',big:true,pr:15,fields:{clan:'clan',title:'str!',when:'cond',again:{t:'int',d:2},reward:'fx',scenes:'scenes!'},
  check:function(en,bad){var d=en.data;if(!Array.isArray(d.scenes))return;if(!d.scenes.some(function(s){return /trial:pass/.test(s.b);}))bad('scenes','nobody can pass it: no choice does trial:pass');d.scenes.forEach(function(s){s.auto=s.auto||['trial:pass'];s.again=1;s.asks=99;});},
  scenes:function(en){return en.data.scenes;},label:function(m){return m.en.data.title;},
  block:function(en){var d=en.data,t=E.state().tr[en.id];if(d.clan&&S.clan!==full('clan',d.clan))return 'only in the '+cname(full('clan',d.clan))+' clan';if(t&&t.r==='pass')return 'passed in year '+t.y;if(t&&curYear()-t.y<d.again)return 'failed in year '+t.y+', again from '+(t.y+d.again);return d.when?E.lacks(d.when).join(', '):'';}});

/* ---- stories: chapters in order ---- */
E.kind('story',{order:60,title:'A story',icon:'📖',big:true,fields:{title:'str!',icon:'str',when:'cond',gap:{t:'int',d:1},w:'map',chapters:'scenes!'},
  env:function(en,env){Object.keys(en.data.w||{}).forEach(function(k){env.slots[k]=1;});(en.data.chapters||[]).forEach(function(_,i){env.flags['miss'+(i+1)]=1;});if(en.data.w&&Array.isArray(en.data.chapters))en.data.chapters=en.data.chapters.map(function(c){return c&&typeof c==='object'?Object.assign({},c,{w:Object.assign({},en.data.w,c.w)}):c;});},
  scenes:function(en){return en.data.chapters;},label:function(m){return m.en.data.title+' · chapter '+(m.i+1)+' of '+m.en.data.chapters.length;},
  skip:function(m,e){var t=e.t[m.en.id];return m.i!==(t?t.st:0);},
  block:function(en,m,e){
    if(en.id==='jiraiya_book'&&m.d.id==='rain'&&S.crisis?.past?.rain)return 'The Rain expedition has already ended.';
    var t=e.t[en.id]||{st:0};if(m.i<t.st)return 'this chapter is behind you';if(m.i>t.st)return 'chapter '+(t.st+1)+' comes first';if(!m.i&&en.data.when){var l=E.lacks(en.data.when,E.plain(en.id));if(l.length)return l.join(', ');}
    var g=E.called(e,m.k)?0:m.d.gap!=null?m.d.gap:en.data.gap;return m.i&&curYear()-t.y<g?'the next chapter comes in year '+(t.y+g):'';},
  played:function(m,e,y){e.t[m.en.id]={st:m.i+1,y:y};},missed:function(m,e,y){skip(m.en,e,m.i,y);},
  year:function(en,e,y){var t=e.t[en.id],i=t?t.st:0,L=en.data.chapters,d;if(!t)return;
    while((d=L[i])&&(d.yr&&y>d.yr[1]||d.a&&S.age>d.a[1])){if(!i&&!t)return;skip(en,e,i,y);i++;}}}); // a chapter whose time is over is told without you; a story that never began doesn’t begin in the middle
function skip(en,e,i,y){e.f[en.id+'.miss'+(i+1)]=y;e.t[en.id]={st:i+1,y:y};var d=en.data.chapters[i];if(d.miss)E.run(d.miss,E.plain(en.id));}

/* ---- families: you are born to these two (canonchild.js runs the chapters) ---- */
E.kind('family',{order:65,title:'A family',icon:'🏠',chance:0.7,fields:{title:'str!',icon:'str',text:'str!',village:'village!',clan:'clan!',blood:'map',years:'years!',father:'person!',mother:'person!',close:{t:'int',d:70},cast:'map',siblings:{t:'list',d:[]},gifts:'map',born:'text',chance:'share',chapters:'scenes',yearly:'scenes'},
  env:function(en,env){env.slots.F=env.slots.M=1;Object.keys(en.data.cast||{}).forEach(function(k){env.slots[k]=1;});(en.data.chapters||[]).forEach(function(_,i){env.flags['miss'+(i+1)]=1;env.flags['half'+(i+1)]=1;});},
  check:function(en,bad,env){var d=en.data;(Array.isArray(d.chapters)?d.chapters:[]).forEach(function(c){if(!c.yr)bad('chapters.'+c.id+'.yr','a chapter of a family needs its years');if(c.w)bad('chapters.'+c.id+'.w','people belong in cast');});
    Object.keys(d.cast||{}).forEach(function(k){en.deps.push({t:'person',id:d.cast[k],f:'cast.'+k});});d.siblings=d.siblings.map(function(s,i){s=Object.assign({},s);E.fields(en,s,{id:'person!',close:'int',born:'str!'},'siblings['+(i+1)+'].',env);return s;});
    if(d.clan!=='clanless'&&d.blood&&!Object.keys(d.blood).length)bad('blood','is empty');},
  setup:function(en){var d=en.data,F=P(d.father),M=P(d.mother),cast={F:F,M:M};
    var no='';[F,M].forEach(function(id){if(d.years[0]-TL[id][0]<18)no=CHAR[id].name+' is not grown up in year '+d.years[0];else if(TL[id][1]<d.years[0])no=CHAR[id].name+' is dead by year '+d.years[0];});
    if(CHAR[F].sex==='f'||CHAR[M].sex==='m')no='father and mother are the wrong way round';if(no)return no;
    Object.keys(d.cast||{}).forEach(function(k){cast[k]=P(d.cast[k]);});var bl={};Object.keys(d.blood||{}).forEach(function(k){bl[full('clan',k)]=d.blood[k];});if(!d.blood&&d.clan!=='clanless')bl[d.clan]=60;
    var id='en_'+en.id;en.pair=id;
    CCHILD.couple(id,{title:d.title,icon:d.icon||'🏠',blurb:d.text,village:d.village,clan:d.clan,blood:bl,by:d.years,chance:d.chance||0,father:{id:F,rel:d.close},mother:{id:M,rel:d.close},gifts:d.gifts,cast:cast,
      sibs:d.siblings.map(function(s){return {id:P(s.id),by:TL[P(s.id)][0],rel:s.close||60,born:s.born};}),birth:function(){return d.born?E.text(d.born):'You were born to '+CHAR[F].name+' and '+CHAR[M].name+'.';},year:function(y){return 'Year '+y;},
      thread:{i:d.icon||'🏠',eps:(d.chapters||[]).map(function(c){return {t:c.t,i:c.i,a:c.a||[0,200],y:c.yr,p:c.p||'',d:c.d||'',b:c.b,wait:1,need:c.when?function(){return EP.has(c.when,{th:EP.T['cc_'+id],i:0,scene:'need',P:EP.people(CCHILD.cast())});}:null};})}});},
  scenes:function(en){return en.data.yearly;},label:function(m){return m.en.data.title;},block:function(en){return S.cc&&S.cc.pair===en.pair?'':'only as their child';}});

/* ---- tailed beasts: a story for hosts (beast.js runs it) ---- */
var BSC=/^(b|f|pw|y|pair|clues)\d+$|^(how|did|up|host)_\w+$|^(old|before|meant|oldmito|oldkushina|oldnaruto|known|named|grown|indebted|lostit|canheir|hiddenmark)$/,BFX=/^tr[+-]\d+$|^ch[+-]\d+$|^pw:\d$|^know:\w+$|^name$|^debt[+-]\d+$|^end:(partner|free|war|heir|dead|taken)$/,BWD=/^(B|old|from|h1|h2|Kage|boss)$/;
E.kind('beast',{order:70,title:'A tailed beast',icon:'🐾',fields:{order:'list:str!',heir:'list:str!',place:'map!',mood:'map!',talk:'map!',inner:'map!',pow:'list!',warYear:'list!',fork:'str!',naming:'str!',scenes:'scenes!'},
  scene:{kind:'enum:ch|clue|find|world|hunt|after|pass!',yr:'years',need:'cond',pw:'int',skip:'cond'},
  env:function(en,env){env.slots.HEIR=env.slots.OLD=1;env.tag=function(k){return BSC.test(k)||!!BEAST.HK['?'+k];};env.fx=function(x){return BFX.test(x)||/^do:/.test(x)&&!!BEAST.HK[x.slice(3)];};env.word=function(k){return BWD.test(k);};},
  check:function(en,bad){var d=en.data,V=['warm','cold','dark','war'],ids=(Array.isArray(d.scenes)?d.scenes:[]).map(function(s){return s.id;});if(!BJ_D[en.id])bad('id','there is no tailed beast "'+en.id+'"');if(BEAST.has(en.id))bad('id','this beast already has its story');
    ['order','heir'].forEach(function(k){(d[k]||[]).forEach(function(i){if(ids.indexOf(i)<0)bad(k,'there is no scene "'+i+'"');});});['fork','naming'].forEach(function(k){if(d[k]&&(d.order||[]).indexOf(d[k])<0)bad(k,'must be a chapter from order');});
    if(!Array.isArray(d.pow)||d.pow.length!==7)bad('pow','needs 7 lines, one per power step (the first is empty)');['place','mood'].forEach(function(k){['warm','cold','war','partner'].forEach(function(v){if(d[k]&&!d[k][v])bad(k+'.'+v,'is missing');});});
    if(d.talk&&!d.talk.cold)bad('talk.cold','is missing');var I=d.inner||{};['argueY','argueN','holdY','holdN','deal','out'].forEach(function(k){if(!I[k]||!I[k].cold)bad('inner.'+k,'needs at least {cold:[…]}');});['callP','callM','callN','outBad','outGood'].forEach(function(k){if(!Array.isArray(I[k])||!I[k].length)bad('inner.'+k,'needs lines');});
    ['fall','back','cost','lost'].forEach(function(k){V.forEach(function(v){if(!I[k]||!I[k][v])bad('inner.'+k+'.'+v,'is missing');});});},
  setup:function(en){var d=en.data,o=Object.assign({},d);delete o.scenes;BEAST.define(en.id,o);d.scenes.forEach(function(s){var q=Object.assign({},s);if(!q.a)delete q.a;BEAST.add(en.id,s.kind,s.id,q);});}});

/* ---- lasting changes of the world, with consequences years later ---- */
E.kind('worldchange',{order:80,title:'A change of the world',icon:'🌍',chance:1,fields:{title:'str!',text:'text!',if:'cond',fx:'fx',replaces:{t:'list',d:[]},cancels:'list:crisis',later:{t:'list',d:[]}},
  check:function(en,bad,env){var d=en.data,ids={};
    d.replaces=d.replaces.map(function(r,i){r=Object.assign({},r);E.fields(en,r,{y:'int!',k:'str',village:'village',t:'text'},'replaces['+(i+1)+'].',env);if(!CANON_EV.some(function(e){return e.y===r.y&&(!r.k||e.k===r.k);}))bad('replaces['+(i+1)+']','the calendar has nothing in year '+r.y);return r;});
    d.later=d.later.map(function(l,i){l=Object.assign({id:'l'+(i+1)},l);E.fields(en,l,{id:'str!',after:'int!',until:'int',chance:'share',when:'cond',x:'text',fx:'fx',scene:'scene'},'later['+(i+1)+'].',env);if(!l.x&&!l.fx&&!l.scene)bad('later['+(i+1)+']','does nothing: x, fx or scene');if(ids[l.id])bad('later['+(i+1)+'].id','is used twice');ids[l.id]=1;if(l.scene&&l.scene.id==='s1')l.scene.id=l.id;return l;});},
  setup:function(en){(en.data.cancels||[]).forEach(function(c){var o=CRISIS.defs[c],ck=o.check;o.check=function(){return on(en.id)?null:ck.apply(this,arguments);};});},
  scenes:function(en){return en.data.later.filter(function(l){return l.scene;}).map(function(l){return l.scene;});},label:function(m){return m.en.data.title;},
  block:function(en,m,e){var w=e.w[en.id];if(!w)return 'the world hasn’t changed like this';var l=en.data.later.filter(function(x){return x.scene===m.d;})[0];return w.s[l.id]>0?'':w.s[l.id]===0?'it never came to this':'from year '+(w.y+l.after);},
  year:function(en,e,y){var d=en.data,w=e.w[en.id];
    if(!w){if(d.if&&E.test(d.if))change(en.id,'itself');return;}
    d.replaces.forEach(function(r){if(r.y===y&&r.t&&(!r.village||r.village===S.village)&&!w.s['r'+r.y]){w.s['r'+r.y]=y;log('📅 Year '+y+': '+E.text(r.t,E.plain(en.id)),'info');}});
    d.later.forEach(function(l){ // each consequence is decided once: a year when it came, 0 when it never will
      if(w.s[l.id]!=null)return;var n=y-w.y;if(n<l.after)return;if(l.chance!=null&&E.roll('w|'+w.y+en.id+l.id)>=l.chance){w.s[l.id]=0;return;}
      if(l.when&&!E.test(l.when,E.plain(en.id))){if(n>(l.until==null?l.after+10:l.until))w.s[l.id]=0;return;}
      w.s[l.id]=y;if(l.x)log('🌍 '+E.text(l.x,E.plain(en.id)),'info');if(l.fx)E.run(l.fx,E.plain(en.id));if(l.x)WLEDGER.recordEvent({type:'worldchange',summary:E.text(l.x,E.plain(en.id)),village:S.village,dedupKey:'world_'+en.id+'_'+l.id},{silent:true});});}});
function on(id){return !!(S&&S.en&&S.en.w&&S.en.w[id]);}
function change(id,how){
  var e=E.state(),en=E.get('worldchange',id);if(!en||e.w[id])return false;var d=en.data;e.w[id]={y:curYear(),s:{},how:how};WLEDGER.setFlag('world.'+id,true);stS();
  d.replaces.forEach(function(r){CANON_EV.forEach(function(x){if(x.y===r.y&&(!r.k||x.k===r.k))S.arc.prev[x.k||x.y]=1;});}); // the calendar and the older story events ask here
  var t=E.text(d.text,E.plain(id));log('🌍 '+t,'info');WLEDGER.recordEvent({type:'worldchange',summary:t,village:S.village,dedupKey:'world_'+id},{silent:true});if(d.fx)E.run(d.fx,E.plain(id));return true;}

ENGINE.path={steps:steps,step:step,why:stepWhy};ENGINE.change=change;ENGINE.worldOn=on;ENGINE.learn=learnT;ENGINE.knows=known;ENGINE.begin=begin;
})();
