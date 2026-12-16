/* ---------- QoL: faces + emotions (every character gets a drawn icon; mood shows on the face) ---------- */
var FACE_HAIR={clan_uchiha:['#15121a','#1d1a24'],clan_uzumaki:['#c8322b','#b02a26'],clan_hyuga:['#2b2230','#3a2f3f'],clan_yamanaka:['#e8d27a','#f0dc8a'],clan_akimichi:['#8a3b26','#6e2e1f'],clan_nara:['#1c1a20'],clan_senju:['#3a2a1e','#2a2018','#e9e9ee'],clan_inuzuka:['#5a3a26','#3b2a1f'],clan_aburame:['#2e2a26'],clan_sarutobi:['#3a2e22'],clan_hatake:['#d9dbe3'],clan_kaguya:['#e6e6ea'],clan_hozuki:['#c9d7e6'],clan_yuki:['#1e1e2a'],clan_sabaku:['#b2552a','#c46a2c']};
var FACE_HAIR_ANY=['#15121a','#3a2a1e','#5a3a26','#8a5a2b','#c9a25a','#2e2a26','#6b4a3a','#a33a2a','#d9dbe3','#3b3550'];
var FACE_SKIN=['#f6d7bf','#efc9a8','#e2b48f','#d19f78','#b98260','#f2d0b4'];
function faceHash(s){s=String(s||'x');var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function faceEmo(v,o){ // relationship / mood number to an emotion
  o=o||{};if(o.dead)return 'dead';if(o.grief)return 'sad';
  if(v==null)return 'neutral';if(v>=45)return 'happy';if(v<=-35)return 'angry';if(v<=-10)return 'sad';return 'neutral';}
var FACE_EMO_LABEL={happy:'😊 happy',sad:'😢 sad',angry:'😠 angry',neutral:'😐 calm',dead:'🕯️ passed'};
function faceSVG(seed,o){
  o=o||{};var h=faceHash(seed),sex=o.sex||((h&1)?'m':'f'),age=o.age==null?25:o.age,emo=o.emo||'neutral',sz=o.size||40;
  var hairs=FACE_HAIR[o.clan]||FACE_HAIR_ANY,hair=hairs[(h>>>3)%hairs.length]; if(age>=62)hair='#bdbac4'; else if(age>=50&&(h>>>5)%3===0)hair='#8d8994';
  var skin=FACE_SKIN[(h>>>7)%FACE_SKIN.length], kid=age<12, hy=o.clan==='clan_hyuga', uc=o.clan==='clan_uchiha'&&o.eye;
  var eyeC=hy?'#e9e4f5':(o.eye==='red'||uc)?'#d0222e':['#2b1d14','#3a2a1e','#1d2a3a','#2a3a22'][(h>>>9)%4];
  var cy=kid?23:22,r=kid?11.5:11; var s='<svg class="face'+(o.dead?' fdead':'')+'" viewBox="0 0 40 40" width="'+sz+'" height="'+sz+'" aria-hidden="true">';
  s+='<rect width="40" height="40" rx="10" fill="'+(o.bg||['#2a2333','#232a36','#2f2629','#23302a'][(h>>>11)%4])+'"/>';
  var style=(h>>>13)%4;
  if(sex==='f'&&!kid)s+='<path d="M'+(20-r-2)+' '+(cy-2)+' Q'+(20-r-3)+' '+(cy+14)+' '+(20-r+3)+' '+(cy+15)+' L'+(20+r-3)+' '+(cy+15)+' Q'+(20+r+3)+' '+(cy+14)+' '+(20+r+2)+' '+(cy-2)+' Z" fill="'+hair+'"/>';
  if(o.clan==='clan_nara'&&sex==='m')s+='<path d="M17 6 L20 1 L23 6 Z" fill="'+hair+'"/>';
  s+='<rect x="17" y="'+(cy+8)+'" width="6" height="6" fill="'+skin+'"/><path d="M8 40 Q20 '+(cy+9)+' 32 40 Z" fill="'+(o.coat||'#3a4a3a')+'"/>';
  s+='<ellipse cx="20" cy="'+cy+'" rx="'+r+'" ry="'+(r+1)+'" fill="'+skin+'"/>';
  // hair top
  if(style===0||sex==='f')s+='<path d="M'+(20-r-1)+' '+(cy+1)+' Q'+(20-r)+' '+(cy-r-4)+' 20 '+(cy-r-3)+' Q'+(20+r)+' '+(cy-r-4)+' '+(20+r+1)+' '+(cy+1)+' Q'+(20+4)+' '+(cy-6)+' 20 '+(cy-5)+' Q'+(20-5)+' '+(cy-6)+' '+(20-r-1)+' '+(cy+1)+' Z" fill="'+hair+'"/>';
  else if(style===1)s+='<path d="M'+(20-r-1)+' '+(cy)+' L'+(20-r+1)+' '+(cy-r-5)+' L'+(20-3)+' '+(cy-r-1)+' L20 '+(cy-r-7)+' L'+(20+3)+' '+(cy-r-1)+' L'+(20+r-1)+' '+(cy-r-5)+' L'+(20+r+1)+' '+(cy)+' Q20 '+(cy-7)+' '+(20-r-1)+' '+cy+' Z" fill="'+hair+'"/>';
  else if(style===2)s+='<path d="M'+(20-r-1)+' '+(cy-1)+' Q20 '+(cy-r-8)+' '+(20+r+1)+' '+(cy-1)+' L'+(20+r-2)+' '+(cy-5)+' L'+(20+2)+' '+(cy-4)+' L'+(20-3)+' '+(cy-6)+' L'+(20-r+1)+' '+(cy-4)+' Z" fill="'+hair+'"/>';
  else s+='<path d="M'+(20-r)+' '+(cy-2)+' Q20 '+(cy-r-5)+' '+(20+r)+' '+(cy-2)+' Q20 '+(cy-r+1)+' '+(20-r)+' '+(cy-2)+' Z" fill="'+hair+'"/>';
  if(o.band&&!kid)s+='<rect x="'+(20-r)+'" y="'+(cy-6)+'" width="'+(2*r)+'" height="3.2" rx="1" fill="#2f3a5a"/><rect x="16.5" y="'+(cy-6)+'" width="7" height="3.2" rx=".6" fill="#c9ced8"/>';
  // eyes + brows by emotion
  var ey=cy+1, ex=4.2;
  if(emo==='dead'){s+='<path d="M'+(20-ex-1.5)+' '+ey+' h3 M'+(20+ex-1.5)+' '+ey+' h3" stroke="#3a2a2a" stroke-width="1.3"/>';}
  else{s+='<circle cx="'+(20-ex)+'" cy="'+ey+'" r="1.7" fill="'+eyeC+'"/><circle cx="'+(20+ex)+'" cy="'+ey+'" r="1.7" fill="'+eyeC+'"/>';
    if(hy)s+='<circle cx="'+(20-ex)+'" cy="'+ey+'" r=".5" fill="#b8a9d9"/><circle cx="'+(20+ex)+'" cy="'+ey+'" r=".5" fill="#b8a9d9"/>';
    else if(uc)s+='<circle cx="'+(20-ex)+'" cy="'+ey+'" r=".6" fill="#111"/><circle cx="'+(20+ex)+'" cy="'+ey+'" r=".6" fill="#111"/>';}
  var bc='#2a2026',by=ey-3.4;
  if(emo==='angry')s+='<path d="M'+(20-ex-2.5)+' '+(by-1)+' L'+(20-ex+2)+' '+(by+1)+' M'+(20+ex+2.5)+' '+(by-1)+' L'+(20+ex-2)+' '+(by+1)+'" stroke="'+bc+'" stroke-width="1.2" stroke-linecap="round"/>';
  else if(emo==='sad')s+='<path d="M'+(20-ex-2.5)+' '+(by+1)+' L'+(20-ex+2)+' '+(by-1)+' M'+(20+ex+2.5)+' '+(by+1)+' L'+(20+ex-2)+' '+(by-1)+'" stroke="'+bc+'" stroke-width="1.1" stroke-linecap="round"/><path d="M'+(20+ex+.5)+' '+(ey+2)+' q-.8 1.8 0 2.4 q.8-.6 0-2.4" fill="#7ec8ff"/>';
  else s+='<path d="M'+(20-ex-2.2)+' '+by+' h4.2 M'+(20+ex-2)+' '+by+' h4.2" stroke="'+bc+'" stroke-width="1" stroke-linecap="round" opacity=".8"/>';
  var my=cy+6;
  if(emo==='happy')s+='<path d="M16.5 '+my+' Q20 '+(my+3.4)+' 23.5 '+my+'" stroke="#7a3a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
  else if(emo==='sad'||emo==='dead')s+='<path d="M17 '+(my+1.6)+' Q20 '+(my-1)+' 23 '+(my+1.6)+'" stroke="#7a3a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  else if(emo==='angry')s+='<path d="M16.8 '+(my+1)+' L23.2 '+(my+.2)+'" stroke="#7a3a3a" stroke-width="1.4" stroke-linecap="round"/>';
  else s+='<path d="M17.5 '+(my+.6)+' h5" stroke="#7a3a3a" stroke-width="1.1" stroke-linecap="round"/>';
  if(emo==='happy'||emo==='angry')s+='<circle cx="'+(20-ex-2)+'" cy="'+(my-1)+'" r="1.4" fill="'+(emo==='angry'?'#ff4d4d':'#ff8a8a')+'" opacity=".35"/><circle cx="'+(20+ex+2)+'" cy="'+(my-1)+'" r="1.4" fill="'+(emo==='angry'?'#ff4d4d':'#ff8a8a')+'" opacity=".35"/>';
  if(o.mark)s+='<path d="M'+(20-r+2)+' '+(cy+3)+' l2 1 M'+(20+r-2)+' '+(cy+3)+' l-2 1" stroke="'+o.mark+'" stroke-width="1"/>';
  return s+'</svg>';
}
/* one call for any person-like object: canon char, family member, kid, partner, tree node, player */
function personFace(p,o){
  o=o||{};if(!p)return faceSVG('?',o);
  var age=o.age!=null?o.age:(p.age!=null?p.age:(p.by!=null&&typeof charAgeIn==='function'?charAgeIn(p,curYear()):25));
  var sex=p.sex||(typeof sexOf==='function'&&p.id&&/^char_/.test(p.id)?sexOf(p):null);
  var rel=o.rel!=null?o.rel:(p.rel!=null?p.rel:(S&&S.npc&&p.id&&S.npc[p.id]?S.npc[p.id].rel:null));
  var dead=p.alive===false||o.dead;
  var emo=o.emo||faceEmo(rel,{dead:dead});
  return faceSVG(p.id||p.name,{sex:sex,age:age,clan:p.clan,emo:emo,size:o.size,band:age>=12&&o.band!==false,eye:(p.kg||[]).indexOf&&(p.kg||[]).indexOf('kg_sharingan')>=0?'red':null,dead:dead,coat:o.coat});
}
function playerFace(sz){
  if(!S)return '';var emo=S.alive?faceEmo(S.happiness>=70?50:S.happiness<=25?-40:S.happiness<=40?-15:0):'dead';
  return faceSVG('me'+S.born,{sex:S.sex,age:S.age,clan:S.clan,emo:emo,size:sz||34,band:RANK_IDX[S.rank]>=2,eye:hasKG('kg_sharingan')?'red':null,coat:RANK_IDX[S.rank]>=3?'#4a5a3a':'#3a4a5a'});
}
