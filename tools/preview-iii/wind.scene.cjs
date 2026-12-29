function vortex(x,y,t,k,burst=0){
  const cyan='#50eaff',blue='#087af3',aqua='#bdfdff';
  save(x,y,0,k,k);glow(0,0,430,blue,.59);glow(0,0,248,cyan,.94);
  // Overlapping wind shear on the surface of an illuminated sphere
  const r=111;
  dot(0,0,r,rad(-17,-34,r*1.41,white,aqua,cyan,'#0977e7','#2f40d2'));
  for(let i=0;i<140;i++){
    const a=R(i)*T+t*(1+R(i+301)*3),angle=R(i+25)*T+12*t*(i%2?1:-1);
    const r=66+R(i+527)*69;
    let h=sin(i*4.5+t*2.7)*.78+.1;
    const fn=u=>{let f=angle+u*(1.9+R(i)*1.24),x=cos(f)*r,y=sin(f)*h*r;
      return [cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y]};
    blade(fn,1+R(i+461)*6,i%5===0?'#0068d999':i%3?'#ffffffb6':'#b1fdffe3',21)
  }
  glow(-14,-16,112,ice,.8);ring(0,0,111,1,'#ffffffaa',3);glow(0,0,192,cyan,.25,35);
  for(let i=0;i<12;i++){
    const a=R(i)*T+t*(.4+i%4),r=115+38*R(i+9)+burst*86;
    save(0,0,i*3+.4*t,1,.65+R(i)*.35);
    blade(u=>[cos(a+u*5)*r,sin(a+u*5)*r],i%2?3:1.5,ice,43);pop()
  }
  pop()
}
function windDisc(t,q,k,opacity){
  save(0,0,-.66+.23*sin(t*2.8),k,k*(.61+.15*cos(t*4.4)),opacity);
  const a=t*3.1+q*q*3.1+6*S(t,2.65,3.54);
  for(let j=0;j<4;j++){
    save(0,0,a+j*PI/2,1);
    // A widening blade and two contrails cut the revolved plane.
    const tip=474-46*sin(2*t+j*PI/2);
    glow(192,2,317,'#6adaff',.53,79);
    for(let i=0;i<19;i++){
      const n=R(i+j*33),x=tip+R(i*41)*133-108,h=n*88-49;
      blade(u=>[u*x, h+u*u*72-u*u*u*133+18*u*sin(6*u+t*4+i)],R(i+17)*10+1,i%3?'#95ecff74':'#ffffff81',19)
    }
    const p='M0 -88C163 -70 248 38 '+tip+' -74Q297 62 192 61L102 132Q83 56 0 52Z';
    P(p,lin(0,-82,0,115,'#53e1ff80',ice,white,'#8ee9ffcb','#007deeff'),white,3);
    P('M121 105Q214 20 '+(tip-12)+' -65L168 60L109 135Z','#caf7ff');
    P('M42 -67Q227 26 '+tip+' -74Q326 -9 167 15Z','#ffffff');
    P('M147 52L309 12L220 43Z','#309bff');
    for(let i=0;i<6;i++){
      const r=281+R(i+55)*236;
      blade(u=>[r*cos(-u*1.26-.16),r*sin(-u*1.26-.16)],3*R(i)+1,i%2?'#8edbff7d':'#fffdfdbd',22)
    }
    pop()
  }
  pop()
}
scenes.Rasenshuriken=(t,d)=>{
 const blue='#12bbff',charge=S(t,.07,1.31),form=S(t,1.04,2.11),throwing=S(t,2.91,3.56),pulse=gauss(d,.4);
 base(t,'#1ea7c9',.18+.16*charge+.61*pulse,1.09-.078*S(t,1,2.76)+.13*throwing);
 let x=450-86*sin(throwing*PI),y=843-166*S(t,0,1.91)+288*throwing-50*sin(throwing*PI);
 const k=(.084+.94*charge+.07*sin(5*t))*(1+.2*S(t,2.3,2.91)-.89*throwing);
 // low spirals, grit and lifted stone
 save(450,1128,0,1,.19,charge);
 for(let i=0;i<45;i++){
   let r=(131+R(i)*372)*(1+S(t,3.36,4.52)*1.85),f=R(i+25)*T+t*(i%3+2)+throwing*2;
   blade(u=>[cos(f+u*2)*r,sin(f+u*2)*r],2+R(i)*16,i%3?'#77cdff72':'#c6fbffcc',23)
 }pop();
 for(let i=0;i<96;i++){
   const h=fract(.41*t+R(i)),a=i*3+t*4,v=R(i+19)*.9;
   let r=357+150*cos(h*4)+h*110+320*S(t,3.49,4.23);
   save(450+cos(a)*r,1153-h*(457+437*v)+94*sin(a),h*7+i,(1+R(i+8)*11)*charge,undefined,sin(h*PI));
   P('M-1 0L-.22 -1L1 -.43L.73 .4L-.7 1Z',ink,ice,.13);pop()
 }
 save(x,y,0,1,1,1-S(d,.08,.54));
 for(let i=0;i<92;i++){
   let z=R(i+343),a=R(i)*T+t*(2+3*z),start=fract(.92*t+R(i+997));
   let r=78+start*704;
   blade(u=>{const h=a+.48*u,r1=r+u*200;return [cos(h)*r1,sin(h)*r1*(1.32-.55*charge)]},z*3+.5,i%2?'#99e3ff62':'#8de4ff32',12)
 }
 if(form>0)windDisc(t,form,k*form,form*.94);
 vortex(0,0,t,k);pop();
 if(d>-.12){
   const f=clip((d+.12)/.77),r=5+423*ease(f);
   const v=1-S(d,.7,1.54);
   save(x,960-133*f,0,1,1,v);
   dot(0,0,r,rad(-21,-43,r*1.08,'#ebffffee','#4fdaffb9','#d5ffffd6','#77efffd6','#087aff32'));
   vortex(0,0,t,.34+r/178,.18);
   for(let j=0;j<66;j++){
     let a=t*6+R(j)*T,r2=r*(.91+R(429+j)*.5);
     save(0,0,j*.611+t*.36,1,.2+.8*R(j+7));
     blade(u=>[cos(a+u*3)*r2,sin(a+u*3)*r2],1+R(j)*12,j%3?'#bcfcffba':'white',34);pop()
   }pop();
   shock(d,x,y,blue)
 }
 ash(t,ice,.63)
};
