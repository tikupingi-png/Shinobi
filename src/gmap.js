/* ---------- 500-tile shinobi world map (gmap.js, v0.5.118, gw* prefix, S.gw, api window.GW) ----------
   Tiku's spec part 1: ~500 conquerable land tiles on a high-DPI <canvas>, Google-Maps style pan / pinch / wheel zoom,
   permanent nation borders (gold), every tile owned by a clan (tint + crest), terrain per tile (for later terrain bonuses),
   zoom level-of-detail, tap a tile → bottom sheet (nation, clan, head + power tier, relations, Scout / Raid / Diplomacy / Spy).
   Geometry: seeded points inside the old painted map's regions (WR, scaled x2.5) + ocean points along every coast → one Voronoi
   diagram, so land tiles, coasts and nation borders all share exact edges. Hit-testing = nearest seed (grid buckets).
   Replaces the old SVG map tab (worldModal('map') opens this); the Villages / Wars / Forces tabs stay. */
var GW_W=1000,GW_H=625,GW_K=2.5;
var GW_NAT={ // id: name, kanji, parchment colour, village, tile target, old map regions
 fire:{n:'Land of Fire',k:'火',c:'#9e3b2f',v:'village_konoha',t:120,reg:['fire_n','fire_w','konoha','fire_s']},
 earth:{n:'Land of Earth',k:'土',c:'#6e4b2e',v:'village_iwa',t:90,reg:['earth_e','iwa'],not:'stone'},
 wind:{n:'Land of Wind',k:'風',c:'#c49a52',v:'village_suna',t:85,reg:['wind_e','suna']},
 lightning:{n:'Land of Lightning',k:'雷',c:'#8b95a1',v:'village_kumo',t:75,reg:['light_s','kumo'],ex:['turtle']},
 water:{n:'Land of Water',k:'水',c:'#3e4f86',v:'village_kiri',t:45,reg:['kiri','water_s'],ex:['isles']},
 uzu:{n:'Land of Whirlpools',k:'渦',c:'#a85c36',v:'village_uzushio',t:10,ex:['uzu']},
 rain:{n:'Land of Rain',k:'雨',c:'#5d6976',v:'village_ame',t:9,reg:['ame']},
 grass:{n:'Land of Grass',k:'草',c:'#7c8c52',v:'village_kusa',t:7,reg:['kusa']},
 falls:{n:'Land of Waterfalls',k:'滝',c:'#4c8576',v:'village_taki',t:8,reg:['taki']},
 sound:{n:'Land of Sound (Rice Fields)',k:'音',c:'#86769a',v:'village_oto',t:10,reg:['oto']},
 snow:{n:'Land of Snow & Frost',k:'霜',c:'#aeb9c3',v:'village_yuki_country',t:9,reg:['frost','snow']},
 hot:{n:'Land of Hot Water',k:'湯',c:'#ad7656',v:null,t:8,reg:['hotspr']},
 rivers:{n:'Land of Rivers & Valleys',k:'川',c:'#6b8b86',v:null,t:12,reg:['rivers']},
 waves:{n:'Land of Waves',k:'波',c:'#56798f',v:null,t:5,ex:['waves']},
 stone:{n:'Land of Stone',k:'石',c:'#857c6c',v:null,t:7,ex:['stone']}};
var GW_EXP={turtle:['340,82 356,76 364,90 348,96',1.35],uzu:['250,140 262,135 269,147 257,157 246,150',1.5,[4,0]],waves:['222,224 238,218 248,230 236,244 220,238',1],stone:['0,72 40,70 44,101 0,106',1]};
// clans: name, glyph (or special crest), colour, power tier, game clan id, nation, seat (old-map coords), weight, Warring States head (used only when no canon head fits the year)
var GW_CL={
 senju:{n:'Senju',g:'千',c:'#4f8a4a',tr:'apex',id:'clan_senju',nat:'fire',s:[200,160],w:14,h:'Butsuma Senju'},
 uchiha:{n:'Uchiha',g:'fan',c:'#b3262a',tr:'apex',id:'clan_uchiha',nat:'fire',s:[222,138],w:14,h:'Tajima Uchiha'},
 hyuga:{n:'Hyūga',g:'日',c:'#9d8fc9',tr:'elite',id:'clan_hyuga',nat:'fire',s:[182,128],w:9,h:'Sōgen Hyūga'},
 sarutobi:{n:'Sarutobi',g:'猿',c:'#c0782f',tr:'kage',id:'clan_sarutobi',nat:'fire',s:[168,172],w:10,h:'Sasuke Sarutobi'},
 shimura:{n:'Shimura',g:'志',c:'#4a4a5a',tr:'normal',id:'clan_shimura',nat:'fire',s:[150,142],w:6,h:'Tadakatsu Shimura'},
 nara:{n:'Nara',g:'鹿',c:'#5d6b3a',tr:'normal',id:'clan_nara',nat:'fire',s:[204,184],w:6,h:'Shikanari Nara'},
 akimichi:{n:'Akimichi',g:'食',c:'#8f5a3a',tr:'normal',id:'clan_akimichi',nat:'fire',s:[186,208],w:6,h:'Chōbei Akimichi'},
 yamanaka:{n:'Yamanaka',g:'山',c:'#7a5a9a',tr:'normal',id:'clan_yamanaka',nat:'fire',s:[166,214],w:5,h:'Inoshin Yamanaka'},
 aburame:{n:'Aburame',g:'蟲',c:'#3e5a52',tr:'normal',id:'clan_aburame',nat:'fire',s:[140,112],w:5,h:'Shibaku Aburame'},
 inuzuka:{n:'Inuzuka',g:'犬',c:'#8a3f3a',tr:'normal',id:'clan_inuzuka',nat:'fire',s:[194,238],w:5,h:'Tsumeki Inuzuka'},
 hatake:{n:'Hatake',g:'畑',c:'#9aa4a8',tr:'elite',id:'clan_hatake',nat:'fire',s:[162,100],w:6,h:'Gintō Hatake'},
 namikaze:{n:'Namikaze',g:'颯',c:'#d6b24a',tr:'elite',id:'clan_namikaze',nat:'fire',s:[198,108],w:6,h:'Kazehaya Namikaze'},
 hagoromo:{n:'Hagoromo',g:'羽',c:'#2e3a5a',tr:'elite',id:null,nat:'fire',s:[132,124],w:7,h:'Kurogane Hagoromo'},
 kurama:{n:'Kurama',g:'鞍',c:'#6a4a6a',tr:'normal',id:'clan_kurama',nat:'fire',s:[214,206],w:4,h:'Unkai Kurama'},
 yuhi:{n:'Yūhi',g:'夕',c:'#b0603a',tr:'normal',id:'clan_yuhi',nat:'fire',s:[178,152],w:3,h:'Shinku Yūhi'},
 ishikawa:{n:'Ishikawa',g:'岩',c:'#6a5a48',tr:'kage',id:null,nat:'earth',s:[96,36],w:40,h:'Ishikawa'},
 mu:{n:'Mū (Dust line)',g:'塵',c:'#a89a80',tr:'elite',id:null,nat:'earth',s:[40,40],w:28,h:'Mū'},
 kamizuru:{n:'Kamizuru',g:'蜂',c:'#c0902a',tr:'normal',id:'clan_kamizuru',nat:'earth',s:[80,80],w:22,h:'Hachirō Kamizuru'},
 iburi:{n:'Iburi',g:'煙',c:'#7a7a6a',tr:'normal',id:'clan_iburi',nat:'stone',s:[16,90],w:1,h:'Kemuri Iburi'},
 reto:{n:'Reto’s clan',g:'嵐',c:'#b0803a',tr:'kage',id:null,nat:'wind',s:[82,190],w:40,h:'Reto'},
 sabaku:{n:'Sabaku',g:'砂',c:'#d0a868',tr:'normal',id:'clan_sabaku',nat:'wind',s:[28,150],w:25,h:'Sajin Sabaku'},
 chikamatsu:{n:'Chikamatsu (puppeteers)',g:'傀',c:'#8a8a9a',tr:'elite',id:null,nat:'wind',s:[38,222],w:20,h:'Monzaemon Chikamatsu'},
 raikage:{n:'A’s clan (Raikage line)',g:'雷',c:'#c9b04a',tr:'kage',id:null,nat:'lightning',s:[280,40],w:45,h:'A (First Raikage)'},
 yotsuki:{n:'Yotsuki',g:'四',c:'#5a6f9a',tr:'elite',id:'clan_yotsuki',nat:'lightning',s:[226,40],w:30,h:'Ikazuchi Yotsuki'},
 byakuren:{n:'Byakuren’s clan',g:'白',c:'#5878a8',tr:'kage',id:null,nat:'water',s:[325,138],w:16,h:'Byakuren'},
 hozuki:{n:'Hōzuki',g:'鬼',c:'#3a8a9a',tr:'elite',id:'clan_hozuki',nat:'water',s:[346,160],w:8,h:'Mizuchi Hōzuki'},
 yuki:{n:'Yuki',g:'雪',c:'#b8d0e0',tr:'elite',id:'clan_yuki',nat:'water',s:[344,200],w:7,h:'Shirayuki Yuki'},
 kaguya:{n:'Kaguya',g:'骨',c:'#e0d8c8',tr:'elite',id:'clan_kaguya',nat:'water',s:[362,110],w:7,h:'Kotsuga Kaguya'},
 hoshigaki:{n:'Hoshigaki',g:'鮫',c:'#4a7a8a',tr:'normal',id:'clan_hoshigaki',nat:'water',s:[382,228],w:4,h:'Isago Hoshigaki'},
 terumi:{n:'Terumī',g:'照',c:'#c07070',tr:'normal',id:'clan_terumi',nat:'water',s:[308,152],w:3,h:'Akane Terumī'},
 uzumaki:{n:'Uzumaki',g:'spiral',c:'#d0582a',tr:'apex',id:'clan_uzumaki',nat:'uzu',s:[262,146],w:1,h:'Ashina Uzumaki'},
 hanzo:{n:'Salamander clan (Ame)',g:'椒',c:'#4a5a6a',tr:'elite',id:null,nat:'rain',s:[103,120],w:1,h:'Hanzō'},
 chinoike:{n:'Chinoike',g:'血',c:'#8a1f2a',tr:'elite',id:'clan_chinoike',nat:'grass',s:[106,96],w:1,h:'Benika Chinoike'},
 taki:{n:'Taki guardians',g:'滝',c:'#3e8a7a',tr:'normal',id:null,nat:'falls',s:[134,66],w:1,h:'Kakuzu'},
 fuma:{n:'Fūma',g:'魔',c:'#6a4a8a',tr:'normal',id:'clan_fuma',nat:'sound',s:[170,60],w:1,h:'Hanzaki Fūma'},
 kazahana:{n:'Kazahana (Snow royal house)',g:'花',c:'#c8d4de',tr:'normal',id:null,nat:'snow',s:[372,26],w:1,h:'Sōsetsu Kazahana'},
 hotd:{n:'House of the Hot Water Daimyō',g:'湯',c:'#c08060',tr:'normal',id:null,nat:'hot',s:[226,98],w:1,h:'the Hot Water Daimyō'},
 riverd:{n:'House of the Rivers Daimyō',g:'川',c:'#7a9a90',tr:'normal',id:null,nat:'rivers',s:[128,180],w:1,h:'the Rivers Daimyō'},
 funato:{n:'Funato (sea clan)',g:'船',c:'#3a6a8a',tr:'normal',id:'clan_funato',nat:'waves',s:[234,230],w:1,h:'Shishiō Funato'}};
var GW_TIER={apex:['Apex','God-of-Shinobi tier','#ffd25a'],kage:['Kage tier','Great clan head','#e8a84a'],elite:['Elite','High-Jōnin head','#9fc3e6'],normal:['Normal','Survives by alliances & terrain','#b8ab92']};
var GW_TER={forest:['🌲','Forest','Senju, Wood Release and Land of Fire clans'],mountain:['⛰️','Mountains','Earth Release users and Land of Earth clans'],plains:['🌾','Plains','open ground: Taijutsu and speed fighters'],desert:['🏜️','Desert','Wind Release users and Suna clans'],mist:['🌫️','Misty coast','Water Release users and Kiri clans'],snow:['❄️','Snowfield','Ice Release users and Snow clans'],rain:['🌧️','Rain country','Water Release users and Amegakure'],river:['🏞️','River & oasis','Water users; crossings slow attackers']};
// landmarks (old-map coords): name, x, y, icon, capital village
var GW_LM=[['Konohagakure',196,150,'🍃','village_konoha'],['Sunagakure',92,160,'🏜️','village_suna'],['Kirigakure',318,148,'🌫️','village_kiri'],['Iwagakure',96,40,'🪨','village_iwa'],['Kumogakure',282,40,'⚡','village_kumo'],['Amegakure',103,122,'🌧️','village_ame'],['Takigakure',134,66,'💧','village_taki'],['Kusagakure',106,95,'🌿','village_kusa'],['Otogakure',170,62,'🎵','village_oto'],['Uzushiogakure',262,146,'🌀','village_uzushio'],['Yukigakure',372,26,'❄️','village_yuki_country'],
 ['Yugakure',214,92,'♨️'],['Naka River',214,128,'🏞️'],['Valley of the End',168,93,'🗿'],['Tanzaku Quarters',185,113,'🏮'],['Turtle Island',352,86,'🐢'],['Great Naruto Bridge',234,231,'🌉'],['Fire Temple',190,226,'🛕'],['Kannabi Bridge',114,90,'🌉'],['Shukuba Town',178,176,'🏘️'],['Rōran',30,190,'🏛️'],['Tenbin Oasis',93,232,'🌴'],['Mount Shumisen',210,64,'🏔️']];
var GW_BJ=[['shukaku','Shukaku',1,['wind'],'#d9b26a','village_suna'],['matatabi','Matatabi',2,['lightning'],'#5ab0ff','village_kumo'],['isobu','Isobu',3,['water'],'#7ac0a0','village_kiri'],['songoku','Son Gokū',4,['earth','stone'],'#e0602a','village_iwa'],['kokuo','Kokuō',5,['earth'],'#f0e0c0','village_iwa'],['saiken','Saiken',6,['water'],'#c0e080','village_kiri'],['chomei','Chōmei',7,['falls','grass'],'#80e060','village_taki'],['gyuki','Gyūki',8,['lightning'],'#b080e0','village_kumo'],['kurama','Kurama',9,['fire','rivers'],'#ff7a2a','village_konoha']];
var GW_SEAL_Y=8; // Hashirama captures and hands out the wild beasts at the first Kage Summit
var GW=null; // built lazily (geometry is pure JS, so tests can use it headless)
function gwRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gwParse(str,k,sc,sh){var p=str.split(' ').map(function(q){var a=q.split(',');return [+a[0],+a[1]];});if(sc&&sc!==1){var cx=0,cy=0;p.forEach(function(q){cx+=q[0];cy+=q[1];});cx/=p.length;cy/=p.length;p=p.map(function(q){return [cx+(q[0]-cx)*sc,cy+(q[1]-cy)*sc];});}if(sh)p=p.map(function(q){return [q[0]+sh[0],q[1]+sh[1]];});return p.map(function(q){return [q[0]*k,q[1]*k];});}
function gwPIP(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function gwSegD(x,y,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?((x-a[0])*dx+(y-a[1])*dy)/l:0;t=t<0?0:t>1?1:t;var ex=a[0]+t*dx-x,ey=a[1]+t*dy-y;return Math.sqrt(ex*ex+ey*ey);}
function gwBuild(){if(GW)return GW;var rnd=gwRng(20261219),K=GW_K,polys={},land=[]; // polys[nat]=[poly...]
  var WRp={};(typeof WR!=='undefined'?WR:[]).forEach(function(r){WRp[r[0]]=gwParse(r[5],K);});
  var isles=(typeof WR_ISLES!=='undefined'?WR_ISLES:[]).filter(function(s){return s.indexOf('340,82')!==0;}).map(function(s){return gwParse(s,K);});
  Object.keys(GW_NAT).forEach(function(n){var N=GW_NAT[n],L=[];(N.reg||[]).forEach(function(r){if(WRp[r])L.push(WRp[r]);});(N.ex||[]).forEach(function(e){if(e==='isles')L=L.concat(isles);else{var x=GW_EXP[e];L.push(gwParse(x[0],K,x[1],x[2]));}});polys[n]=L;});
  var stoneP=polys.stone[0];polys.stone=[]; // Stone is carved out of western Earth: its tiles are Earth-polygon points inside the Stone zone
  Object.keys(polys).forEach(function(n){polys[n].forEach(function(p){land.push(p);});});
  function inLand(x,y){for(var i=0;i<land.length;i++)if(gwPIP(x,y,land[i]))return true;return false;}
  function bbox(L){var b=[1e9,1e9,-1e9,-1e9];L.forEach(function(p){p.forEach(function(q){b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1]);});});return b;}
  var seeds=[]; // {x,y,nat} land first
  function inNat(n,x,y){if(n==='stone')return polys.earth.some(function(p){return gwPIP(x,y,p);})&&gwPIP(x,y,stoneP);var ok=polys[n].some(function(p){return gwPIP(x,y,p);});if(ok&&n==='earth'&&gwPIP(x,y,stoneP))return false;return ok;}
  Object.keys(GW_NAT).forEach(function(n){var N=GW_NAT[n],b=bbox(n==='stone'?[stoneP]:polys[n]),cnt=0,tries=0;
    while(cnt<N.t&&tries<N.t*400){var best=null,bd=-1;for(var c=0;c<14;c++){var x=b[0]+rnd()*(b[2]-b[0]),y=b[1]+rnd()*(b[3]-b[1]);tries++;if(!inNat(n,x,y))continue;var md=1e9;for(var i=0;i<seeds.length;i++){var dx=seeds[i].x-x,dy=seeds[i].y-y,d=dx*dx+dy*dy;if(d<md)md=d;}if(md>bd){bd=md;best=[x,y];}}
      if(best){seeds.push({x:best[0],y:best[1],nat:n});cnt++;}}});
  var nLand=seeds.length,edges=[];land.forEach(function(p){for(var i=0;i<p.length;i++)edges.push([p[i],p[(i+1)%p.length]]);});
  var oc=[];edges.forEach(function(e){var a=e[0],b=e[1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy);if(l<1)return;var nx=-dy/l,ny=dx/l,m=Math.max(1,Math.round(l/8));
    for(var k=0;k<m;k++){var t=(k+0.5)/m,px=a[0]+dx*t,py=a[1]+dy*t;[[5,0],[-5,0]].forEach(function(o){var x=px+nx*o[0],y=py+ny*o[0];if(x<-30||y<-30||x>GW_W+30||y>GW_H+30)return;if(!inLand(x,y))oc.push([x,y]);});}});
  for(var gx=-40;gx<=GW_W+40;gx+=30)for(var gy=-40;gy<=GW_H+40;gy+=30){var x=gx+(rnd()-0.5)*14,y=gy+(rnd()-0.5)*14;if(inLand(x,y))continue;var md=1e9;for(var i=0;i<edges.length&&md>16;i++)md=Math.min(md,gwSegD(x,y,edges[i][0],edges[i][1]));if(md>16)oc.push([x,y]);}
  // thin ocean seeds
  var B=8,gb={};function gk(x,y){return Math.floor(x/B)+','+Math.floor(y/B);}
  oc.forEach(function(p){var cx=Math.floor(p[0]/B),cy=Math.floor(p[1]/B);for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var L=gb[(cx+i)+','+(cy+j)];if(L)for(var k=0;k<L.length;k++){var dx=L[k][0]-p[0],dy=L[k][1]-p[1];if(dx*dx+dy*dy<36)return;}}(gb[gk(p[0],p[1])]=gb[gk(p[0],p[1])]||[]).push(p);seeds.push({x:p[0],y:p[1],nat:null});});
  // Voronoi by half-plane clipping, edges tagged with the neighbour seed
  var G=24,grid={};seeds.forEach(function(s,i){var k=Math.floor(s.x/G)+','+Math.floor(s.y/G);(grid[k]=grid[k]||[]).push(i);});
  var X0=-60,Y0=-60,X1=GW_W+60,Y1=GW_H+60,tiles=[];
  for(var i=0;i<nLand;i++){var s=seeds[i],V=[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]],T=[-1,-1,-1,-1],cand=[],cx=Math.floor(s.x/G),cy=Math.floor(s.y/G),R=5;
    for(var a=-R;a<=R;a++)for(var b2=-R;b2<=R;b2++){var L=grid[(cx+a)+','+(cy+b2)];if(L)L.forEach(function(j){if(j!==i){var dx=seeds[j].x-s.x,dy=seeds[j].y-s.y;cand.push([dx*dx+dy*dy,j]);}});}
    cand.sort(function(p,q){return p[0]-q[0];});
    for(var c=0;c<cand.length;c++){var mr=0;V.forEach(function(v){var dx=v[0]-s.x,dy=v[1]-s.y;mr=Math.max(mr,dx*dx+dy*dy);});if(cand[c][0]>4*mr)break;
      var j=cand[c][1],o=seeds[j],nx=o.x-s.x,ny=o.y-s.y,mx=(o.x+s.x)/2,my=(o.y+s.y)/2,NV=[],NT=[];
      for(var k=0;k<V.length;k++){var A=V[k],Bq=V[(k+1)%V.length],da=(A[0]-mx)*nx+(A[1]-my)*ny,db=(Bq[0]-mx)*nx+(Bq[1]-my)*ny;
        if(da<=0){NV.push(A);NT.push(T[k]);if(db>0){var t=da/(da-db);NV.push([A[0]+(Bq[0]-A[0])*t,A[1]+(Bq[1]-A[1])*t]);NT.push(j);}}
        else if(db<=0){var t2=da/(da-db);NV.push([A[0]+(Bq[0]-A[0])*t2,A[1]+(Bq[1]-A[1])*t2]);NT.push(T[k]);}}
      V=NV;T=NT;}
    var ax=0,ay=0,ar=0;for(var k=0;k<V.length;k++){var p=V[k],q=V[(k+1)%V.length],cr=p[0]*q[1]-q[0]*p[1];ar+=cr;ax+=(p[0]+q[0])*cr;ay+=(p[1]+q[1])*cr;}ar/=2;
    tiles.push({i:i,id:'t'+i,nat:s.nat,x:s.x,y:s.y,cx:ar?ax/(6*ar):s.x,cy:ar?ay/(6*ar):s.y,area:Math.abs(ar),v:V,e:T,nb:[],coast:false});}
  tiles.forEach(function(t){t.e.forEach(function(j){if(j<0)return;if(j<nLand){if(t.nb.indexOf('t'+j)<0)t.nb.push('t'+j);}else t.coast=true;});});
  // sea lanes: coastal tiles close across a strait are neighbours (islands can be reached)
  var co=tiles.filter(function(t){return t.coast;});co.forEach(function(a){co.forEach(function(b){if(a.i<b.i&&a.nb.indexOf(b.id)<0){var dx=a.cx-b.cx,dy=a.cy-b.cy;if(dx*dx+dy*dy<38*38){a.nb.push(b.id);b.nb.push(a.id);a.sea=1;b.sea=1;}}});});
  var byId={};tiles.forEach(function(t){byId[t.id]=t;});
  GW={tiles:tiles,byId:byId,seeds:seeds,nLand:nLand,grid:grid,G:G,rnd:rnd};
  gwNames();gwLandmarks();gwTerrain();gwClans();gwSeaLanes();return GW;}
/* v0.5.132 long sea lanes: every island cluster (Whirlpools, the Water archipelago, Lightning/Snow/Waves isles) gets symmetric crossings
   from its nearest coastal tiles so island clans can invade the mainland and vice versa. Added after gwClans so starting borders never move. */
function gwSeaLanes(){var T=GW.tiles,cid={},n=0;T.forEach(function(t){if(cid[t.id]!=null)return;var st=[t];cid[t.id]=n;while(st.length){var q=st.pop();q.nb.forEach(function(id){if(cid[id]==null){cid[id]=n;st.push(GW.byId[id]);}});}n++;});
  GW.lanes=[];if(n<2)return;var sz={};T.forEach(function(t){sz[cid[t.id]]=(sz[cid[t.id]]||0)+1;});var main=0;Object.keys(sz).forEach(function(c){if(sz[c]>sz[main])main=+c;});
  var co=T.filter(function(t){return t.coast;}),best={},pairs=[];
  co.forEach(function(a){co.forEach(function(b){var ca=cid[a.id],cb=cid[b.id];if(a.i>=b.i||ca===cb)return;var d=(a.cx-b.cx)*(a.cx-b.cx)+(a.cy-b.cy)*(a.cy-b.cy),k=Math.min(ca,cb)+'_'+Math.max(ca,cb);if(!best[k]||d<best[k][0])best[k]=[d,a,b];});});
  Object.keys(best).forEach(function(k){pairs.push(best[k]);});pairs.sort(function(p,q){return p[0]-q[0];});
  var par={};function f(c){while(par[c]!=null&&par[c]!==c)c=par[c];return c;}
  function link(a,b){if(a.nb.indexOf(b.id)>=0)return;a.nb.push(b.id);b.nb.push(a.id);a.sea=1;b.sea=1;GW.lanes.push([a.id,b.id]);}
  pairs.forEach(function(p){var ca=f(cid[p[1].id]),cb=f(cid[p[2].id]);if(ca===cb)return;par[ca]=cb;link(p[1],p[2]);}); // spanning sea network
  for(var c=0;c<n;c++){if(c===main)continue;var k=Math.min(c,main)+'_'+Math.max(c,main);if(best[k]&&best[k][0]<260*260)link(best[k][1],best[k][2]);}} // direct crossing to the mainland
var GW_PRE=['Aka','Ao','Kuro','Shira','Kin','Gin','Matsu','Take','Ume','Sakura','Kaede','Hino','Tsuki','Hoshi','Kaza','Mizu','Ishi','Yama','Kawa','Mori','Sora','Kiri','Fuji','Hana','Tora','Taka','Kuma','Shika','Ina','Asa','Yū','Nagi','Kaga','Haru','Natsu','Aki','Fuyu','Tama','Ōi','Mika','Kasu','Saru','Tatsu','Kame','Hebi','Ran','Kiku','Ashi','Sasa','Kaya','Iwa','Oni','Ryū','Tsuru','Kitsu','Nishi','Higa','Kita','Minami','Naka'];
var GW_SUF=['mura','zaka','dani','hara','yama','gawa','bashi','mine','oka','numa','kubo','sato','ta','gaoka','zawa','dera','juku','no','mori','bayashi','ishi','toge'];
var GW_SUF2={desert:['sabaku','suna','hama','ishi','dani'],mist:['jima','ura','saki','hama','minato','kiri'],snow:['yuki','mine','dake','hara'],mountain:['dake','mine','toge','yama','iwa'],river:['gawa','fuchi','bashi','se']};
function gwNames(){var r=gwRng(77),used={};GW.tiles.forEach(function(t){var n,k=0;do{n=GW_PRE[Math.floor(r()*GW_PRE.length)]+GW_SUF[Math.floor(r()*GW_SUF.length)];k++;}while(used[n]&&k<40);used[n]=1;t.n=n;});GW.used=used;}
function gwLandmarks(){var taken={};GW.cap={};GW_LM.forEach(function(L){var x=L[1]*GW_K,y=L[2]*GW_K,t=gwNearest(x,y,true);if(!t||taken[t.id]){var best=null,bd=1e9;GW.tiles.forEach(function(q){if(taken[q.id])return;var d=(q.cx-x)*(q.cx-x)+(q.cy-y)*(q.cy-y);if(d<bd){bd=d;best=q;}});t=best;}
  if(!t)return;taken[t.id]=1;t.lm={n:L[0],i:L[3],cap:L[4]||null};if(L[4]){t.n=L[0];GW.cap[L[4]]=t.id;}});}
function gwTerrain(){var r=gwRng(91);GW.tiles.forEach(function(t){var n=t.nat,q=r(),T;
  if(n==='fire')T=t.cy>205*GW_K&&q<0.55?'plains':q<0.09?'river':t.coast&&q<0.2?'mist':'forest';
  else if(n==='earth'||n==='stone')T=q<0.7?'mountain':q<0.88?'plains':'river';
  else if(n==='wind')T=q<0.84?'desert':q<0.94?'mountain':'river';
  else if(n==='lightning')T=t.coast&&q<0.35?'mist':q<0.65?'mountain':'forest';
  else if(n==='water'||n==='uzu'||n==='waves')T=q<0.78?'mist':q<0.9?'forest':'mountain';
  else if(n==='rain')T='rain';else if(n==='grass'||n==='sound')T=q<0.85?'plains':'river';else if(n==='falls')T=q<0.6?'forest':'river';
  else if(n==='snow')T='snow';else if(n==='hot')T=q<0.6?'plains':'mountain';else if(n==='rivers')T=q<0.6?'river':'forest';else T='plains';
  if(t.lm&&/River/.test(t.lm.n))T='river';if(t.lm&&t.lm.n==='Valley of the End')T='river';t.ter=T;
  var s=GW_SUF2[T];if(s&&!t.lm&&r()<0.5){var base=t.n.replace(new RegExp('('+GW_SUF.join('|')+')$'),''),nn=base+s[Math.floor(r()*s.length)];if(!GW.used[nn]){GW.used[nn]=1;t.n=nn;}}});}
function gwClans(){var byN={};Object.keys(GW_CL).forEach(function(k){var c=GW_CL[k];(byN[c.nat]=byN[c.nat]||[]).push(k);});
  Object.keys(GW_NAT).forEach(function(n){var T=GW.tiles.filter(function(t){return t.nat===n;}),C=byN[n]||[];if(!C.length)return;var W=0;C.forEach(function(k){W+=GW_CL[k].w;});
    var q={},own={},have={},front={};C.forEach(function(k){q[k]=Math.max(1,Math.round(T.length*GW_CL[k].w/W));have[k]=0;});
    function d2(t,k){var s=GW_CL[k].s;var dx=t.cx-s[0]*GW_K,dy=t.cy-s[1]*GW_K;return dx*dx+dy*dy;}
    C.forEach(function(k){var best=null,bd=1e18;T.forEach(function(t){if(own[t.id])return;var d=d2(t,k);if(d<bd){bd=d;best=t;}});if(best){own[best.id]=k;have[k]++;GW.seat=GW.seat||{};GW.seat[k]=best.id;}});
    var left=T.length-C.length,guard=0;
    while(left>0&&guard++<5000){var order=C.slice().sort(function(a,b){return have[a]/q[a]-have[b]/q[b];}),moved=false;
      for(var oi=0;oi<order.length&&!moved;oi++){var k=order[oi],best=null,bd=1e18;T.forEach(function(t){if(own[t.id])return;if(!t.nb.some(function(id){return own[id]===k;}))return;var d=d2(t,k);if(d<bd){bd=d;best=t;}});
        if(best){own[best.id]=k;have[k]++;left--;moved=true;}}
      if(!moved)break;}
    T.forEach(function(t){if(!own[t.id]){var best=C[0],bd=1e18;C.forEach(function(k){var d=d2(t,k);if(d<bd){bd=d;best=k;}});own[t.id]=best;}t.dc=own[t.id];});});}
function gwNearest(x,y,landOnly){var g=gwBuild(),G=g.G,cx=Math.floor(x/G),cy=Math.floor(y/G),best=-1,bd=1e18;
  for(var r=1;r<=3&&best<0;r++)for(var a=-r;a<=r;a++)for(var b=-r;b<=r;b++){var L=g.grid[(cx+a)+','+(cy+b)];if(L)L.forEach(function(j){var s=g.seeds[j],d=(s.x-x)*(s.x-x)+(s.y-y)*(s.y-y);if(d<bd){bd=d;best=j;}});}
  if(best<0||best>=g.nLand)return null;return g.tiles[best];}
/* ----- state ----- */
function gwEnsure(){if(!S)return null;var g=S.gw;if(!g||typeof g!=='object')g=S.gw={};g.own=g.own||{};g.rel=g.rel||{};g.sc=g.sc||{};g.spy=g.spy||{};g.dip=g.dip||{};g.hd=g.hd||{};g.bj=g.bj||{};g.log=g.log||[];if(g.ap==null||g.y!==curYear()){if(g.y!==curYear()){g.ap=3;}g.y=curYear();}return g;}
function gwOwner(id){var g=gwEnsure(),t=gwBuild().byId[id];if(!t)return null;var o=g&&g.own[id]||t.dc;if(o==='uzumaki'&&!g.own[id]&&typeof uzFallen==='function'&&uzFallen()&&S.clan!=='clan_uzumaki')return 'ruin';return o;}
function gwClan(k){if(/^v_/.test(k)){var v=k.slice(2),cv=S&&S.gw&&S.gw.vn&&S.gw.vn[v];if(cv)return {n:cv.n,g:cv.g||'里',c:cv.c||'#e8c766',tr:'normal',vil:v,custom:1};var V=(typeof VILLAGES!=='undefined'&&VILLAGES[v])||{};return {n:V.n||v,g:GW_VG[v]||'里',c:(typeof WR_COL!=='undefined'&&WR_COL[v])||'#888',tr:'normal',vil:v};}if(/^n_/.test(k)){var N=GW_NAT[k.slice(2)]||{};return {n:(N.n||k)+' (no hidden village)',g:N.k||'?',c:N.c||'#888',tr:'normal',nat:k.slice(2)};}if(k==='_me'){var oc=null;try{oc=window.OC&&OC.crest&&OC.crest();}catch(e){}if(oc&&oc.n)return {n:oc.n,g:oc.g||'★',c:oc.c||'#e8c766',tr:'normal',id:null,nat:null};return {n:(S&&S.name||'Your')+'’s banner',g:'★',c:'#e8c766',tr:'normal',id:null,nat:null};}if(k==='ruin')return {n:'Ruins of Uzushio',g:'spiral',c:'#6a625c',tr:'normal',id:null,nat:'uzu'};return GW_CL[k]||{n:k,g:'?',c:'#888',tr:'normal'};}
/* Warring States (before the villages): clan territories, crests and raids. Later eras: the same tiles show villages and nations. */
function gwWS(){if(GW_API.forceWS!=null)return !!GW_API.forceWS;try{if(window.WS&&WS.active)return !!WS.active();}catch(e){}return !!S&&curYear()<0;}
var GW_VG={village_konoha:'葉',village_suna:'砂',village_kiri:'霧',village_iwa:'岩',village_kumo:'雲',village_ame:'雨',village_kusa:'草',village_taki:'滝',village_oto:'音',village_yuki_country:'雪',village_uzushio:'spiral'};
function gwVil(id){var g0=S&&S.gw;if(g0&&g0.vo&&g0.vo[id])return 'v_'+g0.vo[id];var o=gwOwner(id);if(o==='ruin')return 'ruin';var v=gwClanV(o);if(v==='village_oto'&&curYear()<50)v=null;if(!v){var cn=gwClan(o).nat;return 'n_'+(cn||gwBuild().byId[id].nat);}return 'v_'+v;}
function gwDisp(id){
  if(gwWS())return gwOwner(id);
  var owner=gwVil(id),c=S&&S.world&&S.world.conq;
  var q=c&&owner&&owner.indexOf('v_')===0&&c[owner.slice(2)];
  return q&&q.how==='annex'?'v_'+q.by:owner;
}
function gwMe(){if(gwWS())return gwMine();if(S&&S.vf&&S.vf.k==='own'&&S.gw&&S.gw.vn&&S.gw.vn.vf_own)return 'v_vf_own';return 'v_'+(S&&S.village);}
function gwTilesD(k){var n=0;gwBuild().tiles.forEach(function(t){if(gwDisp(t.id)===k)n++;});return n;}
function gwMine(){if(!S)return '_me';for(var k in GW_CL)if(GW_CL[k].id&&GW_CL[k].id===S.clan)return k;return '_me';}
function gwNatV(n){return (GW_NAT[n]||{}).v||null;}
function gwClanV(k){var c=gwClan(k);return c.nat?gwNatV(c.nat):(k==='_me'?S.village:null);}
function gwTiles(k){var n=0;gwBuild().tiles.forEach(function(t){if(gwOwner(t.id)===k)n++;});return n;}
function gwWarV(v){if(!v||!S||v===S.village)return false;try{if(typeof wdAtWar==='function'&&wdAtWar(v))return true;var cw=typeof wdCanonWar==='function'&&wdCanonWar();if(cw&&cw.foes.indexOf(v)>=0)return true;}catch(e){}return false;}
var GW_REL=['War','Feud','Truce','Ally','Vassal'];
function gwRel(k){if(!S)return 'Truce';var me=gwMine();if(k===me)return 'Own';if(k==='ruin')return 'Truce';var g=gwEnsure();if(g.rel[k])return g.rel[k];var v=gwClanV(k);
  if(v&&v===S.village)return 'Ally';if(k==='uzumaki'&&S.village==='village_konoha'&&!(typeof uzFallen==='function'&&uzFallen()))return 'Ally';
  if(gwWarV(v))return 'War';try{var w=S.world;if(w&&w.ally&&w.ally[v])return 'Ally';if(w&&w.rel&&(w.rel[v]||0)<=-50)return 'Feud';}catch(e){}return 'Truce';}
function gwSide(id){var o=gwOwner(id),r=gwRel(o);return r==='Own'||r==='Ally'||r==='Vassal';}
function gwHead(k){var c=gwClan(k),y=curYear(),g=gwEnsure();if(k===gwMine()&&typeof khIsHead==='function'&&khIsHead())return {n:S.name+' (you)',me:1};
  if(k==='_me')return {n:S.name+' (you)',me:1};if(k==='ruin')return {n:'nobody (the clan scattered)'};
  try{if(window.WS&&WS.active&&WS.active()&&WS.head){var wh=WS.head(c.id||('clan_'+k));if(wh&&wh.name)return {n:wh.name,id:wh.charId||null,tr:wh.tier};}}catch(e){}
  var h=g.hd[k];if(h&&h.y>y-8&&(!h.id||(typeof canonAlive==='function'&&canonAlive(h.id,y)&&!(S.killed&&S.killed[h.id]!=null))))return h;h=null;
  if(c.id&&D&&D.chars){var ch=D.chars.filter(function(x){return x.clan===c.id&&/head|leader|patriarch|matriarch/i.test(x.role||'')&&canonAlive(x.id,y)&&charAgeIn(x,y)>=22&&!(S.killed&&S.killed[x.id]!=null);})[0];
    if(!ch&&typeof pickCanon==='function')try{ch=pickCanon({clan:c.id,minAge:25,minTier:'A',allowKage:false,year:y});}catch(e){}
    if(ch&&ch.clan===c.id)h={n:ch.name,id:ch.id,y:y};}
  if(!h)h={n:c.h||'the clan elders',y:y};g.hd[k]=h;return h;}
function gwLog(t,c){var g=gwEnsure();g.log.push({y:curYear(),t:t});if(g.log.length>30)g.log.shift();try{log(t,c||'info');}catch(e){}}
/* garrison: tier + capital + clan seat + terrain home advantage */
function gwGarrison(id){var t=gwBuild().byId[id],o=gwOwner(id),c=gwClan(o),p={apex:9,kage:7,elite:5,normal:3}[c.tr]||3;if(t.lm&&t.lm.cap)p+=4;if(GW.seat&&GW.seat[o]===id)p+=2;if(o==='ruin')p=0;return p;}
function gwGarLbl(p){return p<=0?'Empty':p<=3?'Light':p<=5?'Medium':p<=8?'Heavy':'Fortress';}
function gwBorder(id){var t=gwBuild().byId[id];return t.nb.some(function(n){return gwSide(n);});}
function gwCanRaid(id){if(!S||!S.alive)return 'Not alive';if(!gwWS())return 'Clan raids only happen in the Warring States era';var t=gwBuild().byId[id],o=gwOwner(id),r=gwRel(o),g=gwEnsure();
  if(r==='Own')return 'Your clan holds it';if(r==='Ally'||r==='Vassal')return 'Allied clan: allies are never targets';if(S.age<12)return 'Too young (12+)';
  if(t.lm&&t.lm.cap&&gwClanV(o)&&o!=='ruin')return 'A hidden village only falls in a war';if(!gwBorder(id))return 'Not a border tile: take a tile next to your side first';
  if(o==='uzumaki'&&S.clan==='clan_uzumaki'&&!(typeof uzFallen==='function'&&uzFallen()))return 'Uzumaki never fight Uzumaki while Uzushio stands';
  if(g.ap<=0)return 'No map actions left this year';return '';}
function gwRank(o){var c=gwClan(o);return {apex:'S',kage:'A',elite:'B',normal:'C'}[c.tr]||'C';}
function gwFlip(id,to,why){var g=gwEnsure(),from=gwOwner(id);g.own[id]=to;if(g.vo)delete g.vo[id];GWV.recolor=true;GWV.dirty=2;GWV.flash=id;GWV.flashT=Date.now();return from;}
function gwRaid(id){var why=gwCanRaid(id);if(why){toast(why);return false;}var g=gwEnsure(),t=GW.byId[id],o=gwOwner(id),c=gwClan(o),me=gwMine();g.ap--;
  if(o==='ruin'){gwFlip(id,me);gwLog('🏴 You claimed '+t.n+' from the ruins of Uzushio for the '+gwClan(me).n+'.','good');gwSheet();return true;}
  var lvAdj=(g.sc[id]===curYear()?-2:0)+(Object.keys(g.spy).some(function(s){return gwOwner(s)===o&&g.spy[s]>=curYear()-4;})?-2:0),rk=gwRank(o),opt={minAge:16,allowKage:false,lvAdj:lvAdj};if(c.id)opt.clan=c.id;else if(gwClanV(o))opt.village=gwClanV(o);
  var en=typeof canonEnemy==='function'?canonEnemy(rk,opt):genEnemy(rk,opt);
  var r0=gwRel(o);if(r0==='Truce')g.rel[o]='Feud';
  gwClose(true);
  var done=function(res){if(res==='win'){gwFlip(id,me);if(gwRel(o)==='Feud'&&R()<0.4)g.rel[o]='War';gwLog('🏴 You took '+t.n+' ('+GW_NAT[t.nat].n+') from the '+c.n+' clan. It now flies the '+gwClan(me).n+' crest.','good');
      if(typeof tlAdd==='function')tlAdd('🏴 Conquered '+t.n+' from the '+c.n+'.','good');
      queueModal({title:'🏴 '+t.n+' is yours',text:'You beat '+en.name+' and the '+c.n+' garrison pulled back. '+t.n+' now flies your crest on the world map.'+(g.rel[o]==='War'?'\nThe '+c.n+' clan declared war on you.':'\nThe '+c.n+' clan now has a feud with you.'),choices:[{text:'🗺️ See it on the map',fn:function(){setTimeout(function(){gwOpen(id);},30);}},{text:'Continue'}]});}
    else gwLog('⚔️ Your raid on '+t.n+' failed. The '+c.n+' held the tile.','bad');};
  (GW_API.fight||fight)({kind:'mission',rank:rk,title:'Raid on '+t.n+' — '+en.name,enemy:en,lethal:false,onEnd:done});return true;}
function gwScout(id){var g=gwEnsure();if(g.sc[id]===curYear()){toast('Already scouted this year');return;}g.sc[id]=curYear();var t=GW.byId[id];gwLog('🔭 You scouted '+t.n+': '+gwGarLbl(gwGarrison(id)).toLowerCase()+' garrison of '+gwClan(gwDisp(id)).n+'.');gwSheet();}
function gwSpy(id){var g=gwEnsure(),t=GW.byId[id];if(S.age<14){toast('Too young to run agents (14+)');return;}if((S.ryo||0)<100){toast('An agent costs 100 ryō');return;}if(g.spy[id]>=curYear()-4){toast('You already have an agent there');return;}
  S.ryo-=100;g.spy[id]=curYear();gwLog('🕵️ You planted an agent in '+t.n+' (100 ryō). Raids on '+gwClan(gwOwner(id)).n+' tiles are easier for 5 years, and you get warnings.');gwSheet();}
function gwDip(id,demand){if(!gwWS()){toast('Clan diplomacy is a Warring States thing');return;}var g=gwEnsure(),o=gwOwner(id),c=gwClan(o),r=gwRel(o);if(g.ap<=0){toast('No map actions left this year');return;}if(g.dip[o]===curYear()){toast('You already sent envoys to the '+c.n+' this year');return;}if(S.age<14){toast('Too young for diplomacy (14+)');return;}
  g.ap--;g.dip[o]=curYear();var ch=0.3+Math.min(0.3,(S.level||1)/200)+(typeof khIsHead==='function'&&khIsHead()?0.2:0)+(r==='War'?-0.1:0);
  if(demand){var mine=gwTiles(gwMine()),th=gwTiles(o);if(R()<ch+(mine>=th*2?0.2:-0.2)){g.rel[o]='Vassal';gwLog('🙇 The '+c.n+' clan swore vassalage to you.','good');}else{g.rel[o]='Feud';gwLog('😠 The '+c.n+' refused to kneel. Now they hold a feud against you.','bad');}gwSheet();return;}
  var i=GW_REL.indexOf(r);if(i<0||i>=3){toast('Already allied');return;}
  if(R()<ch){g.rel[o]=GW_REL[i+1];gwLog('🤝 Envoys to the '+c.n+': '+r+' → '+GW_REL[i+1]+'.','good');}else gwLog('🤝 The '+c.n+' turned your envoys away. Relations stay at '+r+'.','bad');gwSheet();}
/* yearly: map actions reset, beasts wander, agents report, war fronts push tiles */
function gwYear(){var g=gwEnsure();if(!g)return;gwBuild();g.ap=3;
  var y=curYear();GW_BJ.forEach(function(b){var cur=g.bj[b[0]],t=cur&&GW.byId[cur];if(!t||b[3].indexOf(t.nat)<0){var L=GW.tiles.filter(function(q){return b[3].indexOf(q.nat)>=0;});g.bj[b[0]]=L[Math.floor(R()*L.length)].id;return;}
    var nb=t.nb.filter(function(n){return b[3].indexOf(GW.byId[n].nat)>=0;});if(nb.length&&R()<0.8)g.bj[b[0]]=pickA(nb);});
  Object.keys(g.spy).forEach(function(id){if(g.spy[id]<y-4){delete g.spy[id];return;}var o=gwOwner(id),r=gwRel(o);if((r==='War'||r==='Feud')&&R()<0.3)gwLog('🕵️ Your agent in '+GW.byId[id].n+' warns: the '+gwClan(o).n+' are gathering warriors near your border.');});
  try{var w=S.world;(w&&w.wars||[]).forEach(function(x){Object.keys(x.fronts).forEach(function(v){var fr=x.fronts[v];if(fr.done)return;var push=fr.s>=62?1:fr.s<=30?-1:0;if(!push)return;
    var pairs=[];GW.tiles.forEach(function(t){var ov=gwClanV(gwOwner(t.id));if(ov!==v)return;t.nb.forEach(function(n){if(gwClanV(gwOwner(n))===S.village)pairs.push([t.id,n]);});});if(!pairs.length)return;var p=pickA(pairs);
    if(push>0){gwFlip(p[0],gwOwner(p[1]));gwLog('🗺️ War front: '+vname(S.village)+' forces took '+GW.byId[p[0]].n+' from '+vname(v)+'.','good');}else{gwFlip(p[1],gwOwner(p[0]));gwLog('🗺️ War front: '+vname(v)+' took '+GW.byId[p[1]].n+' from '+vname(S.village)+'.','bad');}});});}catch(e){if(window.SL_DEBUG)throw e;}}
var _gwAge=ageUp;ageUp=function(){var a=S&&S.age;var r=_gwAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{gwYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
function gwHome(){var g=gwBuild();if(!gwWS()&&S&&S.vf&&S.vf.k==='own'&&S.vf.tile&&g.byId[S.vf.tile])return S.vf.tile;var id=S&&g.cap[S.village];if(id)return id;var me=gwMine();if(g.seat&&g.seat[me])return g.seat[me];return g.cap.village_konoha;}
function gwFront(){var g=gwBuild(),f={};g.tiles.forEach(function(t){var o=gwOwner(t.id);if(gwRel(o)!=='War')return;t.nb.forEach(function(n){if(gwSide(n)){f[t.id]=1;f[n]=1;}});});return f;}
/* ----- canvas renderer ----- */
var GWV={s:1,ox:0,oy:0,fit:1,sel:null,dirty:2,open:false,raf:0,P:{},geo:null};
function gwMix(a,b,t){var pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16),r=Math.round(((pa>>16)&255)*(1-t)+((pb>>16)&255)*t),g=Math.round(((pa>>8)&255)*(1-t)+((pb>>8)&255)*t),bl=Math.round((pa&255)*(1-t)+(pb&255)*t);return '#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);}
// Political territory is derived from control. Keep t.nat for travel, encounters and terrain.
function gwDomain(owner){
  if(/^v_/.test(owner))return Object.keys(GW_NAT).find(function(n){return GW_NAT[n].v===owner.slice(2);})||owner;
  return gwClan(owner).nat||owner;
}
function gwTileCol(id){
  var owner=gwDisp(id),color=gwClan(owner).c;
  if(/^#[0-9a-f]{3}$/i.test(color))color=color.replace(/[0-9a-f]/gi,function(v){return v+v;});
  return gwMix(color,'#d8c7a0',0.16);
}
function gwGeo(){var g=gwBuild();if(GWV.geo)return GWV.geo;var r=gwRng(5),E={},list=[];
  function noisy(a,b){var out=[a];(function rec(p,q,d){var dx=q[0]-p[0],dy=q[1]-p[1],l=Math.sqrt(dx*dx+dy*dy);if(l<3.5||d>4){out.push(q);return;}var o=(r()-0.5)*0.42*l,m=[(p[0]+q[0])/2-dy/l*o,(p[1]+q[1])/2+dx/l*o];rec(p,m,d+1);rec(m,q,d+1);})(a,b,0);return out;}
  g.tiles.forEach(function(t){var pts=[];for(var k=0;k<t.v.length;k++){var j=t.e[k],A=t.v[k],B=t.v[(k+1)%t.v.length],seg;
      if(j<0)seg=[A,B];else{var key=Math.min(t.i,j)+'_'+Math.max(t.i,j),e=E[key];if(!e){e=E[key]={a:t.i,b:j,pts:noisy(A,B)};list.push(e);}seg=e.a===t.i?e.pts:e.pts.slice().reverse();}
      for(var m=pts.length?1:0;m<seg.length;m++)pts.push(seg[m]);}
    t.poly=pts;});
  GWV.geo={E:list};gwRecolor();return GWV.geo;}
function gwPath(polys){var p=new Path2D();polys.forEach(function(P){p.moveTo(P[0][0],P[0][1]);for(var i=1;i<P.length;i++)p.lineTo(P[i][0],P[i][1]);p.closePath();});return p;}
function gwLines(es){var p=new Path2D();es.forEach(function(e){p.moveTo(e.pts[0][0],e.pts[0][1]);for(var i=1;i<e.pts.length;i++)p.lineTo(e.pts[i][0],e.pts[i][1]);});return p;}
function gwRecolor(){GWV.recolor=false;var g=GW,geo=GWV.geo;if(!geo)return;var groups={};g.tiles.forEach(function(t){t.own=gwDisp(t.id);t.domain=gwDomain(t.own);t.col=gwTileCol(t.id);(groups[t.col]=groups[t.col]||[]).push(t.poly);});
  geo.fills=Object.keys(groups).map(function(c){return [c,gwPath(groups[c])];});geo.land=gwPath(g.tiles.map(function(t){return t.poly;}));
  var me=gwMe(),coast=[],nat=[],clan=[],tile=[],mine=[];geo.E.forEach(function(e){if(e.b>=g.nLand){coast.push(e);if(g.tiles[e.a].own===me)mine.push(e);return;}var A=g.tiles[e.a],B=g.tiles[e.b];if((A.own===me)!==(B.own===me))mine.push(e);if(A.own===B.own)tile.push(e);else if(A.domain!==B.domain)nat.push(e);else clan.push(e);});
  geo.coast=gwLines(coast);geo.nat=gwLines(nat);geo.clan=gwLines(clan);geo.tile=gwLines(tile);geo.mine=gwLines(mine);
  // clan/village blocs (connected tiles under one owner) for the zoomed-out crests
  var seen={},blocs=[],ws=gwWS(),vn=S&&S.gw&&S.gw.vn||{};g.tiles.forEach(function(t){if(seen[t.id])return;var st=[t],comp=[];seen[t.id]=1;while(st.length){var q=st.pop();comp.push(q);q.nb.forEach(function(n){var u=g.byId[n];if(!seen[n]&&u.own===t.own){seen[n]=1;st.push(u);}});}
    if(!ws&&/^n_/.test(t.own))return;
    var mx=0,my=0;comp.forEach(function(q){mx+=q.cx;my+=q.cy;});mx/=comp.length;my/=comp.length;var best=comp[0],bd=1e18;comp.forEach(function(q){var d=(q.cx-mx)*(q.cx-mx)+(q.cy-my)*(q.cy-my);if(d<bd){bd=d;best=q;}});
    var cap=ws?null:comp.filter(function(q){return q.lm&&q.lm.cap;})[0],isCustom=!ws&&/^v_/.test(t.own)&&!!vn[t.own.slice(2)];
    if(!ws&&!cap&&!isCustom&&comp.length<8)return;if(cap)best=cap;blocs.push({own:t.own,nat:t.domain,n:cap?Math.max(comp.length,30):comp.length,x:best.cx,y:best.cy,cap:!!cap,custom:isCustom});});
  geo.blocs=blocs.sort(function(a,b){return b.n-a.n;});
  // nation label positions: centroid of each nation's largest connected component (keeps multi-island nations like Snow/Frost on land)
  var nSeen={},nBest={},nTot={};g.tiles.forEach(function(t){nTot[t.domain]=(nTot[t.domain]||0)+1;if(nSeen[t.id])return;var st=[t],comp=[];nSeen[t.id]=1;while(st.length){var q=st.pop();comp.push(q);q.nb.forEach(function(n){var u=g.byId[n];if(!nSeen[n]&&u.domain===t.domain){nSeen[n]=1;st.push(u);}});}
    if(!nBest[t.domain]||comp.length>nBest[t.domain].length)nBest[t.domain]=comp;});
  geo.natL=Object.keys(nBest).filter(function(n){return !!GW_NAT[n];}).map(function(n){var comp=nBest[n],mx=0,my=0;comp.forEach(function(q){mx+=q.cx;my+=q.cy;});mx/=comp.length;my/=comp.length;var nr=gwNearest(mx,my,true);if(!nr||nr.domain!==n){var best=comp[0],bd=1e18;comp.forEach(function(q){var d=(q.cx-mx)*(q.cx-mx)+(q.cy-my)*(q.cy-my);if(d<bd){bd=d;best=q;}});mx=best.cx;my=best.cy;}return {n:n,x:mx,y:my,c:nTot[n]};});
  geo.front=gwFront();GWV.dirty=2;}
var GW_EMB={};
function gwEmblem(ctx,x,y,r,k){var c=gwClan(k);ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle='rgba(18,13,9,.88)';ctx.fill();ctx.lineWidth=Math.max(1.2,r*0.16);ctx.strokeStyle=c.c;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*0.8,0,Math.PI*2);ctx.lineWidth=Math.max(0.6,r*0.05);ctx.strokeStyle='rgba(232,199,102,.7)';ctx.stroke();
  if(c.g==='fan'){var R0=r*0.46;ctx.beginPath();ctx.arc(0,-r*0.12,R0,Math.PI,0);ctx.closePath();ctx.fillStyle='#d42a2a';ctx.fill();ctx.beginPath();ctx.arc(0,-r*0.12,R0,0,Math.PI);ctx.closePath();ctx.fillStyle='#f3ece0';ctx.fill();ctx.fillRect(-r*0.07,-r*0.12+R0*0.9,r*0.14,r*0.36);}
  else if(c.g==='spiral'){ctx.beginPath();for(var a=0;a<Math.PI*5.2;a+=0.2){var rr=r*0.06+a*r*0.042;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.lineWidth=Math.max(1,r*0.13);ctx.strokeStyle=c.c==='#6a625c'?'#9a928c':'#ff7a3a';ctx.lineCap='round';ctx.stroke();}
  else{ctx.fillStyle='#f3e6c8';ctx.font='700 '+Math.round(r*1.05)+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Sans CJK JP",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c.g,0,r*0.06);}
  ctx.restore();}
function gwEmbURL(k){if(GW_EMB[k])return GW_EMB[k];try{var cv=document.createElement('canvas');cv.width=cv.height=64;gwEmblem(cv.getContext('2d'),32,32,29,k);GW_EMB[k]=cv.toDataURL();}catch(e){GW_EMB[k]='';}return GW_EMB[k];}
function gwPatterns(ctx){if(GWV.pat)return;var w=document.createElement('canvas');w.width=w.height=240;var c=w.getContext('2d'),r=gwRng(3);c.strokeStyle='rgba(120,160,190,.09)';c.lineCap='round';
  for(var i=0;i<46;i++){var x=r()*240,y=r()*240,l=10+r()*26;c.lineWidth=0.6+r()*1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-4-r()*4,x+l,y);c.stroke();for(var dx=-240;dx<=240;dx+=240)for(var dy=-240;dy<=240;dy+=240)if(dx||dy){c.beginPath();c.moveTo(x+dx,y+dy);c.quadraticCurveTo(x+dx+l/2,y+dy-6,x+dx+l,y+dy);c.stroke();}}
  var p=document.createElement('canvas');p.width=p.height=128;var pc=p.getContext('2d'),im=pc.createImageData(128,128);for(var j=0;j<im.data.length;j+=4){var v=150+Math.floor(r()*80);im.data[j]=v;im.data[j+1]=v-12;im.data[j+2]=v-34;im.data[j+3]=26;}pc.putImageData(im,0,0);
  GWV.pat={wave:ctx.createPattern(w,'repeat'),paper:ctx.createPattern(p,'repeat')};}
function gwZ(){return GWV.s/GWV.fit;}
function gwSm(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
function gwPaint(ctx,dpr,W,H,s,ox,oy,now,mode){var z=s/GWV.fit,geo=gwGeo(),g=GW,ST=mode==='static',AN=mode==='anim';gwPatterns(ctx);
  var anim=false;
  if(ST){ctx.setTransform(dpr,0,0,dpr,0,0);var gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0c1118');gr.addColorStop(1,'#131c26');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  ctx.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);var lw=1/s; // 1 screen px in world units
  var x0=-ox/s,y0=-oy/s,x1=(W-ox)/s,y1=(H-oy)/s;
  ctx.save();ctx.scale(0.7,0.7);ctx.fillStyle=GWV.pat.wave;ctx.fillRect(x0/0.7,y0/0.7,(x1-x0)/0.7,(y1-y0)/0.7);ctx.restore();
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle='rgba(120,170,200,.10)';ctx.lineWidth=14*lw;ctx.stroke(geo.coast);ctx.strokeStyle='rgba(120,170,200,.08)';ctx.lineWidth=28*lw;ctx.stroke(geo.coast);
  geo.fills.forEach(function(f){ctx.fillStyle=f[0];ctx.fill(f[1]);});
  try{if(GWV.pat.paper.setTransform&&typeof DOMMatrix!=='undefined')GWV.pat.paper.setTransform(new DOMMatrix().scale(0.4,0.4));}catch(e){}ctx.fillStyle=GWV.pat.paper;ctx.fill(geo.land);
  var ta=gwSm(1.5,2.3,z);if(ta>0){ctx.strokeStyle='rgba(40,26,14,'+(0.42*ta)+')';ctx.lineWidth=0.7*lw;ctx.stroke(geo.tile);}
  ctx.strokeStyle='rgba(32,20,10,.62)';ctx.lineWidth=(z>2?1.3:1)*lw;ctx.stroke(geo.clan);
  }
  ctx.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);var lw=1/s,x0=-ox/s,y0=-oy/s,x1=(W-ox)/s,y1=(H-oy)/s;
  if(AN){var fr=geo.front,fk=Object.keys(fr);if(fk.length){anim=true;var pa=0.18+0.16*Math.sin(now/260);ctx.fillStyle='rgba(230,40,40,'+pa+')';fk.forEach(function(id){var t=g.byId[id];ctx.fill(gwTP(t));});
    if(z>1.6){ctx.strokeStyle='rgba(255,80,60,'+(0.5+pa)+')';ctx.lineWidth=1.4*lw;fk.forEach(function(id){ctx.stroke(gwTP(g.byId[id]));});}}
  if(GWV.flash&&now-GWV.flashT<3000){anim=true;var fa=1-(now-GWV.flashT)/3000,ft=g.byId[GWV.flash];ctx.fillStyle='rgba(255,236,160,'+(0.55*fa*(0.6+0.4*Math.sin(now/90)))+')';ctx.fill(gwTP(ft));}
  }
  if(ST){ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=3.6*lw;ctx.stroke(geo.nat);ctx.strokeStyle='#d8ad4c';ctx.lineWidth=1.7*lw;ctx.stroke(geo.nat);
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=4.4*lw;ctx.stroke(geo.coast);ctx.strokeStyle='#e0b452';ctx.lineWidth=2*lw;ctx.stroke(geo.coast);
  if(z>1.2&&geo.mine){ctx.strokeStyle='rgba(255,226,120,.72)';ctx.setLineDash([4*lw,3*lw]);ctx.lineWidth=1.5*lw;ctx.stroke(geo.mine);ctx.setLineDash([]);}
  }
  if(AN&&GWV.sel){var st=g.byId[GWV.sel];ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=5*lw;ctx.stroke(gwTP(st));ctx.strokeStyle='#fff6d8';ctx.lineWidth=2.4*lw;ctx.stroke(gwTP(st));}
  // ---- screen-space layer ----
  ctx.setTransform(dpr,0,0,dpr,0,0);function SX(x){return x*s+ox;}function SY(y){return y*s+oy;}function vis(x,y,m){return x>-m&&y>-m&&x<W+m&&y<H+m;}
  var serif='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Sans CJK JP",serif';ctx.textAlign='center';ctx.textBaseline='middle';
  function txt(t,x,y,f,fill,sw,a){ctx.globalAlpha=a==null?1:a;ctx.font=f;ctx.lineWidth=sw;ctx.strokeStyle='rgba(12,8,4,.9)';ctx.strokeText(t,x,y);ctx.fillStyle=fill;ctx.fillText(t,x,y);ctx.globalAlpha=1;}
  if(ST){
  var vm=!gwWS(),tileSz=27*s,perTile=tileSz>=64,hasVil={};if(vm)geo.blocs.forEach(function(b){if(b.nat)hasVil[b.nat]=1;});
  // nation kanji + names (faded when zoomed far in; in village mode, small nations with a hidden village crest skip the duplicate kanji behind the crest)
  GWV._lab=[];var na=1-0.6*gwSm(2.6,4,z);geo.natL.forEach(function(L){var x=SX(L.x),y=SY(L.y);if(!vis(x,y,80))return;var big=L.c>=40,k=Math.round((big?30:17)*Math.pow(z,0.45));
    if(vm&&!big&&hasVil[L.n]&&!perTile){if(z>1.8)txt(GW_NAT[L.n].n,x,y+Math.min(18,9*Math.pow(z,0.5))+10,'700 '+Math.round(9*Math.pow(z,0.3))+'px Georgia,serif','#f3e6c8',3,na*0.88);return;}
    txt(GW_NAT[L.n].k,x,y,'900 '+k+'px '+serif,'#f0cf72',big?4:3,na*(big?0.92:0.8));if(z<2.6)GWV._lab.push([x,y+k*0.18,k*0.72]);if(big||z>1.8)txt(GW_NAT[L.n].n,x,y+k*0.72,'700 '+Math.round((big?11:9)*Math.pow(z,0.3))+'px Georgia,serif','#f3e6c8',3,na*0.9);});
  // clan/village crests: blocs when zoomed out, every tile when zoomed in
  var placed=GWV._lab.slice(),homeEmb=null,me=gwMe();
  if(z<1.9&&gwWS())g.tiles.forEach(function(t){if(!t.lm||!t.lm.cap)return;var x=SX(t.cx),y=SY(t.cy);ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fillStyle=t.lm.cap===(S&&S.village)?'#ffd25a':'#ff8a1a';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#120c08';ctx.stroke();});
  function hits(x,y,r){for(var i=0;i<placed.length;i++){var p=placed[i],dx=p[0]-x,dy=p[1]-y;if(dx*dx+dy*dy<Math.pow((p[2]+r)*0.95,2))return true;}return false;}
  function free(x,y,r){if(hits(x,y,r))return false;placed.push([x,y,r]);return true;}
  function placeNear(x,y,r){if(!hits(x,y,r)){placed.push([x,y,r]);return [x,y];}var dirs=[[1,0],[0.7,-0.7],[0,-1],[-0.7,-0.7],[-1,0],[0.7,0.7],[0,1],[-0.7,0.7]];for(var step=1;step<=4;step++){var d=r*(1.1+step*0.85);for(var i=0;i<dirs.length;i++){var nx=x+dirs[i][0]*d,ny=y+dirs[i][1]*d;if(!hits(nx,ny,r)){placed.push([nx,ny,r]);return [nx,ny];}}}placed.push([x,y,r]);return [x,y];}
  if(!perTile){geo.blocs.forEach(function(b){var r=vm?Math.min(18,9*Math.pow(z,0.5)):Math.min(22,5+Math.sqrt(b.n)*2.3*Math.pow(z,0.55));if(b.n<2&&z<1.6&&!b.custom)return;var x=SX(b.x),y=SY(b.y);if(!vis(x,y,40))return;
    if(vm){var pt=placeNear(x,y,r);gwEmblem(ctx,pt[0],pt[1],r,b.own);if(b.own===me&&!homeEmb)homeEmb=[pt[0],pt[1],r];}
    else if(free(x,y,r))gwEmblem(ctx,x,y,r,b.own);});}
  else{var r=Math.min(26,tileSz*0.2);g.tiles.forEach(function(t){var x=SX(t.cx),y=SY(t.cy);if(!vis(x,y,60))return;var noV=vm&&/^n_/.test(t.own);if(!noV)gwEmblem(ctx,x,y-(z>3.4?r*0.45:0),r,t.own);
      if(z>3.4){txt(t.n,x,y+(noV?0:r*0.95),'700 '+Math.round(Math.min(14,8+z*0.9))+'px Georgia,serif','#fff4dc',3);var T=GW_TER[t.ter];if(T&&z>4.6)txt(T[0],x,y+(noV?14:r*0.95+14),'12px sans-serif','#fff',0);}});}
  // landmarks
  if(z>1.9){var la=gwSm(1.9,2.4,z),yLm=curYear();g.tiles.forEach(function(t){if(!t.lm)return;if(t.lm.cap&&(gwWS()||(t.lm.cap==='village_oto'&&yLm<50)))return;var x=SX(t.cx),y=SY(t.cy)+(perTile?-Math.min(26,tileSz*0.2)*1.9:0);if(!vis(x,y,40))return;ctx.globalAlpha=la;ctx.font='16px sans-serif';ctx.fillText(t.lm.i,x,y-10);ctx.globalAlpha=1;
      if(z>2.4)txt(t.lm.n,x,y+6,'italic 700 '+Math.round(Math.min(14,9+z))+'px Georgia,serif',t.lm.cap?'#ffd25a':'#e6f0ff',3,la);});}
  }
  // tailed beasts: wild markers glow (before the first Kage Summit), sealed ones sit dim at their village
  if(AN&&z>1.9&&S){anim=true;var y=curYear(),gg=gwEnsure(),seen={};GW_BJ.forEach(function(b){var bw=window.BJ&&BJ.who?BJ.who(b[0]):null;if(bw&&(bw.aka||bw.jar))return;var wild=bw?!!bw.wild:y<GW_SEAL_Y,id=wild?gg.bj[b[0]]:g.cap[(bw&&bw.vil)||b[5]];if(!wild&&z<3.4)return;if(!id||!g.byId[id])return;var t=g.byId[id],si=wild?0:(seen[id]=(seen[id]||0)+1)-1,x=SX(t.cx)+(wild?0:-46-si*20),yy=SY(t.cy)+(wild?0:-34);if(!vis(x,yy,40))return;
    if(wild){var gl=ctx.createRadialGradient(x,yy,2,x,yy,22+3*Math.sin(now/300+b[2]));gl.addColorStop(0,b[4]);gl.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=0.85;ctx.fillStyle=gl;ctx.beginPath();ctx.arc(x,yy,26,0,7);ctx.fill();ctx.globalAlpha=1;}
    ctx.beginPath();ctx.arc(x,yy,wild?8:6,0,7);ctx.fillStyle=wild?'#1a0f08':'rgba(26,15,8,.7)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=b[4];ctx.stroke();txt(String(b[2]),x,yy+0.5,'800 '+(wild?10:8)+'px sans-serif',b[4],2,wild?1:0.7);
    if(z>2.8&&wild)txt(b[1],x,yy+16,'700 10px Georgia,serif',b[4],3,wild?1:0.7);});}
  // home star
  if(ST&&S){if(homeEmb){txt('★',homeEmb[0]+homeEmb[2]*0.72,homeEmb[1]-homeEmb[2]*0.72,'900 '+(z>1.9?16:13)+'px sans-serif','#ffd25a',3);}else{var h=g.byId[gwHome()];if(h){var hx=SX(h.cx),hy=SY(h.cy);txt('★',hx+(z>1.9?16:0),hy-(z>1.9?18:9),'900 '+(z>1.9?18:14)+'px sans-serif','#ffd25a',3);}}}
  if(AN)gwSyncQuestPins(SX,SY,W,H);
  return anim;}
/* cached static layer (ocean, land, borders, crests, labels) with a margin; pans blit it, pinches scale it, idle re-renders it */
function gwFrame(now){if(GWV.recolor&&GWV.geo)gwRecolor();var cv=GWV.cv;if(!cv||!GWV.open)return;var ctx=GWV.ctx,dpr=GWV.dpr,W=GWV.cw,H=GWV.ch,s=GWV.s,ox=GWV.ox,oy=GWV.oy,c=GWV.cache,M=Math.round(Math.max(W,H)*0.3),idle=!Object.keys(GWV.P).length&&!GWV.anim;
  var k=c?s/c.s:1,off=c&&(Math.abs(ox-c.ox)>M*0.95||Math.abs(oy-c.oy)>M*0.95),need=!c||GWV.dirty===2||c.dpr!==dpr||c.W!==W||c.H!==H||off||k<0.55||k>1.8||(idle&&Math.abs(k-1)>0.002);
  if(need){if(!c||c.W!==W||c.H!==H||c.dpr!==dpr){var cc=document.createElement('canvas');cc.width=Math.round((W+2*M)*dpr);cc.height=Math.round((H+2*M)*dpr);c=GWV.cache={cv:cc,ctx:cc.getContext('2d'),W:W,H:H,dpr:dpr,M:M};}
    c.s=s;c.ox=ox;c.oy=oy;M=c.M;gwPaint(c.ctx,dpr,W+2*M,H+2*M,s,ox+M,oy+M,now,'static');k=1;}
  M=c.M;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0f161f';ctx.fillRect(0,0,W,H);
  ctx.setTransform(dpr*k,0,0,dpr*k,dpr*(ox-(c.ox+M)*k),dpr*(oy-(c.oy+M)*k));ctx.imageSmoothingEnabled=true;ctx.drawImage(c.cv,0,0,W+2*M,H+2*M);
  var anim=gwPaint(ctx,dpr,W,H,s,ox,oy,now,'anim');
  if(GWV.zl)GWV.zl.textContent=(s/GWV.fit).toFixed(1)+'x';
  GWV.dirty=(anim||GWV.anim||Math.abs(k-1)>0.002||Object.keys(GWV.P).length)?1:0;}
function gwTP(t){if(!t._p)t._p=gwPath([t.poly]);return t._p;}
function gwLoop(now){if(!GWV.open){GWV.raf=0;return;}if(GWV.anim)GWV.anim(now);if(GWV.dirty)gwFrame(now);GWV.raf=requestAnimationFrame(gwLoop);}
/* ----- overlay, gestures, bottom sheet ----- */
var GW_CSS='#gw-ov{position:fixed;inset:0;z-index:200;background:#0c1118;display:none;touch-action:none;user-select:none;-webkit-user-select:none}#gw-ov.on{display:block}#gw-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}'+
 '.gw-top{position:absolute;left:0;right:0;top:0;display:flex;gap:6px;align-items:center;padding:8px 8px 18px;background:linear-gradient(#0c1118ee,#0c111800);pointer-events:none}.gw-top>*{pointer-events:auto}.gw-ttl{flex:1;color:#f0cf72;font:700 15px Georgia,serif;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.gw-b{background:#1a130dcc;border:1px solid #8a6a2a;color:#f3e6c8;border-radius:10px;min-width:40px;height:40px;font-size:17px;padding:0 9px}.gw-b:active{background:#3a2a14}'+
 '.gw-zoom{position:absolute;right:10px;bottom:56px;display:flex;flex-direction:column;gap:8px}.gw-zoom .gw-b{width:44px;height:44px;font-size:22px;font-weight:700}'+
 '.gw-zl{position:absolute;left:10px;bottom:12px;color:#d8c7a0;font:600 11px sans-serif;background:#0c1118bb;padding:4px 8px;border-radius:8px;border:1px solid #3a2c18}'+
 '.gw-sheet{position:absolute;left:0;right:0;bottom:0;max-height:62%;overflow:auto;background:#17110cf5;border-top:2px solid #c99a3a;border-radius:16px 16px 0 0;padding:8px 14px 16px;color:#f3e6c8;transform:translateY(105%);transition:transform .22s ease;box-shadow:0 -8px 24px #000a}.gw-sheet.on{transform:none}'+
 '.gw-grab{width:40px;height:4px;border-radius:2px;background:#6a5434;margin:0 auto 8px}.gw-hd{display:flex;gap:10px;align-items:center}.gw-hd img{width:46px;height:46px}.gw-hd b{font:700 18px Georgia,serif;color:#ffe7a8}.gw-hd small{display:block;color:#c8b48c;font-size:12px}.gw-x{margin-left:auto}'+
 '.gw-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #2e2216;font-size:13px}.gw-row>span:first-child{color:#a8946c}.gw-row img{width:20px;height:20px;vertical-align:middle;margin-right:4px}'+
 '.gw-tier{display:inline-block;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:700;color:#120c08;margin-left:4px}.gw-rel{display:inline-block;padding:2px 9px;border-radius:9px;font-weight:700;font-size:12px}'+
 '.gw-rel.War{background:#8a1a1a;color:#fff}.gw-rel.Feud{background:#a8481a;color:#fff}.gw-rel.Truce{background:#4a4a3a;color:#eee}.gw-rel.Ally{background:#2a6a3a;color:#fff}.gw-rel.Vassal{background:#2a4a7a;color:#fff}.gw-rel.Own{background:#c99a3a;color:#120c08}'+
 '.gw-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.gw-acts button{min-height:48px;border-radius:10px;border:1px solid #8a6a2a;background:#2a1d12;color:#f3e6c8;font-weight:700;font-size:14px}.gw-acts button.red{background:#7a1a14;border-color:#c0402a}.gw-acts button[disabled]{opacity:.45}.gw-acts small{display:block;font-weight:400;font-size:10.5px;color:#d8c7a0;opacity:.85}'+
 '.gw-note{font-size:12px;color:#c8b48c;margin-top:8px}'+
 '.gw-top,.gw-zoom,.gw-zl{z-index:5}.gw-sheet{z-index:10}'+
 '#gw-qpins{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}'+
 '.gw-qpin{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;cursor:pointer;border:2px solid #141016;box-shadow:0 2px 8px rgba(0,0,0,.6);padding:0}'+
 '.gw-qpin.q-marker-gold{background:radial-gradient(circle at 35% 30%,#fff0a6,#ffd25a 60%,#b88218);color:#141016}'+
 '.gw-qpin.q-marker-gray{background:radial-gradient(circle at 35% 30%,#e2eaf2,#b8c4d0 65%,#7a8896);color:#141016}'+
 '.gw-qpin .gw-qc{position:absolute;top:-4px;right:-4px;min-width:14px;height:14px;border-radius:999px;background:#141016;color:#ffd25a;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 3px;border:1px solid #ffd25a}';
function gwUI(){if(document.getElementById('gw-ov'))return;var st=document.createElement('style');st.textContent=GW_CSS;document.head.appendChild(st);
  var d=document.createElement('div');d.id='gw-ov';d.innerHTML='<canvas id="gw-cv"></canvas><div id="gw-qpins"></div><div class="gw-top"><button class="gw-b" id="gw-x" aria-label="Close map">✕</button><div class="gw-ttl" id="gw-ttl"></div><button class="gw-b" id="gw-quests" aria-label="Quest Journal" title="Quest Journal">📜</button><button class="gw-b" data-gwt="rel" title="Villages">🤝</button><button class="gw-b" data-gwt="war" title="Wars">⚔️</button><button class="gw-b" data-gwt="forces" id="gw-forces" title="Forces">🛡️</button></div>'+
    '<div class="gw-zoom"><button class="gw-b" id="gw-zi" aria-label="Zoom in">+</button><button class="gw-b" id="gw-zo" aria-label="Zoom out">−</button><button class="gw-b" id="gw-zr" aria-label="Reset view">⌖</button></div><div class="gw-zl"><span id="gw-zl">1.0x</span> · pinch / scroll to zoom · tap a tile</div><div class="gw-sheet" id="gw-sheet"></div>';
  document.body.appendChild(d);var cv=document.getElementById('gw-cv');GWV.cv=cv;GWV.ctx=cv.getContext('2d');GWV.zl=document.getElementById('gw-zl');
  document.getElementById('gw-x').onclick=function(){gwClose();};var gq=document.getElementById('gw-quests');if(gq)gq.onclick=function(){gwClose(true);if(window.ShinobiLife&&ShinobiLife.quests)ShinobiLife.quests.openJournal();};
  document.getElementById('gw-zi').onclick=function(){gwZoomTo(GWV.s*1.6);};document.getElementById('gw-zo').onclick=function(){gwZoomTo(GWV.s/1.6);};document.getElementById('gw-zr').onclick=function(){gwReset(true);};
  Array.prototype.forEach.call(d.querySelectorAll('[data-gwt]'),function(b){b.onclick=function(){var t=b.getAttribute('data-gwt');gwClose(true);if(t==='rel'&&gwWS()){gwClanRelModal();return;}if(typeof worldModal==='function')worldModal(t);};});
  window.addEventListener('resize',function(){if(GWV.open)gwSize();});
  var P=GWV.P,tap=null,pin=null,vel=[0,0],lastM=0;
  cv.addEventListener('pointerdown',function(e){try{cv.setPointerCapture(e.pointerId);}catch(x){}P[e.pointerId]=[e.clientX,e.clientY];GWV.anim=null;var ks=Object.keys(P);
    if(ks.length===1){tap={x:e.clientX,y:e.clientY,t:Date.now(),m:0};vel=[0,0];}else if(ks.length===2){tap=null;var a=P[ks[0]],b=P[ks[1]];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,s:GWV.s,mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2,wx:((a[0]+b[0])/2-GWV.ox)/GWV.s,wy:((a[1]+b[1])/2-GWV.oy)/GWV.s};}});
  cv.addEventListener('pointermove',function(e){var p=P[e.pointerId];if(!p)return;var dx=e.clientX-p[0],dy=e.clientY-p[1];P[e.pointerId]=[e.clientX,e.clientY];var ks=Object.keys(P);
    if(ks.length>=2&&pin){var a=P[ks[0]],b=P[ks[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;GWV.s=gwClampS(pin.s*d/pin.d);GWV.ox=mx-pin.wx*GWV.s;GWV.oy=my-pin.wy*GWV.s;gwClampO();GWV.dirty=1;return;}
    if(ks.length===1){GWV.ox+=dx;GWV.oy+=dy;gwClampO();GWV.dirty=1;var now=Date.now(),dt=Math.max(1,now-lastM);lastM=now;vel=[dx/dt*16,dy/dt*16];if(tap){tap.m+=Math.abs(dx)+Math.abs(dy);}}});
  function up(e){var had=!!P[e.pointerId];delete P[e.pointerId];var ks=Object.keys(P);if(!had)return;
    if(ks.length<2&&pin){pin=null;if(ks.length===1)tap=null;return;}
    if(!ks.length&&tap){if(tap.m<9&&Date.now()-tap.t<500){gwTap(e.clientX,e.clientY);}else if(Date.now()-lastM<60&&(Math.abs(vel[0])+Math.abs(vel[1]))>2){var v=vel.slice();GWV.anim=function(){v[0]*=0.92;v[1]*=0.92;GWV.ox+=v[0];GWV.oy+=v[1];gwClampO();GWV.dirty=1;if(Math.abs(v[0])+Math.abs(v[1])<0.3)GWV.anim=null;};}tap=null;}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',function(e){e.preventDefault();var f=Math.exp(-e.deltaY*(e.ctrlKey?0.01:0.0016));gwZoomAt(e.clientX,e.clientY,GWV.s*f);},{passive:false});}
function gwSize(){var cv=GWV.cv,dpr=Math.min(3,window.devicePixelRatio||1),w=window.innerWidth,h=window.innerHeight;var oldFit=GWV.fit;GWV.cw=w;GWV.ch=h;GWV.dpr=dpr;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);GWV.fit=Math.min(w/GW_W,h/GW_H);if(oldFit&&GWV.s)GWV.s=GWV.s*GWV.fit/oldFit;gwClampO();GWV.dirty=1;}
function gwClampS(s){return Math.max(GWV.fit*0.9,Math.min(GWV.fit*7,s));}
function gwClampO(){var s=GWV.s,W=GWV.cw,H=GWV.ch;GWV.ox=Math.min(W*0.5,Math.max(W*0.5-GW_W*s,GWV.ox));GWV.oy=Math.min(H*0.5,Math.max(H*0.5-GW_H*s,GWV.oy));}
function gwZoomAt(px,py,ns){ns=gwClampS(ns);var wx=(px-GWV.ox)/GWV.s,wy=(py-GWV.oy)/GWV.s;GWV.s=ns;GWV.ox=px-wx*ns;GWV.oy=py-wy*ns;gwClampO();GWV.dirty=1;}
function gwAnimTo(ns,wx,wy,ms){ns=gwClampS(ns);var s0=GWV.s,ox0=GWV.ox,oy0=GWV.oy,t0=performance.now(),D=ms||240,tx=GWV.cw/2-wx*ns,ty=GWV.ch*0.42-wy*ns;
  GWV.anim=function(now){var k=Math.min(1,(now-t0)/D),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;GWV.s=s0+(ns-s0)*e;GWV.ox=ox0+(tx-ox0)*e;GWV.oy=oy0+(ty-oy0)*e;gwClampO();GWV.dirty=1;if(k>=1)GWV.anim=null;};}
function gwZoomTo(ns){var cx=(GWV.cw/2-GWV.ox)/GWV.s,cy=(GWV.ch*0.42-GWV.oy)/GWV.s;gwAnimTo(ns,cx,cy);}
function gwReset(anim){var h=GW.byId[gwHome()]||{cx:GW_W/2,cy:GW_H/2},ns=GWV.fit*1.8;if(anim)gwAnimTo(ns,h.cx,h.cy);else{GWV.s=gwClampS(ns);GWV.ox=GWV.cw/2-h.cx*GWV.s;GWV.oy=GWV.ch*0.42-h.cy*GWV.s;gwClampO();GWV.dirty=1;}}
function gwTap(x,y){var t=gwNearest((x-GWV.ox)/GWV.s,(y-GWV.oy)/GWV.s);if(!t){GWV.sel=null;gwSheet();GWV.dirty=1;return;}GWV.sel=t.id;gwSheet();GWV.dirty=1;
  var sy=t.cy*GWV.s+GWV.oy;if(sy>GWV.ch*0.38)gwAnimTo(Math.max(GWV.s,GWV.fit*2.2),t.cx,t.cy,300);}
function gwSyncQuestPins(SX,SY,W,H){
  var box=typeof document!=='undefined'&&document.getElementById('gw-qpins');if(!box)return;
  if(!window.ShinobiLife||!ShinobiLife.quests||typeof WR==='undefined'){box.innerHTML='';return;}
  var qm=ShinobiLife.quests.mapMarkers(),html='';
  WR.forEach(function(r){
    var m=qm[r[0]];if(!m)return;
    var x=SX(r[6][0]*GW_K),y=SY(r[6][1]*GW_K);
    if(x<18||y<18||x>W-18||y>H-18)return;
    var gold=m.tier==='gold';
    html+='<button type="button" class="gw-qpin q-map-marker '+(gold?'q-marker-gold':'q-marker-gray')+'" data-qreg="'+r[0]+'" style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px" aria-label="'+esc(r[1])+' quests" title="'+esc(r[1])+': '+m.count+' quest(s)">📜'+(m.count>1?'<span class="gw-qc">'+m.count+'</span>':'')+'</button>';
  });
  if(box._last!==html){
    box._last=html;box.innerHTML=html;
    Array.prototype.forEach.call(box.querySelectorAll('[data-qreg]'),function(b){
      b.onclick=function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();gwOpenQuestRegionSheet(b.getAttribute('data-qreg'));};
    });
  }
}
function gwOpenQuestRegionSheet(regId){
  var el=typeof document!=='undefined'&&document.getElementById('gw-sheet');if(!el||!window.ShinobiLife||!ShinobiLife.quests)return;
  var r=(typeof WR!=='undefined'?WR:[]).filter(function(x){return x[0]===regId;})[0];
  var name=r?r[1]:regId;
  var h='<div class="gw-grab"></div><div class="gw-hd"><div><b>📜 '+esc(name)+'</b><small>World Map Quest Markers</small></div><button class="gw-b gw-x" id="gw-sx" aria-label="Close">✕</button></div>'+
    ShinobiLife.quests.regionQuestsHTML(regId);
  el.innerHTML=h;el.classList.add('on');
  var sx=document.getElementById('gw-sx');if(sx)sx.onclick=function(){el.classList.remove('on');};
  Array.prototype.forEach.call(el.querySelectorAll('[data-qopen]'),function(b){
    b.onclick=function(){var qid=b.getAttribute('data-qopen');gwClose(true);ShinobiLife.quests.openQuest(qid);};
  });
}
function gwOpen(focus){if(HEADLESS||!S)return;gwBuild();gwUI();gwEnsure();var ov=document.getElementById('gw-ov');ov.classList.add('on');GWV.open=true;gwSize();gwGeo();
  var sid=(S.name||'')+'|'+S.by+'|'+(S.clan||'')+'|'+(S.village||'');if(!GWV.inited||GWV.sid!==sid){GWV.inited=1;GWV.sid=sid;GWV.sel=null;GWV.flash=null;gwReset(false);}
  gwRecolor();
  var isWs=gwWS();document.getElementById('gw-ttl').textContent='🗺️ '+(isWs?'Warring States clans':curYear()<=12?'Founding era':'Villages & nations')+' · Year '+curYear();var fb=document.getElementById('gw-forces');if(fb)fb.style.display=(!isWs&&typeof wdIsKage==='function'&&wdIsKage())?'':'none';var rb=ov.querySelector('[data-gwt="rel"]');if(rb){rb.style.display='';rb.title=isWs?'Clan relations':'Villages';}var wb=ov.querySelector('[data-gwt="war"]');if(wb)wb.style.display=isWs?'none':'';
  if(focus&&GW.byId[focus]){GWV.sel=focus;var t=GW.byId[focus];GWV.s=gwClampS(Math.max(GWV.s,GWV.fit*2.6));GWV.ox=GWV.cw/2-t.cx*GWV.s;GWV.oy=GWV.ch*0.36-t.cy*GWV.s;gwClampO();}
  gwSheet();GWV.dirty=2;if(!GWV.raf)GWV.raf=requestAnimationFrame(gwLoop);}
function gwClose(keepQ){var ov=document.getElementById('gw-ov');if(ov)ov.classList.remove('on');GWV.open=false;GWV.anim=null;if(!keepQ){if(typeof modalQ!=='undefined'&&modalQ.length&&!modalOn)nextModal();try{render();}catch(e){}}}
function gwSheetV(el,id){var t=GW.byId[id],N=GW_NAT[t.nat],o=gwDisp(id),c=gwClan(o),v=c.vil,g=gwEnsure(),T=GW_TER[t.ter],sc=g.sc[id]===curYear(),sp=g.spy[id]>=curYear()-4,y=curYear();
  var isOwnV=(v==='vf_own'&&S.vf&&S.vf.k==='own')||v===S.village;
  var k=null;try{k=v&&v!=='vf_own'&&typeof kageOf==='function'?kageOf(v,y):null;}catch(e){}var V=v&&typeof VILLAGES!=='undefined'?VILLAGES[v]||{}:{};
  var kTitle=v==='vf_own'&&S.vf&&S.vf.ttl?S.vf.ttl:(V.kage||'Kage');
  var kn=(v==='vf_own'&&S.vf&&S.vf.k==='own')||(v===S.village&&S.rank==='kage')?S.name+' (you)':k&&k.c?k.c.name:v?'no '+kTitle+' known':'—';
  var st=isOwnV?['Your village','Own']:v&&typeof wdStatus==='function'?wdStatus(v):o==='ruin'?['Ruins','Truce']:['Independent land','Truce'];var cls={ok:'Ally',no:'War',d:'Feud','':'Truce',Own:'Own',Truce:'Truce'}[st[1]]||'Truce';if(/Hostile/.test(st[0]))cls='Feud';
  var h='<div class="gw-grab"></div><div class="gw-hd"><img src="'+gwEmbURL(o)+'" alt=""><div><b>'+esc(t.n)+'</b><small>'+esc(N.n)+' '+N.k+' · '+(T?T[0]+' '+T[1]:'')+(t.coast?' · coast':'')+'</small></div><button class="gw-b gw-x" id="gw-sx" aria-label="Close">✕</button></div>'+
    '<div class="gw-row"><span>Held by</span><span><img src="'+gwEmbURL(o)+'" alt="">'+esc(c.n)+' · '+gwTilesD(o)+' tiles</span></div>'+
    (v?'<div class="gw-row"><span>'+esc(kTitle)+'</span><span>'+esc(kn)+'</span></div>':'')+
    '<div class="gw-row"><span>Relations</span><span class="gw-rel '+cls+'">'+esc(st[0])+'</span></div>'+
    (t.lm?'<div class="gw-row"><span>Landmark</span><span>'+t.lm.i+' '+esc(t.lm.n)+(t.lm.cap?' (hidden village)':'')+'</span></div>':'')+
    '<div class="gw-row"><span>Terrain</span><span>'+(T?T[0]+' favours '+esc(T[2]):'')+'</span></div>'+
    '<div class="gw-row"><span>Garrison</span><span>'+(sc||sp||isOwnV?gwGarLbl(gwGarrison(id))+(sp?' · 🕵️ agent inside':''):'Unknown (scout it)')+'</span></div>'+
    '<div class="gw-acts"><button data-ga="scout"'+(sc||!S.alive?' disabled':'')+'>🔭 Scout<small>'+(sc?'Scouted this year':'Free, once a year')+'</small></button>'+
    '<button data-ga="spy"'+(sp||isOwnV||S.age<14?' disabled':'')+'>🕵️ Spy<small>'+(sp?'Agent in place':isOwnV?'Your own village':'Plant an agent · 100 ryō')+'</small></button>'+
    '<button data-ga="wars">⚔️ War fronts<small>Tiles change hands in village wars</small></button><button data-ga="vils">🤝 Villages<small>Relations'+(typeof wdIsKage==='function'&&wdIsKage()?' & Kage powers':'')+'</small></button></div>'+
    '<div class="gw-note">Clan territories, clan crests and clan raids belong to the Warring States era. Now the map shows villages and nations.</div>';
  el.innerHTML=h;el.classList.add('on');document.getElementById('gw-sx').onclick=function(){GWV.sel=null;gwSheet();GWV.dirty=1;};
  Array.prototype.forEach.call(el.querySelectorAll('[data-ga]'),function(b){b.onclick=function(){var a=b.getAttribute('data-ga');if(a==='scout')gwScout(id);else if(a==='spy')gwSpy(id);else{gwClose(true);if(typeof worldModal==='function')worldModal(a==='wars'?'war':'rel');return;}try{save();}catch(e){}GWV.dirty=2;};});}
function gwSheet(){var el=typeof document!=='undefined'&&document.getElementById&&document.getElementById('gw-sheet');if(!el||!el.classList)return;var id=GWV.sel;if(!id||!GW||!GW.byId[id]){el.classList.remove('on');return;}
  if(GWV.geo)gwRecolor();if(!gwWS())return gwSheetV(el,id);var t=GW.byId[id],N=GW_NAT[t.nat],o=gwOwner(id),c=gwClan(o),hd=gwHead(o),tr=GW_TIER[hd.tr||c.tr]||GW_TIER.normal,rel=gwRel(o),g=gwEnsure(),T=GW_TER[t.ter],sc=g.sc[id]===curYear(),sp=g.spy[id]>=curYear()-4;
  var raid=gwCanRaid(id),dipOk=g.ap>0&&g.dip[o]!==curYear()&&S.age>=14&&rel!=='Own'&&rel!=='Ally'&&rel!=='Vassal'&&o!=='ruin',vas=rel==='Ally'&&o!=='ruin'&&g.dip[o]!==curYear()&&g.ap>0&&S.age>=14;
  var h='<div class="gw-grab"></div><div class="gw-hd"><img src="'+gwEmbURL(o)+'" alt=""><div><b>'+esc(t.n)+'</b><small>'+esc(N.n)+' '+N.k+' · '+(T?T[0]+' '+T[1]:'')+(t.coast?' · coast':'')+'</small></div><button class="gw-b gw-x" id="gw-sx" aria-label="Close">✕</button></div>'+
    '<div class="gw-row"><span>Controlling clan</span><span><img src="'+gwEmbURL(o)+'" alt="">'+esc(c.n)+' · '+gwTiles(o)+' tiles</span></div>'+
    '<div class="gw-row"><span>Clan head</span><span>'+esc(hd.n)+'<span class="gw-tier" style="background:'+tr[2]+'" title="'+esc(tr[1])+'">'+tr[0]+'</span></span></div>'+
    '<div class="gw-row"><span>Relations</span><span class="gw-rel '+rel+'">'+(rel==='Own'?'Your clan':rel)+'</span></div>'+
    (t.lm?'<div class="gw-row"><span>Landmark</span><span>'+t.lm.i+' '+esc(t.lm.n)+(t.lm.cap?' (hidden village)':'')+'</span></div>':'')+
    '<div class="gw-row"><span>Terrain</span><span>'+(T?T[0]+' favours '+esc(T[2]):'')+'</span></div>'+
    '<div class="gw-row"><span>Garrison</span><span>'+(sc||sp||rel==='Own'?gwGarLbl(gwGarrison(id))+(sp?' · 🕵️ agent inside':''):'Unknown (scout it)')+'</span></div>'+
    '<div class="gw-acts"><button data-ga="scout"'+(sc||!S.alive?' disabled':'')+'>🔭 Scout<small>'+(sc?'Scouted this year':'Free, once a year')+'</small></button>'+
    '<button data-ga="raid" class="red"'+(raid?' disabled':'')+'>⚔️ '+(o==='ruin'?'Claim':'Raid / Conquer')+'<small>'+esc(raid||'Fight '+gwRank(o)+'-rank defenders; win = tile is yours')+'</small></button>'+
    (vas?'<button data-ga="vassal">🙇 Demand vassalage<small>Better odds if you hold twice their tiles</small></button>':'<button data-ga="dip"'+(dipOk?'':' disabled')+'>🤝 Diplomacy<small>'+(rel==='Own'?'Your own clan':rel==='Ally'||rel==='Vassal'?'Already '+rel.toLowerCase():g.dip[o]===curYear()?'Envoys sent this year':S.age<14?'14+':'Send envoys: '+rel+' → '+(GW_REL[GW_REL.indexOf(rel)+1]||rel))+'</small></button>')+
    '<button data-ga="spy"'+(sp||rel==='Own'||S.age<14?' disabled':'')+'>🕵️ Spy<small>'+(sp?'Agent in place':rel==='Own'?'Your own tile':'Plant an agent · 100 ryō')+'</small></button></div>'+
    '<div class="gw-note">Map actions left this year: <b>'+g.ap+'</b>/3 · Scout and Spy are free of actions.</div>';
  el.innerHTML=h;el.classList.add('on');document.getElementById('gw-sx').onclick=function(){GWV.sel=null;gwSheet();GWV.dirty=1;};
  Array.prototype.forEach.call(el.querySelectorAll('[data-ga]'),function(b){b.onclick=function(){var a=b.getAttribute('data-ga');if(a==='scout')gwScout(id);else if(a==='raid')gwRaid(id);else if(a==='dip')gwDip(id);else if(a==='vassal')gwDip(id,true);else if(a==='spy')gwSpy(id);try{save();}catch(e){}GWV.dirty=2;};});}
/* the canvas map replaces the old SVG map tab (Villages / Wars / Forces tabs stay in the world modal) */
if(typeof worldModal==='function'){var _gwWM=worldModal;worldModal=function(t){if(!HEADLESS&&(t||'map')==='map'){gwOpen();return;}return _gwWM.apply(this,arguments);};}
if(typeof wdDraw==='function'){var _gwWD=wdDraw;wdDraw=function(){if(!HEADLESS&&WDV.t==='map'){modalOn=false;$('modal').classList.remove('on');gwOpen();return;}return _gwWD.apply(this,arguments);};}
/* village founding hook (for the clan/founding thread): GW_API.found(id,{n,g,c},tileIds) paints those tiles as that village after the Warring States */
function gwFound(id,info,tiles){var g=gwEnsure();g.vn=g.vn||{};g.vo=g.vo||{};g.vn[id]=info||{n:id};(tiles||[]).forEach(function(t){g.vo[t]=id;});GWV.dirty=2;if(GWV.geo)gwRecolor();}

function gwClanRelModal(){if(HEADLESS||!S)return;var g=gwBuild(),e=gwEnsure(),mine=gwMine(),counts={},seats={};
  g.tiles.forEach(function(t){var o=gwOwner(t.id);counts[o]=(counts[o]||0)+1;if(!seats[o])seats[o]=t.id;});
  var ids=Object.keys(counts).filter(function(k){return GW_CL[k];}).sort(function(a,b){if(a===mine)return -1;if(b===mine)return 1;return (counts[b]||0)-(counts[a]||0);});
  var h='<div class="muted" style="margin-bottom:8px">Warring States clan relations · Year '+curYear()+' (no shinobi villages exist yet).</div>';
  ids.forEach(function(id){var c=GW_CL[id],rel=gwRel(id),hd=gwHead(id),cnt=counts[id]||0,seat=(g.seat&&g.seat[id])||seats[id];
    var rc=rel==='Own'||rel==='Ally'||rel==='Vassal'?'good':(rel==='War'||rel==='Feud'?'bad':'');
    h+='<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;margin:6px 0">'
      +'<div style="min-width:0"><div style="font-weight:700"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+c.c+';margin-right:6px"></span>'+esc(c.n)+' Clan</div>'
      +'<div class="muted" style="font-size:12px">'+cnt+' tile'+(cnt===1?'':'s')+(hd&&hd.n?' · Head: '+esc(hd.n):'')+' · <b class="'+rc+'">'+esc(rel)+'</b></div></div>'
      +'<button class="chip actchip" data-gwfocus="'+esc(seat||'')+'">🗺️ Map</button></div>';
  });
  var ch=[];if(typeof cdpModal==='function')ch.push({text:'🤝 Open Clan Diplomacy',fn:function(){setTimeout(function(){cdpModal();},20);}});
  ch.push({text:'🗺️ Back to Map',fn:function(){setTimeout(function(){gwOpen();},20);}});
  ch.push({text:'Close'});
  queueModal({title:'🤝 Warring States Clan Relations',html:h,choices:ch,bind:function(){
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-gwfocus]'),function(b){b.onclick=function(){var tid=b.getAttribute('data-gwfocus');modalOn=false;$('modal').classList.remove('on');gwOpen(tid||null);};});
  }});
}
var GW_API={found:gwFound,ws:gwWS,disp:gwDisp,build:gwBuild,ensure:gwEnsure,owner:gwOwner,rel:gwRel,mine:gwMine,canRaid:gwCanRaid,raid:gwRaid,scout:gwScout,spy:gwSpy,dip:gwDip,year:gwYear,tiles:gwTiles,head:gwHead,front:gwFront,open:gwOpen,close:gwClose,nat:GW_NAT,clans:GW_CL,ter:GW_TER,view:GWV,clanRel:gwClanRelModal};
window.GW_API=GW_API;window.__gwF=function(n){gwFrame(n);};
