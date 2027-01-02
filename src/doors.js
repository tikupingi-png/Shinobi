/* ---------- doors.js: who may walk into a story, in one place ----------
   Three questions, asked before every chapter and every frozen event: are you old enough, are you far enough, and what's it got to do with you?
   BOOKS: one word per chapter. 11 = from eleven, 11g = from eleven and a genin, 16c = a chūnin, * = the chapter is an event and has its row in EVENTS.
   EVENTS: any = the age for everybody with a reason, friend = for somebody close to one of the people in it, home = for family, the clan, a pupil, and whoever's reading the book.
   g:1 = nobody goes there without a headband. Too young or too far away means that it happens without you (crisis.js: unseen), and you hear about it in the morning.
   An event without a row belongs to the whole village, children too: the fox, the Crush, Pain, Roof Day, the harbour, the three days.
   tools/check-quest-doors.cjs looks after all of it: a new book or event without a row fails there. */
var DOORS=(function(){
  'use strict';
  var BOOKS={
    a_yotsuki:'5 11g * 10g 10g 10g 10 14g 12g 12g 12',
    fugaku_uchiha:'6 8 8 6 10 6 6 6 10 *',
    gaara_kazekage:'6 6 6 11g * 11 12g * 13g 14g 10',
    hanzo_ame:'6 7 12g 10 12g 12 12 12 12 *',
    hashirama_senju:'5 6 8 * 10 12 12 12 10 10 10',
    hinata_hyuga:'5 6 8 11g 11 11 11 * 12g 12 12',
    hiruzen_sarutobi:'6 10g 12g 12 11 12g 12 * 12g 12 10',
    iruka_umino:'5 6 7 11g 8 8 * 8 12g 12g 9',
    itachi_uchiha:'6 6 6 7 7 9 10 10 7 *',
    itama_senju:'5 6 6 7 * 8 8 11 11 10 10',
    izuna_uchiha:'7 8 10 12 11 11 11 12 12 * 12',
    jiraiya:'10 10 11g 12 12g 12g 12g 13g 13g * 13',
    kabuto_yakushi:'5 6 7 10 11g 12g * 12g 12g 14g 12',
    kakashi_hatake:'6 6 8 12g 12g 14 14g 12g 12g * 12',
    kawarama_senju:'5 5 6 * 7 8 10 11 12 10 10',
    killer_b:'5 9 11g 12g 12g 9 10 10 6 *',
    kisame_hoshigaki:'6 8 10 12g 12g 12g 12g 14g * 14g 12',
    kitsuchi:'6 12g 7 6 6 6 9 9 10 *',
    konan:'11g 11g 12g 12g 12g 12g 13g 13g 13g * 12',
    kurenai_yuhi:'5 7 10 12 11 11 11g 12g * 12 10',
    kushina_uzumaki:'5 6 7 8 11g 12g 12g 11 11 * 8',
    madara_uchiha:'6 7 9 11 12 12 12 12 10 * 12',
    mei_terumi:'5 7 11g 13g 12g 11g 12g * 12g 14g 12',
    might_guy:'6 6 11g 11 10 10 10 * 12 12',
    minato_namikaze:'8 9 11g 12g 12g 12g 11 12g 12 * 11',
    mito_uzumaki:'5 6 8 10 12 * 12 11 10 12 12',
    nagato_uzumaki:'11g 11g 12g 12g 12g 12g 13g 13g 13g * 12',
    naori_uchiha:'7 8 10 10 10 12 * 12 12 12 10',
    naruto_uzumaki:'7 7 8 10 11g 11g 12g 12g 12g * 12',
    neji_hyuga:'6 * 6 8 11g 10 8 12g 12g * 12',
    obito_uchiha:'6 6 8 10 10 10 11 11 11 12 13 12',
    onoki_tsuchikage:'5 6 9 7 7 10 12g * 16c 12 10',
    orochimaru:'6 8 12g 12 10 13g * 14g 14g 16g',
    rin_nohara:'5 5 7 9 9 10g * 11g 11g 12 12',
    rock_lee:'5 6 9 11g 11g * 11g 13g 12g 12g 12',
    sakumo_hatake:'10 7 12g 11 10 10 10 12 * 10 12',
    sasori:'6 6 6 7 12g 10 11 11 * 14g 12',
    sasuke_uchiha:'6 6 7 8 11g 12g 13g 13g 13g 15',
    shikamaru_nara:'5 6 9 11g 11g 12g 12g * 12g 14 12',
    shisui_uchiha:'6 6 7 12g 9 12g 12g 11 11 *',
    temari_kazekage:'6 6 8 11g 12g 12g * 12g 12g 12g 12',
    tobirama_senju:'6 6 11g 12g 12 12g 12g 12 12 *',
    tsunade_senju:'6 6 7 7 12g 9 12 11 13g *',
    yugito_nii:'5 7 11g 12g 9 11g 12g * 12g 12 10'
  };
  /* A book belongs to the village that it's set in. These three are also written for somebody from outside, but only for somebody they know. */
  var ABROAD={minato_namikaze:{age:12},nagato_uzumaki:{age:14,rank:3,road:'canon-jiraiya'},konan:{age:14,rank:3,road:'canon-jiraiya'}};
  var KEY='clan_',SEN=['char_hashirama_senju','char_tobirama_senju','char_kawarama_senju','char_itama_senju'],UCH=['char_madara_uchiha','char_izuna_uchiha','char_naori_uchiha'];
  var EVENTS={
    kawarama:{any:12,home:5,who:SEN,clan:[KEY+'senju',KEY+'uchiha']},
    itama:{any:12,home:5,who:SEN,clan:[KEY+'senju',KEY+'uchiha']},
    riverbank:{any:12,home:5,who:SEN.concat(UCH),clan:[KEY+'senju',KEY+'uchiha']},
    civilwar:{any:14,friend:12,home:5,who:UCH,clan:[KEY+'uchiha']},
    ford:{any:12,home:5,who:SEN.concat(UCH),clan:[KEY+'senju',KEY+'uchiha']},
    pact:{any:12,home:5,who:SEN.concat('char_mito_uzumaki'),clan:[KEY+'senju',KEY+'uzumaki']},
    valley:{any:12,home:6,who:SEN.concat(UCH,'char_mito_uzumaki'),clan:[KEY+'senju',KEY+'uchiha']},
    decoy:{any:12,home:9,g:1,who:['char_tobirama_senju','char_hiruzen_sarutobi','char_danzo_shimura']},
    decoy_kumo:{any:12,home:8,who:['char_third_raikage','char_second_raikage']},
    sannin:{any:12,home:10,g:1,who:['char_tsunade_senju','char_jiraiya','char_orochimaru']},
    sannin_ame:{any:12,home:9,who:['char_hanzo_ame']},
    whitefang:{any:8,home:6},
    redsand:{any:10,home:8},
    keyhole:{any:8,home:6,who:['char_a_yotsuki','char_third_raikage','char_killer_b']},
    quiet:{any:11,home:9},
    kannabi:{any:12,home:9,g:1,who:['char_kakashi_hatake','char_obito_uchiha','char_rin_nohara','char_minato_namikaze']},
    kannabi_iwa:{any:12,home:10,g:1,who:['char_kitsuchi','char_onoki_tsuchikage']},
    leaving:{any:12,home:9,g:1},
    shortway:{any:12,home:8},
    envoy:{any:12,friend:8,home:6},
    procession:{any:12,friend:8,home:6},
    blindside:{any:12,home:10,g:1},
    blank:{any:12,home:9},
    cliff:{any:12,friend:10,home:6},
    massacre:{any:12,friend:8,home:0},
    mill:{any:8,home:6},
    crush_suna:{any:12,home:10,g:1,who:['char_gaara_kazekage','char_temari_kazekage','char_kankuro_kazekage']},
    forest:{any:10,home:8},
    farbank:{any:12,home:11,g:1},
    vigil:{any:12,friend:10,home:6},
    kettle:{any:12,home:8},
    wetpaint:{any:8,home:6},
    rain:{any:13,home:12,g:1},
    bounty:{any:12,home:9,g:1},
    loud:{any:10,home:8,who:['char_onoki_tsuchikage','char_deidara','char_kurotsuchi']},
    twodoors:{any:10,home:8},
    fourth:{any:10,home:8}
  };
  var OPEN=['kyuubi','crush','pain','clay','harbour','threedays'];
  function rank(s){return RANK_IDX[s.rank]||0;}
  function row(key,step){var m=/^(\d+)([gc]?)$/.exec(((BOOKS[key]||'').split(' ')[step-1])||'');return m?{age:+m[1],rank:m[2]==='c'?3:m[2]?2:0}:null;}
  function town(v){return typeof vname==='function'?vname(v).replace(/gakure$/,''):'another village';}
  /* x: what quests.js knows about this life (writtenState). '' = come in */
  function book(d,s,x){
    var key=String(d.arcId||'').replace('canon-',''),r=row(key,d.step),far=x.away&&ABROAD[key],
      kin=(s.family||[]).concat(s.kids||[],s.partner?[s.partner]:[]).some(function(f){return f&&f.alive!==false&&f.charId===d.storyActor;});
    if(x.away&&!far)return 'This story takes place in '+town(d.written.home)+'.';
    if(far&&!kin){
      var road=far.road&&Object.keys(s.quests&&s.quests.resolved||{}).some(function(k){return k.indexOf(far.road+'-')===0;});
      if(!x.has('met')&&!road)return 'This story takes place in '+town(d.written.home)+'. Somebody from outside has to know '+d.storyName+' first.';
      if(s.age<far.age)return 'You’re too young to go that far. From age '+far.age+'.';
      if(rank(s)<(far.rank||2))return far.rank===3?'Only a chūnin may go abroad alone.':'Graduate first.';}
    if(!r)return '';
    var age=kin&&!r.rank?Math.max(5,r.age-3):r.age; // at home one hears things earlier
    if(s.age<age)return 'You’re too young for this. From age '+age+'.';
    if(rank(s)<r.rank)return r.rank===3?'Become a chūnin first.':'Graduate first.';
    return '';}
  /* What comes after an event is for whoever was there. OF: the pack is named differently from the event.
     NEAR: also for somebody who stayed at home and is close to the person it's about. LATE: from this age, g with a headband. */
  var OF={hanzo:'sannin_ame','AFT-SAN-STOVE':'sannin_ame','AFT-CRU-GAARA':'crush_suna'},
    FREE=/^AFT-KIT-/, // the hut and the summer after it belong to the war, not to the night on Larch Hill
    NEAR=/^AFT-(SAN-BREAKFAST|KAN-(STONE|EYE|RIN|SEA)|UCH-(TABLE|SHOES|CHARGES)|CLF-|LEA-(KERB|HATCH)|FAR-|ENV-)/,
    LATE={'AFT-KIT-HUT-LEAF':'12g','AFT-KIT-HUT-CLOUD':'12g','AFT-KIT-ALLY-LEAF':'14g','AFT-KIT-ALLY-CLOUD':'14g','AFT-CLAY-DIVISION':'14g','AFT-KAN-SEA':'10g','AFT-HAR-NIGHT':'10','AFT-HAN-TEA':'12','AFT-HAN-WHO':'12'};
  function after(d,s){
    if(!d.of)return '';
    var l=/^(\d+)(g?)$/.exec(LATE[d.id]||'');
    if(l&&s.age<+l[1])return 'You’re too young for this. From age '+l[1]+'.';
    if(l&&l[2]&&rank(s)<2)return 'Graduate first.';
    if(FREE.test(d.id))return '';
    var id=OF[d.id]||OF[d.of]||d.of,r=s.crisis&&s.crisis.past&&s.crisis.past[id];
    // an heir has the parent's memories in the chronicle, not in the head
    if(r&&!r.out&&!r.old&&r.y-s.by>=4)return '';
    if(NEAR.test(d.id)&&s.age>=8){var c=d.storyActor,n=s.npc&&s.npc[c];
      if(n&&n.rel>=35||(s.family||[]).concat(s.partner?[s.partner]:[]).some(function(f){return f&&f.alive!==false&&f.charId===c;}))return '';}
    return 'This is for people who were there.';}
  /* how close: 'home', 'friend' or 'any' */
  function young(id,s,near){var e=EVENTS[id];if(!e)return false;
    return s.age<(near==='home'?e.home:near==='friend'&&e.friend!=null?e.friend:e.any)||!!e.g&&rank(s)<2;}
  /* what everybody hears about the older events; the others have got their lines in crisis-ways.js */
  var HEARD={
    kawarama:['What they say by the fire','There was a fight in the alders. The grown-ups have stopped talking about it as soon as you came closer. Somebody’s put a bowl back in the cupboard.'],
    itama:['What they say by the fire','It was foggy at the Naka. The people who came back from there haven’t eaten anything. You were sent to bed early.'],
    riverbank:['What they say by the fire','The Senju and the Uchiha have been standing opposite each other at the river. You only know it from the grown-ups, and every one of them tells it differently.'],
    civilwar:['What they say on the road','Something’s happened among the Uchiha. Their gate’s shut, and there’s nobody buying rice. You’ve been told to go round the other way.'],
    ford:['What they say on the road','There’s been fighting at the crossing. The ferry isn’t running. You’ve had to stay at home, and you’ve heard it all through the wall.'],
    pact:['What they say on the road','The Senju have had visitors from the sea, with red hair. There was a lot of cooking. Nobody’s explained to you what it was about.'],
    valley:['What they say at the market','There was thunder in the north for a whole day, and there wasn’t a cloud. Now there are two rivers fewer on the map, or one more. The grown-ups don’t agree.'],
    decoy:['What they say at the gate','A squad’s come home from the border. They were counted at the gate, and then they were counted again. They’ve sent the children home.'],
    decoy_kumo:['What they say in the kitchen','There was a feast in the tower, and then there was a noise. In the morning nobody would tell you what sort. There was a lot of soup left.'],
    sannin:['What they say at the gate','Three of them have come back from the Rain. They’ve got a name now, it’s in all the papers. They don’t look as though they’d wanted one.'],
    sannin_ame:['What they say behind the shutters','You had to stay away from the window all day. It rained. Outside somebody was fighting Hanzō, and they’re still alive, and that’s what everybody’s whispering about.'],
    keyhole:['What they say in the street','The bells have been ringing since noon. It’s about the Raikage. You’ve been told to play indoors.'],
    kannabi:['What they say at the gate','There’s a bridge missing in Grass, and the war’s going to be over sooner because of it. They say so at the market. They say it quite quietly.'],
    kannabi_iwa:['What they say at the gate','A bridge has come down in Grass. There were trains of wagons waiting behind it. At home there’s one bowl of rice fewer a day from now on.'],
    crush_suna:['What they say on the wall','They went off to Konoha with a lot of luggage for an exam, and came back with much less. Nobody in Suna wants to have known anything about it.'],
    loud:['What they say in the street','There was a bang over the mountains, and it was a long way off. The Tsuchikage was standing on his roof, and he’s gone on standing there until it got dark.']};
  return {BOOKS:BOOKS,ABROAD:ABROAD,EVENTS:EVENTS,OPEN:OPEN,HEARD:HEARD,row:row,book:book,young:young,after:after};
})();
window.DOORS=DOORS;
