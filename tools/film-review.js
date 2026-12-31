// Export the real in-game renderer and sound. Run with a batch name after tools/bundle.py.
// The eye previews run in a disposable browser life and use the actual Bloodline overlay.
const withPage=require('./cine-render'),fs=require('fs'),path=require('path'),os=require('os');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const profiles={
  procession:[['procession',.38,'The road'],['procession',1.17,'The bend'],['procession',2.48,'Two steps closer']],
  'clan-arts':[['court',3.39],['titan',3.62],['palms',3.25],['hive',4.54],['wolf',3.81],['petals',3.6],['fang',3.52],['dunes',3.05],['iceage',3.91]],
  elements:[['dominion',3.89],['sovereign',3.61],['volcano',3.7],['shark',3.43],['wires',3.16],['buddha',3.32],['yellow',3.88],['hundred',3.81],['altar',3.58]],
  tomoe:[['s1',2.5,'First tomoe'],['s2',2.5,'Second tomoe'],['s3',2.5,'Third tomoe']],
  eternal:[
    ['eternal',.65,'Opening'],['eternal',1.44,'First pattern'],['eternal',2.52,'Eternal']
  ]
};
const batch=process.argv[2],list=profiles[batch];
if(!Array.isArray(list))throw Error('Choose '+Object.keys(profiles).join(', '));
const dest=path.join(__dirname,'../docs',batch),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'film-'));
const fps=30;
const eyes=batch==='tomoe'||batch==='eternal';
withPage(async p=>{
  if(eyes){
    await p.setViewportSize({width:450,height:800});
    await p.click('#c-go');
    await p.clock.install({time:new Date(2026,0,1)});
    await p.clock.pauseAt(new Date(2026,0,1,0,0,2));
    await p.evaluate(()=>{
      const G=ShinobiLife;
      window.SL_AUTO=true;window.SL_FORCE_MKU='madara';
      G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
      const s=G.state();s.age=26;s.kg.kg_sharingan={stage:3,mastery:100};
      G.awaken('kg_mangekyo_sharingan','preview');
      window.SL_FORCE_MKU=null;window.SL_AUTO=false;
    });
  }
  await p.evaluate(n=>{
    const paper=document.createElement('canvas');paper.width=1200;paper.height=Math.ceil(n/3)*558+24;
    const ctx=paper.getContext('2d');ctx.fillStyle='#0c0910';ctx.fillRect(0,0,paper.width,paper.height);
    window.review={paper,ctx};
  },list.length);
  for(const [i,[kind]] of list.entries()){
    if(i&&kind===list[i-1][0])continue;
    const shots=list.flatMap(([k,t,name],j)=>k===kind?[[j,t,name]]:[]);
    const length=await p.evaluate(async({kind,eyes})=>{
      const C=ShindaiCinema.camera;
      let o,v;
      if(eyes){
        const s=ShinobiLife.state(),ems=kind==='eternal';
        if(ems){
          s.mk.donorSet='izuna';s.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};
          await Promise.all(['madara','madara+ems'].map(id=>EYEFX.preloadEye(id).decode()));
        }else s.kg.kg_sharingan.stage=Number(kind[1]);
        if(!EYEFX.show(ems?'kg_eternal_mangekyo_sharingan':'kg_sharingan'))throw Error(kind);
        const box=document.querySelector('#eyefx');
        const animations=box.getAnimations({subtree:true});
        animations.forEach(a=>a.pause());
        o={length:3.5,intro:0};
        v={draw(t){
          animations.forEach(a=>a.currentTime=t*1000);
          return box.querySelector('canvas');
        },free(){box.click();}};
      }else{
        o=C.details(kind);await C.load(o);
        v=C.create(o,'Cinematic');v.size(450,800,1);
      }
      Object.assign(review,{o,v});return o.length;
    },{kind,eyes});
    const frame=async t=>{
      if(!eyes)return Buffer.from(await p.evaluate(t=>review.v.draw(t).toDataURL('image/jpeg',.962).split(',')[1],t),'base64');
      await p.evaluate(t=>{review.v.draw(t);},t);
      return p.screenshot({type:'jpeg',quality:96,scale:'css'});
    };
    let ms=0;
    async function advance(t){
      if(!eyes)return;
      const next=Math.round(1000*t)+16;
      await p.clock.runFor(next-ms);ms=next;
    }
    const still=async(j,t,label)=>{
      await p.evaluate(({j,t,label})=>{
        const {o,v,ctx:c}=review;
        const x=22+388*(j%3),y=22+558*Math.floor(j/3);
        const image=v.draw(t+o.intro);
        c.drawImage(image,0,image.height/8,image.width,image.height*.75,x,y,378,504);
        c.fillStyle='#ae835a';c.fillRect(x,y,378,1);
        c.fillStyle='#ffedcd';c.textAlign='center';c.font='bold 30px Georgia, serif';
        c.fillText(label||o.title,x+189,y+528,364);
      },{j,t,label});
    };
    if(process.env.STILLS){
      for(const [j,t,label] of shots){await advance(t);await still(j,t,label);}
      await p.evaluate(()=>review.v.free());
      if(eyes)await p.clock.runFor(250);
      continue;
    }
    const enc=spawn('ffmpeg',['-loglevel','error','-y','-threads','1','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','23',
      '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709',
      '-color_primaries','bt709',tmp+'/'+kind+'.mp4'],{stdio:['pipe','ignore','inherit']});
    const done=once(enc,'close');
    try{
      for(let f=0;f<Math.round(length*fps);f++){
        await advance(f/fps);
        for(const [j,t,label] of shots)if(f===Math.round(t*fps))await still(j,t,label);
        if(!enc.stdin.write(await frame(f/fps)))await once(enc.stdin,'drain');
      }
    }finally{enc.stdin.end();}
    if((await done)[0]!==0)throw Error('Encoding '+kind);
    const sound=await p.evaluate(eyes=>{
      if(eyes){review.v.free();return null;}
      const buf=Int16Array.from(ShindaiCinema.audio.samples(review.o),x=>Math.round(x*32767));
      const bytes=new Uint8Array(buf.buffer);let s='';
      for(let j=0;j<bytes.length;j+=16000)s+=String.fromCharCode(...bytes.subarray(j,j+16000));
      review.v.free();return btoa(s);
    },eyes);
    if(eyes)await p.clock.runFor(250);
    fs.appendFileSync(tmp+'/clips',"file '"+kind+".mp4'\n");fs.appendFileSync(tmp+'/audio',eyes?Buffer.alloc(length*24000*2):Buffer.from(sound,'base64'));
    console.log(kind,length);
  }
  fs.writeFileSync(dest+'.jpg',Buffer.from(await p.evaluate(()=>review.paper.toDataURL('image/jpeg',.93).split(',')[1]),'base64'));
  if(!process.env.STILLS)execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i',tmp+'/clips','-f','s16le','-ar','24000','-ac','1','-i',tmp+'/audio','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart',dest+'.mp4']);
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}));
