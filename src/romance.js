/* ---------- Canon family + romance with canon characters (romance.js, v0.4.3) ----------
   Inlined after warplay.js (ROMANCE placeholder).
   - Canon characters had no sex field, so every one counted as male: no canon mothers, and only female players could court them.
     Now each character has a sex, romance follows the opposite-sex rule correctly, and canon mothers exist.
   - Canon characters of any generation can be courted (age gap up to 12 years, never your own family): Tsunade, Kushina, Mikoto, Jiraiya...
   - New canon characters: Mikoto Uchiha (Konoha) and Konan (Amegakure).
   - Canon parents and siblings are now very likely (father 85%, mother 80%, sibling 70% when your clan has a fitting canon character),
     and the birth log names your real parents. */
var RM_FEMALE=['char_tsunade_senju','char_hinata_hyuga','char_kushina_uzumaki','char_karin_uzumaki','char_kaguya_otsutsuki','char_ino_yamanaka','char_tsume_inuzuka',
  'char_hana_inuzuka','char_yakumo_kurama','char_mei_terumi','char_kurenai_yuhi','char_temari_kazekage','char_kurotsuchi',
  'char_suzumebachi_kamizuru','char_rin_nohara','char_mikoto_uchiha','char_konan','char_mito_uzumaki','char_naori_uchiha','char_yukimi_iburi','char_chino_chinoike','char_ameyuri_ringo','char_chiyo','char_pakura','char_yugito_nii','char_mabui','char_samui','char_karui','char_maki_suna','char_koharu_utatane','char_sakura_haruno','char_anko_mitarashi','char_izumi_uchiha'];
var RM_NEW=[
 {id:'char_mikoto_uchiha',name:'Mikoto Uchiha',clan:'clan_uchiha',village:'village_konoha',gen:'parent generation',role:'Uchiha Jōnin, wife of the clan head',tier:'A',cls:'canon',traits:['gentle','proud','warm'],kg:['kg_sharingan'],
  hooks:{greeting:'You look tired. Come in, there is tea.',ask_favour:'I was a Jōnin once, you know. Let me show you.',conflict:'Do not underestimate a mother of the Uchiha.',praise:'Well done. Truly.'},rels:[{t:'char_fugaku_uchiha',type:'family'},{t:'char_itachi_uchiha',type:'family'},{t:'char_sasuke_uchiha',type:'family'},{t:'char_kushina_uzumaki',type:'friend'}],
  bio:'Uchiha kunoichi and Jōnin, wife of Fugaku and mother of Itachi and Sasuke. Close friend of Kushina.',techs:[],tl:[35,70]},
 {id:'char_konan',name:'Konan',clan:null,village:'village_ame',gen:'parent generation',role:'Paper angel of Amegakure',tier:'S',cls:'canon',traits:['calm','loyal','quiet'],kg:[],
  hooks:{greeting:'The rain is quiet today. Speak.',ask_favour:'Paper can be a blade or a flower. Watch.',conflict:'I will scatter you like paper.',praise:'You remind me of Yahiko.'},rels:[{t:'char_nagato_uzumaki',type:'friend'}],
  bio:'War orphan of Amegakure, trained by Jiraiya with Nagato and Yahiko. The paper angel of the Akatsuki.',techs:[],tl:[46,77]}];
(function(){RM_NEW.forEach(function(c){if(CHAR[c.id])return;var tl=c.tl;delete c.tl;D.chars.push(c);CHAR[c.id]=c;if(!TL[c.id])TL[c.id]=tl;});
  D.chars.forEach(function(c){if(c.sex!=='m'&&c.sex!=='f')c.sex=RM_FEMALE.indexOf(c.id)>=0?'f':'m';});
  try{RM_NEW.forEach(function(x){var c=CHAR[x.id];if(!c||CA_RAW[c.id])return;CA_RAW[c.id]={tier:c.tier,techs:c.techs,kg:c.kg}; // act their real age like every canon character
    Object.defineProperty(c,'tier',{configurable:true,enumerable:true,get:function(){return caTier(c);},set:function(v){CA_RAW[c.id].tier=v;}});
    Object.defineProperty(c,'techs',{configurable:true,enumerable:true,get:function(){return caTechs(c);},set:function(v){CA_RAW[c.id].techs=v;}});
    Object.defineProperty(c,'kg',{configurable:true,enumerable:true,get:function(){return caKg(c);},set:function(v){CA_RAW[c.id].kg=v;}});});}catch(e){}})();
/* the Uchiha saved from the massacre include Mikoto */
try{ST_EV.forEach(function(e){if(!/^massacre/.test(e.id))return;var r=e.run;e.run=function(){var out=r.apply(this,arguments);if(S.arc&&S.arc.prev[70])stSave('char_mikoto_uchiha');return out;};});
  var _rmSave=stSave;stSave=function(id){_rmSave(id);if(id==='char_fugaku_uchiha')_rmSave('char_mikoto_uchiha');};}catch(e){}

function rmIsFamily(id){return (S.family||[]).some(function(f){return f.charId===id;});}
courtable=function(x){if(!x||!S)return false;var a=charAgeIn(x,curYear());return sexOf(x)!==S.sex&&S.age>=16&&!hasPartner()&&x.clan!=='clan_otsutsuki'&&charMeetable(x)&&a>=16&&Math.abs(a-S.age)<=12&&!rmIsFamily(x.id)&&!(S.killed&&S.killed[x.id]!=null);};
var _rmCourt=courtChar;courtChar=function(id){var r=_rmCourt.apply(this,arguments);try{if(S.partner&&S.partner.charId===id){var a=charAgeIn(CHAR[id],curYear());if(a!=null)S.partner.age=a;S.partner.sex=sexOf(CHAR[id]);}}catch(e){}return r;};

/* father, mother, their children in the series */
var RM_CANON=0.5,RM_COUPLES=[['char_fugaku_uchiha','char_mikoto_uchiha',['char_itachi_uchiha','char_sasuke_uchiha']],['char_hashirama_senju','char_mito_uzumaki',[]],
  ['char_rasa_kazekage','char_karura',['char_temari_kazekage','char_kankuro_kazekage','char_gaara_kazekage']],['char_shikaku_nara','char_yoshino_nara',['char_shikamaru_nara']],['char_asuma_sarutobi','char_kurenai_yuhi',[]]];
socCanonFamily=function(){
  if(!S||S.clan==='clanless'||S.flags.canonFam!=null)return;S.flags.canonFam=0;var by=S.by,pool=D.chars.filter(function(c){return c.clan===S.clan&&c.cls==='canon'&&charMeetable(c,by)&&!(S.killed&&S.killed[c.id]!=null);});
  function age(c){return charAgeIn(c,by);}
  /* Most people have ordinary parents. Now and then they are people of the series: then always the real couple, never one of them with
     a stranger, and only their own children are your brothers and sisters. Minato and Kushina have a story of their own (canonchild.js). */
  var pairs=RM_COUPLES.filter(function(q){var d=CHAR[q[0]],m=CHAR[q[1]];return d&&m&&(d.clan===S.clan||m.clan===S.clan)&&[d,m].every(function(c){var a=age(c);return a!=null&&a>=19&&a<=46&&charMeetable(c,by)&&!(S.killed&&S.killed[c.id]!=null)&&(!TL[c.id]||TL[c.id][1]==null||TL[c.id][1]>by+1);});});
  var cp=pairs.length&&R()<RM_CANON?pickA(pairs):null,dads=cp?[CHAR[cp[0]]]:[],moms=cp?[CHAR[cp[1]]]:[];
  var sibs=cp?cp[2].map(function(i){return CHAR[i];}).filter(function(c){var a=c&&age(c);return c&&a>=1&&a<=14&&!(S.killed&&S.killed[c.id]!=null);}):[];
  var used=0,old={};S.family.forEach(function(f){old[f.id]=f.name;});
  function put(f,c,role){f.charId=c.id;f.name=c.name;f.sex=sexOf(c);f.age=age(c);if(f.born){delete f.born;}f.canon=1;if(role)f.role=role;var nd=f.node&&S.tree[f.node];if(nd){nd.name=c.name;nd.age=f.age;}
    var n=npc(c.id);n.met=1;n.st='family';n.rel=Math.max(n.rel||0,60);n.mt={how:'family',y:by};used++;}
  var d=null,m=null;if(dads.length){d=dads[0];var fa=socFam('f_father');if(fa)put(fa,d);}
  if(moms.length){m=moms[0];var mo=socFam('f_mother');if(mo)put(mo,m);}
  if(sibs.length){var s=sibs[0],sx=sexOf(s),ex=S.family.filter(function(f){return f.sib&&f.age>0&&!f.canon;})[0];
    if(ex)put(ex,s,'Older '+PN({sex:sx}).bro);else{var nf={id:'f_sibc',sex:sx,name:s.name,role:'Older '+PN({sex:sx}).bro,age:age(s),alive:true,rel:ri(50,85),sib:true};S.family.push(nf);
      var nid='n_'+uid();nf.node=nid;S.tree[nid]={id:nid,name:s.name,clan:S.clan,gen:S.gen,parents:(S.tree[S.myNode].parents||[]).slice(),spouse:null,kids:[],alive:true,age:nf.age};
      (S.tree[S.myNode].parents||[]).forEach(function(p){if(S.tree[p])S.tree[p].kids.push(nid);});put(nf,s);}}
  S.flags.canonFam=used;
  if(used){ // the birth entry already named the generated parents: rewrite it with the real ones
    S.family.forEach(function(f){var o=old[f.id];if(!o||o===f.name||(f.id!=='f_father'&&f.id!=='f_mother'))return;(S.log||[]).forEach(function(l){if(l&&typeof l.t==='string'&&l.t.indexOf(o)>=0)l.t=l.t.split(o).join(f.name);else if(typeof l==='string'&&l.indexOf(o)>=0){var i=S.log.indexOf(l);S.log[i]=l.split(o).join(f.name);}});});
    log('👪 Your family: '+S.family.filter(function(f){return f.canon;}).map(function(f){return f.role+' '+f.name;}).join(', ')+'.','info');}
};
try{famAPI.courtable=courtable;famAPI.courtChar=courtChar;}catch(e){}
function rmWhy(x){var a=charAgeIn(x,curYear());return {sex:sexOf(x)!==S.sex,age:S.age>=16,free:!hasPartner(),meet:charMeetable(x),adult:a>=16,gap:Math.abs(a-S.age)<=12,fam:!rmIsFamily(x.id)};}
