// Offline frame clock. The page supplies the camera, shader, techniques, eye art and sound.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'), C=process.env;
async function withPage(run,{width=390,height=844,fail=[],gpu=true}={}){
 const b=await chromium.launch({executablePath:C.CHROMIUM||'/usr/bin/chromium',
   args:gpu?['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--disable-webgl']});
 try{
  const p=await b.newPage({viewport:{width,height},hasTouch:true,deviceScaleFactor:2});
  const errors=[];
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
  p.on('console',m=>{if(['warning','error'].includes(m.type())&&!/Failed to load|GPU stall/.test(m.text()))console.error(m.text().slice(0,200));});
  await p.route('**/*',r=>{
    const f=decodeURIComponent(new URL(r.request().url()).pathname).slice(1)||'index.html';
    if(fail.includes(f)||f.includes('..')||!fs.existsSync(path.join(root,f))||!fs.statSync(path.join(root,f)).isFile())return r.abort();
    return r.fulfill({path:path.join(root,f)});
  });
  await p.addInitScript(()=>localStorage.setItem('shindai.intro','off'));
  await p.goto('http://127.0.0.1:3100/',{waitUntil:'domcontentloaded'});
  await run(p,errors);
  if(errors.length)throw Error(errors.join('\n'));
 }finally{await b.close();}
}
module.exports=withPage;
if(require.main===module)withPage(async p=>{
 const folder=C.FRAMES||'frames',w=Number(C.WIDTH||900),h=Number(C.HEIGHT||1600),fps=Number(C.FPS||30);
 const names=process.argv.slice(2);
 for(const name of names.length?names:['flash','guardian','bomb','gravity','edo']){
  const dir=path.join(folder,name);
  fs.mkdirSync(dir,{recursive:true});
  const info=await p.evaluate(async ({name,w,h,q,repeat})=>{
    // Fictional review data, never read from a player's saved life.
    const demo={
      last:{mark:'葉',subtitle:'Aoi',rows:['Age 0 · Aoi','Age 12 · Passed the Chūnin Exam','Age 26 · Became Hokage','Age 54 · Hokage · Lv 81']},
      crown:{mark:'火',subtitle:'Hokage'},banners:{mark:'葉',enemy:'砂',subtitle:'Konohagakure · Sunagakure'},
      fallen:{subtitle:'Uchiha district'},still:{subtitle:'The Last Crossing'}
    };
    const k=ShindaiCinema.camera,o=k.details(name,{repeat,meta:demo[name]});
    const v=k.create(o,q);v.size(w,h,1);
    await k.load(o);
    await Promise.all([...document.images].filter(im=>im.src.includes('mangekyo/')).map(im=>im.decode().catch(()=>{})));
    window.shot={o,v};
    return {duration:o.length,gpu:v.gpu,w:v.canvas.width,h:v.canvas.height};
  },{name,w,h,q:C.QUALITY||'Cinematic',repeat:!!C.REPEAT});
  console.log(name,info);
  const start=Date.now();
  const times=C.STILLS?C.STILLS.split(',').map(Number):Array.from({length:Math.round(info.duration*fps)},(_,i)=>i/fps);
  if(!C.SOUND_ONLY)for(const [i,t] of times.entries()){
    const file=path.join(dir,String(i).padStart(4,'0')+'.jpg');
    if(C.RESUME&&fs.existsSync(file))continue;
    const frame=await p.evaluate(t=>shot.v.draw(t).toDataURL('image/jpeg',.965).split(',')[1],t);
    fs.writeFileSync(file,Buffer.from(frame,'base64'));
    if(i===9||i%50===49)console.log(i+1,Math.round((Date.now()-start)/(1+i))+' ms/frame');
  }
  const wav=await p.evaluate(()=>{
    const samples=ShindaiCinema.audio.samples?.(shot.o);
    shot.v.free();if(!samples)return;
    const words=Int16Array.from(samples,x=>Math.round(x*32767)),bytes=new Uint8Array(words.buffer);
    let s='';for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.subarray(i,i+16000));
    return btoa(s);
  });
  if(wav)fs.writeFileSync(path.join(dir,'sound.s16'),Buffer.from(wav,'base64'));
  console.log(name,'finished',((Date.now()-start)/1000).toFixed(2)+'s');
 }
},{gpu:!C.CPU_ONLY}).catch(e=>{console.error(e);process.exit(1)});
