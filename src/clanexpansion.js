/* 50-clan expansion — insert after no-Boruto filtering, before CLAN/OPEN_NODES are built.
   Existing clan records, IDs, trees and bloodline records are untouched. All new abilities,
   even where a family name comes from the source world, are simulator-original. */
(function(){
  if(!D||D._clanExpansion50)return;
  D._clanExpansion50=1;
  // slug, name, crest, land, map coordinates, color, nature, primary stat,
  // inheritance (false = hidden art), art name, art behavior, support behavior,
  // distinct technique names, support names, clan tradition, rival.
  var rows=[
    ['hagoromo','Hagoromo','羽','fire',[132,124],'#405a81','wind','perception',false,'Feather Echo Arts','confusion','speed',
      'Feather Signal|Echo Feather|Silver Wing|Hundred Echoes|Celestial Feather Court','Wing Listening|Feather Screen|Silent Flight|Skyward Shelter|Unbroken Sky',
      'Their elders keep an archive of wind-borne messages and old territorial oaths. The historical clan is known, but these abilities and traditions are original to Shindai.','senju'],
    ['chikamatsu','Chikamatsu','傀','wind',[38,222],'#877aa0','wind','chakra_control',false,'Puppetcraft','bind','guard',
      'Thread Flick|Dancing Doll|Threefold Marionette|Clockwork Court|Tenfold Marionette Assembly','Fine Thread Control|Puppet Screen|Jointed Sanctuary|Marionette Escort|Guardian Pavilion',
      'A simulator-original family of puppet artisans inspired by the puppetry tradition. Apprentices exchange a carved wooden token at adulthood.','sazanami'],
    ['ishikawa','Ishikawa','岩','earth',[96,36],'#82715b','earth','stamina',false,'Foundation Arts','strike','guard',
      'Stone Palm|Foundation Stomp|Layered Stone Wave|Mountain Gate|Continental Foundation','Earth Brace|Stone Mantle|Stone Bastion|Mountain Citadel|Horizon Fortress',
      'This simulator-original family line honors builders and defenders. Its students restore communal walls before studying advanced forms.','akaiwa'],
    ['kazahana','Kazahana','花','snow',[372,26],'#839fb4','water','intelligence',false,'Frost Court Arts','slow','heal',
      'Snow Step|Frost Spiral|Winter Song|Snowfall Court|White Horizon','Cold Breath|Warm Chakra|Winter Medicine|Snowbound Refuge|Northern Sanctuary',
      'This original shinobi branch of a name from the animated Snow-country story trains in rescue and navigation through winter.','asagiri'],
    ['shirogane','Shirogane','硝','wind',[62,186],'#9fb5b8','earth','chakra_control',true,'Glass Release','strike','guard',
      'Glass Glint|Glass Fan|Prismatic Volley|Sandglass Labyrinth|Crystal Horizon','Polished Shield|Mirror Shelter|Layered Prism|Glass Citadel|Prism Sanctuary',
      'The family traditionally shapes fragile glass into chakra-stabilized art and teaches patience through intricate mosaics.','arahama'],
    ['hoshikawa','Hoshikawa','星','fire',[177,162],'#8a74b2','lightning','chakra_control',true,'Star Thread Release','bind','speed',
      'Star Spark|Constellation Thread|Starlight Crossing|Astral Weave|Celestial Lattice','Starlight Knot|Constellation Mark|Orbit Step|Astral Passage|Starpath',
      'The family memorizes night skies and uses constellations as metaphors for precise chakra coordination.','suzumori'],
    ['kurobane','Kurobane','烏','fire',[146,154],'#45505c','wind','perception',false,'Raven Echo Arts','confusion','speed',
      'Raven Call|Black Feather Mirage|Crow Chorus|Nightwing Echo|Midnight Parliament','Crow Listening|Feather Veil|Blackwing Glide|Nocturnal Shelter|Silent Sky',
      'The clan trains scouts and messengers; new members care for messenger birds until their first route is complete.','hoshikawa'],
    ['amakiri','Amakiri','霞','water',[336,177],'#5f859b','water','genjutsu',true,'Mist Prism Release','confusion','guard',
      'Prism Mist|False Horizon|Dancing Refractions|Mist Prism Court|Ocean of Mirrors','Mist Curtain|Prism Screen|Refraction Shelter|Horizon Ward|Mirage Sanctuary',
      'During fog season the family runs lantern festivals to guide travelers home and values calm observation.','yunagi'],
    ['asagiri','Asagiri','露','water',[352,205],'#83a8ac','water','chakra_control',true,'Dew Release','slow','heal',
      'Dew Bead|Dew Ring|Morning Cascade|Dew Garden|Silver Rainfall','Dew Wash|Luminous Drop|Morning Recovery|Rain Garden|Hundred Drop Sanctuary',
      'Morning rituals revolve around collecting dew and sharing clean water with traveling families.','kazahana'],
    ['tsukishiro','Tsukishiro','月','lightning',[252,55],'#9389b8','lightning','genjutsu',true,'Moon Reflection Release','confusion','guard',
      'Moon Glimmer|Crescent Reflection|Pale Moon Labyrinth|Moonlit Court|Moon Mirror Domain','Crescent Veil|Moon Shield|Silver Refuge|Pale Moon Sanctuary|Lunar Pavilion',
      'The clan maintains reflective gardens and studies the difference between true shapes and projected images.','misora'],
    ['aokawa','Aokawa','青','rain',[104,118],'#4f91a7','water','perception',true,'Ripple Release','slow','heal',
      'Water Ring|Rippling Pulse|Crosscurrent Wave|Ripple Basin|Thousand Ripple Tide','Water Reading|Quiet Basin|Cleansing Current|Ripple Refuge|River Revival',
      'The river family keeps flood markers, teaches waterway safety and welcomes guests during the rainy season.','amakiri'],
    ['tsuchimori','Tsuchimori','粘','earth',[65,58],'#8a7652','earth','chakra_control',true,'Clay Growth Release','bind','guard',
      'Soft Clay Shape|Growing Clay Ring|Clay Grove|Shifting Clay Court|Living Clay Valley','Clay Patch|Layered Clay Ward|Clay Dome|Potter’s Bastion|Earthheart Shelter',
      'The family makes clay sculptures and practices stabilizing them with chakra; its ceramics guild funds communal meals.','kisaragi'],
    ['kaminari','Kaminari','閃','lightning',[269,41],'#c1a354','lightning','speed',false,'Static Weave Arts','shock','speed',
      'Static Flicker|Spark Weave|Lightning Lattice|Storm Loom|Thunder Weave Crown','Grounding Step|Static Mantle|Spark Relay|Thunder Relay|Lightning Accord',
      'The clan maintains weather shrines and tests every apprentice through a collaborative chakra-light display.','takamine'],
    ['akaiwa','Akaiwa','赤','earth',[94,64],'#a05f4b','earth','strength',false,'Ochre Gate Arts','strike','guard',
      'Ochre Palm|Red Stone Sweep|Crimson Ridge|Ochre Mountain|Red Gate Ascendant','Ochre Guard|Red Rampart|Pilgrim’s Wall|Scarlet Citadel|Mountain Refuge',
      'This family prizes craftsmanship, mutual protection and the restoration of stone monuments.','ishikawa'],
    ['suzumori','Suzumori','鈴','fire',[201,194],'#a18966','wind','genjutsu',false,'Bell Grove Arts','confusion','heal',
      'Bell Note|Grove Resonance|Echo Hall|Hundred Bell Choir|Silent Bell Domain','Listening Bell|Calming Tone|Restful Choir|Grove Harmony|Healing Resonance',
      'The family keeps wooden bells in a sacred grove and hosts seasonal music gatherings. Mentors prize attentive listening.','hoshikawa'],
    ['kisaragi','Kisaragi','響','earth',[110,43],'#75668f','earth','intelligence',true,'Resonance Release','shock','guard',
      'Stone Hum|Resonance Ring|Harmonic Break|Echo Mountain|Resonance Sphere','Quiet Frequency|Harmonic Shield|Stillness Field|Echo Bastion|Perfect Harmony',
      'The clan studies harmonics through carved stones and competes in harmless resonance demonstrations.','tsuchimori'],
    ['yunagi','Yunagi','凪','water',[315,150],'#638f86','water','chakra_control',false,'Tide Knot Arts','bind','heal',
      'Tide Knot|Water Loop|Three Current Knot|Ocean Weave|Great Tide Mandala','Calm Current|Water Veil|Tide Medicine|Harbor Refuge|Quiet Sea Restoration',
      'The clan guides travelers between islands and convenes peace talks during the evening calm.','amakiri'],
    ['kurogane','Kurogane','黒','earth',[55,37],'#727880','earth','stamina',true,'Basalt Release','strike','guard',
      'Basalt Pellet|Black Stone Arc|Basalt Spire|Obsidian Ridge|Basalt Dominion','Stone Skin|Basalt Shield|Dense Mantle|Black Rock Keep|Basalt Refuge',
      'The family makes durable black stone ornaments; apprentices learn through repair and endurance tests.','akaiwa'],
    ['sazanami','Sazanami','漣','wind',[76,204],'#9dae83','wind','speed',false,'Wind Ripple Arts','slow','speed',
      'Sand Breeze|Air Ripple|Crosswind Ring|Wind Ripple Court|Endless Breeze','Sand Step|Breeze Runner|Quiet Gale|Dune Passage|Windborne Caravan',
      'The family escorts travelers between desert settlements and rewards teamwork over individual notoriety.','chikamatsu'],
    ['takamine','Takamine','峰','lightning',[286,49],'#8d9cb8','lightning','stamina',false,'Peak Ward Arts','strike','guard',
      'Peak Palm|Mountain Pulse|Summit Form|Thunder Ridge|Mountain Crown','Summit Breath|Cloud Guard|Peak Bastion|Mountain Shelter|Sky Fortress',
      'The family maintains highland waystations and regards providing shelter as a rite of leadership.','kaminari'],
    ['misora','Misora','空','lightning',[247,32],'#6b9fbb','lightning','perception',true,'Aurora Release','confusion','speed',
      'Aurora Spark|Ribbon of Light|Aurora Dance|Polar Lattice|Radiant Sky Domain','Color Veil|Sky Ribbon|Northlight Step|Aurora Refuge|Celestial Crossing',
      'The family uses colorful chakra displays for festivals and guides climbers on clear nights.','tsukishiro'],
    ['hanamori','Hanamori','花','fire',[184,227],'#87a36b','water','chakra_control',false,'Garden Medicine','slow','heal',
      'Petal Pulse|Garden Spiral|Verdant Rhythm|Blossom Court|Spring Garden','Seed Care|Petal Recovery|Garden Clinic|Blossom Sanctuary|Evergreen Revival',
      'The clan maintains a medicinal garden where apprentices care for neighbors and preserve written remedies.','rindo'],
    ['rindo','Rindō','竜','fire',[210,181],'#8d739e','earth','intelligence',false,'Petal Seal Arts','bind','guard',
      'Petal Rune|Folded Seal|Four Petal Circle|Gentian Mandala|Blooming Seal Court','Paper Charm|Petal Shield|Circle Ward|Blooming Barrier|Gentian Sanctuary',
      'The family records promises using flower-shaped seals and mediates disputes at a communal hall.','hanamori'],
    ['arahama','Arahama','浜','wind',[91,224],'#bd9261','wind','willpower',false,'Oasis Seal Arts','bind','heal',
      'Oasis Mark|Dune Seal|Mirage Circle|Desert Accord|Oasis Mandala','Water Promise|Traveler’s Mark|Oasis Recovery|Caravan Shelter|Living Oasis',
      'The family safeguards shared wells, honors guests and celebrates apprentices who restore travel routes.','shirogane']
  ];
  var regions={fire:'village_konoha',water:'village_kiri',earth:'village_iwa',wind:'village_suna',lightning:'village_kumo',snow:'village_yuki_country',rain:'village_ame'};
  var ranks='DCBAS',levels=[1,15,30,50,80],sp=[1,2,4,7,12],power=[42,112,290,740,1300],cost=[6,23,58,125,275],cd=[0,1,2,3,5];
  var status={confusion:'confused',bind:'bound',slow:'slowed',shock:'paralysed'};
  var villageNames={fire:'Land of Fire',water:'Land of Water',earth:'Land of Earth',wind:'Land of Wind',lightning:'Land of Lightning',snow:'Land of Snow',rain:'Land of Rain'};
  var counts=D.meta&&D.meta.counts;
  var ids=[];
  rows.forEach(function(r){
    var slug=r[0],id='clan_'+slug,name=r[1],kg=r[8]?'kg_exp_'+slug:null,art=r[9],stat=r[7],rival='clan_'+r[15],nat=r[6],v=regions[r[3]],branches={},nodes=[],ev=[];
    if(D.clans.some(function(c){return c.id===id;}))return;
    if(kg){
      D.kgs[kg]={name:art,jp:'',type:'release',cls:'simulator-original',clans:[id],desc:r[14]+' '+art+' is a fictional hereditary chakra expression unique to this family, created for Shindai.',stages:[
        {name:'First Expression',th:0,fx:['Can study the clan’s '+art+' tree.']},
        {name:'Controlled Expression',th:25,fx:['Improved mastery of the hereditary art.']},
        {name:'Refined Expression',th:55,fx:['Advanced hereditary arts become more reliable.']},
        {name:'Complete Expression',th:90,fx:['Complete bloodline mastery.']}
      ]};
    }
    function makeBranch(branch,label,names,kind,isBlood){
      branches[branch]=label;
      names.split('|').forEach(function(n,i){
        var rank=ranks.charAt(i),tid='tq_exp_'+slug+'_'+branch+'_'+rank.toLowerCase(),nid='st_exp_'+slug+'_'+branch+'_'+rank.toLowerCase(),type=isBlood?'kekkei_genkai':(kind==='confusion'?'genjutsu':'ninjutsu'),cat='off',fx=[],scale=kind==='confusion'?'genjutsu':'ninjutsu',prev=i?['st_exp_'+slug+'_'+branch+'_'+ranks.charAt(i-1).toLowerCase()]:[],p=power[i];
        if(kind==='guard'){cat='def';p=0;fx.push({k:'s',v:Math.round(power[i]*1.15),t:3+(i>=3?1:0)});}
        else if(kind==='heal'){cat='hea';p=0;fx.push({k:'h',v:[10,16,24,34,48][i]});}
        else if(kind==='speed'){cat='buf';p=0;fx.push({k:'b',st:'speed',v:[9,13,19,26,34][i],t:4});if(i>=3)fx.push({k:'b',st:'perception',v:[0,0,0,10,14][i],t:3});}
        else {
          if(status[kind])p=Math.round(p*0.82);
          fx.push({k:'d',p:p,s:scale});
          if(status[kind])fx.push({k:'t',s:status[kind],c:[.22,.32,.43,.55,.68][i],t:i>=3?3:2});
        }
        var effect=cat==='off'?(p+' base power'+(status[kind]?' with a chance of '+status[kind]:''))
          :cat==='def'?(fx[0].v+' protection') :cat==='hea'?(fx[0].v+'% recovery'):(fx[0].v+' speed bonus');
        D.techs[tid]={n:n,r:rank,t:type,na:null,c:cost[i],cd:cd[i],e:fx,p:p,g:cat,cl:'simulator-original',o:0,x:1,d:n+' · '+effect+'. '+name+' clan '+(isBlood?'bloodline':'hidden art')+' technique.'};
        nodes.push({id:nid,type:'technique',name:n,rank:rank,branch:branch,technique_ids:[tid],requires:prev,requirements:Object.assign({min_level:levels[i],min_stats:{},kekkei_genkai:isBlood?[kg]:[]},isBlood?{}:{clan:id}),sp_cost:sp[i]});
      });
    }
    makeBranch('exp_'+slug+'_art',art,r[12],r[10],!!kg);
    makeBranch('exp_'+slug+'_support',name+' · Support Tradition',r[13],r[11],false);
    branches.passive='Passives';
    nodes.push({id:'st_exp_'+slug+'_passive_1',type:'passive',name:name+' Discipline',rank:'D',branch:'passive',requirements:{min_level:1,min_stats:{},clan:id},sp_cost:1,effects:[{kind:'stat',stat:stat,value:3}]});
    nodes.push({id:'st_exp_'+slug+'_passive_2',type:'passive',name:name+' Pillar',rank:'A',branch:'passive',requires:['st_exp_'+slug+'_passive_1',nodes[7].id],requirements:{min_level:50,min_stats:{},clan:id},sp_cost:7,effects:[{kind:'stat',stat:stat,value:5}]});
    function stats(a,b){var x={};x[a]=b;return x;}
    function rel(a,b){var x={};x[a]=b;return x;}
    ev.push({id:'ev_exp_'+slug+'_apprentice',name:'The '+name+' apprenticeship',type:'clan_tradition',trigger:{age_min:5,age_max:20,conditions:[]},once:true,desc:r[14]+' A mentor invites you to take part in the next family gathering. What do you choose?',choices:[
      {text:'Study '+art,fx:{stats:stats(stat,3),relations:rel(id,8),xp:90},out:'You practice alongside your mentor and earn their trust.'},
      {text:'Help prepare the gathering',fx:{stats:{happiness:6,willpower:2},relations:rel(id,12),xp:65},out:'You make the gathering welcoming to the younger members.'},
      {text:'Spend the day on your own research',fx:{stats:{intelligence:3},relations:rel(id,-2),xp:120},out:'You learn a useful lesson at your own pace.'}
    ]});
    ev.push({id:'ev_exp_'+slug+'_guest',name:'A guest under the crest',type:'clan_diplomacy',trigger:{age_min:12,conditions:[]},once:true,desc:'A visitor from '+r[15].charAt(0).toUpperCase()+r[15].slice(1)+' asks the '+name+' clan for help. The elders debate whether an exchange of knowledge or a promise of mutual support serves the clan better.',choices:[
      {text:'Offer a peaceful knowledge exchange',fx:{relations:rel(rival,12),stats:{intelligence:2},xp:140},out:'The visitor leaves with a better understanding of your traditions.'},
      {text:'Negotiate a formal friendship',fx:{relations:rel(rival,18),stats:{reputation:2},xp:100},out:'You propose a shared future, and the visitor listens.'},
      {text:'Protect the family’s private teachings',fx:{relations:rel(id,10),stats:{willpower:2},xp:80},out:'You protect the family archives while welcoming the visitor politely.'}
    ]});
    if(kg)ev.push({id:'ev_exp_'+slug+'_bloodline',name:'A first glimpse of '+art,type:'bloodline',trigger:{age_min:5,age_max:18,conditions:[kg+'_not_awakened']},once:true,desc:'During a quiet exercise, you notice an unfamiliar pattern in your chakra. A family mentor invites you to explore it at your own pace.',choices:[
      {text:'Practice with your mentor',fx:{kg_roll:(function(){var x={};x[kg]='roll';return x;})(),stats:stats(stat,3),xp:100},out:'You explore your hereditary potential.'},
      {text:'Focus on ordinary training for now',fx:{stats:{willpower:3},relations:rel(id,4),xp:90},out:'You decide that skill matters no matter which powers you inherit.'}
    ]});
    var mods={stamina:2,willpower:3};mods[stat]=(mods[stat]||0)+7;
    var natures={fire:.1,water:.1,earth:.1,wind:.1,lightning:.1};natures[nat]=.74;
    var prog={};ranks.split('').forEach(function(a,i){prog[a]={title:[name+' Apprentice',name+' Journeyman',name+' Specialist',name+' Warden',name+' Grandmaster'][i],summary:[r[13].split('|')[0],r[12].split('|')[1],r[13].split('|')[2],r[12].split('|')[3],r[12].split('|')[4]][i],standing:['Clan child','Clan regular','Clan elite','Clan pillar','Clan legend'][i],level:levels[i]};});
    var clan={id:id,name:name,jp:r[2],cls:'simulator-original',summary:(kg?'Hereditary art: ':'Hidden art: ')+art+'. '+r[14],history:r[14],villages:[{id:v,primary:true,note:'Original Shindai clan associated with '+villageNames[r[3]]+'.'}],mods:mods,natures:natures,talents:[{name:name+' Aptitude',chance:.55,effect:'Natural talent in '+stat.replace(/_/g,' ')+'.'},{name:'Clan Companion',chance:.35,effect:'A mentor shares the family traditions.'}],kg:kg?[kg]:[],awakening:kg?[{kg_id:kg,conditions:['Born into '+name],rarity_tier:'common',chance_lifetime:.82,chance_per_trigger:.24,modifiers:[{factor:'purity >= 80',multiplier:1.12}]}]:[],prog:prog,branches:branches,nodes:nodes,events:ev,rival:{clan:rival,origin:'A long-standing disagreement about clan traditions (simulator-original).',intensity:25,events:[]},fam:{kids:[1,3],p_both:.62,p_one:.45,elig:kg?{key:slug+'_gene',both:.95,one:.68}:null,gifts:[],traits:[{trait:'disciplined',chance:.3},{trait:'hard_worker',chance:.2}],house:null,gold:null,rinn:null,surname:name},map:{nat:r[3],seed:r[4],glyph:r[2],color:r[5],owner:slug}};
    D.clans.push(clan);ids.push(id);
  });
  window.CLAN_EXPANSION_IDS=ids;
  if(counts){counts.clans=D.clans.length;counts.kg=Object.keys(D.kgs).length;counts.techniques=Object.keys(D.techs).length;}
})();
