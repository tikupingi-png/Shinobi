var Paths=window.Paths=(function(){
const rows=`sharingan|Trail Reading|Mirror Feint|Crimson Reversal
mangekyo_sharingan|Blind Angle|Crow Screen|Scarlet Eclipse
eternal_mangekyo_sharingan|Eternal Focus|Crossed Sight|Endless Horizon
mokuton|Wood Restraint|Wood Dragon|Deep Forest Emergence
tsunami_release|Crushing Current|Ocean Burial|Great Flood
vitality_release|Accelerated Healing|Vitality Transfer|Cellular Regeneration
sand_release|Sand Veil|Burial Grip|Dune Collapse
gold_dust|Gilded Needles|Bullion Rampart|Golden Undertow
magnet_release|Polar Snare|Iron Sand Barrage|Magnetic Burial
byakugan|Chakra Sight|Eight Trigrams Rotation|Tenketsu Sealing
tenseigan|Orbital Push|Jade Mantle|Golden Orbit
rinnegan|Gravity Well|Black Rod Cage|Heavenfall
kurama_vision|Painted Decoy|Bleeding Canvas|World Unpainted
shikotsumyaku|Bone Armor|Bone Bullets|Forest of Bones
hydrification|Liquid Dodge|Water Hammer|Tidal Body
ice_release|Ice Spears|Frozen Prison|Crystal Mirrors
lava_release|Molten Globule|Obsidian Shell|Lava Cascade
boil_release|Acid Fog|Steam Piston|Scalding Dome
exp_shirogane|Glass Needles|Mirror Shield|Shattering Palace
exp_hoshikawa|Star Thread|Orbit Knot|Falling Constellation
exp_amakiri|Prism Veil|Split Ray|Mist Spectrum
exp_asagiri|Dew Stitch|Droplet Volley|Morning Renewal
exp_tsukishiro|Moon Double|Crescent Cut|Lunar Inversion
exp_aokawa|Ripple Palm|Returning Wave|Concentric Break
exp_tsuchimori|Clay Bracer|Growing Fist|Clay Colossus
exp_kisaragi|Echo Pulse|Harmonic Screen|Resonance Break
exp_kurogane|Basalt Plate|Column Strike|Black Ridge
exp_misora|Aurora Veil|Polar Lance|Curtain of Light
explosion_release|Blast Palm|Mine Chain|Detonation Field
dust_release|Particle Lance|Disassembly Cube|Vanishing Horizon
storm_release|Storm Needle|Arcing Net|Lightning Cataract
scorch_release|Heat Orb|Mirage Step|Desiccating Sun
swift_release|Flash Step|Passing Cut|Hundred Strikes
crystal_release|Crystal Edge|Gem Prison|Amethyst Bloom
rinne_sharingan|Rift Step|Gravity Inversion|Falling Moon
volcano_release|Fissure Vent|Magma Armor|Volcanic Eruption
typhoon_release|Turning Wall|Vacuum Blade|Eye of the Storm
adamantine_chains|Chain Lash|Sealing Coil|Adamantine Barrier
heal_bite|Chakra Draw|Vital Stitch|Life Reservoir
smoke|Smoke Screen|Choking Coil|Ash Cyclone
ketsuryugan|Blood Sight|Crimson Bind|Iron Flood`;
// Each row pairs three casts with ordered effects. The first field is the chakra nature.
const effects={
 sharingan:'- evade confuse hit+stun',mangekyo_sharingan:'- focus shield ward',eternal_mangekyo_sharingan:'- evade focus shield',
 mokuton:'earth hit+bound hit+drain hit+bound+shield',
 tsunami_release:'water hit+stagger hit+bound hit+slow+ward',
 vitality_release:'- heal heal+shield heal+ward+focus',
 sand_release:'earth shield hit+bound hit+stun+shield',gold_dust:'earth hit+bleed shield+ward hit+slow+bound',
 magnet_release:'earth hit+slow hit+bleed hit+bound+drain',byakugan:'- focus+evade hit+shield hit+seal+drain',
 tenseigan:'- hit+stagger shield+focus hit+stun+burn',rinnegan:'- hit+slow hit+seal hit+stun+ward',
 kurama_vision:'- evade hit+confuse hit+trance+blind',shikotsumyaku:'- shield+ward hit+bleed hit+bleed+bound',
 hydrification:'water evade hit+stun hit+shield+heal',ice_release:'water hit+slow hit+frozen hit+evade+frozen',
 lava_release:'fire hit+burn shield+ward hit+burn+slow',boil_release:'water hit+poison hit+focus hit+burn+blind',
 exp_shirogane:'- hit+bleed shield+evade hit+bleed+blind',exp_hoshikawa:'- hit+slow hit+bound hit+para+focus',
 exp_amakiri:'water evade hit+blind hit+confuse+shield',exp_asagiri:'water heal hit+stagger heal+evade+ward',
 exp_tsukishiro:'- evade hit+bleed hit+trance+evade',exp_aokawa:'water hit+stagger hit+heal hit+stun+slow',
 exp_tsuchimori:'earth shield hit+focus hit+shield+bound',exp_kisaragi:'- hit+confuse shield+ward hit+stun+drain',
 exp_kurogane:'earth shield hit+stun hit+shield+bleed',exp_misora:'- evade hit+para hit+blind+heal',
 explosion_release:'fire hit+stagger hit+burn hit+burn+stun',dust_release:'earth hit+drain hit+bound hit+seal+stagger',
 storm_release:'lightning hit+para hit+bound hit+para+blind',scorch_release:'fire hit+burn evade+focus hit+burn+drain',
 swift_release:'wind evade hit+bleed hit+stagger+evade',crystal_release:'earth hit+bleed hit+bound hit+shield+stun',
 rinne_sharingan:'- evade+focus hit+stagger hit+trance+seal',volcano_release:'earth hit+stun shield+focus hit+burn+stun',
 typhoon_release:'wind hit+shield+evade hit+bleed hit+shield+slow',adamantine_chains:'- hit+bound hit+seal shield+ward+seal',
 heal_bite:'- heal heal+ward heal+focus+shield',smoke:'- evade hit+blind hit+poison+confuse',ketsuryugan:'- focus hit+bound hit+bleed+trance'
};
const defs={},ms=k=>k==='kg_mangekyo_sharingan'||k==='kg_eternal_mangekyo_sharingan';
const eye=k=>/sharingan|byakugan|rinnegan|tenseigan|ketsuryugan|kurama_vision/.test(k);
for(const line of rows.split('\n')){
 const [key,...names]=line.split('|'),[el,...recipes]=effects[key].split(' ');
 defs['kg_'+key]=names.map((name,i)=>({name,el:el==='-'?null:el,recipe:recipes[i].split('+')}));
}
function mastery(k){
 if(ms(k))return mkuMastery();
 if(usesClanMastery(k))return Math.min(100,(mtGet('clan').lv-1)*25+Math.floor(mtPct('clan')/4));
 return S.kg[k]?.mastery||0;
}
function ready(k,i){
 if(!S.kg[k])return false;
 const record=S.kg[k].path||[];
 return i===0||mastery(k)>=(i===1?35:80)&&(record[i-1]||0)>=2;
}
function move(k,i){
 const d=defs[k][i],level=mastery(k),tier=level>=85?2:level>=40?1:0;
 if(!i&&(k==='kg_typhoon_release'||k==='kg_volcano_release')){
   const m=Growth.senjuMove(k,kgStage(k));return {...m,pathKey:k,pathIndex:i};
 }
 const tid='line_'+k.slice(3)+'_'+i, power=[46,89,155][i]+tier*10;
 const scale=/sharingan|vision/.test(k)?'genjutsu':/shikotsumyaku|swift|byakugan/.test(k)?'taijutsu':'ninjutsu';
 const fx=d.recipe.map(r=>{
   if(r==='hit')return {k:'d',p:power,s:scale};
   if(r==='heal')return {k:'h',v:[10,16,30][i]+tier};
   if(r==='shield')return {k:'s',v:[75,155,285][i]+tier*25,t:2};
   if(['focus','ward','evade'].includes(r))return {k:'b',st:{focus:'ninjutsu',ward:'stamina',evade:'speed'}[r],v:r==='evade'?27:16+tier*4,t:3};
   return {k:'t',s:r,c:[.38,.55,.72][i],t:['bound','para','trance','frozen','stun','seal'].includes(r)?1:2};
 });
 const cat=d.recipe.includes('heal')?'hea':d.recipe.includes('hit')?'off':d.recipe.includes('shield')?'def':fx[0].k==='t'?'deb':'buf';
 return {id:'t:'+tid,tid,pathKey:k,pathIndex:i,name:d.name,rank:i===2?'S':i?'A':['C','B','A'][tier],cat,el:d.el,
   cost:[14,30,55][i]-tier,cd:[2,3,5][i],fx,desc:describe(fx)};
}
function describe(fx){
 return fx.map(e=>e.k==='d'?e.p+' power':e.k==='s'?e.v+' shield · '+e.t+' turns':e.k==='h'?e.v+'% healing':
 e.k==='b'?(e.st==='speed'?'Dodge +'+Math.min(15,e.v/3):e.st==='stamina'?'Defense +'+e.v+'%':'Attack +'+e.v+'%')+' · '+e.t+' turns':
 Math.round(e.c*100)+'% '+e.s+' · '+e.t+' turn'+(e.t===1?'':'s')).join(' / ');
}
function owned(){return Object.keys(S.kg||{}).filter(k=>defs[k]);}
function blocked(k,f){return eye(k)&&(S.blind||window.Scars?.eyeBlocked?.(f));}
function sync(f){
 if(!f?.isP)return f;
 for(const k of owned()){
   if(ms(k)||blocked(k,f)||eye(k)&&window.Scars?.eyeBlocked())continue;
   defs[k].forEach((d,i)=>{
     if(!ready(k,i))return;
     const m=move(k,i),same=f.moves.find(x=>x.id===m.id||x.name.split(': ').pop().toLowerCase()===d.name.toLowerCase());
     if(!same)f.moves.push(m);
     else if(!same.pathKey){
       // Retain already learned ranks, level effects, cooldowns and ID.
       same.pathKey=k;same.pathIndex=i;
       if(!same.tid?.startsWith('senju_'))same.cost=Math.max(1,same.cost-2);
     }
   });
 }
 return f;
}
const oldPlayer=playerFighter;
playerFighter=function(){return sync(oldPlayer.apply(this,arguments));};
combatAPI.playerFighter=playerFighter;
// A clutch use completes the drill in one cast. Practice remains available between fights.
function challenge(k,i,f,o){
 const r=defs[k][i].recipe;
 if(r.includes('heal'))return ['below half health',f&&f.hp<=f.maxhp*.5];
 if(r.includes('shield')||r.includes('ward'))return ['with no shield against a stronger foe',f&&!f.shield&&o.lv>f.lv];
 if(r.includes('evade'))return ['against a faster opponent',f&&o.speed>f.speed];
 if(r.includes('bound')||r.includes('stun')||r.includes('frozen'))return ['to stop a foe above 75% health',f&&o.hp>o.maxhp*.75];
 if(r.includes('burn')||r.includes('bleed'))return ['against a wounded foe below half health',f&&o.hp<o.maxhp*.5];
 return ['with less than half your chakra left',f&&f.ch<f.maxch*.5];
}
function credit(k,i,c,f,o){
 const track=S.kg[k].path||(S.kg[k].path=[0,0,0]);
 const feat=i<2&&c&&!c.spar&&challenge(k,i,f,o)[1]&&!track[i];
 if(feat)c.log.push('Field challenge complete · '+defs[k][i].name);
 track[i]=(track[i]||0)+(feat?2:1);
 if(usesClanMastery(k))mtAdd('clan',6);
 else if(!ms(k))addMastery(k,2);
}
function used(c,f,o,act){
 const m=f.moves.find(x=>x.id===act);
 if(!m?.pathKey)return;
 credit(m.pathKey,m.pathIndex,c,f,o);
 if(c.manualCast===act)window.PathFX?.play(m.pathKey,m.pathIndex,m.name);
}
function socket(c,f,o,act){
 const i=act==='eye:sus'?2:act==='eye:R'||act==='eye:i2'?1:0;
 for(const k of owned().filter(ms)){
   if(!ready(k,i)||blocked(k,f))continue;
   const d=defs[k][i],r=d.recipe[0];
   if(r==='shield'){f.shield+=90;f.shT=Math.max(f.shT,2);}
   else if(r==='evade'){f.dodge+=6;f.mods.push({k:'dodgeTmp',v:6,t:2,n:d.name});}
   else addMod(f,r==='ward'?'def':'atk',12,2,d.name);
   c.log.push(d.name+' · '+bonus[r]);credit(k,i,c,f,o);
 }
}
const bonus={ward:'Defense +12% for 2 turns',focus:'Attack +12% for 2 turns',evade:'Dodge +6 for 2 turns',shield:'90 shield for 2 turns'};
let expanded=null;
function activeBook(){return expanded?.owner===S&&expanded.tab===tab?expanded.k:null;}
function card(k){
 const lv=mastery(k),def=defs[k],rec=S.kg[k].path||[],name=D.kgs[k]?.name||k.slice(3).replaceAll('_',' ');
 let h='<details class="bp-book" data-line="'+k+'" '+(activeBook()===k?'open':'')+'><summary>'+esc(name)+' · '+lv+'/100</summary>';
 for(let i=0;i<3;i++){
   const d=def[i],active=ready(k,i),m=move(k,i);
   const detail=ms(k)?['Left eye','Right eye','Susanoo'][i]+' · '+bonus[d.recipe[0]]+' · requires the matching equipped ability':
    m.rank+' · '+m.cost+' chakra · '+m.cd+' turns cooldown<br>'+describe(m.fx);
   h+='<div class="bp-step '+(active?'bp-ready':'')+'"><small>'+(i===2?'ULTIMATE':'FORM '+(i+1))+' · '+(active?'UNLOCKED':'LOCKED')+'</small><br><b>'+esc(d.name)+'</b><br>'+detail;
   if(!active)h+='<p>Reach '+(i===1?35:80)+' mastery and use '+esc(def[i-1].name)+' twice · '+Math.min(2,rec[i-1]||0)+'/2</p>';
   if(active&&i<2&&(rec[i]||0)<2)h+='<p>Field challenge · Use '+esc(d.name)+' '+challenge(k,i)[0]+' in a real fight for both practice marks.</p><button class="btn" data-bp="'+k+'" data-drill="'+i+'">Practice '+esc(d.name)+' · 1 training point</button>';
   if(active)h+='<button class="btn" data-preview="'+k+'" data-form="'+i+'">Replay '+esc(d.name)+'</button>';
   h+='</div>';
 }
 if(ms(k)&&!hasKG('kg_eternal_mangekyo_sharingan'))h+='<p>Each practice or training session adds 8–16 eye strain.</p>';
 if(lv<100)h+='<button class="btn" data-bp="'+k+'">Train '+esc(name)+' · 1 training point</button>';
 return h+'</details>';
}
function panel(){
 const keys=owned();if(!keys.length)return '';
 return '<details class="bp" '+(activeBook()?'open':'')+'><summary>Bloodline paths · '+keys.length+'</summary><div class="muted">Cast a form in combat or practice it here. Mastery and practice unlock the next form.</div>'+keys.map(card).join('')+'</details>';
}
const oldSkills=skillsTab,oldBlood=bloodTab;
skillsTab=function(){return (TR.lib?'':panel())+oldSkills.apply(this,arguments);};
bloodTab=function(){return panel()+oldBlood.apply(this,arguments);};
if(!HEADLESS)document.addEventListener('click',e=>{
 const title=e.target.closest?.('.bp summary');
 if(title&&title.parentElement.open)expanded=null;
 const b=e.target.closest?.('[data-bp],[data-preview]');if(!b)return;
 const k=b.dataset.bp||b.dataset.preview;
 if(!S?.alive||!owned().includes(k))return;
 if(b.dataset.preview){
   const i=+b.dataset.form;
   if(ready(k,i))window.PathFX?.play(k,i,defs[k][i].name);
   return;
 }
 const drill=b.dataset.drill;
 if(drill!=null&&(!ready(k,+drill)||(S.kg[k].path?.[+drill]||0)>=2))return;
 if(!useTrain())return;
 expanded={owner:S,tab,k};
 if(drill!=null)credit(k,+drill);
 if(ms(k)){
   if(!hasKG('kg_eternal_mangekyo_sharingan'))S.strain=clamp((S.strain||0)+ri(8,16),0,100);
   MKU.train();
 }
 else if(usesClanMastery(k))mtAdd('clan',22);
 else addMastery(k,ri(6,12));
 gainXP(35+S.level*2,'Bloodline practice');
 log('Practiced '+(drill!=null?defs[k][+drill].name:D.kgs[k].name)+'.','kg');
 save();render();
 const book=document.querySelector('[data-bp="'+k+'"],[data-preview="'+k+'"]');
 if(book){book.closest('.bp').open=true;book.closest('.bp-book').open=true;book.closest('.bp-book').scrollIntoView({block:'nearest'});}
});
return {sync,defs,move,ready,used,socket,mastery,panel};
})();
