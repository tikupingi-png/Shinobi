const {once}=require('node:events');
(async function(){
 const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
 global.Path2D=Path2D;
 const fs=require('node:fs'),path=require('node:path');
 const [name,mode,...times]=process.argv.slice(2),[len,,,,,hero]=CineIII.cfg[name];
 const out=process.env.OUT||'.',W=+(process.env.WIDTH||1080),H=Math.round(W*16/9),canvas=createCanvas(W,H);
 const rock=await loadImage(path.join(__dirname,'../../eyefx/ravine.webp'));
 const draw=CineIII.create({kind:name,length:len,meta:{mark:'葉',subtitle:'Konohagakure'}},canvas.getContext('2d'),createCanvas,true);
 const video=mode==='video';
 const frames=video?Array.from({length:Math.round(len*30)},(_,i)=>i/30):times.length?times.map(Number):[hero];
 const start=Date.now();
 for(let t of frames){
   draw(t,W,H,1,rock);
   let buf=canvas.toBuffer('image/jpeg',96);
   if(video){if(!process.stdout.write(buf))await once(process.stdout,'drain')}
   else fs.writeFileSync(path.join(out,name+'-'+t+'.jpg'),buf)
 }
 console.error(name,frames.length,Date.now()-start,'ms');
})().catch(err=>{console.error(err);process.exit(1)});
