/* One entry per year. Archive the actual scene and outcome so later changes to
   the family, clan or world cannot rewrite an earlier decision. */
function ccLife(){
  if(!S||!S.myNode||!S.clan||S.clan==='clanless'||!S.tree||!S.tree[S.myNode])return null;
  var me=S.tree[S.myNode],key='c_'+S.clan,book=me.chronicles&&me.chronicles[key];
  if(!book){
    var parents=(me.parents||[]).map(function(id){return S.tree[id];}).concat((S.family||[]).filter(function(f){return !f.sib&&(f.id==='f_father'||f.id==='f_mother');}));
    var son=parents.some(function(p){return p&&(p.charId==='char_tobirama_senju'||(!p.charId&&/^Tobirama Senju$/i.test(p.name)));});
    book={father:son,entries:[]};
  }
  return {me:me,key:key,book:book,id:[S.myNode,key,S.age,book.entries.length].join('/')};
}
function ccScene(book){
  var e=book.entries,i=e.length;
  function left(n){return e[n]&&e[n].choice===0;}
  var ink=book.father?'Your father Tobirama':'A former clan scribe';
  var home=cname(S.clan);
  return [
    ['The folded map',ink+' left a map folded into a paper boat. Inside, in tiny letters, you find “'+S.name+', who gets across first?” Two paths lead away from the '+home+' compound.',
      ['Trace the ferry route','You found a landing under the willow roots.', 'xp',50],
      ['Ask the potters about the ridge','The kiln families showed you their old clay road.', 'c',3]],
    ['The first rain',left(0)?'Your landing is under water. A young ferryman from the clan, Ren, has room for either grain or the clan records.':'The clay road is turning to mud. Ren, a clan porter, can carry either grain or the clan records before the slope gives way.',
      ['Take the grain','The kitchens stayed open. Ink ran off the last page of the register.', 'c',4],
      ['Wrap the register in oilcloth','The names survived. Ren shared his winter stores with the cooks.', 'rep',3]],
    ['An empty line',left(1)?'A girl named Nao brings you a blank page. “How do I prove my family belongs here?”':'Nao finds her family in the rescued register. Their names are written in the margin, outside the border for full shares.',
      ['Hear witnesses at supper','Seven households spoke for Nao. She kept the seating plan.', 'c',3],
      ['Follow the supply receipts','You proved that every year her household paid the same dues as yours.', 'xp',75]],
    ['The price of a seat',(book.father?'An elder taps your father’s seal. “Would we even hear this case if you weren’t Tobirama’s child?” ':'An elder asks why you speak for another household. ')+(left(2)?'Nao unfolds the seating plan.':'Nao lays the receipts in a neat row.'),
      ['Give Nao the floor','The elders granted her household a vote. She used it to reopen the school.', 'rep',4],
      ['Demand a review of every household','The review took all winter. Twelve households won a share in the treasury.', 'c',5]],
    ['The apprentice',left(3)?'Nao’s school has one bench and thirty applicants. Ren offers his shed, provided his niece gets the first seat.':'The new shareholders want an apprentice to keep their books. Ren wants the post for his niece. Nao asks for an open trial.',
      ['Hold a blind trial','A quiet apprentice called Kei won with a perfect tally.', 'xp',90],
      ['Ask Ren to sponsor two students','His niece and Kei learned side by side. Ren covered the fees.', 'c',3]],
    ['The missing bell',(left(4)?'Kei arrives alone':'Both apprentices arrive')+' with a drawing of the compound bell. It vanished overnight. The drawing shows a crack right through the bronze.',
      ['Visit the foundry quietly','Ren had sent the bell away for repair. You learned how to test the casting.', 'xp',80],
      ['Call a meeting in the yard','Ren produced the repair slip. The clan agreed to post all future expenses.', 'rep',3]],
    ['Three notes',left(5)?'The repaired bell rings twice, then falls silent. You recognise the flat note of a second crack.':'The expense board lists three bells, yet only one hangs over the gate. Kei points to two untouched crates.',
      ['Put signal bells along the road','The far households can now call for help.', 'c',4],
      ['Train a relay of runners','Kei drew up a rotation so no runner would go alone.', 'xp',100]],
    ['The long night',(left(6)?'A distant bell sounds':'A runner reaches the gate')+' just before dawn. The river has jumped its banks again. '+(left(0)?'You remember the hidden landing.':'You remember the potters’ road.'),
      ['Lead the crossing yourself','Every household made it home. Your wet boots spent a week by the fire.', 'xp',120],
      ['Trust Kei with the route','Kei brought everyone back and earned a place at the council table.', 'c',5]],
    ['The answer',ink+' left one last crease in the paper. You unfold it. “Who gets across first?” '+(left(1)?'Nao sets down a bowl of grain.':'Nao opens the old register.')+' '+(left(7)?'Kei waits for your answer.':'Kei is already teaching the next watch.'),
      ['“Whoever needs help most.”','The clan adopted your rule. Every crossing now begins with a roll call.', 'rep',6],
      ['“Someone who can bring the boat back.”','You founded a rescue school. The first lesson is folding a paper boat.', 'c',6]]
  ][i];
}
function ccReward(a){return '+'+a[3]+' '+({c:'clan standing',rep:'reputation',xp:'XP'})[a[2]];}
function clanChronicleHTML(){
  var x=ccLife();if(!x)return '';
  var e=x.book.entries,last=e[e.length-1],s=ccScene(x.book),ready=s&&S.alive&&S.age>=6&&(!last||last.age<S.age);
  var main=!!(S.pol&&S.pol.mf||x.me.p4mf||x.book.father&&S.clan==='clan_senju');
  var father=(S.family||[]).find(function(f){return f.id==='f_father';});
  var parent=x.book.father?'Tobirama Senju':father&&father.name;
  var full=S.name, sn=surname();if(sn&&!full.endsWith(' '+sn))full+=' '+sn;
  var h=`<section class="ccPaper"><style>
  .ccPaper{position:relative;isolation:isolate;overflow:hidden;border:1px solid #b2986e;border-radius:12px;margin:10px 0;background:radial-gradient(ellipse at center,#fff9ea,#eee1ca 85%,#d4bb94);color:#251c15;font:16px/1.35 Georgia,'Times New Roman',serif;overflow-wrap:anywhere;box-shadow:inset 0 0 18px #986d3933}
  .ccPaper *{color:inherit;text-shadow:none;letter-spacing:normal}
  .ccPaper .ccTop{text-align:center;position:relative;padding:0 12px}
  .ccPaper .ccSky{line-height:0;mix-blend-mode:multiply;mask-image:linear-gradient(black 66%,transparent)}
  .ccPaper .ccSeal{display:flex;align-items:center;justify-content:center;gap:8px;margin:-38px auto 0;position:relative}
  .ccSeal:before,.ccSeal:after{content:'';width:48px;height:2px;background:#741e12;clip-path:polygon(0 50%,95% 0,100% 50%,95% 100%)}
  .ccSeal:after{transform:rotate(180deg)}
  .ccPaper .ccHead{font:bold italic 26px/1.2 Georgia,serif;margin:4px auto 8px;padding-bottom:6px;border-bottom:1px solid #7f362b;width:fit-content}
  .ccPaper .ccRank{display:inline-block;border:3px double #a68148;padding:1px 14px;border-radius:12px;font-size:13px;font-weight:bold;margin:5px auto 0}
  .ccPaper .ccLine{margin:12px 19px 8px 28px;border-left:2px solid #37261b;padding-left:16px}
  .ccPaper .ccEvent{position:relative;padding:8px 0;border-bottom:1px solid #ab946e88}
  .ccPaper .ccEvent:before{content:'';position:absolute;top:14px;left:-23px;transform:rotate(45deg);width:8px;height:8px;background:#f7ecd9;border:2px solid currentColor}
  .ccPaper .ccEvent:last-child{border:0}
  .ccPaper .ccNow{background:linear-gradient(92deg,#ce402522,transparent);color:#811e10;padding-left:6px}
  .ccPaper .ccNow:before{box-shadow:0 0 0 2px #811e10}
  .ccPaper .ccBody{padding:0 16px 18px}
  .ccPaper .ccChoice{display:flex;align-items:center;text-align:left;gap:8px;background:#fff9e833!important;border:3px double #524131!important;color:#221911!important;font:bold 16px/1.25 Georgia,serif;border-radius:10px;width:100%;margin:8px auto 0;padding:9px 10px;min-height:48px;white-space:normal;box-shadow:none}
  .ccPaper .ccChoice:active{background:#d7b87d66!important}
  .ccPaper .ccChoice span{flex:1}
  .ccPaper .ccChoice em{font-size:13px;color:#752518}
  .ccPaper summary{cursor:pointer}
  </style>`;
  if(typeof clanVista==='function')h+='<div class="ccSky">'+clanVista('ink')+'</div>';
  h+='<div class="ccTop">'+(typeof clanCrest==='function'?'<div class="ccSeal">'+clanCrest('ink')+'</div>':'')+
    '<div class="ccHead">Family Chronicle</div><strong style="font-size:21px">'+esc(full)+'</strong>'+
    (parent?'<div>'+(S.sex==='m'?'Son':S.sex==='f'?'Daughter':'Child')+' of '+esc(parent)+'</div>':'')+
    '<span class="ccRank">'+(main?'Main family':'Branch family')+'</span></div>';
  h+='<div class="ccLine"><div class="ccEvent"><b>Year '+esc(S.by)+'</b><br>Birth of '+esc(S.name)+'</div>';
  e.forEach(function(a){h+='<details class="ccEvent"><summary><b>Age '+esc(a.age)+' · '+esc(a.title)+'</b></summary>'+esc(a.scene)+'<br><i>'+esc(a.label)+'</i><br>'+esc(a.result)+'</details>';});
  h+='<div class="ccEvent ccNow"><b>Age '+esc(S.age)+' · '+(ready?'Chapter '+(e.length+1)+' of 9':'The paper boat')+'</b><div style="font-weight:bold;font-size:21px">'+(ready?esc(s[0]):!s?'Complete · 9 chapters':!S.alive?'Chronicle closed':'Next chapter at age '+Math.max(6,last?last.age+1:6))+'</div></div></div><div class="ccBody">';
  if(last)h+='<div style="font-style:italic;margin-bottom:8px">'+esc(last.result)+'</div>';
  if(ready){
    h+=`<svg aria-hidden="true" viewBox="0 0 120 90" style="float:right;width:30%;margin:0 0 3px 5px"><circle cx="72" cy="33" r="29" fill="#ae2719" opacity=".8"/><g stroke="#3b241b" stroke-linejoin="round" stroke-width="1.7"><path fill="#fdf1dd" d="M7 39L38 44 61 10 79 45 114 30 88 64 36 67Z"/><path fill="#c6a579" d="M7 39L55 52 114 30 88 64 36 67Z"/><path fill="#fff5df" d="M36 67L55 52 114 30 88 64Z"/><path d="M61 10L55 52 38 44Z" fill="#dbc197"/></g><path fill="#432c20" d="M3 73Q83 66 117 69L18 76ZM33 80L98 75 84 80Z"/></svg>`+esc(s[1])+'<div style="clear:both"></div>';
    s.slice(2).forEach(function(a,i){h+='<button type="button" class="ccChoice" data-cc-id="'+esc(x.id)+'" data-cc-action="'+i+'"><span>'+esc(a[0])+'</span><em>'+ccReward(a)+'</em>›</button>';});
  }
  return h+'</div></section>';
}
function ccChoose(id,i){
  var x=ccLife();if(!x||id!==x.id||!S.alive||S.age<6||(i!==0&&i!==1))return false;
  var e=x.book.entries,s=ccScene(x.book);
  if(!s||e.length&&e[e.length-1].age>=S.age)return false;
  var a=s[2+i];
  (x.me.chronicles||(x.me.chronicles={}))[x.key]=x.book;
  e.push({age:S.age,year:curYear(),choice:i,title:s[0],scene:s[1],label:a[0],result:a[1]});
  if(a[2]==='xp')gainXP(a[3],'Clan chronicle');
  else if(a[2]==='c')S.clanStanding=clamp((typeof S.clanStanding==='number'?S.clanStanding:45)+a[3],0,100);
  else S.rep=(S.rep||0)+a[3];
  log('Clan chronicle · '+s[0]+' — '+a[1],'good');
  save();render();return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest('[data-cc-action]');
  if(b){ev.preventDefault();ccChoose(b.getAttribute('data-cc-id'),Number(b.getAttribute('data-cc-action')));}
});
