// The illustrated overview and the navigable territory map share the map shortcut.
// Warring States opens directly on the live clan front.
var worldArtModal=worldModal, worldArtDraw=wdDraw, worldArtOpen=gwOpen;
worldModal=function(tabName){
  if(HEADLESS||!S||gwWS()||(tabName&&tabName!=='map'))return worldArtModal.apply(this,arguments);
  WDV.sel=null;
  WDV.pv=null;
  return _gwWM('map');
};
wdDraw=function(){
  if(HEADLESS||!S||gwWS()||WDV.t!=='map')return worldArtDraw.apply(this,arguments);
  // Reuse the game's regional SVG renderer and province selection handlers.
  _gwWD.apply(this,arguments);
  var box=$('mbox'),svg=box.querySelector('svg.wd-map');
  if(!svg)return;
  var button=document.createElement('button');
  button.className='atlas-detail';
  button.textContent='Explore territories  ↗';
  button.onclick=function(){
    modalOn=false;
    $('modal').classList.remove('on');
    gwOpen();
  };
  svg.insertAdjacentElement('afterend',button);
  var legend=box.querySelector('.wd-leg');
  if(legend){
    var keys=Object.keys(WR_COL).filter(function(v){return v!=='none'&&wdRegionsOf(v).length;});
    keys.forEach(function(v,i){
      var entry=legend.children[i];
      if(!entry)return;
      entry.tabIndex=0;
      entry.setAttribute('role','button');
      entry.setAttribute('aria-label','Inspect '+vname(v));
      entry.onclick=function(){
        var regions=wdRegionsOf(v),current=regions.findIndex(function(r){return r[0]===WDV.sel;});
        WDV.sel=regions[(current+1)%regions.length][0];
        WDV.pv=null;
        wdDraw();
      };
      entry.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();entry.click();}};
    });
  }
};
gwOpen=function(){
  var result=worldArtOpen.apply(this,arguments);
  if(HEADLESS||!S)return result;
  var overlay=$('gw-ov'),top=overlay.querySelector('.gw-top'),atlas=$('gw-atlas');
  if(!atlas){
    atlas=document.createElement('button');
    atlas.id='gw-atlas';
    atlas.className='gw-b';
    atlas.textContent='Atlas';
    atlas.onclick=function(){gwClose(true);worldModal('map');};
    top.appendChild(atlas);
    top.querySelectorAll('[data-gwt]').forEach(function(b){
      b.setAttribute('aria-label',b.title);
      b.innerHTML=mnTabSvg(b.getAttribute('data-gwt'));
    });
    $('gw-hq').textContent='HQ';
  }
  atlas.hidden=gwWS();
  $('gw-ttl').textContent=(gwWS()?'Warring States':'Territories')+' · Year '+curYear();
  return result;
};
GW_API.open=gwOpen;
