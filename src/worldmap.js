/* ---------- v0.3.1 world map + Kage powers: territories, terrain, villages, who fights whom; relations with every village (envoys, alliances,
   wars you start, peace with reparations or territory, betrayal, helping allies); forces you send to each front (Genin/Chūnin/Jōnin/ANBU,
   clans, named powerhouses); promotions. Shinobi at a front stay there for the year. Canon World Wars stay in wars.js / warfoes.js;
   these are the non-canon wars and the map that shows both. State: S.world (created lazily; old saves are fine). ---------- */
var WR=[ // regions on a 400x250 painted map (north up), laid out like the shinobi world: id, name, land, default owner, terrain, polygon, label xy
 ['earth_e','Western Earth','Earth','village_iwa','mountain','0,0 55,0 60,50 50,100 0,106',[28,50]],
 ['iwa','Iwagakure','Earth','village_iwa','mountain','55,0 125,0 128,46 120,54 112,86 86,96 50,100 60,50',[92,30]],
 ['kusa','Kusagakure','Grass','village_kusa','plains','86,96 112,86 124,88 122,102 100,104',[106,95]],
 ['ame','Amegakure','Rain','village_ame','rain','86,96 100,104 122,102 120,128 104,140 95,130 82,112',[103,118]],
 ['taki','Takigakure','Waterfall','village_taki','forest','120,54 128,46 147,50 148,90 124,88 112,86',[133,70]],
 ['wind_e','Rōran Desert','Wind','village_suna','desert','0,106 50,100 60,160 40,250 0,250',[25,180]],
 ['suna','Sunagakure','Wind','village_suna','desert','50,100 86,96 82,112 95,130 104,140 108,250 40,250 60,160',[80,200]],
 ['rivers','Land of Rivers','Rivers','none','forest','104,140 120,128 145,140 148,172 150,200 155,214 140,232 122,250 108,250',[128,180]],
 ['oto','Rice Fields (Oto)','Rice','village_oto','plains','147,50 150,30 180,20 195,40 196,70 186,92 162,92 148,90',[170,50]],
 ['fire_n','Northern Fire','Fire','village_konoha','forest','124,88 148,90 162,92 186,92 196,100 210,104 200,122 165,118 158,118 140,112 122,102',[166,104]],
 ['fire_w','Western Fire','Fire','village_konoha','forest','122,102 140,112 158,118 160,160 148,172 145,140 120,128',[146,136]],
 ['konoha','Konohagakure','Fire','village_konoha','forest','158,118 165,118 200,122 210,104 232,118 240,132 228,160 220,190 175,190 160,160',[196,150]],
 ['fire_s','Southern Fire','Fire','village_konoha','plains','160,160 175,190 220,190 212,215 205,250 178,250 172,222 155,214 150,200 148,172',[186,212]],
 ['frost','Land of Frost','Frost','none','snow','195,40 215,50 228,62 222,80 205,86 196,70',[210,64]],
 ['hotspr','Land of Hot Springs','Hot Springs','none','plains','186,92 196,70 205,86 222,80 235,90 248,104 245,118 232,118 210,104 196,100',[225,100]],
 ['light_s','Southern Lightning','Lightning','village_kumo','forest','195,40 200,15 240,8 260,30 255,70 228,62 215,50',[228,36]],
 ['kumo','Kumogakure','Lightning','village_kumo','mountain','240,8 250,0 335,0 330,30 305,60 280,72 255,70 260,30',[294,28]],
 ['snow','Land of Snow','Snow','village_yuki_country','snow','352,10 392,6 396,40 372,50 350,34',[373,28]],
 ['uzu','Uzushiogakure','Whirlpool','village_uzushio','sea','250,140 262,135 269,147 257,157 246,150',[258,146]],
 ['kiri','Kirigakure','Water','village_kiri','sea','305,130 330,121 350,133 353,160 336,176 312,169 301,150',[328,140]],
 ['water_s','Southern Water Isles','Water','village_kiri','sea','322,192 344,186 360,190 366,206 346,216 326,208',[344,202]]];
var WR_ISLES=['268,112 282,106 290,116 280,124 268,122','286,178 300,172 306,186 294,194 284,188','360,110 372,104 378,118 366,124','368,150 380,146 384,160 372,166','276,206 290,204 292,218 278,220','372,224 388,220 392,236 378,240','340,82 356,76 364,90 348,96','392,60 400,56 400,96 392,100 386,80'];
var WR_CAP={village_konoha:[176,136],village_suna:[92,160],village_kiri:[312,152],village_iwa:[96,52],village_kumo:[278,52],village_ame:[103,122],village_oto:[170,78],village_taki:[134,62],village_kusa:[106,98],village_uzushio:[257,147],village_yuki_country:[372,30]};
var WR_COL={village_konoha:'#e2402c',village_suna:'#e6d29c',village_kiri:'#6fb4e3',village_iwa:'#a0693a',village_kumo:'#a8a8a8',village_ame:'#7f8ca3',village_oto:'#9a6cc8',village_taki:'#4fb3a3',village_kusa:'#7cc46a',village_uzushio:'#f08a4b',village_yuki_country:'#eef3f7',none:'#d8cdb4'};
// flat map style (v0.5.40): unowned lands keep their own colour, big kanji land names
var WR_PROV=[["earth_e","Kannabi","24.3,70.8 0,70.4 0,106 41.7,101",[16,86]],["earth_e","Ishigami","25.3,32.5 34.4,0 0,0 0,34",[15,16]],["earth_e","Iwazaki","41.6,48.2 24.3,70.8 41.7,101 50,100 60,50 59.8,47.8",[43,85]],["earth_e","Tsuchiyama","24.3,70.8 41.6,48.2 25.3,32.5 0,34 0,70.4",[17,59]],["earth_e","Kōgen","25.3,32.5 41.6,48.2 59.8,47.8 55,0 34.4,0",[43,16]],["iwa","Sekiryū","77.4,57.1 75,54.6 59.5,52.7 50,100 85.9,96",[68,77]],["iwa","Ōmine","92.3,27.9 75,54.6 77.4,57.1 118,62 120,54 128,46 127.3,35.5",[106,41]],["iwa","Kurogane","92.3,27.9 127.3,35.5 125,0 83.2,0",[107,14]],["iwa","Kannabi","75,54.6 92.3,27.9 83.2,0 55,0 60,50 59.5,52.7",[72,14]],["iwa","Ishigami","77.4,57.1 85.9,96 112,86 118,62",[98,74]],["kusa","Kusagakure","86,96 100,104 122,102 124,88 112,86",[110,92]],["ame","Amegakure","86,96 82,112 95,130 104,140 120,128 122,102 100,104",[104,120]],["taki","Takigakure","120,54 112,86 124,88 148,90 147,50 128,46",[132,70]],["wind_e","Rōran","50.2,204.2 51.2,199.8 19.5,172.3 0,174.7 0,217.9",[18,187]],["wind_e","Sabaku","19.5,172.3 35.2,143.6 0,119.4 0,174.7",[14,158]],["wind_e","Kazamatsu","35.2,143.6 19.5,172.3 51.2,199.8 60,160 56.5,139",[41,166]],["wind_e","Suna-no-Hara","0,217.9 0,250 40,250 50.2,204.2",[22,234]],["wind_e","Hirugaō","35.2,143.6 56.5,139 50,100 0,106 0,119.4",[35,129]],["suna","Shakunetsu","77.8,213.3 50.7,201.7 40,250 79.6,250",[61,232]],["suna","Tenbin Oasis","77.8,213.3 79.6,250 108,250 106.2,199.9",[93,232]],["suna","Kaze-no-Mon","92.2,126.2 82,112 86,96 50,100 56.6,139.6",[70,119]],["suna","Rōran","56.6,139.6 60,160 58.3,167.7 105.2,172.5 104,140 95,130 92.2,126.2",[81,150]],["suna","Sabaku","77.8,213.3 106.2,199.9 105.2,172.5 58.3,167.7 50.7,201.7",[80,186]],["rivers","Kawabe","122.8,214.7 106.8,216 108,250 122,250 140.3,231.6",[119,241]],["rivers","Nagare","122.8,214.7 136.2,191.3 105.2,173.4 106.8,216",[118,203]],["rivers","Hashi","105,167 105.2,173.4 136.2,191.3 149.2,188.3 146,151.2",[126,170]],["rivers","Sawatari","136.2,191.3 122.8,214.7 140.3,231.6 155,214 150,200 149.2,188.3",[140,207]],["rivers","Kawaguchi","146,151.2 145,140 120,128 104,140 105,167",[125,146]],["oto","Inaho","169.7,58.7 147.4,65 148,90 162,92 186,92 194.8,72.7",[169,81]],["oto","Tanbo","169.7,58.7 175.1,21.6 150,30 147,50 147.4,65",[160,40]],["oto","Yuyake","169.7,58.7 194.8,72.7 196,70 195,40 180,20 175.1,21.6",[183,49]],["fire_n","Hinokuni Plains","167.1,92 162,92 148,90 124,88 122,102 140,112 158,118 163.2,118",[148,107]],["fire_n","Tanzaku","163.2,118 200,122 210,104 196,100 186,92 167.1,92",[185,111]],["fire_w","Otafuku","122,102 120,128 145,140 148,172 160,160 158,118 140,112",[146,134]],["konoha","Shukuba","195.3,153 159.8,155.5 160,160 175,190 195.6,190",[181,175]],["konoha","Kikyō Pass","195.3,153 198.8,149.9 199.8,141.9 191,121 165,118 158,118 159.8,155.5",[177,131]],["konoha","Akagi","199.8,141.9 234.4,122.2 232,118 210,104 200,122 191,121",[206,132]],["konoha","Hōzuki Woods","198.8,149.9 195.3,153 195.6,190 220,190 227.6,161.6",[210,176]],["konoha","Nakano","199.8,141.9 198.8,149.9 227.6,161.6 240,132 234.4,122.2",[223,137]],["fire_s","Ōkami Hills","174.6,189.2 160,160 148,172 150.3,200.8",[159,181]],["fire_s","Sōen","186.4,215 184.6,190 175,190 174.6,189.2 150.3,200.8 155,214 172,222 172.7,225.1",[169,207]],["fire_s","Minamo","186.4,215 210.5,222.3 212,215 220,190 184.6,190",[201,202]],["fire_s","Kurenai Vale","186.4,215 172.7,225.1 178,250 205,250 210.5,222.3",[191,238]],["frost","Land of Frost","195,40 196,70 205,86 222,80 228,62 215,50",[211,66]],["hotspr","Yugakure","224.6,82 222,80 205,86 196,70 186,92 196,100 210,104 212.7,105.7",[204,89]],["hotspr","Onsen Valley","212.7,105.7 232,118 245,118 248,104 235,90 224.6,82",[229,97]],["light_s","Raiun","229.2,37.2 227.5,10.2 200,15 195,40 215,50 216.3,51.2",[213,26]],["light_s","Kaminari Gorge","229.2,37.2 258,45.7 260,30 240,8 227.5,10.2",[240,20]],["light_s","Ikazuchi","229.2,37.2 216.3,51.2 228,62 255,70 258,45.7",[239,57]],["kumo","Unraikyō","288.7,47.4 257.8,47.4 255,70 280,72 300.2,62.3",[276,55]],["kumo","Hakuun","289.5,19.3 291.5,16.6 292.1,0 250,0 240,8 256.6,26.2",[268,12]],["kumo","Shiden","291.5,16.6 289.5,19.3 288.7,47.4 300.2,62.3 305,60 327.8,32.7",[305,40]],["kumo","Inazuma","288.7,47.4 289.5,19.3 256.6,26.2 260,30 257.8,47.4",[274,39]],["kumo","Raiun","291.5,16.6 327.8,32.7 330,30 335,0 292.1,0",[313,8]],["snow","Yukimi","379,7.3 352,10 350,34 365.1,45",[362,22]],["snow","Shirayuki","365.1,45 372,50 396,40 392,6 379,7.3",[384,24]],["uzu","Uzushiogakure","250,140 246,150 257,157 269,147 262,135",[258,144]],["kiri","Kirishima","340.3,127.2 330,121 305,130 301,150 312,169 315.6,170.1",[318,140]],["kiri","Mizuumi","315.6,170.1 336,176 353,160 350,133 340.3,127.2",[340,146]],["water_s","Uminari","322,192 326,208 346,216 366,206 360,190 344,186",[344,199]]];
var WR_FREE={Rivers:'#a9d8ec',Frost:'#f4f4f4','Hot Springs':'#f6c7a6',Whirlpool:'#8a8078'};
var WR_LAND=[['Land of Earth',40,30,9,'土'],['Land of Wind',40,214,9,'風'],['Land of Fire',196,176,10,'火'],['Land of Lightning',312,30,9,'雷'],['Land of Water',372,170,8,'水'],['Rivers',127,206,6,'川'],['Frost',210,72,5.5,'霜'],['Hot Springs',226,104,5.5,'湯'],['Whirlpools',258,170,5.5,'渦'],['Sound',172,58,5.5,'音'],['Waterfall',134,74,5,'滝']];
// octagon nature emblems: Lightning yellow, Wind green, Fire red, Water blue, Earth brown (original SVG)
var NAT_EMB={lightning:['雷','#fff36a','#e7b400'],wind:['風','#b9f08a','#3fa33a'],fire:['火','#ffb08a','#e2331f'],water:['水','#9fd8ff','#2a78d0'],earth:['土','#e0b07a','#8a5426']};
function natEmblem(k,sz){var e=NAT_EMB[k];if(!e)return '';sz=sz||18;var id='ne'+k;
  return '<svg class="nat-emb" width="'+sz+'" height="'+sz+'" viewBox="0 0 40 40" aria-label="'+k+'"><defs><radialGradient id="'+id+'" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="'+e[1]+'"/><stop offset="1" stop-color="'+e[2]+'"/></radialGradient></defs><polygon points="12,2 28,2 38,12 38,28 28,38 12,38 2,28 2,12" fill="url(#'+id+')" stroke="#111" stroke-width="3" stroke-linejoin="round"/><text x="20" y="27.5" font-size="20" font-weight="900" text-anchor="middle" fill="#111" font-family="serif">'+e[0]+'</text></svg>';}
function mtLabel(k){var n=mtName(k);return NAT_EMB[k]?natEmblem(k,16)+' '+esc(n.replace(/^\S+ /,'')):esc(n);}
var WR_TER={forest:'🌲',mountain:'⛰️',desert:'🏜️',sea:'🌊',plains:'🌾',snow:'❄️',rain:'🌧️'};
var VSTR={village_konoha:100,village_suna:80,village_kiri:85,village_iwa:95,village_kumo:95,village_ame:45,village_oto:30,village_taki:25,village_kusa:25,village_yuki_country:20,village_uzushio:40};
var WD_W={genin:1,chunin:2.5,jonin:6,anbu:8};
var WD_RANK={genin:'Genin',chunin:'Chūnin',jonin:'Jōnin',anbu:'ANBU'};
function wdVillages(){return Object.keys(VSTR).filter(function(v){return v!==S.village&&!(v==='village_uzushio'&&uzFallen());});}
function wdEnsure(){if(!S)return null;var w=S.world;
  if(!w||w.v!==1){w=S.world={v:1,own:{},rel:{},ally:{},wars:[],warn:{},ap:3,apY:curYear(),log:[]};WR.forEach(function(r){w.own[r[0]]=r[3];});
    Object.keys(VSTR).forEach(function(v){w.rel[v]=v===S.village?100:ri(-25,25);});var str=VSTR[S.village]||30;w.forces=wdArmy(str);}
  WR.forEach(function(r){if(!(r[0] in w.own))w.own[r[0]]=r[3];});
  if(w.apY!==curYear()){w.apY=curYear();w.ap=3;}
  if(uzFallen()&&w.own.uzu==='village_uzushio')w.own.uzu='none';
  return w;}
function wdRel(v){return wdEnsure().rel[v]||0;}
function wdAtWar(v){return wdEnsure().wars.filter(function(x){return x.fronts[v]&&!x.fronts[v].done;})[0]||null;}
function wdStatus(v){var w=wdEnsure(),c=w.conq&&w.conq[v];if(c&&c.by===S.village)return [c.how==='annex'?'Annexed':c.how==='vassal'?'Vassal':'Occupied','ok'];if(wdAtWar(v))return ['At war','no'];if(w.ally[v])return ['Ally','ok'];var r=w.rel[v]||0;return r<=-50?['Hostile','no']:r<=-15?['Tense','d']:r>=40?['Friendly','ok']:['Neutral',''];}
function wdIsKage(){return !!(S&&S.alive&&S.rank==='kage');}
function wdRegionsOf(v){var w=wdEnsure();return WR.filter(function(r){return w.own[r[0]]===v;});}
function wdArmy(str){return {genin:Math.round(str*2),chunin:Math.round(str*1.2),jonin:Math.round(str*0.5),anbu:Math.round(str*0.15)};}
function wdStr(v){return (VSTR[v]||20)*(0.7+0.15*wdRegionsOf(v).length);}
function wdNb(a,b){ // a region of b that borders a's land (share a vertex roughly) for territory deals
  var w=wdEnsure(),ra=wdRegionsOf(a),rb=wdRegionsOf(b);function pts(r){return r[5].split(' ').map(function(p){return p.split(',').map(Number);});}
  var best=null,bd=1e9;rb.forEach(function(r){if(WR_CAP[b]&&r[0]===({village_konoha:'konoha',village_suna:'suna',village_kiri:'kiri',village_iwa:'iwa',village_kumo:'kumo',village_ame:'ame',village_oto:'oto',village_taki:'taki',village_kusa:'kusa',village_uzushio:'uzu',village_yuki_country:'snow'})[b])return;
    ra.forEach(function(q){var d=Math.hypot(r[6][0]-q[6][0],r[6][1]-q[6][1]);if(d<bd){bd=d;best=r;}});});return best;}
function wdLog(t,c){var w=wdEnsure();w.log.push({y:curYear(),t:t});if(w.log.length>40)w.log.shift();log(t,c);}
/* ----- canon wars on the map ----- */
function wdCanonWar(){try{var x=window.SLWars&&SLWars.at?SLWars.at(curYear()):null;if(!x)return null;var foes=(typeof WF_WARS!=='undefined'&&WF_WARS[x.id])||[];return {n:x.n,a:S.village==='village_konoha'?'village_konoha':S.village,foes:foes.filter(function(v){return v!==S.village;})};}catch(e){return null;}}
/* ----- the map ----- */
function wdMapSVG(sel){
  var w=wdEnsure(),h='<svg class="wd-map" viewBox="0 0 400 250" role="img" aria-label="World map"><defs>'+
    ''+
    '<filter id="wdpp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .22 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>'+
    '<filter id="wdrg"><feTurbulence type="turbulence" baseFrequency=".06" numOctaves="2" seed="3" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="2.2"/></filter></defs>'+
    '<rect width="400" height="250" fill="#2f74c0"/>';
  h+='<g>';
  WR_ISLES.forEach(function(p){h+='<polygon points="'+p+'" fill="#9fd0f0" stroke="#1a1a1a" stroke-width="1.2" stroke-linejoin="round"/>';});
  WR.forEach(function(r){var o=w.own[r[0]]||'none',col=o==='none'?(WR_FREE[r[2]]||WR_COL.none):(WR_COL[o]||WR_COL.none);
    h+='<polygon data-wr="'+r[0]+'" points="'+r[5]+'" fill="'+col+'" stroke="#1a1a1a" stroke-width="1.3" stroke-linejoin="round"/>';});
  // provinces: each land split into named provinces (owner shading, thin borders); tapping one selects its region
  WR_PROV.forEach(function(q,i){h+='<polygon data-wr="'+q[0]+'" data-pv="'+i+'" points="'+q[2]+'" fill="'+(i%2?'#000':'#fff')+'" fill-opacity="'+(i%3?.07:.13)+'" stroke="#111" stroke-opacity=".45" stroke-width=".45" stroke-dasharray="1.6 1" stroke-linejoin="round"/>';});
  WR.forEach(function(r){h+='<polygon points="'+r[5]+'" fill="none" stroke="#111" stroke-width="1.4" stroke-linejoin="round" pointer-events="none"/>';});
  h+='</g>';
  if(sel)WR_PROV.forEach(function(q,i){if(q[0]!==sel)return;h+='<text x="'+q[3][0]+'" y="'+q[3][1]+'" font-size="4.6" font-weight="700" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="1.3" paint-order="stroke"'+(+WDV.pv===i?' text-decoration="underline"':'')+'>'+esc(q[1])+'</text>';});
  // your territory and the selected region, drawn crisp on top
  WR.forEach(function(r){var o=w.own[r[0]];if(sel===r[0])h+='<polygon points="'+r[5]+'" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="2" stroke-linejoin="round" pointer-events="none"/>';
    else if(o===S.village)h+='<polygon points="'+r[5]+'" fill="none" stroke="#ffd25a" stroke-width=".9" stroke-dasharray="2 2" stroke-linejoin="round" pointer-events="none"/>';});
  WR_LAND.forEach(function(L){var k=L[3]*2.4;h+='<text x="'+L[1]+'" y="'+L[2]+'" font-size="'+k+'" font-weight="900" fill="#111" fill-opacity=".85" text-anchor="middle" font-family="\'Hiragino Mincho ProN\',\'Yu Mincho\',\'Noto Serif CJK JP\',serif">'+L[4]+'</text>'+(L[3]>=8?'<text x="'+L[1]+'" y="'+(L[2]+L[3]*1.1)+'" font-size="'+(L[3]*.6)+'" font-weight="700" fill="#111" fill-opacity=".7" text-anchor="middle">'+esc(L[0])+'</text>':'');});
  // who fights whom: your wars (red), wars between other villages (amber), the Shinobi World War (orange)
  var lines=[];w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)lines.push([x.side||S.village,v,'#e0203a']);});});
  (w.ai||[]).forEach(function(x){lines.push([x.a,x.b,'#f0a020']);});
  var cw=wdCanonWar();if(cw)cw.foes.forEach(function(v){lines.push([cw.a,v,'#ff6a1a']);});
  lines.forEach(function(L){var a=WR_CAP[L[0]],b=WR_CAP[L[1]];if(!a||!b)return;var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-12;
    h+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" stroke="#1d1510" stroke-width="3.6" fill="none" opacity=".45"/><path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" stroke="'+L[2]+'" stroke-width="2" stroke-dasharray="5 3" fill="none"/><text x="'+mx+'" y="'+(my+10)+'" font-size="11" text-anchor="middle">⚔️</text>';});
  Object.keys(WR_CAP).forEach(function(v){var c=WR_CAP[v],V=VILLAGES[v]||{},me=v===S.village;if(v==='village_uzushio'&&uzFallen()){h+='<text x="'+c[0]+'" y="'+(c[1]+4)+'" font-size="10" text-anchor="middle" fill="#6a625c" stroke="#efe3c8" stroke-width="1.2" paint-order="stroke">★</text><text x="'+c[0]+'" y="'+(c[1]-6)+'" font-size="7" font-weight="700" fill="#ddd" text-anchor="middle" stroke="#1d1510" stroke-width="2.4" paint-order="stroke">Uzushio (ruins)</text>';return;}
    h+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+(me?4.2:3)+'" fill="'+(me?'#ffd25a':'#ff8a1a')+'" stroke="#111" stroke-width="1.1"/>'+
      '<text x="'+c[0]+'" y="'+(c[1]-6)+'" font-size="7.5" font-weight="700" fill="#fff" text-anchor="middle" stroke="#1d1510" stroke-width="2.4" paint-order="stroke">'+esc(V.s||'')+'</text>';});
  var qm=window.ShinobiLife&&ShinobiLife.quests?ShinobiLife.quests.mapMarkers():{};
  WR.forEach(function(r){var m=qm[r[0]];if(!m)return;var x=r[6][0],y=r[6][1]+8,gold=m.tier==='gold';
    h+='<g class="q-map-marker '+(gold?'q-marker-gold':'q-marker-gray')+'" data-qreg="'+r[0]+'" role="button" aria-label="'+esc(r[1])+' quests"><circle cx="'+x+'" cy="'+y+'" r="8.5" fill="'+(gold?'#ffd25a':'#b8c4d0')+'" stroke="#141016" stroke-width="1.5"/><text x="'+x+'" y="'+(y+3.2)+'" font-size="9" text-anchor="middle">📜</text></g>';});
  return h+'</svg>';}
function wdRegionInfo(id){var w=wdEnsure(),r=WR.filter(function(x){return x[0]===id;})[0];if(!r)return '';var o=w.own[r[0]]||'none',st=o!=='none'&&o!==S.village?wdStatus(o):null;
  var pv=WR_PROV.filter(function(q){return q[0]===id;}),cur=WR_PROV[+WDV.pv];cur=cur&&cur[0]===id?cur:null;
  var qHtml=(window.ShinobiLife&&ShinobiLife.quests)?ShinobiLife.quests.regionQuestsHTML(r[0]):'';
  return '<div class="card"><b>'+(cur&&cur[1]!==r[1]?esc(cur[1])+' Province</b> <span class="muted">in '+esc(r[1])+'</span>':esc(r[1])+'</b>')+' <span class="chip">'+(WR_TER[r[4]]||'')+' '+r[4]+'</span><div class="muted">Land of '+esc(r[2])+' · held by '+(o==='none'?(r[0]==='uzu'?'nobody (ruins)':'no hidden village (independent land)'):esc(vname(o)))+(o===S.village?' (your village)':'')+(r[3]!==o?' · originally '+esc(vname(r[3])):'')+'</div>'+(st?'<div class="muted">Relations: <span class="chip '+st[1]+'">'+st[0]+'</span> '+Math.round(wdRel(o))+'</div>':'')+(pv.length>1?'<div class="muted">Provinces: '+pv.map(function(q){return esc(q[1]);}).join(' · ')+'</div>':'')+qHtml+'</div>';}
function wdTabsHTML(t){var tabs=[['map','🗺️ Map'],['rel','🤝 Villages'],['war','⚔️ Wars']];if(wdIsKage())tabs.push(['forces','🛡️ Forces']);return '<div class="cb-tabs">'+tabs.map(function(x){return '<button class="cb-tab'+(t===x[0]?' on':'')+'" data-wdt="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>';}
var WDV={t:'map',sel:null};
function worldModal(t){if(!HEADLESS&&typeof wsOn==='function'&&wsOn()){if(t==='rel'&&typeof gwClanRelModal==='function'){gwClanRelModal();return;}if(typeof gwOpen==='function'){gwOpen();return;}}wdEnsure();WDV.t=t||WDV.t||'map';modalOn=true;wdDraw();if(window.ShinobiLife&&ShinobiLife.quests&&!ShinobiLife.quests.allQuests().length){ShinobiLife.quests.loadAllForCurrentEra().then(function(){if(modalOn&&WDV.t==='map')wdDraw();});}}
function wdDraw(){
  var w=wdEnsure(),t=WDV.t,h='<h3>🗺️ The shinobi world · Year '+curYear()+'</h3>'+wdTabsHTML(t);
  if(t==='map'){h+=wdMapSVG(WDV.sel)+'<div class="wd-leg">'+Object.keys(WR_COL).filter(function(v){return v!=='none'&&wdRegionsOf(v).length;}).map(function(v){return '<span><i style="background:'+WR_COL[v]+'"></i>'+esc((VILLAGES[v]||{}).s||v)+' '+wdRegionsOf(v).length+'</span>';}).join('')+'<span><i style="background:#ff8a1a;border-radius:50%"></i>hidden village</span><span><i style="background:#e0203a"></i>your wars</span><span><i style="background:#f0a020"></i>other wars</span><span><i style="background:#ff6a1a"></i>World War</span><span><i style="background:#ffd25a;border-radius:50%"></i>Quest (gold)</span><span><i style="background:#b8c4d0;border-radius:50%"></i>Quest (locked)</span></div>'+(WDV.sel?wdRegionInfo(WDV.sel):'<div class="muted">Tap a region for details.</div>');}
  if(t==='rel')h+=wdRelHTML();
  if(t==='war')h+=wdWarHTML();
  if(t==='forces')h+=wdForcesHTML();
  h+='<button class="btn" id="wd-x" style="margin-top:8px">Close</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qreg]'),function(b){b.onclick=function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();WDV.sel=b.getAttribute('data-qreg');WDV.pv=null;wdDraw();};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qopen]'),function(b){b.onclick=function(){var qid=b.getAttribute('data-qopen');if(window.ShinobiLife&&ShinobiLife.quests)ShinobiLife.quests.openQuest(qid);};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wdt]'),function(b){b.onclick=function(){WDV.t=b.getAttribute('data-wdt');wdDraw();};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wr]'),function(b){b.onclick=function(){WDV.sel=b.getAttribute('data-wr');WDV.pv=b.getAttribute('data-pv');wdDraw();};});
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-wd]'),function(b){b.onclick=function(){var p=b.getAttribute('data-wd').split('|');wdAct(p[0],p[1],p[2]);};});
  $('wd-x').onclick=function(){modalOn=false;nextModal();render();};}
/* ----- villages & diplomacy ----- */
function wdRelHTML(){var w=wdEnsure(),K=wdIsKage(),h='<div class="muted" style="margin-bottom:6px">'+(K?'As '+esc((VILLAGES[S.village]||{}).kage||'Kage')+' you shape relations. Kage actions left this year: <b>'+w.ap+'</b>/3 · '+fmt(S.ryo)+' ryō.':'Your village’s relations. Only the Kage can act on them.')+'</div>';
  wdVillages().forEach(function(v){var st=wdStatus(v),r=Math.round(wdRel(v)),V=VILLAGES[v],wr=wdAtWar(v),al=w.ally[v],warn=w.warn[v];
    h+='<div class="card"><div class="row" style="display:flex;justify-content:space-between;align-items:center"><b>'+V.e+' '+esc(V.n)+'</b><span class="chip '+st[1]+'">'+st[0]+'</span></div>'+relBar(r)+'<div class="muted">Relations '+r+' · strength '+Math.round(wdStr(v))+' · '+wdRegionsOf(v).length+' regions'+(warn?' · ⚠️ preparing for war against you':'')+'</div>';
    if(K){var b=[];if(!wr){b.push(['envoy','🕊️ Envoy (2,000)',w.ap>0&&S.ryo>=2000]);if(!al)b.push(['ally','🤝 Alliance',w.ap>0&&r>=40]);if(al)b.push(['betray','🗡️ Betray',w.ap>0]);if(!al)b.push(['war','⚔️ Declare war',w.ap>0]);
        var aw=al&&w.wars.concat(w.ai||[]).filter(function(x){return x.a===v||x.b===v;})[0];if(aw)b.push(['help','🛡️ Help ally',w.ap>0]);}
      else b.push(['peace','🏳️ Negotiate peace',w.ap>0]);
      h+='<div class="wd-b">'+b.map(function(x){return '<button class="chip actchip" data-wd="'+x[0]+'|'+v+'"'+(x[2]?'':' disabled')+'>'+x[1]+'</button>';}).join('')+'</div>';}
    h+='</div>';});return h;}
function wdUseAP(){var w=wdEnsure();if(w.ap<=0){toast('No Kage actions left this year');return false;}w.ap--;return true;}
function wdStartWar(v,by,surprise){var w=wdEnsure(),x={id:'w'+curYear()+v,start:curYear(),by:by,side:S.village,fronts:{}};x.fronts[v]={s:surprise?65:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]};
  // the enemy's allies join; your allies join you (adding fronts against the enemy's allies)
  Object.keys(w.ally).forEach(function(a){if(w.ally[a]&&a!==v)w.rel[a]=clamp((w.rel[a]||0)+3,-100,100);});
  wdVillages().forEach(function(o){if(o!==v&&!w.ally[o]&&(w.rel[o]||0)<=-55&&R()<0.4){x.fronts[o]={s:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]};}});
  w.wars.push(x);w.rel[v]=-100;delete w.ally[v];delete w.warn[v];
  wdAutoDeploy(x);return x;}
function wdAutoDeploy(x){
  // Leave reserves and split only uncommitted troops across empty fronts.
  var open=Object.keys(x.fronts).filter(function(v){
    var fr=x.fronts[v];
    return !fr.done&&!fr.awaitingTerms&&!Object.keys(WD_W).some(function(k){return fr.dep[k]>0;});
  });
  if(!open.length)return;
  Object.keys(WD_W).forEach(function(k){
    var count=Math.floor(wdFree(k)*0.85/open.length);
    open.forEach(function(v){x.fronts[v].dep[k]=count;});
  });
}
function wdAct(a,v,arg){
  var w=wdEnsure(),nm=vname(v);if(!wdIsKage()&&a!=='front')return;
  if(a==='envoy'){if(S.ryo<2000||!wdUseAP())return;S.ryo-=2000;var g=ri(8,16);w.rel[v]=clamp((w.rel[v]||0)+g,-100,100);if(w.warn[v]&&w.rel[v]>-40){delete w.warn[v];wdLog('🕊️ Your envoy calmed '+nm+'. The war they were planning is called off.','good');}else wdLog('🕊️ You sent an envoy to '+nm+' (relations +'+g+').','info');}
  if(a==='ally'){if(!wdUseAP())return;if(R()<clamp(0.3+(w.rel[v]-40)/80,0.2,0.95)){w.ally[v]=1;w.rel[v]=clamp(w.rel[v]+10,-100,100);wdLog('🤝 '+nm+' signed an alliance with '+vname(S.village)+'.','good');}else{w.rel[v]=clamp(w.rel[v]-4,-100,100);wdLog('🤝 '+nm+' turned down your alliance for now.','bad');}}
  if(a==='war'){if(!wdUseAP())return;var x=wdStartWar(v,'player');S.rep=Math.max(0,S.rep-3);wdVillages().forEach(function(o){if(o!==v)w.rel[o]=clamp((w.rel[o]||0)-4,-100,100);});
    wdLog('⚔️ You declared war on '+nm+'.'+(Object.keys(x.fronts).length>1?' '+Object.keys(x.fronts).filter(function(o){return o!==v;}).map(vname).join(', ')+' joined against you.':'')+' Set your forces in the Forces tab.','bad');WDV.t='forces';}
  if(a==='betray'){if(!wdUseAP())return;delete w.ally[v];wdStartWar(v,'player',true);S.rep=Math.max(0,S.rep-10);wdVillages().forEach(function(o){if(o!==v)w.rel[o]=clamp((w.rel[o]||0)-12,-100,100);});
    wdLog('🗡️ You betrayed your ally '+nm+' with a surprise attack. Every village trusts you less.','bad');WDV.t='forces';}
  if(a==='help'){if(!wdUseAP())return;var aw=(w.ai||[]).filter(function(x){return x.a===v||x.b===v;})[0];if(aw){var foe=aw.a===v?aw.b:aw.a;w.ai=w.ai.filter(function(x){return x!==aw;});wdStartWar(foe,'ally');w.rel[v]=clamp(w.rel[v]+15,-100,100);wdLog('🛡️ You joined your ally '+nm+' against '+vname(foe)+'.','info');WDV.t='forces';}}
  if(a==='peace'){wdPeaceModal(v);return;}
  if(a==='dep'){var p=arg.split(':'),x2=w.wars.filter(function(q){return q.id===p[0];})[0];if(!x2)return;var fr=x2.fronts[v],k=p[1],d=+p[2];if(!fr||fr.done)return;var free=wdFree(k);
    if(d>0)fr.dep[k]+=Math.min(d,free);else fr.dep[k]=Math.max(0,fr.dep[k]+d);}
  if(a==='clan'){var p2=arg.split(':'),x3=w.wars.filter(function(q){return q.id===p2[0];})[0];if(!x3)return;var f3=x3.fronts[v];w.wars.forEach(function(q){Object.keys(q.fronts).forEach(function(o){var c=q.fronts[o].clans;var i=c.indexOf(p2[1]);if(i>=0&&!(q===x3&&o===v))c.splice(i,1);});});var cl=f3.clans,j=cl.indexOf(p2[1]);if(j>=0)cl.splice(j,1);else cl.push(p2[1]);}
  if(a==='ph'){var p3=arg.split(':'),x4=w.wars.filter(function(q){return q.id===p3[0];})[0];if(!x4)return;var f4=x4.fronts[v];w.wars.forEach(function(q){Object.keys(q.fronts).forEach(function(o){var c=q.fronts[o].ph;var i=c.indexOf(p3[1]);if(i>=0&&!(q===x4&&o===v))c.splice(i,1);});});var ph=f4.ph,k2=ph.indexOf(p3[1]);if(k2>=0)ph.splice(k2,1);else ph.push(p3[1]);}
  if(a==='promote'){if(!wdUseAP())return;var f=w.forces;if(v==='chunin'){var n=Math.min(10,f.genin);f.genin-=n;f.chunin+=n;wdLog('🎖️ You promoted '+n+' Genin to Chūnin.','good');}else if(v==='jonin'){var n2=Math.min(5,f.chunin);f.chunin-=n2;f.jonin+=n2;wdLog('🎖️ You promoted '+n2+' Chūnin to Jōnin.','good');}else if(v==='anbu'){var n3=Math.min(2,f.jonin);f.jonin-=n3;f.anbu+=n3;wdLog('🎭 You moved '+n3+' Jōnin into the ANBU.','good');}}
  save();wdDraw();}
// A defeated front remains active until its settlement is signed.
var wdTalksOpen=new WeakSet();
function wdSurrender(x,v,fallback,settle){
  var fr=x.fronts[v];if(!fr||fr.done||wdTalksOpen.has(fr))return;
  if(!wdIsKage()){wdPeace(x,v,fallback||'land');return;}
  fr.s=100;fr.awaitingTerms=true;
  wdTalksOpen.add(fr);
  var w=wdEnsure(),side=S.village,regions=wdRegionsOf(v),nm=vname(v);
  function term(label,k){return {text:label,fn:function(){
    wdTalksOpen.delete(fr);
    if(!wdIsKage()||S.world!==w||S.village!==side||fr.done||!fr.awaitingTerms||!settle&&w.wars.indexOf(x)<0)return;
    delete fr.awaitingTerms;
    if(settle){settle(k);save();return;}
    if(k==='annex'||k==='vassal'){
      wdTakeVillage(v,k);
      wdPeace(x,v,'conquered');
      if(k==='annex')queueModal({title:vname(v)+' annexed',text:'All remaining regions now belong to '+vname(side)+'. The world map shows your colors. Annual taxes start next year.',choices:[{text:'Continue'}]});
    }else wdPeace(x,v,k);
    save();
  }};}
  var choices=[term('Annex '+nm+' and all its remaining land · collect taxes','annex'),
    term('Make it a vassal · keep its Kage and collect tribute','vassal')];
  if(regions.length){
    if(regions.length>1&&wdNb(side,v))choices.push(term('Take one border region','land'));
    choices.push(term('Demand reparations · 20,000–60,000 ryō','rep'),term('Sign white peace · no further demands','white'));
  }
  queueModal({tag:'SURRENDER · '+curYear(),title:'Peace negotiations with '+nm,
    text:nm+' has surrendered. As '+(VILLAGES[side].kage||'Kage')+', you decide the terms before this front closes. '+(regions.length?'Remaining territory: '+regions.map(function(r){return r[1];}).join(', ')+'.':'You control every region.')+' Annexation carries a higher risk of rebellion than a vassal treaty.',choices:choices});
}
function wdTakeVillage(v,how){
  var w=wdEnsure();
  wdRegionsOf(v).forEach(function(r){w.own[r[0]]=S.village;});
  wtConq()[v]={by:S.village,y:curYear(),how:how};
  delete w.warn[v];delete w.ally[v];
  w.ai=(w.ai||[]).filter(function(a){return a.a!==v&&a.b!==v;});
  wtConqFate(v,how,true);
  if(typeof GWV!=='undefined'){GWV.recolor=true;GWV.dirty=2;}
}
function wdPeaceModal(v){var w=wdEnsure(),x=wdAtWar(v);if(!x)return;if(x.fronts[v].s>=100&&wdIsKage()){modalOn=false;wdSurrender(x,v);return;}var s=x.fronts[v].s,nm=vname(v);
  var terms=[['white','🕊️ White peace (no terms)',clamp(0.25+s/150,0.1,0.9)],['rep','💰 Demand reparations',s>=60?clamp((s-40)/60,0.1,0.95):0],['land','🗺️ Demand territory',s>=75?clamp((s-55)/50,0.1,0.95):0],['pay','💸 Offer reparations (20,000 ryō)',S.ryo>=20000?clamp(0.5+(60-s)/80,0.3,0.95):0]];
  var h='<h3>🏳️ Peace talks with '+esc(nm)+'</h3><div class="muted">Front strength '+Math.round(s)+'/100 (50 = even). Stronger fronts let you ask for more. Talks use a Kage action.</div>'+
    terms.map(function(t){return '<button class="btn" data-pt="'+t[0]+'"'+(t[2]>0&&w.ap>0?'':' disabled')+'><div class="grow">'+t[1]+'<small>'+(t[2]>0?'Chance about '+Math.round(t[2]*100)+'%':'Your front is not strong enough')+'</small></div></button>';}).join('')+'<button class="btn" id="pt-x">Back</button>';
  $('mbox').innerHTML=h;$('pt-x').onclick=function(){wdDraw();};
  Array.prototype.forEach.call($('mbox').querySelectorAll('[data-pt]'),function(b){b.onclick=function(){var k=b.getAttribute('data-pt'),t=terms.filter(function(q){return q[0]===k;})[0];if(!wdUseAP())return;
    if(R()<t[2])wdPeace(x,v,k);else{w.rel[v]=clamp(w.rel[v]-3,-100,100);wdLog('🏳️ '+nm+' rejected your terms. The war goes on.','bad');}save();wdDraw();};});}
function wdPeace(x,v,k){var w=wdEnsure(),nm=vname(v),fr=x.fronts[v];fr.done=k||'white';w.rel[v]=-30;
  if(k==='rep'){var g=ri(20000,60000);S.ryo+=g;wdLog('🏳️ Peace with '+nm+': they pay '+fmt(g)+' ryō in reparations.','good');}
  else if(k==='land'){var r=wdNb(S.village,v);if(r){w.own[r[0]]=S.village;wdLog('🏳️ Peace with '+nm+': '+r[1]+' becomes part of '+vname(S.village)+'.','good');}else wdLog('🏳️ Peace with '+nm+'.','good');}
  else if(k==='conquered'){wdLog('🏳️ The surrender of '+nm+' is signed.','good');}
  else if(k==='pay'){S.ryo-=20000;wdLog('🏳️ You paid '+nm+' 20,000 ryō to end the war.','info');}
  else wdLog('🏳️ White peace with '+nm+'. The front goes quiet.','info');
  wdEndCheck(x);}
function wdEndCheck(x){var w=wdEnsure();if(Object.keys(x.fronts).every(function(v){return x.fronts[v].done;})){w.wars=w.wars.filter(function(q){return q!==x;});wdLog('🕊️ The war that began in '+x.start+' is over.','info');}}
/* ----- forces ----- */
function wdFree(k){var w=wdEnsure(),used=0;w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)used+=x.fronts[v].dep[k]||0;});});return Math.max(0,(w.forces[k]||0)-used);}
function wdPowerhouses(){return fieldRoster(S.village);}
function wdClans(){var ks=S.kp&&S.kp.clans?Object.keys(S.kp.clans):D.clans.filter(function(c){return c.villages.some(function(x){return x.id===S.village;});}).map(function(c){return c.id;});return ks.filter(function(c){return CLAN[c]&&c!=='clanless'&&!(S.kp&&S.kp.clans&&S.kp.clans[c]&&S.kp.clans[c].def);}).slice(0,12);}
function wdForcesHTML(){var w=wdEnsure(),f=w.forces,h='<div class="card"><b>🛡️ '+esc(vname(S.village))+' forces</b><div class="wd-f">'+['genin','chunin','jonin','anbu'].map(function(k){return '<span><b>'+f[k]+'</b> '+WD_RANK[k]+' <small>('+wdFree(k)+' free)</small></span>';}).join('')+'</div>'+
  '<div class="wd-b"><button class="chip actchip" data-wd="promote|chunin"'+(w.ap>0?'':' disabled')+'>🎖️ Promote 10 Genin → Chūnin</button><button class="chip actchip" data-wd="promote|jonin"'+(w.ap>0?'':' disabled')+'>🎖️ Promote 5 Chūnin → Jōnin</button><button class="chip actchip" data-wd="promote|anbu"'+(w.ap>0?'':' disabled')+'>🎭 2 Jōnin → ANBU</button></div><div class="muted">Kage actions left: '+w.ap+'/3. Academy graduates join every year.</div></div>';
  if(!w.wars.length)return h+'<div class="muted">No war right now. Declare one in the Villages tab, or help an ally.</div>';
  h+=Scars.roster(true);
  var phs=wdPowerhouses(),cls=wdClans();
  w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(fr.done)return;var V=VILLAGES[v];
    h+='<div class="card"><b>⚔️ Front: '+V.e+' '+esc(V.n)+'</b>'+wdFrontBar(fr.s)+['genin','chunin','jonin','anbu'].map(function(k){return '<div class="wd-dep"><span>'+WD_RANK[k]+'</span><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':-10">−10</button><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':-1">−1</button><b>'+fr.dep[k]+'</b><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':1">+1</button><button class="chip actchip" data-wd="dep|'+v+'|'+x.id+':'+k+':10">+10</button></div>';}).join('')+
      '<div class="sh-sub" style="margin-top:6px">Clans at this front</div><div class="wd-b">'+cls.map(function(c){var on=fr.clans.indexOf(c)>=0;return '<button class="chip actchip'+(on?' on':'')+'" data-wd="clan|'+v+'|'+x.id+':'+c+'">'+(on?'✓ ':'')+esc(cname(c).replace(/ clan$/,''))+'</button>';}).join('')+'</div>'+
      (phs.length?'<div class="sh-sub" style="margin-top:6px">Powerhouses</div><div class="wd-b">'+phs.map(function(c){var on=fr.ph.indexOf(c.id)>=0;return '<button class="chip actchip'+(on?' on':'')+'" data-wd="ph|'+v+'|'+x.id+':'+c.id+'">'+(on?'✓ ':'')+esc(c.name)+' ('+c.tier+')</button>';}).join('')+'</div>':'')+
      '<div class="muted">Our power '+Math.round(wdOurPow(fr))+' vs their '+Math.round(wdTheirPow(x,v))+' · moving units between fronts shifts your forces.</div></div>';});});
  return h;}
function wdFrontBar(s){s=clamp(s,0,100);var c=s>=65?'wm-w':s>=40?'wm-h':s>=20?'wm-l':'wm-c',l=s>=65?'Winning':s>=40?'Holding':s>=20?'Losing':'Collapsing';return '<div class="wm-row"><div class="wm-bar"><i class="'+c+'" style="width:'+s+'%"></i></div><span class="wm-lb '+c+'">'+l+' '+Math.round(s)+'</span></div>';}
function wdOurPow(fr){var p=0;Object.keys(WD_W).forEach(function(k){p+=(fr.dep[k]||0)*WD_W[k];});var kp=S.kp&&S.kp.clans;fr.clans.forEach(function(c){var sup=kp&&kp[c]&&typeof kp[c].sup==='number'?kp[c].sup:50;if(kp&&kp[c]&&kp[c].def)return;p+=12+sup*0.25;});
  var available=wdPowerhouses();
  fr.ph.forEach(function(id){
    var c=available.find(function(row){return row.id===id;});
    if(c)p+=c.tier==='S'?45:22;
  });if(fr.me&&!Scars.blocked())p+=20;return p;}
function wdDefense(v){
  // Each defending village fields its own army. Territory affects recruitment,
  // but a large empire cannot put every district on the same border.
  var strength=VSTR[v]||20,land=clamp(wdStr(v)/strength,0.8,1.12);
  var army=wdArmy(strength),troops=0;
  Object.keys(WD_W).forEach(function(k){troops+=Math.round(army[k]*0.85*land)*WD_W[k];});
  var commanders=fieldRoster(v).filter(function(p){return p.tier==='A'||p.tier==='S';})
    .sort(function(a,b){return Number(b.tier==='S')-Number(a.tier==='S');}).slice(0,3);
  return {troops:troops,leaders:commanders.reduce(function(total,p){return total+(p.tier==='S'?45:22);},0)};
}
function wdTheirPow(x,v){var d=wdDefense(v);return d.troops+d.leaders;}
function wdWarHTML(){var w=wdEnsure(),h='',cw=wdCanonWar();
  if(cw)h+='<div class="card"><b>🔥 '+esc(cw.n)+'</b><div class="muted">'+esc(vname(cw.a))+' against '+cw.foes.map(vname).join(', ')+'. The Shinobi World War is fought on its own fronts (war missions and the war map).</div></div>';
  w.wars.forEach(function(x){h+='<div class="card"><b>⚔️ War since '+x.start+'</b> <span class="muted">'+(x.by==='player'?'you declared it':x.by==='ally'?'helping an ally':'declared on you')+'</span>';
    Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];h+='<div style="margin-top:6px"><b>'+(VILLAGES[v]||{}).e+' '+esc(vname(v))+'</b>'+(fr.done?' <span class="chip">front closed: '+esc(fr.done)+'</span>':wdFrontBar(fr.s)+(S.alive&&RANK_IDX[S.rank]>=2?(fr.me?'<span class="chip ok">you are here this year</span>':(wdMyFront()?'':'<button class="chip actchip" data-wd="front|'+v+'|'+x.id+'">🎒 Go to this front for the year</button>')):(wdIsKage()&&!fr.me?'<button class="chip actchip" data-wd="front|'+v+'|'+x.id+'">👑 Take the field here</button>':'')))+'</div>';});
    h+='</div>';});
  (w.ai||[]).forEach(function(x){h+='<div class="card muted">⚔️ '+esc(vname(x.a))+' and '+esc(vname(x.b))+' are at war (since '+x.y+').</div>';});
  if(!h)h='<div class="muted">Peace — for now. '+(wdIsKage()?'You can declare war or prevent one in the Villages tab.':'Wars your village fights will show here.')+'</div>';
  var L=w.log.slice(-6).reverse();if(L.length)h+='<h3 style="margin-top:8px">Recent</h3>'+L.map(function(e){return '<div class="muted">Year '+e.y+': '+esc(e.t)+'</div>';}).join('');
  return h;}
function wdMyFront(){var w=wdEnsure(),r=null;w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(x.fronts[v].me&&x.fronts[v].meY===curYear())r=[x,v];});});return r;}
var _wdAct0=wdAct;wdAct=function(a,v,arg){if(a==='front'){if(Scars.blocked()){toast('Treat your deep wound before deploying.');return;}var w=wdEnsure(),x=w.wars.filter(function(q){return q.id===arg;})[0];if(!x||wdMyFront())return;var fr=x.fronts[v];fr.me=1;fr.meY=curYear();
  wdLog((wdIsKage()?'👑 You take the field':'🎒 You are posted')+' at the '+vname(v)+' front for the year.','info');save();modalOn=false;nextModal();wdFrontFight(x,v);return;}return _wdAct0(a,v,arg);};
// Two squad actions open the way to a third engagement at the enemy line.
function wdBattleLine(war,v,finish){
  var field=pickA([
    ['Cedar forest','Paper bombs tear through the canopy. Your scouts spot a second column moving between the trunks.','Clear the canopy','Flank along the ravine','A medic team is pinned behind a fallen cedar. The enemy is closing the gap.','Break the ambush','Cut off the reinforcements','Storm the command post'],
    ['Flooded river','Mist rolls over the crossing. The first squad disappears under a barrage from the far bank.','Hold the bridge','Cross upstream','Earth walls split the current. A fresh platoon is moving across the shallows behind your line.','Protect the ferry','Break the earth walls','Take the far bank'],
    ['Mountain pass','A landslide seals the trail behind your column. Signal flares rise along the ridge.','Secure the trail','Climb the ridge','The enemy pushes boulders toward the wounded as your reserves climb out of the gorge.','Shield the evacuation','Silence the ridge guard','Overrun the lookout']
  ]),stage=0,reserve=true,report='',life=S;
  function active(){
    if(S!==life||!S.alive||wtIsConq(v))return false;
    if(war.kind==='w'){var fr=war.x.fronts[v];return !!(fr&&!fr.done&&!fr.awaitingTerms&&wdAtWar(v)===war.x);}
    var live=wtWar(war.k);return !!(live&&live.fronts.indexOf(v)>=0&&wtStr(live,v)>0&&wtStr(live,v)<100);
  }
  function show(){
    if(!active())return;
    var at=stage?4:1;
    var choices=stage===2?[{text:'⚔️ '+field[7],fn:function(){if(active())finish(field);}}]:[
      {text:'🛡️ '+field[at+1]+' · steady advance (+3 / −2)',fn:function(){engage(false,false);}},
      {text:'⚔️ '+field[at+2]+' · exposed flank (+6 / −4)',fn:function(){engage(true,false);}}];
    if(reserve&&stage<2)choices.push({text:'📯 Commit reserves · squad power +35% once (+4 / −2)',fn:function(){engage(false,true);}});
    choices.push({text:'Withdraw under cover · concede 2 front strength',fn:function(){if(active())wtNudge(war,v,-2,'an orderly withdrawal');}});
    wtQ({tag:vname(v)+' front · '+Math.round(wtStr(war,v))+'/100',title:field[0]+' · '+(stage+1)+'/3',
      text:report+(stage===2?'Your squads converge on the last position. The enemy commander is gathering the survivors for a counterattack.':field[at]),choices:choices});
  }
  function engage(flank,reinforce){
    if(!active())return;
    if(reinforce)reserve=false;
    var tier=flank?(stage?'A':'B'):(stage?'B':'C'),us=tmOurTeam(v,4),them=[],foe=tmGeneric(v,tier==='A'?3:tier==='B'?2:1);
    foe.tier=tier;foe.n=vname(v)+(flank?' strike leader':stage?' platoon leader':' advance scout');
    them.push(foe);for(var i=0;i<4;i++)them.push(tmGeneric(v,stage+1));
    if(reinforce)us=us.map(function(a){return Object.assign({},a,{reinforced:true,pl:Math.round(a.pl*1.35)});});
    tmBattle({title:field[0]+' · '+field[(stage?5:2)+(flank?1:0)],v:v,us:us,them:them,foe:foe,rank:tier,noKS:true,noReport:true,deathChance:0.025,
      onDone:function(r){
        if(!active())return;
        var d=r.duel==='flee'?-2:r.win?(flank?6:reinforce?4:3):flank?-4:-2;
        wtNudge(war,v,d,field[0]);
        report=(d>0?'Your squad takes the position. +':'Your squad falls back. ')+d+' front strength.\n'+r.lines.slice(1,3).join('\n')+'\n\n';
        log(field[0]+' · '+report.split('\n')[0],d>0?'good':'bad');
        if(r.duel==='flee'||r.duel==='lose')return;
        stage++;show();
      }});
  }
  show();
}
function wdFrontFight(x,v){
  var war=wtWar(x.id);if(!war)return;
  wdBattleLine(war,v,function(field){
    var foe={n:vname(v)+' field commander',tier:'A',gen:1,pl:tmPL({tier:'A'})};
    var them=[foe];for(var i=0;i<5;i++)them.push(tmGeneric(v,2));
    tmBattle({title:field[0]+' · '+field[7],v:v,us:tmOurTeam(v,5),them:them,foe:foe,rank:'A',noKS:true,deathChance:0.05,
      onDone:function(r){if(!x.fronts[v].done)wtNudge(war,v,r.win?5:-4,field[7]);}});
  });
}
/* ----- yearly world ----- */
function wdYear(){
  var w=wdEnsure(),y=curYear();if(!S.alive)return;var f=w.forces,str=VSTR[S.village]||30;
  f.genin+=Math.round(str*0.12);f.chunin+=Math.round(str*0.04);f.jonin+=R()<0.5?1:0; // Academy graduates and field promotions
  wdVillages().forEach(function(v){var r=w.rel[v]||0;w.rel[v]=clamp(r+(r>0?-1:r<0?1:0)+ri(-4,4)+(w.ally[v]?1:0),-100,100);});
  // a quarrel climbs step by step to an ultimatum, then to war, unless somebody stops it
  var cw=wdCanonWar();
  QUARREL.year(w,y,cw); // quarrel.js
  // wars elsewhere (who fights whom on the map)
  w.ai=(w.ai||[]).filter(function(x){return R()>0.3;});if(!cw&&R()<0.12&&w.ai.length<2){var vs=wdVillages(),a=pickA(vs),b=pickA(vs);if(a!==b)w.ai.push({a:a,b:b,y:y});}
  // fronts move
  w.wars.slice().forEach(function(x){wdAutoDeploy(x);Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(fr.done)return;if(fr.awaitingTerms||fr.s>=100){wdSurrender(x,v);return;}var our=wdOurPow(fr),th=wdTheirPow(x,v)*(0.8+R()*0.4);
    var d=clamp((our-th)/Math.max(10,th)*18,-22,22)+ri(-4,4);fr.s=clamp(fr.s+d,0,100);
    var loss=d<0?0.08:0.04;Object.keys(WD_W).forEach(function(k){var l=Math.round((fr.dep[k]||0)*loss*R());fr.dep[k]-=l;w.forces[k]=Math.max(0,w.forces[k]-l);});
    fr.me=fr.meY===y?fr.me:0;
    if(fr.s>=100){wdSurrender(x,v,R()<0.5?'land':'rep');}
    else if(fr.s<=0){fr.done='lost';var r=wdNb(v,S.village);if(r){w.own[r[0]]=v;}var pay=Math.min(S.ryo,ri(10000,30000));if(wdIsKage())S.ryo-=pay;w.rel[v]=-40;wdLog('💀 The '+vname(v)+' front collapsed.'+(r?' '+r[1]+' was lost to '+vname(v)+'.':'')+(wdIsKage()?' You paid '+fmt(pay)+' ryō in reparations.':''),'bad');wdEndCheck(x);}
  });});
  // a shinobi of the village at war stays at a front for the year
  if(!wdIsKage()&&!Scars.blocked()&&RANK_IDX[S.rank]>=2&&w.wars.length&&!HEADLESS){var open=[];w.wars.forEach(function(x){Object.keys(x.fronts).forEach(function(v){if(!x.fronts[v].done)open.push([x,v]);});});
    if(open.length)queueModal({title:'🗺️ The war needs you',text:'Your village is at war. Choose the front where you will serve this year (you stay there for the whole year).',choices:open.slice(0,4).map(function(o){return {text:'🎒 '+vname(o[1])+' front ('+Math.round(o[0].fronts[o[1]].s)+'/100)',fn:function(){var fr=o[0].fronts[o[1]];fr.me=1;fr.meY=curYear();wdLog('🎒 You are posted at the '+vname(o[1])+' front for the year.','info');wdFrontFight(o[0],o[1]);}};})});}
  else if(!wdIsKage()&&!Scars.blocked()&&RANK_IDX[S.rank]>=2&&w.wars.length&&HEADLESS){var x0=w.wars[0],v0=Object.keys(x0.fronts).filter(function(v){return !x0.fronts[v].done;})[0];if(v0){x0.fronts[v0].me=1;x0.fronts[v0].meY=curYear();wdFrontFight(x0,v0);}}
}
var _wdAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_wdAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{wdYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
/* entry points: menu, year bar, Kage card on the Ninja tab */
var _wdMenu=menu; menu=function(){_wdMenu();var cl=$('m-close');if(!cl||!S)return;cl.insertAdjacentHTML('beforebegin','<button class="btn" id="m-world">🗺️ World map'+(wdIsKage()?' & Kage powers':'')+'</button>');$('m-world').onclick=function(){$('menu').classList.remove('on');worldModal('map');};};
var _wdRender=render; render=function(){_wdRender();if(HEADLESS||!S)return;if(!$('map-fab')||!$('map-fab').onclick){var ft=document.querySelector&&document.querySelector('footer');if(ft&&!document.getElementById('map-fab')){ft.insertAdjacentHTML('beforebegin','<button id="map-fab" data-yb="map" aria-label="World map">🗺️ Map</button>');}var fb=document.getElementById('map-fab');if(fb)fb.onclick=function(){if(!modalOn)worldModal('map');};}
  if(tab==='ninja'&&wdIsKage()){var m=$('main'),h2=m&&m.querySelector?m.querySelector('h2'):null;if(h2&&!$('wd-kage')){var w=wdEnsure();h2.insertAdjacentHTML('afterend','<div class="card" id="wd-kage"><b>👑 Kage powers</b><div class="muted">'+w.wars.length+' war'+(w.wars.length===1?'':'s')+' · '+Object.keys(w.ally).length+' allies · '+Object.keys(w.warn).length+' threats · '+w.ap+'/3 Kage actions left</div><div class="wd-b"><button class="chip actchip" id="wd-k1">🤝 Villages</button><button class="chip actchip" id="wd-k2">🛡️ Forces</button><button class="chip actchip" id="wd-k3">🗺️ Map</button></div></div>');
    $('wd-k1').onclick=function(){worldModal('rel');};$('wd-k2').onclick=function(){worldModal('forces');};$('wd-k3').onclick=function(){worldModal('map');};}}};
/* v0.5.50 (Tiku: relations "need to be way worse"): villages you fight hate you. While at war (canon or not) relations sink to -70 or lower and fall 4-9 a year towards -100;
   after a war they recover slowly (capped at -30 + 4 per year of peace for 15 years). Old rival nations start colder. */
var WD_RIVAL={village_iwa:-25,village_kumo:-20,village_kiri:-20,village_suna:-10};
function wdHot(v){try{return /^At war/.test(wdStatus(v)[0]);}catch(e){return !!wdAtWar(v);}}
function wdHate(yearly){var w=wdEnsure(),y=curYear();w.hw=w.hw||{};
  wdVillages().forEach(function(v){if(v===S.village)return;var r=w.rel[v]||0;
    if(wdHot(v)){w.hw[v]=y;var cw=null;try{cw=wdCanonWar();}catch(e){}var cap=cw&&cw.foes&&cw.foes.indexOf(v)>=0?-85:-70;r=Math.min(r,cap-(yearly?0:ri(0,15)));if(yearly)r-=ri(4,9);w.rel[v]=clamp(r,-100,100);return;}
    if(w.hw[v]!=null){var yrs=y-w.hw[v];if(yrs>15)delete w.hw[v];else w.rel[v]=Math.min(r,-30+4*yrs);}});}
var _wdHY=wdYear;wdYear=function(){var r=_wdHY.apply(this,arguments);try{if(S&&S.alive)wdHate(true);}catch(e){}return r;};
var _wdHR=wdRelHTML;wdRelHTML=function(){try{wdHate(false);}catch(e){}return _wdHR.apply(this,arguments);};
var _wdHE=wdEnsure;wdEnsure=function(){var w=_wdHE.apply(this,arguments);if(w&&!w.hv){w.hv=1;Object.keys(WD_RIVAL).forEach(function(v){if(v!==S.village&&w.rel[v]!=null&&!w.ally[v])w.rel[v]=clamp(w.rel[v]+WD_RIVAL[v],-100,100);});}return w;};
