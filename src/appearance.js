/* Shindai appearance preferences. This module deliberately never reads or writes a game save. */
(function(){
  'use strict';
  if(typeof document==='undefined'||!document.documentElement||!document.querySelector) return;
  var KEY='shindai.appearance.v1', themes=[
    {id:'navy',label:'Midnight Navy',description:'Steel blue · modern RPG',colors:['#101722','#1c2a3a','#34495e','#65b5f2']},
    {id:'ink',label:'Sumi-e Ink',description:'Washi paper · black ink',colors:['#f4f1e8','#fcfaf3','#c9c5b8','#a13e36']},
    {id:'crimson',label:'Crimson Lacquer',description:'Black ink · vermilion · gold',colors:['#100f0e','#211e19','#96251e','#e7c487']},
    {id:'indigo',label:'Moonlit Indigo',description:'Indigo · silver violet',colors:['#11111e','#25283d','#444760','#b1a2ed']},
    {id:'raijin',label:'Yellow Flash',description:'Flying Raijin · lightning gold',colors:['#0c0e13','#1b2029','#ffb915','#ffdf53']},
    {id:'scroll',label:'Ink & Parchment',description:'Mountain mist · red seals',colors:['#f5e8ce','#fffaed','#ab8754','#a53021']},
    {id:'fate',label:'Threads of Fate',description:'Night silk · woven gold',colors:['#0d0e16','#1d1b26','#a47a36','#ffdb84']},
    {id:'manga',label:'Manga',description:'Screen tone · vermilion',colors:['#eee','#fff','#151515','#bc1123']}
  ],active='navy',dialog,returnFocus;
  var designs=['scroll','fate','manga'];
  function find(id){return themes.filter(function(t){return t.id===id;})[0];}
  function preference(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function apply(id,save){
    var t=find(id)||themes[0];active=t.id;
    document.documentElement.setAttribute('data-shindai-theme',active);
    document.documentElement.setAttribute('data-artwork',designs.includes(active)?'on':'off');
    var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',t.colors[0]);
    if(save)try{localStorage.setItem(KEY,active);}catch(e){}
    if(dialog)Array.prototype.forEach.call(dialog.querySelectorAll('[data-theme-choice]'),function(b){
      var on=b.getAttribute('data-theme-choice')===active;b.setAttribute('aria-pressed',String(on));b.querySelector('.ap-selected').textContent=on?'✓ Selected':'';
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-appearance-label]'),function(e){e.textContent=t.label;});
  }
  apply(preference(),false);
  function open(){
    if(!dialog){
      dialog=document.createElement('dialog');dialog.className='shindai-appearance';dialog.id='shindai-appearance';dialog.setAttribute('aria-labelledby','shindai-appearance-title');
      function option(t){
        return '<button type="button" class="shindai-theme-option" data-theme-choice="'+t.id+'" aria-pressed="false"><span aria-hidden="true" class="shindai-theme-preview" style="--pv-bg:'+t.colors[0]+';--pv-card:'+t.colors[1]+';--pv-border:'+t.colors[2]+';--pv-accent:'+t.colors[3]+'"><span></span><span></span><span></span><span></span></span><strong>'+t.label+'</strong><small>'+t.description+'</small><span class="ap-selected"></span></button>';
      }
      dialog.innerHTML='<div class="shindai-appearance-head"><div><h2 id="shindai-appearance-title">Appearance</h2><span class="muted">Settings</span></div><button type="button" aria-label="Close appearance settings" data-theme-close>×</button></div><div class="shindai-appearance-grid art-choices">'+designs.map(find).map(option).join('')+
        '</div><h3>Classic palettes</h3><div class="shindai-appearance-grid">'+themes.filter(function(t){return !designs.includes(t.id);}).map(option).join('')+'</div><p>Changes apply immediately to every life on this device. Your saved progress stays unchanged.</p>';
      document.body.appendChild(dialog);
      dialog.addEventListener('click',function(e){
        var b=e.target.closest&&e.target.closest('[data-theme-choice]');
        if(b){apply(b.getAttribute('data-theme-choice'),true);return;}
        if(e.target.closest&&e.target.closest('[data-theme-close]'))close();
        else if(e.target===dialog){var r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)close();}
      });
      dialog.addEventListener('close',function(){if(returnFocus&&returnFocus.isConnected)returnFocus.focus();});
    }
    returnFocus=document.activeElement;apply(active,false);
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.style.zIndex='100';}}
  }
  function close(){if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');if(returnFocus&&returnFocus.isConnected)returnFocus.focus();}}
  function button(id){var b=document.createElement('button');b.type='button';b.className='btn';b.id=id;b.innerHTML='<div class="grow">⚙️ Settings · Appearance<small data-appearance-label>'+find(active).label+'</small></div><span aria-hidden="true">›</span>';b.addEventListener('click',open);return b;}
  function menuEntry(){
    var panel=document.getElementById('menu-pn');
    if(!panel||!panel.querySelector('#m-close')||panel.querySelector('#shindai-appearance-entry'))return;
    var b=button('shindai-appearance-entry'),auto=panel.querySelector('#m-auto'),dest=auto&&auto.parentElement;
    var who=panel.querySelector('.mn-who');
    if(who)who.insertAdjacentElement('afterend',b);
    else if(dest&&dest!==panel){b.classList.add('mn-it');dest.insertBefore(b,auto);}
    else panel.insertBefore(b,panel.querySelector('#m-close'));
  }
  function createEntry(){var cr=document.getElementById('create'),go=cr&&cr.querySelector('#c-go');if(!go||cr.querySelector('#shindai-appearance-create'))return;(cr.querySelector('h1')||go).insertAdjacentElement('afterend',button('shindai-appearance-create'));}
  function groupLog(){
    var main=document.getElementById('main');if(!main)return;
    var events=main.querySelectorAll(':scope > .ev');if(!events.length)return;
    var bottom=main.scrollHeight-main.clientHeight-main.scrollTop<65,last='';
    Array.prototype.forEach.call(events,function(ev){var a=ev.querySelector('.ag');if(!a)return;var label=a.textContent;a.hidden=label===last;last=label;});
    if(bottom)main.scrollTop=main.scrollHeight;
  }
  function appearanceInit(){
    if(!document.body)return;
    var p=document.getElementById('menu-pn'),cr=document.getElementById('create'),main=document.getElementById('main');
    menuEntry();createEntry();groupLog();
    if(typeof MutationObserver!=='undefined'){
      if(p)new MutationObserver(menuEntry).observe(p,{childList:true});
      if(cr)new MutationObserver(createEntry).observe(cr,{childList:true});
      if(main)new MutationObserver(groupLog).observe(main,{childList:true});
    }
    window.addEventListener('storage',function(e){if(e.key===KEY)apply(e.newValue,false);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',appearanceInit);else appearanceInit();
})();
