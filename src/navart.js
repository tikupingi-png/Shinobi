// Crest and navigation art stays inside the existing controls so tap handlers and labels survive.
var sealIcons = {
  life:'<path d="M4 23C2 13 13 6 30 3c-3 15-8 26-23 23l-4 4-2-2L21 10Q11 16 4 23"/>',
  ninja:'<path fill-rule="evenodd" d="M17 7 28 3l-4 12 5 13-13-5-12 6 4-14-6-12 12 5Zm-4 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>',
  war:'<path d="M3 2 9 5l14 16-2 2L5 9ZM29 2l-6 3-7 8 3 3 8-7ZM7 20l5-6 3 3-5 6Z"/><path d="m18 25 7-7m-2 5 6 6M7 18l7 7m-5-2-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  skills:'<path d="M20 5A12 12 0 0 0 5 20l4-4a7 7 0 0 1 7-7ZM12 27a12 12 0 0 0 15-15l-4 4a7 7 0 0 1-7 7Z"/><path fill-rule="evenodd" d="m31 1-11 7-6 5-6 7-7 11 11-7 7-6 5-6ZM14 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0"/>',
  blood:'<path d="M15 1h2q0 6 12 8l-5 2H8L3 9Q15 7 15 1Zm-5 11h12v2q3 2 9 2l-5 3H6l-5-3q6 0 9-2ZM8 20h16l2 7h3v2H3v-2h3Zm6 2v5h4v-5Z" fill-rule="evenodd"/>',
  people:'<circle cx="16" cy="8" r="5"/><circle cx="5.5" cy="11" r="3.7"/><circle cx="26.5" cy="11" r="3.7"/><path d="M9 28v-6a7 7 0 0 1 14 0v6ZM1 26v-5q0-6 8-5-2 2-2 6v4Zm30 0v-5q0-6-8-5 2 2 2 6v4Z"/>',
  map:'<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="m2 8 9-4 10 4 9-4v20l-9 4-10-4-9 4Zm9-4v20M21 8v20"/><path d="m4 21 3-8 2 5ZM13 18l2-6 4 8Zm10 2 2-9 3 6Z"/>',
  menu:'<path d="M1 7 7 5l17 .2-4 .7L31 6l-5 1 4 .4L22 9 4 9 6 8Zm2 9 2-2 19-1-2 .8 9 .3-4 1 3 .3-7 1.7L1 18l5-1Zm-2 9 3-2 15-1 10 1-4 .5 6 .3-8 1.9-20 .8 2-1Z"/>'
};
function sealIcon(key) {
  return '<svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true">'+sealIcons[key]+'</svg>';
}
function sealEmblem(clan) {
  if(clan==='clan_uchiha')return '<path d="M15 37a22 22 0 1 1 42 0Q35 22 15 37" fill="#bc3328"/><path fill="#efd5a2" d="M16 40Q35 26 56 40q-6 10-17 11v12h-6V51q-12-2-17-11"/>';
  if(clan==='clan_senju')return '<path d="m14 36 11-10 4 4 7-7 7 7 4-4 11 10-11 10-4-4-7 7-7-7-4 4Zm11-10V15m22 11V15M25 46v11m22-11v11" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="36" cy="36" r="4"/>';
  if(clan==='clan_uzumaki')return '<path fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" d="M34 34q5-6 9 2c1 10-14 11-17 1-4-20 27-21 27 0 0 24-37 25-39 1C13 20 28 12 41 13"/>';
  if(clan==='clan_hyuga')return '<path fill-rule="evenodd" d="M8 36Q36 5 64 36 36 67 8 36Zm13 0a15 15 0 1 0 30 0 15 15 0 1 0-30 0"/><circle cx="36" cy="36" r="11"/>';
  var name=clan==='clanless'?'忍':cname(clan);
  var glyph=(CLAN[clan]||{}).jp||name;
  return '<text x="36" y="49" text-anchor="middle" font-family="serif" font-size="37" font-weight="700">'+esc(Array.from(glyph)[0]||'忍')+'</text>';
}
var sealRender=render;
render=function(){
  var result=sealRender.apply(this,arguments);
  if(HEADLESS||!S||!document.querySelectorAll)return result;
  var crest=$('crest');
  if(crest){
    // your own face, with the seal of the clan as a small badge
    crest.innerHTML=AVATAR.me()+'<i><svg viewBox="0 0 72 72" fill="currentColor" aria-hidden="true">'+sealEmblem(S.clan)+'</svg></i>';
    if(crest.setAttribute)crest.setAttribute('aria-label',S.clan==='clanless'?'Clanless':cname(S.clan));
  }
  var mapButton=$('hd-map'),menuButton=$('menu-btn');
  if(mapButton&&!mapButton.firstElementChild)mapButton.innerHTML=sealIcon('map');
  if(menuButton&&!menuButton.firstElementChild)menuButton.innerHTML=sealIcon('menu');
  Array.prototype.forEach.call(document.querySelectorAll('footer .tab'),function(button){
    var key=button.getAttribute('data-t'),icon=button.querySelector('.ic');
    if(icon&&sealIcons[key]&&!icon.firstElementChild)icon.innerHTML=sealIcon(key);
    if(button.classList.contains('on'))button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  return result;
};
