/* ---------- Drawn faces (avatar.js) ----------
   Everybody without a picture of their own gets a drawn face: the player, the family, invented people. Only code, no picture files, no game RNG.
   A face belongs to a person: the same name, clan and birth always draw the same one. It ages, and it shows the clan, the village, the rank, scars
   and above all the eyes: every eye power a person has can be seen, each socket for itself, a Mangekyō with its own pattern.
   AVATAR.of(person, opts) · AVATAR.me(opts) · AVATAR.char(canon id, opts) give HTML; AVATAR.look(person) the options, AVATAR.draw(options) the svg. */
var AVATAR=(function(){
'use strict';
const INK='#1c1418';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const dark=(h,t=.3)=>mix(h,'#120a1c',t),light=(h,t=.3)=>mix(h,'#ffffff',t);
const SKIN=[['#fbe0c8','#e8b596'],['#f4cba6','#d9a078'],['#dba679','#b87d54'],['#a86f49','#7f4d31'],['#7b4e34','#583423']];
const VIL={leaf:{bg:['#8fc2a0','#4d7f62'],cloth:'#2b3f70',kanji:'火',kage:'#b7313a',vest:'#66785a'},sand:{bg:['#e6c58d','#b0824a'],cloth:'#5a4636',kanji:'風',kage:'#3f8a63',vest:'#b0966a'},mist:{bg:['#a9c9d6','#55808f'],cloth:'#3a4a60',kanji:'水',kage:'#2f6fae',vest:'#8494a0'},cloud:{bg:['#cfc7e4','#7b74a8'],cloth:'#3b3b46',kanji:'雷',kage:'#caa02e',vest:'#e4e4e8'},stone:{bg:['#dbb79c','#94674f'],cloth:'#6e2d2a',kanji:'土',kage:'#8a5a34',vest:'#8a6a50'},rain:{bg:['#a7b4c4','#5b6b80'],cloth:'#30384a',kanji:'雨',kage:'#4a5a78',vest:'#5a6474'},sound:{bg:['#b9b2c9','#6b6184'],cloth:'#4a3f63',kanji:'音',kage:'#6a4f8a',vest:'#77716a'},fall:{bg:['#a9d3d0','#4f8a88'],cloth:'#2d5458',kanji:'滝',kage:'#3a7f86',vest:'#6d857a'},grass:{bg:['#c7d69a','#7a9350'],cloth:'#4d5a2c',kanji:'草',kage:'#6b8a3a',vest:'#7d8a5a'},snow:{bg:['#dfe9f2','#9fb4c8'],cloth:'#41566e',kanji:'雪',kage:'#6f93b5',vest:'#a9b5c0'},whirl:{bg:['#e3b9a0','#a5604c'],cloth:'#6e2b2b',kanji:'渦',kage:'#b7453a',vest:'#8a7a5a'},none:{bg:['#c9bfae','#857a68'],cloth:'#4a4038',kanji:'侍',kage:'#6b5a48',vest:'#7a7060'}};
const SIGN={leaf:'<path d="M-17 11 Q-20 -12 2 -14 Q20 -13 17 4 Q13 15 0 12 Q-9 7 -4 -1 Q2 -6 6 0 M15 7 L27 13 M-17 11 L-27 16"/>',sand:'<path d="M-14 -14 H10 L-10 14 H14 M-10 -14 Q0 -2 0 0 Q0 2 10 14 M20 -12 V13"/>',mist:[-18,-6,6,18].map(x=>`<path d="M${x-3} -12 q8 6 0 12 q-8 6 0 12"/>`).join(''),cloud:'<path d="M-22 10 q-9 -15 8 -16 q6 -14 18 -4 q17 -3 16 11 q-3 10 -15 9 z"/>',stone:'<path d="M-24 13 L-10 -11 L2 13 Z M0 13 L13 -13 L26 13 Z"/>',rain:[-15,-5,5,15].map(x=>`<path d="M${x} -13 V13"/>`).join(''),sound:'<path d="M-8 9 a6 5 0 1 0 1 -1 V-13 Q6 -11 10 -3"/>',fall:'<path d="M-14 -13 V12 M0 -13 V4 M14 -13 V12 M-20 13 Q0 4 20 13"/>',grass:'<path d="M-18 13 Q-14 -4 -22 -12 M-4 13 Q0 -8 -6 -14 M10 13 Q6 -4 18 -13"/>',snow:'<path d="M0 -14 V14 M-13 -7 L13 7 M13 -7 L-13 7"/>',whirl:'<path d="M16 6 Q8 17 -6 12 Q-20 4 -11 -8 Q0 -18 11 -7 Q15 3 4 6 Q-5 6 -4 -1 Q0 -6 4 -2"/>',none:''};
/* a line of hair: first point, then [x,y,bulge]; the bulge bends the strand to one side */
function strand(p){let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],b=c[2]||0,mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;d+=b?` Q${(mx-(c[1]-a[1])*b).toFixed(1)} ${(my+(c[0]-a[0])*b).toFixed(1)} ${c[0]} ${c[1]}`:` L${c[0]} ${c[1]}`;}return d+' Z';}
const mir=p=>p.map((q,i)=>[400-q[0],q[1],-(q[2]||0)]);
/* back = behind the head, top = the skull down to the hairline, over = strands that fall over the headband, side = beside the face, in = drawn lines and lighter strands on the top */
const CAP='M100 206 C84 104 132 46 200 46 C268 46 316 104 300 206 ';
const fan=(p)=>strand(p);
const H={
  /* short in front, swept up and back behind: two long strands frame the face */
  duck:{back:[fan([[110,262],[70,268,-.12],[96,232,.1],[46,222,-.14],[88,196,.08],[34,170,-.14],[90,158,.06],[44,110,-.16],[108,112,.05],[86,48,-.14],[142,70,.05],[160,18,-.1],[192,52,.05],[236,4,-.18],[244,50,.05],[314,18,-.2],[288,76,.06],[352,72,-.18],[312,122,.06],[370,140,-.16],[312,172,.06],[360,208,-.14],[304,218,.06],[334,256,-.12],[290,262]])],
    top:CAP+'C296 176 284 150 268 128 L262 160 L240 112 L228 150 L204 98 L190 146 L172 106 L160 150 L140 118 C122 146 108 176 100 206 Z',
    over:['M196 70 C176 88 164 118 166 176 C176 158 182 146 190 136 C188 156 190 170 196 186 C204 150 212 116 210 78 Z','M206 72 C222 92 236 118 238 166 C230 154 224 146 218 138 C216 116 210 92 200 78 Z'],
    side:['M190 60 C142 62 102 98 96 176 C93 216 98 256 110 292 C112 272 114 258 119 246 C121 262 125 272 131 282 C130 240 136 206 148 180 C160 152 180 118 196 82 Z','M210 60 C258 62 298 98 304 176 C307 216 302 256 290 292 C288 272 286 258 281 246 C279 262 275 272 269 282 C270 240 264 206 252 180 C240 152 220 118 204 82 Z']},
  /* thick strands standing up, leaning to one side */
  spiky:{back:[fan([[108,250],[70,244,-.1],[98,214,.08],[44,196,-.12],[92,172,.06],[36,132,-.14],[96,130,.05],[56,66,-.14],[122,84,.05],[122,12,-.12],[168,52,.05],[196,-6,-.14],[214,42,.05],[272,-2,-.2],[262,56,.05],[338,30,-.2],[298,96,.05],[364,104,-.18],[308,146,.05],[366,178,-.16],[306,196,.06],[346,234,-.12],[292,250]])],
    top:'M100 206 C88 150 96 108 118 84 L112 62 L142 66 L150 34 L180 56 L206 18 L222 52 L262 28 L262 66 L300 66 L286 92 C306 122 310 160 300 206 C298 186 292 168 284 154 L272 172 L258 134 L240 168 L222 124 L204 166 L184 126 L166 168 L148 134 L132 172 L118 150 C108 168 102 186 100 206 Z',
    over:['M150 92 C138 122 134 150 140 196 C150 174 160 156 172 142 C174 160 178 174 186 188 C192 152 190 120 182 88 Z','M196 84 C206 118 216 146 236 188 C242 164 244 140 236 116 C252 134 262 154 268 182 C276 150 268 112 246 86 Z'],
    side:['M108 132 C94 170 94 218 108 262 C111 240 114 226 121 212 C124 224 127 232 132 240 C126 204 128 170 136 140 Z','M292 132 C306 170 306 218 292 262 C289 240 286 226 279 212 C276 224 273 232 268 240 C274 204 272 170 264 140 Z']},
  long:{back:['M100 150 C82 230 88 330 72 440 C94 456 118 452 134 440 L266 440 C282 452 306 456 328 440 C312 330 318 230 300 150 Z'],
    top:CAP+'C290 150 262 104 206 84 L200 96 L194 84 Q138 104 100 206 Z',over:['M198 78 C168 98 146 132 140 178 C152 168 160 158 166 148 C167 160 170 168 175 176 C182 146 192 118 202 96 Z','M202 78 C228 94 250 122 260 160 C250 154 242 146 236 138 C234 148 231 154 226 160 C220 132 210 110 198 96 Z'],
    side:['M198 54 C144 56 98 92 94 178 C92 240 92 300 102 360 C110 336 114 318 118 298 C121 318 125 330 130 344 C128 300 122 264 125 234 C130 196 160 136 204 88 Z','M202 54 C256 56 302 92 306 178 C308 240 308 300 298 360 C290 336 286 318 282 298 C279 318 275 330 270 344 C272 300 278 264 275 234 C270 196 240 136 196 88 Z']},
  tail:{back:[fan([[160,72],[112,56,-.14],[150,40,.05],[116,2,-.14],[168,18,.05],[168,-26,-.1],[198,8,.05],[226,-30,-.14],[232,14,.05],[282,-4,-.18],[250,38,.05],[292,48,-.16],[242,74]])],
    top:CAP+'C298 176 292 154 280 140 L268 154 L254 128 L240 146 L224 120 L208 140 L194 118 L178 142 L162 122 L150 148 L134 134 L122 152 C110 168 104 186 100 206 Z',over:[],
    side:['M102 184 C98 212 102 234 110 246 C116 228 117 210 114 190 Z','M298 184 C302 212 298 234 290 246 C284 228 283 210 286 190 Z'],in:'M140 132 Q156 88 188 56 M172 122 Q180 86 194 54 M224 118 Q218 84 206 54 M258 128 Q244 86 214 56'},
  side:{back:['M226 40 C304 4 376 72 362 192 C356 284 370 352 338 434 C324 404 318 382 316 352 C306 382 298 394 286 402 C300 300 300 200 262 90 Z'],
    top:CAP+'C292 150 264 98 214 82 C164 96 118 134 100 206 Z',over:[],
    side:['M236 56 C160 40 94 88 92 190 C90 250 100 300 122 334 C126 322 128 314 130 306 C136 320 146 328 158 330 C166 322 170 316 170 306 C156 250 178 160 244 90 Z','M296 160 C308 206 308 250 296 300 C288 270 286 240 284 200 Z'],lines:'M222 72 C160 110 130 180 132 300 M206 66 C146 92 112 150 110 260'},
  /* straight fringe, hair to the chin */
  bob:{back:['M98 130 C70 220 74 300 88 356 C108 366 126 358 140 344 L260 344 C274 358 292 366 312 356 C326 300 330 220 302 130 Z'],
    top:CAP+'L286 190 L114 190 Z',
    over:['M112 128 C104 156 104 182 110 208 L128 198 L136 212 L154 200 L166 214 L184 202 L198 216 L212 202 L230 214 L242 200 L262 212 L270 198 L290 208 C296 182 296 156 288 128 Q200 84 112 128 Z'],
    side:['M108 126 C86 186 84 264 92 346 C106 352 122 348 132 336 C118 290 116 240 124 190 Z','M292 126 C314 186 316 264 308 346 C294 352 278 348 268 336 C282 290 284 240 276 190 Z'],lines:'M152 112 Q144 152 148 192 M200 100 V204 M248 112 Q256 152 250 192'},
  /* a mane, untidy to the shoulders */
  wild:{back:[fan([[126,318],[84,340,-.1],[98,298,.08],[46,308,-.12],[82,262,.06],[22,254,-.12],[76,220,.05],[18,184,-.14],[82,176,.05],[30,108,-.14],[96,120,.05],[70,40,-.14],[130,72,.05],[138,2,-.12],[176,44,.05],[212,-14,-.16],[226,40,.05],[292,2,-.2],[276,62,.05],[350,46,-.2],[306,112,.05],[380,122,-.18],[316,166,.05],[382,204,-.16],[318,218,.05],[366,268,-.14],[308,266,.05],[332,318,-.12],[276,316]])],
    top:'M100 206 C86 148 94 106 116 82 L106 58 L140 64 L144 28 L180 54 L204 12 L224 52 L268 26 L264 66 L304 68 L288 94 C308 124 312 160 300 206 L286 158 L268 188 L254 140 L234 182 L214 132 L194 182 L176 136 L156 186 L142 144 L122 188 L112 158 Z',
    over:['M140 96 C124 128 120 158 130 204 C140 182 150 164 162 150 C164 168 168 182 176 196 C184 160 182 126 174 90 Z','M186 86 C192 122 204 152 222 196 C230 170 232 146 226 120 C244 140 256 162 264 194 C274 158 266 116 242 88 Z'],
    side:['M108 130 C88 182 88 246 104 308 C108 284 111 268 118 252 C121 268 126 280 133 290 C126 238 126 186 138 142 Z','M292 130 C312 182 312 246 296 308 C292 284 289 268 282 252 C279 268 274 280 267 290 C274 238 274 186 262 142 Z']},
  buns:{back:['M60 80 C56 40 86 16 120 24 C152 32 162 70 146 98 C128 124 92 126 74 110 C64 102 60 92 60 80Z','M340 80 C344 40 314 16 280 24 C248 32 238 70 254 98 C272 124 308 126 326 110 C336 102 340 92 340 80Z'],
    top:CAP+'C296 170 280 142 252 128 C230 118 212 104 200 86 C188 104 170 118 148 128 C120 142 104 170 100 206 Z',
    over:['M200 74 C186 104 160 124 132 134 C126 156 126 176 132 200 C138 184 146 172 156 164 C158 174 162 182 168 190 C176 158 192 126 206 92 Z','M200 74 C214 104 240 124 268 134 C274 156 274 176 268 200 C262 184 254 172 244 164 C242 174 238 182 232 190 C224 158 208 126 194 92 Z'],
    side:['M110 150 C96 200 96 256 106 316 C112 286 116 246 122 196 Z','M290 150 C304 200 304 256 294 316 C288 286 284 246 278 196 Z'],bands:1},
  /* cropped, brushed forward */
  crop:{back:[],top:'M100 206 C88 156 94 108 122 78 L116 66 L142 66 L150 46 L174 58 L196 36 L212 54 L242 40 L248 62 L278 60 L276 80 C306 108 312 156 300 206 C299 186 294 168 286 156 L274 160 L262 138 L246 154 L230 130 L212 150 L196 128 L180 150 L162 132 L150 154 L134 140 L122 158 C108 168 102 186 100 206 Z',over:[],
    side:['M101 190 C97 214 102 232 109 242 C115 226 115 210 113 192 Z','M299 190 C303 214 298 232 291 242 C285 226 285 210 287 192 Z'],in:'M150 128 Q158 100 172 78 M196 122 Q202 96 214 72 M240 126 Q246 104 256 84'},
  baby:{back:[],top:'M108 172 C98 116 140 74 200 74 C260 74 302 116 292 172 C284 144 262 118 232 112 C238 122 238 130 232 138 C222 122 206 114 190 114 C194 124 192 132 184 138 C178 126 166 120 154 124 C130 134 114 150 108 172 Z',over:[],side:['M186 82 C176 52 190 28 218 34 C206 38 204 46 210 50 C222 44 234 50 236 62 C226 60 220 64 220 70 C226 74 228 80 226 86 Z']}};
/* more hair: curls, locs and braids are put together out of small round pieces, the rest is cut by hand */
/* an edge made of bumps: pts on an ellipse, every bump an arc that bulges outwards */
function cloud(cx,cy,rx,ry,n,a0=0,a1=360){let d='';for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180,w=i%2?1.03:.97,x=cx+Math.cos(a)*rx*w,y=cy+Math.sin(a)*ry*w,r=(rx+ry)*Math.PI*Math.abs(a1-a0)/360/n*.56;d+=i?` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`:`M${x.toFixed(1)} ${y.toFixed(1)}`;}return d;}
const curl=(L)=>L.map(([x,y,r])=>`M${x-r} ${y} a${r} ${r*.8} 0 1 1 ${r} ${r*.7}`).join(' ');
/* a strand with a round end that hangs from x,y down to x2,y2 */
const loc=(x,y,x2,y2,w=9)=>`M${x-w} ${y} C${x-w-2} ${(y+y2)/2} ${x2-w-3} ${(y+y2)/2} ${x2-w} ${y2} Q${x2} ${y2+w*1.5} ${x2+w} ${y2} C${x2+w+3} ${(y+y2)/2} ${x+w+2} ${(y+y2)/2} ${x+w} ${y}Z`;
/* a plait: n pieces that get smaller, and a tuft */
const plait=(x,y,x2,y2,n,w)=>{let l=`M${x-w*.6} ${y}`,r='',t=i=>i/n;const P=i=>[x+(x2-x)*t(i)+Math.sin(t(i)*3)*6,y+(y2-y)*t(i),w*(1-t(i)*.35)];for(let i=0;i<n;i++){const [a,b,c]=P(i+.5),[d,e,f]=P(i+1);l+=` Q${(a-c*1.5).toFixed(1)} ${b.toFixed(1)} ${(d-f*.6).toFixed(1)} ${e.toFixed(1)}`;r=` Q${(a+c*1.5).toFixed(1)} ${b.toFixed(1)} ${(P(i)[0]+P(i)[2]*.6).toFixed(1)} ${P(i)[1].toFixed(1)}`+r;}const [a,b,c]=P(n);return l+` L${a-c} ${b+20} L${a} ${b+40} L${a+c} ${b+22} L${a+c*.6} ${b}`+r+'Z';};
const plin=(x,y,x2,y2,n,w)=>Array.from({length:n},(_,i)=>{const t=(i+.15)/n,u=(i+.95)/n,X=q=>x+(x2-x)*q+Math.sin(q*3)*6,Y=q=>y+(y2-y)*q,m=i%2?1:-1;return `M${X(t)-m*w*.8} ${Y(t)} Q${X(t)} ${Y(u)} ${X(u)+m*w*.5} ${Y(u)}`;}).join(' ');
const PART=CAP+'C294 168 276 132 206 92 L200 76 L194 92 C124 132 106 168 100 206 Z',BACK=CAP+'C296 168 276 134 240 126 Q200 116 160 126 C124 134 104 168 100 206 Z';
const BLUNT='M104 206 C100 150 120 96 200 90 C280 96 300 150 296 206 L278 202 L270 196 L248 201 L240 194 L222 201 L214 194 L200 201 L186 194 L178 201 L160 194 L152 201 L130 196 L122 202 Z';
Object.assign(H,{
  buzz:{back:[],top:CAP+'C297 184 292 160 284 146 L268 140 Q200 122 132 140 L116 146 C108 160 103 184 100 206 Z',over:[],side:[],flat:1},
  slick:{back:[],top:BACK,over:[],side:['M101 192 C98 214 102 232 109 242 C115 226 115 210 113 190 Z','M299 192 C302 214 298 232 291 242 C285 226 285 210 287 190 Z'],in:'M128 150 Q140 92 176 60 M156 130 Q166 84 190 54 M184 122 Q188 84 198 50 M216 122 Q212 84 206 50 M244 130 Q234 84 212 54 M272 150 Q260 92 226 60'},
  undercut:{back:[],top:'M112 150 C96 92 130 34 196 30 C262 22 318 62 312 128 C308 152 302 170 290 186 C292 166 288 150 278 138 C256 168 214 176 168 158 C148 152 128 148 112 150 Z',over:['M176 50 C236 46 292 84 300 150 C304 186 296 214 280 234 C282 200 272 170 246 150 C222 132 196 104 176 50 Z'],side:[],cut:1,in:'M140 136 Q150 76 208 46 M176 152 Q176 92 228 52'},
  mohawk:{back:[fan([[166,110],[126,84,-.1],[158,70,.05],[128,34,-.12],[170,40,.05],[162,4,-.1],[196,26,.05],[212,-2,-.12],[222,30,.05],[264,14,-.14],[244,58,.05],[280,64,-.1],[236,112]])],top:'M162 166 C150 110 160 52 200 40 C242 50 252 110 238 166 L226 146 L216 176 L204 148 L192 180 L182 148 L172 172 Z',over:[],side:[],cut:1},
  bowl:{back:['M100 150 C84 190 88 232 100 252 L300 252 C312 232 316 190 300 150 Z'],top:CAP+'L286 190 L114 190 Z',over:['M200 60 C132 64 102 120 104 192 L118 184 L126 194 L140 183 L152 193 L166 182 L180 192 L194 182 L208 192 L222 182 L236 193 L250 183 L264 194 L276 184 L296 192 C298 120 268 64 200 60 Z'],side:['M106 130 C90 170 88 214 98 250 L122 244 C118 220 118 200 124 180 Z','M294 130 C310 170 312 214 302 250 L278 244 C282 220 282 200 276 180 Z'],lines:'M200 62 C176 96 168 130 166 172 M200 62 C224 96 232 130 234 172 M200 62 C146 84 128 130 128 176 M200 62 C254 84 272 130 272 176'},
  messy:{back:[fan([[104,262],[74,262,-.1],[94,228,.08],[56,214,-.12],[88,188,.06],[50,156,-.14],[92,140,.05],[62,92,-.14],[116,98,.05],[110,40,-.12],[156,64,.05],[170,16,-.12],[204,50,.05],[238,12,-.14],[246,58,.05],[296,42,-.18],[286,96,.05],[342,94,-.16],[308,140,.05],[350,158,-.14],[312,190,.05],[344,216,-.12],[306,228,.05],[326,262,-.1],[294,264]])],
    top:CAP+'L292 168 L272 190 L262 160 L246 196 L230 156 L212 200 L196 158 L176 202 L164 160 L146 196 L136 164 L120 192 L110 172 Z',over:['M214 62 C170 76 138 112 126 176 C124 192 126 204 132 214 C140 192 150 178 164 168 C164 184 168 198 178 212 C186 178 200 148 226 126 C228 150 236 176 252 200 C262 166 258 112 214 62 Z'],
    side:['M110 134 C92 176 90 226 102 274 C108 254 112 240 118 226 C122 240 126 248 134 256 C126 214 128 176 138 142 Z','M290 134 C308 176 310 226 298 274 C292 254 288 240 282 226 C278 240 274 248 266 256 C274 214 272 176 262 142 Z']},
  curls:{back:[cloud(200,150,128,124,17)+'Z'],top:cloud(200,146,106,96,11,150,390)+' L286 176 '+'A18 18 0 0 1 256 186 A18 18 0 0 1 226 178 A18 18 0 0 1 196 184 A18 18 0 0 1 166 178 A18 18 0 0 1 138 186 A16 16 0 0 1 112 190 Z',over:[],side:[],in:curl([[140,110,13],[180,82,13],[226,84,13],[264,112,13],[158,146,12],[204,128,13],[246,150,12],[122,152,10],[282,154,10]])},
  afro:{back:[cloud(200,142,166,158,26)+'Z'],top:cloud(200,142,110,96,13,152,388)+' L288 160 A20 20 0 0 1 250 158 A20 20 0 0 1 212 154 A20 20 0 0 1 174 154 A20 20 0 0 1 138 160 A18 18 0 0 1 108 178 Z',over:[],side:[],in:curl([[150,94,10],[196,76,10],[244,92,10],[170,124,9],[222,122,9],[272,128,9],[126,132,9]])},
  locs:{back:[[100,150,76,372],[124,150,104,396],[300,150,324,372],[276,150,296,396],[146,150,134,390],[254,150,266,390]].map(a=>loc(...a,13)),top:CAP+'C292 166 272 134 210 104 L196 90 L184 104 C130 132 108 166 100 206 Z',over:[loc(176,92,140,214,9),loc(194,86,172,196,8),loc(214,88,238,202,9),loc(236,98,264,222,9)],side:[loc(112,140,92,330,10),loc(130,124,112,300,9),loc(288,140,308,330,10),loc(270,124,288,300,9)]},
  braid:{back:[],top:PART,over:['M204 78 C240 92 276 124 288 196 C262 184 238 150 196 92 Z','M196 78 C160 92 124 124 112 196 C138 184 162 150 204 92 Z'],side:['M101 180 C96 214 100 244 110 262 C116 238 118 214 114 184 Z',plait(292,206,300,404,7,20)],lines:plin(292,206,300,404,7,20)},
  braids:{back:[],top:PART,over:['M204 78 C240 92 276 124 288 196 C262 184 238 150 196 92 Z','M196 78 C160 92 124 124 112 196 C138 184 162 150 204 92 Z'],side:[plait(296,200,314,396,7,18),plait(104,200,86,396,7,18)],lines:plin(296,200,314,396,7,18)+' '+plin(104,200,86,396,7,18)},
  twin:{back:[fan([[92,120],[40,110,-.16],[10,190,-.14],[4,300,-.08],[24,396,.06],[36,350,.05],[56,412,.06],[62,350,.05],[84,372,.05],[80,290,.08],[98,220,.06],[112,150,.1]]),fan([[308,120],[360,110,.16],[390,190,.14],[396,300,.08],[376,396,-.06],[364,350,-.05],[344,412,-.06],[338,350,-.05],[316,372,-.05],[320,290,-.08],[302,220,-.06],[288,150,-.1]])],top:CAP+'L286 190 L114 190 Z',over:[FR2()],side:['M108 140 C96 190 96 240 106 290 C112 262 116 230 124 190 Z','M292 140 C304 190 304 240 294 290 C288 262 284 230 276 190 Z'],knots:1},
  knot:{back:['M150 44 C132 2 162 -34 200 -34 C238 -34 268 2 250 44 C236 64 164 64 150 44 Z'],top:BACK,over:[],side:['M102 186 C97 216 102 244 112 268 C112 240 118 214 114 188 Z','M298 186 C303 216 298 244 288 268 C288 240 282 214 286 188 Z'],in:'M134 148 Q150 86 186 48 M168 126 Q176 84 194 48 M232 126 Q224 84 206 48 M266 148 Q250 86 214 48'},
  hime:{back:['M100 150 C86 230 88 340 84 446 L316 446 C312 340 314 230 300 150 Z'],top:CAP+'L286 190 L114 190 Z',over:[BLUNT],side:['M108 126 C88 180 84 250 88 318 L130 318 C124 268 120 226 126 190 Z','M292 126 C312 180 316 250 312 318 L270 318 C276 268 280 226 274 190 Z'],lines:'M152 112 Q146 152 148 190 M200 100 V192 M248 112 Q254 152 252 190 M106 220 V308 M294 220 V308'},
  half:{back:['M100 150 C82 230 88 330 78 424 C100 440 122 434 136 422 L264 422 C278 434 300 440 322 424 C312 330 318 230 300 150 Z','M156 46 C138 14 164 -18 200 -16 C236 -18 262 14 244 46 C228 62 172 62 156 46 Z'],top:BACK,over:['M204 82 C166 92 132 124 126 186 C122 220 126 240 134 256 C138 206 160 150 210 104 Z','M208 84 C236 96 256 118 264 156 C244 146 224 128 202 100 Z'],side:['M106 168 C92 220 92 290 104 344 C112 300 116 250 120 192 Z','M294 168 C308 220 308 290 296 344 C288 300 284 250 280 192 Z'],in:'M168 122 Q178 84 196 50 M232 126 Q224 84 204 50'},
  waves:{back:['M100 150 C64 190 96 220 74 258 C52 296 92 320 70 360 C56 396 84 416 74 442 C100 452 120 440 134 430 L266 430 C280 440 300 452 326 442 C316 416 344 396 330 360 C308 320 348 296 326 258 C304 220 336 190 300 150 Z'],top:PART,over:['M200 78 C160 88 126 124 116 176 C108 204 120 214 112 240 C138 222 128 196 146 172 C162 148 190 124 208 92 Z','M200 78 C240 88 274 124 284 176 C292 204 280 214 288 240 C262 222 272 196 254 172 C238 148 210 124 192 92 Z'],side:['M110 160 C86 200 112 230 92 266 C78 300 104 324 96 356 C122 330 106 300 120 270 C132 236 112 214 126 184 Z','M290 160 C314 200 288 230 308 266 C322 300 296 324 304 356 C278 330 294 300 280 270 C268 236 288 214 274 184 Z']}
});
function FR2(){return 'M112 128 C104 156 104 182 110 208 L128 198 L136 212 L154 200 L166 214 L184 202 L198 216 L212 202 L230 214 L242 200 L262 212 L270 198 L290 208 C296 182 296 156 288 128 Q200 84 112 128 Z';}
const LONG=/^(long|waves|hime|half|locs|twin)$/; // falls down the back, so it shows under a Kage's hat as well
let N=0;const uid=()=>'av'+(++N);
/* one filled shape with cel shading: the lower right edge stays in shadow */
function cel(d,c,o={}){const id=uid(),s=o.shade||dark(c,.28),dx=o.dx??-7,dy=o.dy??-9;return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${s}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${dx} ${dy})" fill="${c}"/>${o.in||''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.w||3.6}" stroke-linejoin="round" stroke-linecap="round"/>`;}
const EYES={brown:'#5b3a26',black:'#2a2228',blue:'#3f86c6',green:'#3f9068',violet:'#7b5cb8',teal:'#3aa0a8',gold:'#c08a2a',grey:'#7d8794'};
const DR=14.6;
/* the eye powers, as the game draws them in its eye scenes: middle at 0,0, radius DR */
const art=id=>{const [s,e]=id.split('+');return MKU.imgFor(s,!!e&&e!=='own',e==='own');};
function dojutsu(k,o,uid){const R=DR,g=uid(),disc=(a,b,c,line)=>`<radialGradient id="${g}"><stop offset="0" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient><circle r="${R}" fill="url(#${g})" stroke="${line}" stroke-width="2.2"/>`;
  const tom=(n,q,z)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n+(n===1?40:-90)}) translate(${q} 0)"><circle r="${z}" fill="#0d0204"/><path d="M${z} 0 Q${z*1.2} ${z*1.9} ${-z*.9} ${z*2.2} Q${z*.1} ${z*1.2} ${-z*.4} ${z*.5}Z" fill="#0d0204"/></g>`).join('');
  if(k==='sharingan')return disc('#ff4a35','#e21a1c','#a80812','#2a0307')+`<circle r="${R*.56}" fill="none" stroke="#5c060c" stroke-width="1.3"/><circle r="2.7" fill="#0d0204"/>`+tom(o.tomoe||3,R*.56,2.7);
  if(k.startsWith('ms:'))return `<clipPath id="${g}c"><circle r="${R}"/></clipPath>`+disc('#ff4a35','#e21a1c','#a80812','#2a0307')+`<image href="${art(k.slice(3))}" x="${-R*1.115}" y="${-R*1.115}" width="${R*2.23}" height="${R*2.23}" clip-path="url(#${g}c)"/><circle r="${R}" fill="none" stroke="${/\+ems/.test(k)?'#ffd48a':'#2a0307'}" stroke-width="2"/>`;
  if(k==='byakugan')return disc('#f7f4ff','#dcd3f3','#a99bd0','#8375ad')+`<circle r="6.4" fill="#cfc4ea" stroke="#b3a5d8" stroke-width="1.2"/>`;
  if(k==='rinnegan'||k==='rinne')return (k==='rinne'?disc('#ff4a35','#d8161a','#90060f','#2a0307'):disc('#d6c8f0','#a994d6','#7a64ad','#33264d'))+[11.4,8.3,5.2].map(q=>`<circle r="${q}" fill="none" stroke="${k==='rinne'?'#2a0307':'#3f3060'}" stroke-width="1.5"/>`).join('')+`<circle r="2" fill="#0d0610"/>`+(k==='rinne'?tom(3,5.2,1.7)+`<g transform="rotate(60)">${tom(3,11,1.8)}</g>`:'');
  if(k==='tenseigan')return disc('#d5f8ff','#5cc6ee','#3f86a6','#1d3f50')+Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M3 0 Q8 -3 13 0 Q8 3 3 0Z" fill="#dcfffa" opacity=".85" stroke="#4aa9cf" stroke-width=".6"/>`).join('')+`<circle r="3.2" fill="#eaffff"/>`;
  if(k==='ketsuryugan')return disc('#ff6a55','#c8101c','#5a0208','#2a0104')+`<circle r="${R*.64}" fill="none" stroke="#3a0004" stroke-width="1.4"/><ellipse rx="2.1" ry="7.6" fill="#120000"/>`;
  return '';}
const isDo=k=>/^(sharingan|ms:|byakugan|rinne|tenseigan|ketsuryugan)/.test(k||'');
function eye(o,side){ // drawn for the left side of the picture and mirrored
  const k=(side<0?o.eyeL:o.eyeR)||o.eye||'brown',W=isDo(k)&&!o.kid?1.2:1,K=W*(o.baby?1.32:o.kid?1.24:o.sex==='f'?1.14:o.man?.98:1.04),sy=K*(o.baby?1.3:o.kid?1.24:o.sex==='f'?1.12:o.man?.78:.92)*(isDo(k)?(o.kid?1:1.08):o.mood==='angry'?.86:o.old?.86:1),x=side<0?o.ex:400-o.ex,t=`translate(${x} ${o.ey}) scale(${side<0?K:-K} ${sy}) rotate(${o.mood==='angry'?6:o.mood==='sad'?-6:o.sex==='f'?2:1})`;
  const id=uid(),g=uid(),wh='M-23 5 C-17 -9 -8 -14 3 -13 C12 -12 19 -5 23 5 C18 12 8 15 -2 15 C-12 15 -19 11 -23 5Z';
  if(o.closed)return `<g transform="${t}"><path d="M-24 2 C-14 14 10 15 24 3" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/></g>`;
  const f=side<0?1:-1;let iris;
  const J=dojutsu(k,o,uid);
  if(J)iris=`<g transform="translate(0 1) scale(${side<0?1:-1} ${(K/sy).toFixed(3)})">${J}</g>`;
  else{const c=EYES[k]||k;iris=`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${dark(c,.55)}"/><stop offset="1" stop-color="${light(c,.18)}"/></linearGradient><ellipse cx="0" cy="1" rx="11" ry="13.6" fill="url(#${g})" stroke="${dark(c,.7)}" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="4.6" ry="6" fill="#120c12"/>`;}
  const hi=J?(k==='byakugan'?'':`<ellipse cx="${-5*f}" cy="-8" rx="2.6" ry="2.2" fill="#fff" opacity=".9"/>`):`<ellipse cx="${-4*f}" cy="-5" rx="3.6" ry="4" fill="#fff"/><circle cx="${4.5*f}" cy="7" r="1.7" fill="#fff" opacity=".85"/>`;
  const lash=o.sex==='f'?'M-28 1 C-24 -13 -10 -22 5 -19 C15 -17 22 -8 24 5 C17 -6 10 -11 2 -12 C-8 -13 -16 -6 -22 5 L-31 6 Z':'M-27 3 C-21 -12 -8 -19 5 -17 C15 -15 21 -7 24 5 C17 -6 10 -10 2 -11 C-8 -12 -16 -5 -22 6 Z';
  return `<g transform="${t}"><clipPath id="${id}"><path d="${wh}"/></clipPath><path d="${wh}" fill="#fffdfb"/><g clip-path="url(#${id})">${iris}<path d="M-26 -16 H26 V-4 Q2 -12 -26 0Z" fill="#3a2038" opacity=".28"/>${hi}</g><path d="${lash}" fill="${INK}"/><path d="M-17 12.5 Q-4 18 13 12" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>${o.kid?'':`<path d="M-20 -17 Q-4 -27 16 -20" fill="none" stroke="${o.sk[1]}" stroke-width="2" stroke-linecap="round"/>`}</g>`;
}
function face(o){
  if(o.baby)return 'M90 222 C86 156 140 130 200 130 C260 130 314 156 310 222 C326 246 322 288 292 308 C266 326 232 331 200 331 C168 331 134 326 108 308 C78 288 74 246 90 222Z';
  if(o.kid)return 'M98 206 C94 126 146 90 200 90 C254 90 306 126 302 206 C308 236 306 264 290 284 C270 308 236 320 212 322 Q200 323 188 322 C164 320 130 308 110 284 C94 264 92 236 98 206Z';
 const c=o.baby?[318,110,40]:o.kid?[316,104,26]:o.sex==='f'?[326,107,12]:[334,106,16],[ch,l,w]=c,r=400-l;
  const j=o.wide?10:0;if(o.baby||o.kid)return `M${l} 196 C${l-2} 118 150 82 200 82 C250 82 ${r+2} 118 ${r} 196 C${r+4} 232 ${r+1} 258 ${r-14} 278 C${r-34} 304 ${200+w+16} ${ch-2} ${200+w-8} ${ch} Q200 ${ch+3} ${200-w+8} ${ch} C${200-w-16} ${ch-2} ${l+34} 304 ${l+14} 278 C${l-1} 258 ${l-4} 232 ${l} 196Z`;
  if(o.man)return 'M103 190 C101 118 150 82 200 82 C250 82 299 118 297 190 C299 222 297 248 291 270 C286 292 272 304 256 316 C244 327 232 337 221 339 Q200 344 179 339 C168 337 156 327 144 316 C128 304 114 292 109 270 C103 248 101 222 103 190Z';
  if(o.wide)return `M102 190 C100 118 150 80 200 80 C250 80 300 118 298 190 C304 226 302 262 290 286 C272 318 236 336 218 338 Q200 341 182 338 C164 336 128 318 110 286 C98 262 96 226 102 190Z`;
  return `M${l} 190 C${l-2} 118 150 82 200 82 C250 82 ${r+2} 118 ${r} 190 C${r+1} 220 ${r-3} 246 ${r-11} 266 C${r-21} 290 ${200+w+28} ${ch-12} ${200+w} ${ch-2} Q200 ${ch+3} ${200-w} ${ch-2} C${200-w-28} ${ch-12} ${l+21} 290 ${l+11} 266 C${l+3} 246 ${l-1} 220 ${l} 190Z`;}
function body(o){const V=o.V,k=o.baby?.62:o.kid?.78:o.sex==='f'?.88:1,X=x=>(200+(x-200)*k).toFixed(1),c=o.shirt||'#2f3c60';let s='',f='';
  const sh=`M${X(10)} 500 C${X(16)} 424 ${X(70)} 398 ${X(144)} 376 L${X(256)} 376 C${X(330)} 398 ${X(384)} 424 ${X(390)} 500Z`;
  const collar=(a,b,inn)=>{f+=cel(`M${X(118)} 318 C${X(98)} 344 ${X(88)} 380 ${X(96)} 414 C${X(130)} 440 ${X(170)} 462 200 470 C${X(230)} 462 ${X(270)} 440 ${X(304)} 414 C${X(312)} 380 ${X(302)} 344 ${X(282)} 318 C${X(272)} 356 ${X(240)} 384 200 392 C${X(160)} 384 ${X(128)} 356 ${X(118)} 318Z`,a);s+=`<path d="M${X(118)} 318 Q200 350 ${X(282)} 318 L${X(280)} 400 H${X(120)}Z" fill="${b}" stroke="${INK}" stroke-width="3"/>`;};
  const O=o.outfit;
  if(O==='bib'){s+=cel(`M${X(20)} 500 C${X(30)} 420 ${X(90)} 372 ${X(150)} 352 H${X(250)} C${X(310)} 372 ${X(370)} 420 ${X(380)} 500Z`,light(c,.5));f+=cel('M142 336 C136 384 150 424 200 428 C250 424 264 384 258 336 C240 352 160 352 142 336Z','#fdf8ee',{shade:'#d9cfd0',in:`<path d="M150 344 C146 384 158 416 200 420 C242 416 254 384 250 344" fill="none" stroke="${c}" stroke-width="4"/>`});}
  else if(O==='uchiha'){s+=cel(sh,c);collar(c,dark(c,.45));}
  else if(O==='cloak'){s+=cel(sh,'#1d1a22',{shade:'#0f0c13',in:[[86,452,1],[318,440,.9]].map(([x,y,z])=>`<path transform="translate(${x} ${y}) scale(${z})" d="M-34 14 C-48 -2 -30 -18 -17 -10 C-12 -28 12 -28 16 -10 C32 -16 44 0 30 13 C20 20 14 10 4 16 C-6 22 -14 10 -34 14Z" fill="#c0262f" stroke="#fff" stroke-width="3.4"/>`).join('')});collar('#1d1a22','#8d1c26');}
  else if(O==='vest'){const g=o.vest||V.vest;s+=cel(sh,c);
    s+=`<path d="M${X(152)} 340 Q200 372 ${X(248)} 340 L${X(256)} 392 Q200 412 ${X(144)} 392Z" fill="${c}" stroke="${INK}" stroke-width="3.4"/>`;
    s+=cel(`M${X(66)} 500 C${X(66)} 450 ${X(78)} 414 ${X(98)} 394 C${X(120)} 384 ${X(136)} 376 ${X(146)} 366 L200 424 L${X(254)} 366 C${X(264)} 376 ${X(280)} 384 ${X(302)} 394 C${X(322)} 414 ${X(334)} 450 ${X(334)} 500Z`,g,{in:`<path d="M200 424 V500" stroke="${INK}" stroke-width="3.4"/><path d="M${X(88)} 462 h${66*k} v50 h-${66*k}z M${X(312)} 462 h-${66*k} v50 h${66*k}z" fill="${light(g,.1)}" stroke="${INK}" stroke-width="3"/>`});
    f+=cel(`M${X(140)} 326 C${X(122)} 340 ${X(112)} 372 ${X(118)} 396 C${X(140)} 418 ${X(170)} 432 200 440 L200 402 C${X(176)} 394 ${X(152)} 368 ${X(140)} 326Z`,g)+cel(`M${X(260)} 326 C${X(278)} 340 ${X(288)} 372 ${X(282)} 396 C${X(260)} 418 ${X(230)} 432 200 440 L200 402 C${X(224)} 394 ${X(248)} 368 ${X(260)} 326Z`,g);}
  else if(O==='kage'){s+=cel(sh,'#f4f1ec',{shade:'#c9c3cf'});s+=`<path d="M${X(150)} 366 L200 486 L${X(250)} 366 Q200 392 ${X(150)} 366Z" fill="${V.kage}" stroke="${INK}" stroke-width="3.4"/>`;
    f+=cel(`M${X(146)} 348 C${X(128)} 362 ${X(118)} 380 ${X(116)} 396 L${X(178)} 500 L${X(204)} 500 Z`,'#fbf9f5',{shade:'#cfc9d5'})+cel(`M${X(254)} 348 C${X(272)} 362 ${X(282)} 380 ${X(284)} 396 L${X(222)} 500 L${X(188)} 500 Z`,'#fbf9f5',{shade:'#cfc9d5'});}
  else if(O==='robe'){s+=cel(sh,c);s+=`<path d="M${X(150)} 368 L200 452 L${X(250)} 368 Q200 392 ${X(150)} 368Z" fill="#3a3540" stroke="${INK}" stroke-width="3.2"/>`;
    f+=cel(`M${X(256)} 354 C${X(272)} 366 ${X(280)} 380 ${X(282)} 394 L${X(176)} 500 H${X(130)} Z`,light(c,.12))+cel(`M${X(144)} 354 C${X(128)} 366 ${X(120)} 380 ${X(118)} 394 L${X(224)} 500 H${X(270)} Z`,light(c,.12));}
  else if(O==='fur'){s+=cel(sh,c);const p=[[112,372]];for(let i=0;i<=12;i++){const a=Math.PI*(1-i/12),R=i%2?104:86;p.push([+X(200+R*Math.cos(a)*1.02),368+R*Math.sin(a)*.86,.1]);}p.push([+X(258),356],[200,408,.2],[+X(142),356,.2]);f+=cel(strand(p),'#cdbfae');}
  else if(O==='hood'){s+=cel(sh,'#8f9d86');f+=cel(`M${X(108)} 300 C${X(84)} 330 ${X(70)} 380 ${X(84)} 420 C${X(130)} 452 ${X(270)} 452 ${X(316)} 420 C${X(330)} 380 ${X(316)} 330 ${X(292)} 300 C${X(284)} 318 ${X(262)} 324 ${X(244)} 316 Q200 300 ${X(156)} 316 C${X(138)} 324 ${X(116)} 318 ${X(108)} 300Z`,'#8f9d86',{in:`<path d="M200 300 V460" stroke="${INK}" stroke-width="2.6" opacity=".6"/>`});}
  else if(O==='armour'){s+=cel(sh,'#33303a');s+=`<path d="M${X(150)} 362 Q200 392 ${X(250)} 362 L${X(240)} 410 H${X(160)}Z" fill="#33303a" stroke="${INK}" stroke-width="3"/>`;s+=cel(`M${X(84)} 500 L${X(100)} 412 Q200 440 ${X(300)} 412 L${X(316)} 500Z`,c,{in:`<path d="M${X(80)} 452 H${X(320)} M${X(80)} 480 H${X(320)}" stroke="${dark(c,.5)}" stroke-width="4"/>`});for(const m of [1,-1]){const x=v=>X(200+m*(v-200));s+=cel(`M${x(16)} 500 C${x(6)} 440 ${x(40)} 396 ${x(104)} 388 C${x(116)} 420 ${x(108)} 460 ${x(98)} 500Z`,c,{in:`<path d="M${x(10)} 440 Q${x(60)} 420 ${x(114)} 428 M${x(6)} 472 Q${x(60)} 454 ${x(114)} 462" fill="none" stroke="${dark(c,.5)}" stroke-width="4"/>`});}}
  else{s+=cel(sh,c);s+=`<path d="M${X(146)} 362 Q200 430 ${X(254)} 362 L${X(262)} 380 Q200 452 ${X(138)} 380Z" fill="${light(c,.22)}" stroke="${INK}" stroke-width="3.2"/>`;}
  return [s,f];
}
const FRINGE='M112 176 C116 116 158 88 200 86 C242 88 284 116 288 176 L276 190 L264 172 L252 194 L238 174 L224 196 L209 175 L195 196 L180 174 L165 194 L150 172 L137 191 L125 174Z'; // girls and women with long hair
function draw(p){
  const o=Object.assign({sex:'m',age:20,skin:0,hair:'#2a2430',style:'spiky',village:'leaf',mood:'calm',outfit:'shirt',eye:'brown'},p);
  o.V=VIL[o.village];o.sk=o.skinTone||SKIN[o.skin];o.baby=o.age<3;o.kid=o.age<12;o.old=o.age>=60;o.man=o.sex!=='f'&&o.age>=16&&!o.wide;o.ey=o.baby?256:o.kid?246:234;o.ex=o.baby?145:o.kid?150:157;if(o.baby)o.outfit='bib';
  const hc=o.age>=68?'#e4e2e8':o.old?'#aaa6b0':o.hair,h=o.style==='long'&&o.sex==='f'&&!o.baby?{...H.long,over:[FRINGE]}:H[o.baby?'baby':o.style],F=face(o),ch=o.baby?331:o.kid?322:o.sex==='f'?326:o.man?338:334,[sk,ss]=o.sk,fid=uid(),bg=uid(),hat=o.hat,band=o.band&&!hat;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.view||'0 0 400 480'}" preserveAspectRatio="xMidYMid slice"${o.cls?` class="${o.cls}"`:''}${o.alt!=null?` role="img" aria-label="${o.alt}"`:' aria-hidden="true"'}><defs><radialGradient id="${bg}" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="${(o.bg||o.V.bg)[0]}"/><stop offset="1" stop-color="${(o.bg||o.V.bg)[1]}"/></radialGradient><clipPath id="${fid}"><path d="${F}"/></clipPath></defs><rect width="400" height="480" fill="url(#${bg})"/>`;
  const hs=dark(hc,o.age>=60?.2:.38),h2=!o.baby&&!o.old&&o.dye&&o.hair2?o.hair2:0,dye=!h2?'':o.dye==='streak'?`<path d="M128 -40 C150 40 138 100 116 160 C100 230 96 320 84 480 L128 480 C130 330 134 240 150 176 C168 110 178 50 172 -40Z" fill="${h2}"/>`:`<path d="${/^(spiky|duck|wild|mohawk|messy|tail|knot)$/.test(o.style)?'M-20 -60 H420 V300 L352 250 L330 200 L340 130 L300 90 L290 52 L250 56 L236 30 L204 40 L180 24 L160 48 L120 50 L110 90 L62 128 L72 200 L48 250 L-20 300Z':/^(long|half|waves|hime|locs|braid|braids|twin|side)$/.test(o.style)?'M-20 300 L60 322 L90 296 L120 326 L150 300 L250 300 L280 326 L310 296 L340 322 L420 300 V520 H-20Z':'M-20 176 L110 190 L140 168 L170 190 L200 168 L230 190 L260 168 L290 190 L420 176 V520 H-20Z'}" fill="${h2}"/>`,hair=(d,x)=>cel(d,hc,Object.assign({shade:hs,dx:-8,dy:-11},x,{in:dye+(x&&x.in||'')})),low=o.baby?14:o.style==='bob'?(band?14:6):band?14:20,ky=o.baby?'translate(-22 40) scale(1.11 1.05)':o.kid?`translate(-10 ${low+4}) scale(1.05 1.02)`:`translate(0 ${low})`; // the hairline sits low: about a third of the face above the eyes
  
  if(hat)s+=cel('M66 150 C48 260 46 360 30 500 H370 C354 360 352 260 334 150Z','#f1eef0',{shade:'#c6c0cc'});
  if(!hat||LONG.test(o.style))s+=`<g transform="${ky}">${h.back.map(d=>cel(d,dark(hc,.16),{shade:dark(hc,.42),dx:-8,dy:-12,in:dye})).join('')}</g>`;
  const [b1,b2]=body(o),nw=o.baby?24:o.kid?29:o.sex==='f'?30:o.man?50:41;
  // neck
  s+=`<path d="M${200-nw} 290 V368 Q${200-nw-4} 384 ${200-nw-26} 390 L200 440 L${200+nw+26} 390 Q${200+nw+4} 384 ${200+nw} 368 V290Z" fill="${sk}" stroke="${INK}" stroke-width="3.4"/><path d="M${200-nw+2} 300 H${200+nw-2} V${ch+22} Q200 ${ch+48} ${200-nw+2} ${ch+14}Z" fill="${ss}"/>`;
  s+=b1;
  // ears
  for(const m of [1,-1]){const x=v=>200+m*(v-200)*(o.baby?1.17:o.kid?1.06:1),e=o.ey-4;s+=`<path d="M${x(112)} ${e-14} C${x(94)} ${e-26} ${x(82)} ${e-8} ${x(88)} ${e+14} C${x(92)} ${e+34} ${x(104)} ${e+42} ${x(114)} ${e+34}Z" fill="${m>0?sk:ss}" stroke="${INK}" stroke-width="3.4"/><path d="M${x(108)} ${e-4} C${x(98)} ${e-10} ${x(92)} ${e+2} ${x(97)} ${e+14} Q${x(102)} ${e+20} ${x(106)} ${e+16}" fill="none" stroke="${m>0?ss:dark(ss,.2)}" stroke-width="3" stroke-linecap="round"/>`;}
  // face
  const front=[h.top,...(h.over||[]),...h.side];
  let inn=`<path d="M304 170 C286 236 270 288 200 ${ch+6} L320 ${ch+10}Z" fill="${ss}" opacity=".75"/>`;
  if(!o.baby)inn+=`<g transform="translate(6 ${15+(hat?0:low)})" fill="${ss}">${(hat?['M20 150 Q200 236 380 150 V60 H20Z']:band?[h.top,...h.side]:front).map(d=>`<path d="${d}"/>`).join('')}${band?'<path d="M100 154 Q200 130 300 154 V194 Q200 170 100 194Z"/>':''}</g>`;
  if(o.stubble&&o.man&&!o.beard)inn+=`<path d="M96 280 Q146 300 168 306 Q200 296 232 306 Q254 300 304 280 L300 350 H100Z M178 312 Q200 304 222 312 Q218 326 200 326 Q182 326 178 312Z" fill-rule="evenodd" fill="${dark(ss,.35)}" opacity=".3"/>`;
  if(o.beard)inn+=cel('M108 262 C124 290 150 292 168 288 Q200 272 232 288 C250 292 276 290 292 262 L300 350 H100Z',hc,{shade:hs,w:2.6})+`<path d="M170 296 Q200 284 230 296 Q226 318 200 318 Q174 318 170 296Z" fill="${sk}"/>`;
  s+=`<path d="${F}" fill="${sk}"/><g clip-path="url(#${fid})">${inn}</g><path d="${F}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  if(o.beard)s+=cel(`M176 ${ch-8} L184 ${ch+34} L200 ${ch+18} L212 ${ch+40} L224 ${ch-8} Q200 ${ch+4} 176 ${ch-8}Z`,hc,{shade:hs});
  const e=o.ey;
  if(o.kid||o.blush)s+=(o.baby?[118,282]:[128,272]).map(x=>`<g stroke="#e8736c" stroke-width="3" stroke-linecap="round" opacity=".55"><path d="M${x-10} ${e+34} l5 -9 M${x-1} ${e+34} l5 -9 M${x+8} ${e+34} l5 -9"/></g>`).join('');
  if(o.old)s+=`<g fill="none" stroke="${dark(ss,.25)}" stroke-width="2.8" stroke-linecap="round"><path d="M140 ${e+24} Q156 ${e+32} 174 ${e+22} M260 ${e+24} Q244 ${e+32} 226 ${e+22} M166 ${e+42} Q152 ${e+58} 158 ${e+76} M234 ${e+42} Q248 ${e+58} 242 ${e+76}"/></g>`;
  if(o.lines)s+=`<g fill="none" stroke="${dark(ss,.35)}" stroke-width="3" stroke-linecap="round"><path d="M178 ${e+14} Q166 ${e+30} 148 ${e+42} M222 ${e+14} Q234 ${e+30} 252 ${e+42}"/></g>`;
  if(o.marks==='fangs')s+=`<path d="M132 ${e+22} L164 ${e+26} L152 ${e+78} Q136 ${e+56} 132 ${e+22}Z M268 ${e+22} L236 ${e+26} L248 ${e+78} Q264 ${e+56} 268 ${e+22}Z" fill="#c22f3c"/>`;
  if(o.marks==='gills')s+=`<path d="M112 ${e+22} q14 -2 22 6 M113 ${e+33} q14 -2 21 6 M118 ${e+44} q11 -1 18 6 M288 ${e+22} q-14 -2 -22 6 M287 ${e+33} q-14 -2 -21 6 M282 ${e+44} q-11 -1 -18 6" fill="none" stroke="${dark(ss,.4)}" stroke-width="3.4" stroke-linecap="round"/>`;
  if(o.marks==='dots')s+=`<g fill="#c22f3c"><circle cx="190" cy="${e-44}" r="4.6"/><circle cx="210" cy="${e-44}" r="4.6"/></g>`;
  if(o.marks==='swirl')s+=[1,-1].map(m=>`<path transform="translate(${200-m*50} ${e+46}) scale(${m*.9} .9)" d="M15 1 C15 -10 6 -16 -3 -14 C-14 -12 -17 2 -9 9 C-2 14 8 10 7 2 C6 -5 -3 -6 -5 0" fill="none" stroke="#cf3f3a" stroke-width="5" stroke-linecap="round"/>`).join('');
  if(o.marks==='whisk')s+=`<path d="M114 ${e+22} L146 ${e+28} M113 ${e+38} L145 ${e+40} M120 ${e+54} L147 ${e+51} M286 ${e+22} L254 ${e+28} M287 ${e+38} L255 ${e+40} M280 ${e+54} L253 ${e+51}" stroke="${dark(ss,.55)}" stroke-width="3.4" stroke-linecap="round"/>`;
  if(o.glasses)s+=`<path d="M104 ${e-6} L126 ${e-2} M296 ${e-6} L274 ${e-2} M184 ${e} Q200 ${e-8} 216 ${e}" fill="none" stroke="${INK}" stroke-width="6"/>`+[156,244].map(x=>`<circle cx="${x}" cy="${e+2}" r="29" fill="#16131b" stroke="#4a4652" stroke-width="5"/><path d="M${x-18} ${e-6} Q${x-10} ${e-20} ${x+6} ${e-18}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`).join('');
  else s+=eye(o,-1)+eye(o,1);
  if(o.veins)s+=`<g fill="none" stroke="${dark(ss,.25)}" stroke-width="3.2" stroke-linecap="round"><path d="M126 ${e-2} Q116 ${e-6} 112 ${e-18} M124 ${e+8} Q114 ${e+8} 110 ${e+2} M127 ${e+16} Q118 ${e+22} 114 ${e+34} M274 ${e-2} Q284 ${e-6} 288 ${e-18} M276 ${e+8} Q286 ${e+8} 290 ${e+2} M273 ${e+16} Q282 ${e+22} 286 ${e+34}"/></g>`;
  // hollows under the cheekbones and a crease under the eyes: a grown man's face
  if(o.man)s+=`<path d="M118 282 L143 303 M282 282 L257 303" fill="none" stroke="${ss}" stroke-width="5" stroke-linecap="round"/>${o.old||o.lines?'':`<path d="M143 ${e+25} Q156 ${e+30} 170 ${e+24} M257 ${e+25} Q244 ${e+30} 230 ${e+24}" fill="none" stroke="${ss}" stroke-width="3.2" stroke-linecap="round"/>`}`;
  // brows, nose, mouth
  const bt=o.mood==='angry'?[14,8]:o.mood==='sad'?[-13,-2]:o.sex==='f'?[-2,0]:[4,1],th=o.sex==='f'||o.kid?.72:o.man?1.55:1;
  if(!o.baby)s+=[1,-1].map(m=>`<path transform="translate(${200-m*(200-o.ex)} ${e-(o.kid?36:o.man?26:31)+bt[1]}) scale(${m} 1) rotate(${bt[0]})" d="M-28 ${3*th} C-14 ${-9*th-2} 6 ${-8*th-1} 27 ${1} C8 ${-1} -12 ${1.5*th} -28 ${3*th}Z" fill="${dark(hc,o.old?.12:.45)}" stroke="${dark(hc,o.old?.12:.45)}" stroke-width="${2.2*th}" stroke-linejoin="round"/>`).join('');
  const ny=o.baby?280:o.kid?276:278,my=o.baby?294:o.kid?294:o.sex==='f'?297:300;
  s+=o.kid?`<path d="M197 ${ny-2} q5 3 1 6" fill="none" stroke="${dark(ss,.4)}" stroke-width="3" stroke-linecap="round"/>`:`<path d="M203 ${ny-20} L194 ${ny-1} L202 ${ny+2}" fill="none" stroke="${dark(ss,.5)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M203 ${ny-22} L194 ${ny-1} L204 ${ny+2}Z" fill="${ss}" opacity=".7"/>`;
  const mc='#5c2028';
  if(o.mood==='happy')s+=`<path d="M172 ${my-5} Q200 ${my+3} 228 ${my-5} Q224 ${my+19} 200 ${my+20} Q176 ${my+19} 172 ${my-5}Z" fill="#7a2230" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M175 ${my-3} Q200 ${my+4} 225 ${my-3} L223 ${my+4} Q200 ${my+10} 177 ${my+4}Z" fill="#fff"/><path d="M184 ${my+16} Q200 ${my+7} 216 ${my+16} Q200 ${my+21} 184 ${my+16}Z" fill="#d9656c"/>${o.fang?`<path d="M181 ${my} l5 11 l5 -9Z M219 ${my} l-5 11 l-5 -9Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`:''}`;
  else if(o.mood==='grin')s+=`<path d="M177 ${my} Q206 ${my+12} 226 ${my-5}" fill="none" stroke="${mc}" stroke-width="4" stroke-linecap="round"/><path d="M229 ${my-10} q5 5 1 9" fill="none" stroke="${dark(ss,.4)}" stroke-width="2.6" stroke-linecap="round"/>`;
  else if(o.baby)s+=`<path d="M186 ${my} Q200 ${my+4} 214 ${my} Q210 ${my+13} 200 ${my+13} Q190 ${my+13} 186 ${my}Z" fill="#7a2230" stroke="${INK}" stroke-width="3"/>`;
  else{const q=o.mood==='sad'?[7,-6]:o.mood==='angry'?[4,-3]:[0,5];s+=`<path d="M${o.sex==='f'?184:179} ${my+q[0]} Q200 ${my+q[1]} ${o.sex==='f'?216:221} ${my+q[0]}" fill="none" stroke="${mc}" stroke-width="3.8" stroke-linecap="round"/>${o.kid?'':`<path d="M192 ${my+14} Q200 ${my+17} 208 ${my+14}" fill="none" stroke="${ss}" stroke-width="3.4" stroke-linecap="round"/>`}`;}
  if(o.mood==='sad')s+=`<path d="M252 ${e+22} C244 ${e+38} 246 ${e+48} 254 ${e+48} C262 ${e+48} 262 ${e+38} 252 ${e+22}Z" fill="#bfe6fa" stroke="#6aa7c8" stroke-width="2"/>`;
  const sc=(d,w=5)=>`<path d="${d}" fill="none" stroke="${mix(ss,'#8c2a2a',.55)}" stroke-width="${w}" stroke-linecap="round"/>`;
  if(o.scar==='eye')s+=sc(`M250 ${e-46} L238 ${e+44}`);if(o.scar==='cheek')s+=sc(`M128 ${e+36} L160 ${e+52}`)+sc(`M138 ${e+52} L148 ${e+36}`,3.6);if(o.scar==='nose')s+=sc(`M152 ${e+24} Q200 ${e+12} 248 ${e+24}`);
  if(o.patch)s+=`<path d="M104 ${e-60} L296 ${e+8}" stroke="${INK}" stroke-width="8"/>`+cel(`M210 ${e-22} Q246 ${e-34} 278 ${e-18} Q282 ${e+22} 246 ${e+32} Q212 ${e+24} 210 ${e-22}Z`,'#2a2530');
  if(o.mask){const m=`M106 ${e+20} Q150 ${e+30} 200 ${e+18} Q250 ${e+30} 294 ${e+20} C294 ${e+40} 288 ${e+52} 280 ${e+62} C262 300 236 326 216 ${ch+3} Q200 ${ch+7} 184 ${ch+3} C164 326 138 300 120 ${e+62} C112 ${e+52} 106 ${e+40} 106 ${e+20}Z`;s+=`<path d="M${200-nw-2} 318 H${200+nw+2} V392 Q200 420 ${200-nw-2} 392Z" fill="#252c44" stroke="${INK}" stroke-width="3"/>`+cel(m,'#35405f',{in:`<path d="M200 ${e+20} L193 ${e+46} L204 ${e+50}" fill="none" stroke="#222a42" stroke-width="3"/><path d="M150 ${e+58} Q176 ${e+72} 200 ${e+70}" fill="none" stroke="#222a42" stroke-width="3"/>`});}
  s+=b2;
  // hair in front, headband, hat
  const ln=d=>d?`<path d="${d}" fill="none" stroke="${dark(hc,.5)}" stroke-width="3" stroke-linecap="round" opacity=".75"/>`:'';
  const gl=o.baby||o.kid&&!h.top?'':`<path d="M118 120 C146 88 254 88 282 120 L272 116 L268 128 L256 110 L250 122 L236 104 L228 116 L212 101 L202 114 L190 101 L178 116 L166 104 L156 122 L146 110 L136 128 L130 116 Z" fill="${light(hc,o.old?.55:.26)}" opacity=".55"/>`;
  s+=`<g transform="${ky}">`;
  if(h.flat&&!hat)s+=`<path d="${H.buzz.top}" fill="${mix(hc,sk,.3)}" stroke="${mix(hc,sk,.15)}" stroke-width="3"/><path d="M100 200 C84 104 132 46 200 46 C268 46 316 104 300 200" fill="none" stroke="${INK}" stroke-width="4"/><path d="M120 110 C146 70 254 70 280 110 L274 124 C250 92 150 92 126 124Z" fill="${light(mix(hc,sk,.3),.2)}" opacity=".5"/>`;
  if(h.cut&&!hat)s+=`<path d="${H.buzz.top}" fill="${mix(hc,sk,.45)}" stroke="${INK}" stroke-width="3"/>`;
  if(!hat&&!h.flat)s+=hair(h.top,{in:gl+ln(h.in)});
  if(band)s+=cel('M99 150 Q200 122 301 150 L302 194 Q200 168 98 194Z',o.V.cloth)+cel('M136 141 Q200 129 264 141 Q269 142 269 147 L269 178 Q268 182 263 181 Q200 169 137 181 Q132 182 131 178 L131 147 Q131 142 136 141Z','#d3d8e0',{shade:'#8f97a6',dx:-3,dy:-6})+`<g fill="${INK}">${[[140,151],[140,171],[260,151],[260,171]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g><g transform="translate(200 155)" fill="none" stroke="#2c313d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${SIGN[o.village]}</g>${o.rogue?`<path d="M124 170 L276 148" stroke="${INK}" stroke-width="6.5"/><path d="M124 167 L276 145" stroke="#f4f6fa" stroke-width="1.8"/>`:''}`;
  if(!hat&&!band)s+=(h.over||[]).map(d=>hair(d)).join('');
  if(!hat||!o.baby)s+=h.side.map(d=>hair(d)).join('')+(hat||band&&o.style==='bob'?'':ln(h.lines));
  s+='</g>';
  if(hat){const id=uid();s+='';const cone='M200 -26 C230 6 330 92 396 150 C330 180 262 196 200 196 C138 196 70 180 4 150 C70 92 170 6 200 -26Z';
    s+=cel('M92 170 C84 250 88 330 70 420 C84 432 100 430 110 420 C122 330 116 250 122 184Z','#f7f5f6',{shade:'#cbc5d1'})+cel('M308 170 C316 250 312 330 330 420 C316 432 300 430 290 420 C278 330 284 250 278 184Z','#e9e5ea',{shade:'#beb7c6'});
    s+=`<g transform="translate(14 26) scale(.93 .885)"><clipPath id="${id}"><path d="${cone}"/></clipPath><path d="${cone}" fill="${o.V.kage}"/><g clip-path="url(#${id})"><path d="M200 -26 C260 40 330 110 396 150 L300 210 L250 200 C250 120 230 40 200 -26Z" fill="${dark(o.V.kage,.3)}"/><path d="M200 -40 C176 40 146 120 124 200 H276 C254 120 224 40 200 -40Z" fill="#fbf8f4"/><path d="M200 -40 C224 40 254 120 276 200 H240 C236 120 220 40 200 -40Z" fill="#d6cfd9"/><path d="M0 150 C70 180 138 196 200 196 C262 196 330 180 400 150 V138 C330 168 262 183 200 183 C138 183 70 168 0 138Z" fill="${dark(o.V.kage,.5)}" opacity=".55"/></g><path d="M200 -30 C176 40 146 120 126 192 M200 -30 C224 40 254 120 274 192" fill="none" stroke="${INK}" stroke-width="3"/><path d="${cone}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><text x="200" y="154" font-size="78" font-weight="900" text-anchor="middle" fill="${o.V.kage}" font-family="'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Noto Serif JP','Noto Sans CJK JP','IPAexMincho',serif">${o.V.kanji}</text></g>`;}
  return s+'</svg>';
}
/* ---- who looks like what ---- */
const M=['spiky','duck','crop','wild','tail'],F=['long','bob','side','buns','tail'];
/* more hair for people without a picture, in lives begun since there is more of it (S.hv); everybody in an older life keeps theirs */
const M2=['messy','slick','undercut','bowl','half','curls','knot','buzz'],F2=['waves','half','twin','hime','braid','braids','curls'],MORE={
  clan_uchiha:[['messy','half'],['hime','half']],clan_senju:[['half','messy'],['hime','waves','braid']],clan_uzumaki:[['messy','curls'],['waves','twin','braids']],clan_hyuga:[['half','slick'],['hime','half']],clan_nara:[['knot','half'],['half']],
  clan_akimichi:[['curls','messy'],['twin','curls']],clan_yamanaka:[['half','slick'],['half','waves','braid']],clan_inuzuka:[['messy','mohawk'],['messy','curls']],clan_aburame:[['messy','bowl','afro'],['hime','curls']],clan_sarutobi:[['messy','buzz'],['braid','messy']],
  clan_hatake:[['messy','slick'],['messy','waves']],clan_shimura:[['slick','knot'],['hime','half']],clan_kurama:[['half','bowl'],['waves','braid']],clan_fuma:[['mohawk','messy','undercut'],['twin','braid']],clan_namikaze:[['messy'],['waves','twin']],
  clan_yuhi:[['messy','curls'],['waves','curls']],clan_sabaku:[['messy','undercut'],['twin','braids']],clan_hoshigaki:[['mohawk','slick'],['waves']],clan_hozuki:[['half','slick'],['hime','waves']],clan_yuki:[['half','knot'],['hime','braid','half']],
  clan_terumi:[['messy','slick'],['waves','half']],clan_kaguya:[['half','braid'],['hime','braids']],clan_yotsuki:[['locs','buzz','mohawk','afro','undercut'],['locs','braids','afro','curls']],clan_kamizuru:[['messy','mohawk'],['twin','hime']],
  clan_chinoike:[['half','slick'],['hime','waves']],clan_funato:[['locs','messy','knot'],['braid','waves','locs']],clan_iburi:[['half','slick'],['hime','waves']],clan_otsutsuki:[['hime','half','knot'],['hime','half','waves']]};
const DARK=['#2a2430','#3a2a26','#4b3024','#262338'],ANY=['#2a2430','#3a2a26','#5a3b2c','#8a5a34','#c9a25a','#6b4a3a','#a5432f','#d9d4dc','#3b3a5c','#4a5a44'];
const CLANS={
  clan_uchiha:{hair:['#262338','#1f1d2b','#2b2730'],m:['duck','spiky','long','wild'],f:['long','side','bob','long'],eye:'black',skin:[0,0,1],fit:'uchiha',cloth:['#2c3a66','#232c4e','#3a3348']},
  clan_senju:{hair:['#3f2b22','#5a3b2c','#e6e4ea'],m:['long','spiky','crop'],f:['long','tail','bob'],eye:'brown',skin:[1,1,2],cloth:['#5f6f4a','#7a5a3c']},
  clan_uzumaki:{hair:['#d8394a','#c22f3c','#b5303a'],m:['spiky','wild','long','crop'],f:['long','buns','side'],eye:'violet',skin:[0,1],cloth:['#5f7a5a','#a35a3c','#3f5a78']},
  clan_hyuga:{hair:['#3d3040','#2e2f52','#4a3a34'],m:['long','long','crop'],f:['bob','long','long'],eye:'byakugan',skin:[0,0,1],fit:'robe',cloth:['#ebe5da','#d9d2c4','#8a7f92']},
  clan_nara:{hair:['#2e272c','#3a2f2a'],m:['tail'],f:['long','tail','bob'],eye:'brown',skin:[0,1],cloth:['#4a5a44','#55606e']},
  clan_akimichi:{hair:['#8f4a2a','#a5552f','#6e3a24'],m:['wild','spiky'],f:['buns','wild','side'],eye:'brown',skin:[0,1],wide:1,marks:'swirl',fit:'armour',cloth:['#a8433a','#8a3f34']},
  clan_yamanaka:{hair:['#f0d98c','#e6c974','#d9b862'],m:['tail','crop','long'],f:['side','side','long'],eye:'teal',skin:[0,1],cloth:['#6a4894','#4a5a7a']},
  clan_inuzuka:{hair:['#5a3b2c','#4b3024','#3a2a24'],m:['wild','spiky'],f:['wild','side','tail'],eye:'black',skin:[1,1,2],marks:'fangs',fang:1,fit:'fur',cloth:['#4a4a58','#5a5044']},
  clan_aburame:{hair:['#372b28','#2a2424'],m:['spiky','crop','wild'],f:['bob','buns'],eye:'brown',skin:[0,1,2],glasses:1,fit:'hood',cloth:['#8f9d86','#6a6f62']},
  clan_sarutobi:{hair:['#5a3b2c','#3a2a24','#4b3426'],m:['spiky','crop','wild'],f:['bob','tail','long'],eye:'brown',skin:[1,2],beard:1,cloth:['#6e4a34','#5a5f6a']},
  clan_hatake:{hair:['#d4d7e0','#c6c9d4','#e2e4ea'],m:['spiky','wild','tail'],f:['side','bob','long'],eye:'black',skin:[0,1],cloth:['#39465f','#4a4f62']},
  clan_shimura:{hair:['#2e2a2c','#4a3d36'],m:['wild','crop'],f:['bob','long'],eye:'black',skin:[0,1],fit:'robe',cloth:['#4a4650','#6b6258']},
  clan_kurama:{hair:['#5a3d30','#6b4636'],m:['long','crop'],f:['long','side'],eye:'brown',skin:[0,1],cloth:['#7a4a5c','#5c4a6e']},
  clan_fuma:{hair:['#2f3a5c','#3a4a3c','#463a52'],m:['spiky','tail'],f:['tail','buns'],eye:'grey',skin:[1,2],cloth:['#4a4f3c','#6b3f3a']},
  clan_namikaze:{hair:['#f2cf5b','#e8c04a'],m:['duck','wild','spiky'],f:['side','bob','long'],eye:'blue',skin:[0,1],cloth:['#2f3f70','#4a6a8a']},
  clan_yuhi:{hair:['#2a2228','#33262c'],m:['crop','wild'],f:['wild','long'],eye:'#b3323c',skin:[0,1],cloth:['#8a2f3c','#d9cfc4']},
  clan_sabaku:{hair:['#a5432f','#d9b56a','#6b4030'],m:['spiky','crop','wild'],f:['buns','bob','tail'],eye:'teal',skin:[1,2],cloth:['#6e2f34','#4a3a4a']},
  clan_hoshigaki:{hair:['#34406a','#2c3a58'],m:['duck','crop'],f:['long','bob'],eye:'grey',tone:[['#a9bccd','#7f95ab'],['#93a9be','#6b8299']],marks:'gills',fang:1,cloth:['#3a4a60','#4a4058']},
  clan_hozuki:{hair:['#dfe6f2','#c3d3ea','#b7c4e6'],m:['crop','long','bob'],f:['long','side'],eye:'violet',skin:[0],fang:1,cloth:['#5a4a78','#3f5a78']},
  clan_yuki:{hair:['#2a2430','#dfe9f2','#5a6a8a'],m:['long','tail'],f:['long','buns'],eye:'#6fa3c4',skin:[0],fit:'robe',cloth:['#6f93a8','#5f7a5a']},
  clan_terumi:{hair:['#a8553a','#b5653f'],m:['wild','long'],f:['side','side','long'],eye:'green',skin:[0,1],cloth:['#2f4a78','#4a5f8a']},
  clan_kaguya:{hair:['#e9e6ee','#d5cfdc'],m:['long','wild'],f:['long','tail'],eye:'green',skin:[0],marks:'dots',fit:'robe',cloth:['#b9a7c4','#8a7f9c']},
  clan_yotsuki:{hair:['#efe6c8','#f0ecdf','#e0c67a'],m:['crop','wild','spiky'],f:['bob','side','tail'],eye:'black',skin:[3,4,4],cloth:['#4a4a5a','#7a6a3c']},
  clan_kamizuru:{hair:['#3a2f2a','#c99a3c'],m:['spiky','crop'],f:['buns','bob'],eye:'gold',skin:[1,2],cloth:['#b5863a','#6e4a34']},
  clan_chinoike:{hair:['#e9e4ea','#c9b6bc','#4a2a32'],m:['long','wild'],f:['long','side'],eye:'ketsuryugan',skin:[0],fit:'robe',cloth:['#7a2430','#4a2a3a']},
  clan_funato:{hair:['#3f5a6e','#6b4a34','#2f3a48'],m:['wild','tail'],f:['wild','side'],eye:'blue',skin:[2,3],cloth:['#2f5a6e','#8a5a3c']},
  clan_iburi:{hair:['#cfcfd6','#8f8f9c'],m:['wild','long'],f:['long','bob'],eye:'grey',skin:[0,1],fit:'robe',cloth:['#6b6b74','#8a8078']},
  clan_otsutsuki:{hair:['#efeaf4','#dcd3ea'],m:['long','wild'],f:['long'],eye:'byakugan',skin:[0],fit:'robe',cloth:['#ece6da','#d9cfe0']}};
const LAND={village_konoha:'leaf',village_suna:'sand',village_kiri:'mist',village_kumo:'cloud',village_iwa:'stone',village_ame:'rain',village_oto:'sound',village_taki:'fall',village_kusa:'grass',village_yuki_country:'snow',village_uzushio:'whirl'};
const LSKIN={sand:[1,2,2],cloud:[2,3,4],stone:[1,1,2]};
/* known people the game has no picture of */
const KNOWN={
  char_yukimi_iburi:{sex:'f',hair:'#2f3a5c',style:'long',eye:'blue'},char_hana_inuzuka:{sex:'f',hair:'#4b3024',style:'tail',outfit:'vest'},
  char_konohamaru_sarutobi:{hair:'#4b3426',style:'spiky',eye:'black'},char_yakumo_kurama:{sex:'f',hair:'#5a3d30',style:'long',eye:'brown'},
  char_araumi_funato:{hair:'#6b4a34',style:'wild',scar:'eye'},char_kiyoi_yotsuki:{sex:'f',style:'bob',hair:'#e0c67a'},char_suzumebachi_kamizuru:{sex:'f',hair:'#2a2430',style:'buns',eye:'gold'},
  char_chino_chinoike:{sex:'f',hair:'#3a2a30',style:'long'},char_kurobachi_kamizuru:{hair:'#3a2f2a',style:'crop'},char_yashamaru:{hair:'#d9c48a',style:'bob',eye:'violet',village:'sand'},
  bs_mukai:{sex:'m',hair:'#4a4038',style:'tail',skin:1,eye:'brown',eyeL:'byakugan',eyeR:'brown',stubble:1,lines:1}};
// people of the events who aren't in the canon list, but have a face of their own
const GUEST={bs_mukai:{name:'Mukai Kohinata',sex:'m',age:36,village:'village_konoha',ninja:1,rank:'jonin'}};
const DO=/^(ms:|sharingan|byakugan|rinne|tenseigan|ketsu)/;
const DOJ={kg_byakugan:'byakugan',kg_tenseigan:'tenseigan',kg_rinnegan:'rinnegan',kg_rinne_sharingan:'rinne',kg_ketsuryugan:'ketsuryugan'};
const pick=(a,h,n)=>a[(h>>>n)%a.length];
const has=f=>{try{return f();}catch(e){return undefined;}};
const mine=p=>!!(S&&p&&(p===S||(S.family||[]).includes(p)||(S.kids||[]).includes(p)));
function year(){return has(()=>curYear())||0;}
/* the eyes of somebody who isn't the player */
function theirEyes(p,c,o){const kg=[].concat(p.kgs||[],Array.isArray(p.kg)?p.kg:p.kg&&typeof p.kg==='object'?Object.keys(p.kg):[]);
  for(const k of ['kg_rinne_sharingan','kg_rinnegan','kg_tenseigan'])if(kg.includes(k)&&o.age>=14)return DOJ[k];
  if((p.mk||kg.includes('kg_mangekyo_sharingan'))&&o.age>=12){const s=has(()=>MKU.resolveSet(p.mku||(p.mk&&p.mk.set)||MKU_OWNER_SET[p.cid||p.id]));if(s)return 'ms:'+s+(kg.includes('kg_eternal_mangekyo_sharingan')?'+own':'');}
  if(kg.includes('kg_sharingan')&&o.age>=8)return 'sharingan';
  if(kg.includes('kg_byakugan'))return 'byakugan';if(kg.includes('kg_ketsuryugan'))return 'ketsuryugan';return null;}
/* the player's own sockets */
function myEye(side){const sk=(S.ey&&S.ey.sock)||{},H=k=>!!(S.kg&&S.kg[k]);let k=sk[side];
  if(!S.ey||!S.ey.sock)k=['kg_rinne_sharingan','kg_rinnegan','kg_tenseigan','kg_sharingan','kg_byakugan','kg_ketsuryugan'].find(H);
  if(k&&!H(k))k=null;if(!k)return null;
  if(k==='kg_sharingan'){const m=S.mk&&has(()=>mkuHasSocket(side))&&S.mk[side],s=m&&MKU.resolveSet(m.set);if(s)return 'ms:'+s+(mkuEMS()?'+ems':'');return 'sharingan';}
  return DOJ[k]||null;}
function base(p){ // everything that never changes: from who somebody is
  const name=String(p.name||p.n||p.id||'x'),clan=p.clan&&CLANS[p.clan]?p.clan:Object.keys(CLANS).find(k=>new RegExp(' '+k.slice(5)+'$','i').test(name))||null,c=CLANS[clan]||{};
  const h=faceHash([p===S?'':p.growthId||p.cid||p.charId||'',name.split(' ')[0],clan||'',p.sex||'',p===S?S.face||0:p.face||0].join('|')),sex=p.sex==='f'?'f':p.sex==='m'?'m':(h>>>4&1)?'f':'m';
  const land=LAND[p.village||p.vil]||(p.village==='village_none'?'none':LAND[S&&S.village]||'none'),fam=mine(p)?faceHash((S.lineage||'')+'|'+(S.name||'').split(' ').slice(1).join(' ')+S.clan):h;
  const few=c[sex]||(sex==='f'?F:M),q=sex==='f'?1:0,styles=p.hv||S&&S.hv?few.concat(MORE[clan]?MORE[clan][q]:(q?F2:M2).concat(land==='cloud'?['locs','afro','braids']:[])):few;
  const o={h,sex,village:land,style:pick(styles,h,2),hair:pick(c.hair||(land==='cloud'?ANY.concat(['#efe6c8','#e0c67a']):(h>>>21)%3?DARK:ANY),h,6),shirt:pick(c.cloth||['#2f3c60','#5a4a3c','#4a5a44','#6e3a3a','#4a4458','#3f5a68'],h,9),eye:c.eye||pick(['brown','black','brown','grey','green','blue'],h,12)};
  if(c.tone)o.skinTone=pick(c.tone,fam,3);else o.skin=pick(c.skin||LSKIN[land]||[0,0,1,1,2,3],fam,3);
  if(c.wide)o.wide=1;if(c.marks)o.marks=c.marks;if(c.fang)o.fang=1;if(c.glasses)o.glasses=1;o.fit=c.fit;o.hairy=c.beard;return o;}
/* a look somebody chose for themselves (facemaker.js): p.av. It comes out of a save, so only what's known gets through */
const HEX=/^#[0-9a-f]{6}$/i,PICKS={dye:['none','streak','tips'],beard:['none','stubble','full'],marks:['none','swirl','fangs','dots','whisk','gills'],scar:['none','cheek','nose','eye']};
function chosen(av){const a={};if(!av||typeof av!=='object')return a;
  const own=(o,k)=>(typeof k==='string'||typeof k==='number')&&Object.prototype.hasOwnProperty.call(o,k);
  if(own(H,av.style)&&av.style!=='baby')a.style=av.style;for(const k of ['hair','hair2','shirt'])if(HEX.test(av[k]))a[k]=av[k];
  if(own(SKIN,av.skin)&&SKIN[+av.skin])a.skin=+av.skin;else if(Array.isArray(av.tone)&&av.tone.length===2&&av.tone.every(c=>HEX.test(c)))a.tone=av.tone.slice();
  if(own(EYES,av.eye)||HEX.test(av.eye))a.eye=av.eye;for(const k in PICKS)if(PICKS[k].includes(av[k]))a[k]=av[k];
  for(const k of ['glasses','mask','band'])if(av[k]===0||av[k]===1)a[k]=av[k];return a;}
/* the whole look of somebody, to keep it */
function keep(p){const o=look(p,{age:30}),b=base(p),a=chosen(p.av);return Object.assign({style:o.style,hair:o.hair,shirt:o.shirt,marks:b.marks||'none',glasses:b.glasses?1:0},o.skinTone?{tone:o.skinTone}:{skin:o.skin},EYES[o.eye]||HEX.test(o.eye)?{eye:o.eye}:{},a);}
function look(p,x){x=x||{};const me=p===S,o=base(p),h=o.h,ws=year()<0||!!has(()=>WS.active());
  let age=x.age!=null?x.age:p.age;if(age==null&&(p.cid||p.id))age=has(()=>year()-TL[p.cid||p.id][0]);if(age==null||!isFinite(age))age=p.gen?30:24+h%14;o.age=Math.max(0,age);
  if(p.role==='Mother')o.sex='f';if(p.role==='Father')o.sex='m';
  if(o.sex==='f'&&o.fit==='uchiha')o.fit=(h>>>12)%2?'robe':null; // the high collar hides a small chin
  Object.assign(o,KNOWN[p.cid||p.id]);
  const av=chosen(x.av!==undefined?x.av:p.av),own=!me&&!p.av&&mine(p)&&(/^(Mother|Father)$|brother|sister/i.test(p.role||'')||(S.kids||[]).includes(p))?chosen(S.av):{}; // the family you were born into and your children share your skin
  if(av.style)o.style=av.style;if(av.hair)o.hair=av.hair;if(av.dye&&av.dye!=='none'){o.dye=av.dye;o.hair2=av.hair2||'#d8394a';}if(av.shirt)o.shirt=av.shirt;if(av.eye&&!DO.test(o.eye))o.eye=av.eye;if(av.marks)o.marks=av.marks==='none'?null:av.marks;if(av.glasses!=null)o.glasses=av.glasses;
  for(const q of [own,av]){if(q.skin!=null){o.skin=q.skin;delete o.skinTone;}else if(q.tone)o.skinTone=q.tone;}
  const rank=me?RANK_IDX[S.rank]||0:p.rank&&RANK_IDX[p.rank]!=null?RANK_IDX[p.rank]:null,fighter=rank!=null?rank>=2:p.ninja!=null?!!p.ninja:(h>>>15)%10<7;
  const kage=me?S.rank==='kage':p.rank==='kage',grown=o.age>=12;
  o.outfit=o.age<12?(o.fit==='uchiha'||o.fit==='robe'?o.fit:'shirt'):o.fit||((h>>>17)%4?'shirt':'robe');
  if(ws){if(grown&&fighter)o.outfit=(h>>>18)%3?'armour':'robe';else if(o.outfit!=='uchiha')o.outfit='robe';}
  else if(grown&&fighter&&o.village!=='none'){o.band=1;if((rank!=null?rank>=3:o.age>=19)&&(rank!=null?(h>>>19)%5:(h>>>19)%2)&&!['hood','fur'].includes(o.fit))o.outfit='vest';}
  if(o.age>=62&&!kage){o.outfit='robe';o.band=0;}
  if(kage&&!ws){o.hat=1;o.outfit='kage';}
  if(me){const f=(S.arc&&S.arc.f)||{},out=f.akatsuki||(S.rogue&&S.rogue.active);if(out&&!kage){o.rogue=1;o.band=1;if(f.akatsuki)o.outfit='cloak';o.bg=['#a04a52','#3b1a26'];}}
  else if(p.rogue){o.rogue=1;o.band=1;}
  if(o.sex==='m'&&o.age>=(o.hairy?30:45)&&(o.hairy||(h>>>20)%5<2)&&!o.skinTone)o.beard=1;
  if(o.marks==='swirl'&&o.age<4||o.marks==='fangs'&&o.age<2)o.marks=null;if(o.age<3)o.glasses=0;
  if(o.age>=48&&!o.beard||me&&(S.trauma||0)>60)o.lines=1;
  // eyes
  if(me){o.eyeR=myEye('L');o.eyeL=myEye('R');o.tomoe=Math.max(1,Math.min(3,has(()=>kgStage('kg_sharingan'))||1)); // the character's left eye is on the right of the picture
    if(S.blind)o.closed=1;if((S.kg||{}).kg_byakugan&&(S.stats||{}).perception>40)o.veins=1;
    if((S.injuries||[]).some(j=>j.kind==='eye'))o.patch=1;
    const w=has(()=>S.ledger.wounds[S.canonId||S.growthId||S.myNode||'life_'+(S.gen||1)]);if(w&&w.scar)o.scar=['cheek','nose','eye'][h%3];}
  else{const e=theirEyes(p,o,o);if(e)o.eye=e;if(h%11===5&&o.age>=18&&fighter)o.scar=['cheek','nose','eye'][(h>>>5)%3];}
  if(o.eyeL||o.eyeR||/^(ms:|sharingan|rinne|tenseigan|ketsu)/.test(o.eye))o.glasses=0;
  // mood
  if(av.beard){o.stubble=0;o.beard=av.beard==='full'&&o.sex==='m'&&o.age>=18?1:0;}if(av.scar&&!o.scar&&av.scar!=='none'&&o.age>=8)o.scar=av.scar;
  if(av.mask&&o.age>=5)o.mask=1;if(av.band===0)o.band=0;
  const rel=p.rel;o.mood=x.mood||(me?(S.happiness>=65?'happy':S.happiness>=45?'calm':S.happiness<=22?'sad':'calm'):rel==null?'calm':rel>=60?'happy':rel<=-35?'angry':'calm');
  if(o.mood==='happy'&&!o.fang&&o.age>=13&&(o.sex==='m'?(h>>>22)%4:(h>>>22)%2))o.mood='grin';if(o.sex==='m'&&o.age>=(av.beard?17:24)&&(av.beard?av.beard==='stubble'&&o.age>=17:(h>>>23)%4===0))o.stubble=1;if(x.dead)o.mood='calm';
  return Object.assign(o,x.set||{});}
/* ---- on the page ---- */
const CARD='66 48 268 321',HEAD='62 40 276 276',cache=new Map();
function url(svg){return 'data:image/svg+xml,'+svg.replace(/[%#<>"\n]/g,c=>({'%':'%25','#':'%23','<':'%3C','>':'%3E','"':'%22','\n':''})[c]);}
function html(o,x){x=x||{};const pat=[o.eye,o.eyeL,o.eyeR].some(e=>/^ms:/.test(e||'')),alt=x.alt?esc(x.alt):'',cls=x.cls||'cport';
  const key=JSON.stringify([o,x.view,cls,alt,pat&&[o.eye,o.eyeL,o.eyeR].map(e=>/^ms:/.test(e||'')?art(e.slice(3)):0)]);let r=cache.get(key);
  if(!r){const d={...o,view:o.hat?(x.view===HEAD?'0 0 400 400':'0 0 400 480'):x.view||CARD}; // the hat of a Kage fits in whole
    // an svg in an <img> can't load the pattern of a Mangekyō, so those faces stand in the page themselves
    r=pat?draw({...d,cls:cls+' cport-av',alt}):'<img class="'+cls+' cport-av" src="'+url(draw(d))+'" alt="'+alt+'" decoding="async">';
    if(cache.size>400)cache.clear();cache.set(key,r);}
  return r;}
function size(x){return 'cport'+(x.size==='lg'?' cport-lg':x.size==='md'?' cport-md':'')+(x.dead?' dead':'');}
function of(p,x){x=x||{};if(!S||!p||typeof p!=='object'||HEADLESS&&!window.SL_FACES)return '';return html(look(p,x),{alt:x.alt!=null?x.alt:p.name||'',cls:x.cls||size(x),view:x.view});}
function me(x){return of(S,Object.assign({view:HEAD,cls:'av-me',alt:''},x));}
function char(id,x){const c=typeof CHAR!=='undefined'&&CHAR[id]||GUEST[id];return c?of(Object.assign({cid:id},c),x):'';}
const guest=n=>Object.keys(GUEST).find(k=>GUEST[k].name===n);
return {draw,look,of,me,char,guest,html,keep,chosen,CLANS,HEAD,CARD,SKIN,EYES,styles:Object.keys(H).filter(k=>k!=='baby')};
})();
window.AVATAR=AVATAR;
