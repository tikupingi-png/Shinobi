/* ---------- QoL: emotions (moods shown as labels on People and family cards; drawn faces removed in v0.3.2) ---------- */
function faceHash(s){s=String(s||'x');var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function faceEmo(v,o){ // relationship / mood number to an emotion
  o=o||{};if(o.dead)return 'dead';if(o.grief)return 'sad';
  if(v==null)return 'neutral';if(v>=45)return 'happy';if(v<=-35)return 'angry';if(v<=-10)return 'sad';return 'neutral';}
var FACE_EMO_LABEL={happy:'😊 happy',sad:'😢 sad',angry:'😠 angry',neutral:'😐 calm',dead:'🕯️ passed'};
