// Export the real in-game renderer and sound. Run with a batch name after tools/bundle.py.
// No game or saved life is created. The names and circumstances here are preview examples.
const withPage=require('./cine-render'),fs=require('fs'),path=require('path'),os=require('os');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const profiles={
  procession:[['procession',.38,'The road'],['procession',1.17,'The bend'],['procession',2.48,'Two steps closer']],
  'clan-arts':[['court',3.39],['titan',3.62],['palms',3.25],['hive',4.54],['wolf',3.81],['petals',3.6],['fang',3.52],['dunes',3.05],['iceage',3.91]],
  elements:[['dominion',3.89],['sovereign',3.61],['volcano',3.7],['shark',3.43],['wires',3.16],['buddha',3.32],['yellow',3.88],['hundred',3.81],['altar',3.58]],
  tomoe:[['tomoe1',2.45],['tomoe2',1.22],['tomoe3',1.2]],
  eternal:[
    ['eternal',.97,'First pattern'],['eternal',2.93,'At the door'],['eternal',4.99,'Eternal']
  ]
};
const batch=process.argv[2],list=profiles[batch];
if(!Array.isArray(list))throw Error('Choose '+Object.keys(profiles).join(', '));
const dest=path.join(__dirname,'../docs',batch),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'film-'));
const fps=30;
withPage(async p=>{
  await p.evaluate(n=>{
    const paper=document.createElement('canvas');paper.width=1200;paper.height=Math.ceil(n/3)*558+24;
    const ctx=paper.getContext('2d');ctx.fillStyle='#0c0910';ctx.fillRect(0,0,paper.width,paper.height);
    window.review={paper,ctx};
  },list.length);
  for(const [i,[kind,time,title]] of list.entries()){
    if(i&&kind===list[i-1][0])continue;
    const shots=list.flatMap(([k,t,name],j)=>k===kind?[[j,t,name]]:[]);
    const length=await p.evaluate(async({kind,shots})=>{
      const C=ShindaiCinema.camera,meta=kind==='eternal'?{own:'mangekyo/madara.png',donor:'mangekyo/izuna.png',
        merged:'mangekyo/eternal/izuna-madara.webp',name:'Ren Uchiha',kin:true}:{};
      const o=C.details(kind,{meta});await C.load(o);
      const v=C.create(o,'Cinematic');v.size(450,800,1);
      const c=review.ctx;
      for(const [j,t,label] of shots){
        const x=22+388*(j%3),y=22+558*Math.floor(j/3);
        c.drawImage(v.draw(t+o.intro),0,100,450,600,x,y,378,504);
        c.fillStyle='#ae835a';c.fillRect(x,y,378,1);
        c.fillStyle='#ffedcd';c.textAlign='center';c.font='bold 30px Georgia, serif';
        c.fillText(label||o.title,x+189,y+528,364);
      }
      Object.assign(review,{o,v});return o.length;
    },{kind,shots});
    if(process.env.STILLS){await p.evaluate(()=>review.v.free());continue;}
    const enc=spawn('ffmpeg',['-loglevel','error','-y','-threads','1','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','23',
      '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709',
      '-color_primaries','bt709',tmp+'/'+kind+'.mp4'],{stdio:['pipe','ignore','inherit']});
    const done=once(enc,'close');
    try{
      for(let f=0;f<Math.round(length*fps);f++){
        const s=await p.evaluate(t=>review.v.draw(t).toDataURL('image/jpeg',.962).split(',')[1],f/fps);
        if(!enc.stdin.write(Buffer.from(s,'base64')))await once(enc.stdin,'drain');
      }
    }finally{enc.stdin.end();}
    if((await done)[0]!==0)throw Error('Encoding '+kind);
    const sound=await p.evaluate(()=>{
      const buf=Int16Array.from(ShindaiCinema.audio.samples(review.o),x=>Math.round(x*32767));
      const bytes=new Uint8Array(buf.buffer);let s='';
      for(let j=0;j<bytes.length;j+=16000)s+=String.fromCharCode(...bytes.subarray(j,j+16000));
      review.v.free();return btoa(s);
    });
    fs.appendFileSync(tmp+'/clips',"file '"+kind+".mp4'\n");fs.appendFileSync(tmp+'/audio',Buffer.from(sound,'base64'));
    console.log(kind,length);
  }
  fs.writeFileSync(dest+'.jpg',Buffer.from(await p.evaluate(()=>review.paper.toDataURL('image/jpeg',.93).split(',')[1]),'base64'));
  if(!process.env.STILLS)execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i',tmp+'/clips','-f','s16le','-ar','24000','-ac','1','-i',tmp+'/audio','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart',dest+'.mp4']);
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}));
