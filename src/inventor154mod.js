// Original techniques live in the save. Enemy pools never draw from this list.
var labRanks160=['D','C','B','A','S'],labShapes160=['Strike','Binding strike','Guarded strike'];
function labTracks160(){return ['tai','gen','clan'].concat(natList(S).filter(function(k){return MT_KEYS.indexOf(k)>=0&&MT_KEYS.indexOf(k)<5;}));}
function labCalc160(k,i,j){
 if(!labTracks160().includes(k)||!Number.isInteger(i)||!Number.isInteger(j)||!labRanks160[i]||!labShapes160[j])return null;
 var scale=k==='tai'?'taijutsu':k==='gen'?'genjutsu':'ninjutsu',rank=labRanks160[i],cost=[8,18,42,90,210][i],power=Math.round([22,69,178,415,990][i]*(j===0?1:.75));
 var lock=!S.alive?'Life ended':S.age<8?'Available at age 8':S.labYear160===curYear()?'One invention per year':!S.actions?'Requires one action':S.level<[1,5,10,20,40][i]?'Requires level '+[1,5,10,20,40][i]:mtGet(k).lv<MT_NEED[rank]?'Requires mastery '+MT_NEED[rank]:'';
 var fx=[{k:'d',p:power,s:scale}];
 if(j===1)fx.push({k:'t',s:'bound',t:1,c:.3});
 if(j===2)fx.push({k:'s',v:Math.round(power*.35),t:2});
 return {cost:cost,power:power,rank:rank,cd:[0,1,2,3,4][i],track:k,scale:scale,shape:j,fx:fx,lock:lock};
}
function labMake160(name,k,i,j){
 var x=labCalc160(k,i,j);
 name=String(name||'').trim().replace(/\s+/g,' ');
 if(!x||x.lock||!name||name.length>32||/[<>&"\x00-\x1f]/.test(name))return false;
 var list=S.designs160||(S.designs160=[]);
 if(list.some(function(a){return a.name.toLowerCase()===name.toLowerCase();})||Object.keys(D.techs).some(function(t){return String(D.techs[t].n).toLowerCase()===name.toLowerCase();})||!useAction())return false;
 x.name=name;x.id='tq_invent160_'+list.length;x.year=S.labYear160=curYear();list.push(x);
 log('You invented '+name+' · '+x.rank+' rank · '+x.cost+' chakra.','good');save();render();return true;
}
var labPF160=playerFighter;
playerFighter=function(){
 var f=labPF160.apply(this,arguments);
 (S.designs160||[]).forEach(function(a){
   f.moves.push({tid:a.id,id:'t:'+a.id,name:a.name,rank:a.rank,cat:'off',cost:a.cost,cd:a.cd,fx:a.fx.map(function(e){return Object.assign({},e);}),desc:'Original · '+labShapes160[a.shape],el:MT_KEYS.indexOf(a.track)<5?a.track:null});
 });
 return f;
};
combatAPI.playerFighter=playerFighter;
function labPreview160(a){
 var f={st:S.stats},base=a.power*(.6+.008*S.stats[a.scale])*(a.scale==='taijutsu'&&S.learned.sg_heal_str?1.3:1);
 return [1,2,4].map(function(r){var d=base*ampScale154(f,r);return '<div style="padding:6px 0">'+a.cost*r+' chakra · '+Math.round(d*.9)+'–'+Math.round(d*1.1)+' damage</div>';}).join('')+
 (a.shape===1?'30% chance to bind for one turn':a.shape===2?'Shield '+a.fx[1].v+' for two turns':'Full power')+' · Cooldown '+a.cd;
}
function labMenu160(){
 function select(id,options){return '<select style="width:100%;margin:4px 0 8px;padding:8px;font-size:16px" id="'+id+'">'+options.map(function(t,i){return '<option value="'+i+'">'+esc(t)+'</option>';}).join('')+'</select>';}
 var tracks=labTracks160();
 var html='<label>Name<input id="labName160" maxlength="32" style="width:100%;padding:8px;font-size:16px" placeholder="Name your technique"></label><label>Discipline'+select('labTrack160',tracks.map(function(k){return (k==='clan'?'Neutral ninjutsu':mtName(k))+' · mastery '+mtGet(k).lv;}))+'</label><label>Rank'+select('labRank160',labRanks160)+'</label><label>Form'+select('labShape160',labShapes160)+'</label><div class="card" id="labPower160"></div><small>Estimated damage before defenses, gear, transformations and critical hits. One action per invention, once a year.</small>';
 var prior=(S.designs160||[]).map(function(a){return '<details><summary>'+esc(a.name)+' · '+a.rank+' · Year '+a.year+'</summary>'+labPreview160(a)+'</details>';}).join('');
 queueModal({title:'Invent jutsu',html:html+prior,choices:[{text:'Invent and equip',fn:function(){
   if(!labMake160($('labName160').value,tracks[+$('labTrack160').value],+$('labRank160').value,+$('labShape160').value))toast('Use a unique name and check the requirements.');
 }},{text:'Close'}],bind:function(){
   function update(){
    var a=labCalc160(tracks[+$('labTrack160').value],+$('labRank160').value,+$('labShape160').value);
    $('labPower160').innerHTML=labPreview160(a)+'<p>'+esc(a.lock)+'</p>';
    $('mbox').querySelector('[data-i="0"]').disabled=!!a.lock||!$('labName160').value.trim();
   }
   ['labTrack160','labRank160','labShape160','labName160'].forEach(function(k){$(k).oninput=update;$(k).onchange=update;});update();
 }});
}
var labSkills160=skillsTab;
skillsTab=function(){return labSkills160.apply(this,arguments).replace(/<button [^>]*id="story154"[^>]*>[^<]*<\/button>/,'<div style="display:flex;gap:6px;padding:4px 10px"><button class="btn" style="flex:1;padding:8px" id="story154">Story trials</button><button class="btn" style="flex:1;padding:8px" id="invent160">Invent jutsu</button></div>');};
if(!HEADLESS&&document.addEventListener)document.addEventListener('click',function(e){if(!modalOn&&e.target.id==='invent160')labMenu160();});
