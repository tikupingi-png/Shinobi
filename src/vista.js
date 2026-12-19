/* Scenic headers. Keep visual variation independent of simulation rolls. */
var clanVistaSerial=0;
function clanVista(theme){
  var ink=theme==='ink',violet=theme==='indigo',id='sh-vista-'+(++clanVistaSerial),
    dark=ink?'#352b23':violet?'#17142e':'#071828',
    haze=ink?'#f8ecd5':violet?'#c2afed':'#acd7ed',
    bloom=ink?'#ae3727':violet?'#f1bded':'#3e7291',
    top=ink?'#f8eedc':violet?'#191737':'#102741',
    light=ink?'#c35739':'#fff7dd',seed=374;
  function roll(n){seed=(seed*16807)%2147483647;return Math.floor(n*seed/2147483647);}
  var s='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto;pointer-events:none" viewBox="0 0 400 115"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset=".76" stop-color="'+haze+'"/><stop offset="1" stop-color="'+(ink?haze:dark)+'"/></linearGradient></defs><rect width="400" height="115" fill="url(#'+id+')"/>';
  function path(d,c,o){s+='<path d="'+d+'" fill="'+(c||dark)+'" opacity="'+(o||1)+'"/>';}
  function dot(x,y,r,c,o){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';}
  if(!ink)for(var j=0;j<68;j++)dot(roll(400),roll(52),roll(3)*.25+.2,haze,'.72');
  for(var r=26;r>=14;r-=4)dot(266,25,r,ink?light:'#fff8eb',r===14?'.95':'.1');
  for(var i=0;i<16;i++)path('M'+roll(380)+' '+(25+roll(48))+'q35 -4 80 0q-50 -1 -80 1',haze,'.32');
  function ridge(a,o){
    var d='M0 92';
    for(var x=0;x<400;x+=2){
      var k=Math.floor(x/20),t=(x%20)/20;
      d+='L'+x+' '+Math.round(a[k]*(1-t)+a[k+1]*t+roll(4)+2*Math.sin(x/6));
    }
    path(d+'V92Z',dark,o);
  }
  ridge([45,43,35,49,32,14,24,44,28,45,46,37,48,54,39,43,26,43,31,34,40],.24);
  path('M82 34L100 14L121 27L105 22L112 32L98 21L92 30L96 21Z',haze,.8);
  ridge([39,56,60,54,52,43,56,61,72,62,54,63,59,68,59,46,60,54,59,55,47],.38);
  ridge([61,59,65,58,66,74,79,71,75,77,83,78,72,70,72,60,67,61,53,61,65],.55);
  var ripples='';
  for(i=0;i<73;i++)ripples+='M'+(75+roll(238))+' '+(92+roll(22))+'l'+(3+roll(31))+' -.7l-6 1Z';
  path(ripples,ink?dark:haze,.46);
  path('M236 94h60l-43 1h22l-5 1h-17l19 2l-11 1h18l-16 2h10l-13 3',light,.6);
  path('M400 64L378 62L356 65L329 62L324 67L310 67L306 73L290 76L288 82L254 90L276 92L242 97L400 101Z');
  function tower(x,y,w,n){
    s+='<g transform="translate('+x+' '+y+') scale('+w+')">';
    for(var f=0;f<n;f++){
      s+='<g transform="translate(0 '+(-10*f)+') scale('+(1-f*.12)+' 1)">';
      path('M-16 1V-11H16V1Z',ink?haze:'#5a5272');
      path('M-16 1V-11H-4V1ZM-23 0Q-8 -3 -5 -11H5Q10 -3 23 0V-1H-23Z',dark,.6);
      path('M-22 -13Q-18 -9 -5 -16L0 -19L6 -15Q18 -9 22 -13L18 -8H-18Z');
      path('M-21 -12Q-15 -9 0 -18Q15 -9 21 -12Q18 -7 0 -16Q-15 -8 -21 -12',haze,.9);
      for(var m=-14;m<=12;m+=4)path('M'+m+' -6h2v4h-2Z',ink||roll(4)===0?dark:light);
      s+='</g>';
    }
    path('M-1 '+(-10*n-7)+'l1 -9l1 9Z');
    s+='</g>';
  }
  tower(305,76,.61,2);tower(341,65,1.04,4);tower(369,68,.79,2);
  function pine(x,y,h){
    s+='<g transform="translate('+x+' '+y+') scale('+h+')">';
    path('M-1 0L0 -28L1 0M0 -31L-5 -20L-2 -21L-9 -14L-4 -15L-12 -7L-6 -9L-13 -2L0 -5L13 -3L7 -9L11 -7L4 -16L9 -13L3 -22L6 -20Z');
    s+='</g>';
  }
  path('M0 68L45 74L90 88L132 92L74 96L155 108L0 116Z');
  for(i=0;i<20;i++)pine(i*5,75+i*.85,(21-i+roll(12))/20);
  for(i=0;i<14;i++)pine(276+i*10,90-roll(8),.25+roll(6)/10);
  pine(392,95,2.1);pine(12,101,2.4);
  path('M0 66Q21 27 65 21L104 3L77 18L150 12L181 1L153 15L103 18L135 36L96 19L60 27L86 39L52 29Q23 39 0 88M0 53L8 21L2 0L16 25L50 1L23 34Z');
  for(i=0;i<21;i++){
    var x=roll(168);var y=27-x*.105+roll(19)-12;
    if(violet||ink){
      for(j=0;j<6;j++)dot(x+roll(18),y+roll(12)-6,1+roll(3),bloom,'.8');
    }else path('M'+x+' '+y+'q6 -10 14 -6q10 -3 16 6l-12 -1l-4 3l-5 -3Z');
  }
  for(i=0;i<22;i++)path('M'+roll(300)+' '+roll(98)+'q-4 1 -4 4q4 -1 4 -4',violet||ink?bloom:haze,.85);
  for(i=0;i<5;i++)path('M'+(176+roll(55))+' '+(14+roll(23))+'q3 -1 5 1q2 -3 6 -3q-4 1 -6 5Z');
  return s+'</svg>';
}
function clanCrest(theme){
  var bg=theme==='ink'?'#871e16':theme==='navy'?'#12273e':'#292141',fg='#fff4db';
  var s='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="50" height="50" viewBox="0 0 50 50" style="vertical-align:middle"><circle cx="25" cy="25" r="24" fill="'+bg+'" stroke="'+fg+'"/><circle cx="25" cy="25" r="21.8" fill="none" stroke="'+fg+'" stroke-width=".7"/><g fill="'+fg+'"><path d="M25 12Q26 33 33 38L29 37L33 41L26 37L25 42L24 37L17 41L21 37L17 38Q24 32 25 12"/>';
  for(var j=-1;j<2;j+=2){
    s+='<g transform="translate(25 0) scale('+j+' 1)"><path d="M0 25Q6 21 6 14Q7 19 5 21L11 17L0 28M0 29Q9 28 14 23Q12 28 0 31"/>';
    [[2,10,20],[6,12,16],[11,14,51],[14,18,69],[9,22,38],[3,17,-20],[15,23,50],[12,30,115],[7,31,135]].forEach(function(v){s+='<path transform="translate('+v[0]+' '+v[1]+') rotate('+v[2]+')" d="M0 -3Q3 0 0 3Q-3 0 0 -3"/>';});
    s+='</g>';
  }
  return s+'</g></svg>';
}
