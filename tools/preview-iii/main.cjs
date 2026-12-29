const {once}=require('node:events');
(async function(){
 await setup();
 const video=mode==='video';
 const frames=video?Array.from({length:Math.round(len*30)},(_,i)=>i/30):times.length?times.map(Number):[hero];
 const start=Date.now();
 for(let t of frames){
   draw(t);
   let buf=canvas.toBuffer('image/jpeg',96);
   if(video){if(!process.stdout.write(buf))await once(process.stdout,'drain')}
   else fs.writeFileSync(path.join(out,name+'-'+t+'.jpg'),buf)
 }
 console.error(name,frames.length,Date.now()-start,'ms');
})().catch(err=>{console.error(err);process.exit(1)});
