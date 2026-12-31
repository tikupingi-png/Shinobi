"""Mobile combat and story effects on the built game. No live save is used."""
from pathlib import Path
import shutil,sys
from playwright.sync_api import sync_playwright
app=Path(__file__).resolve().parents[1]
html=Path(sys.argv[1] if len(sys.argv)>1 else app/'index.html').read_text()
hook="""window.checkBrother=function(id){
 S.by=-22;S.age=16;S.saved={...S.saved,[id]:-19};
 S.growth={...S.growth,[id]:{xp:600,levels:6,training:10,missions:6,solo:8}};
 const m=Growth.brother(id);
 const c=newCombat({kind:'duel',rank:'B',enemy:{cid:id,name:'Senju',tier:'B',lv:20,base:40}});
 doAction(c,c.e,c.p,m.id);return c.e.cds[m.id];
};"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion="no-preference")
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',lambda r:r.abort())
 p.route('http://localhost:8080/',lambda r:r.fulfill(body=html.replace('ENGINE.seal();',hook+'ENGINE.seal();'),content_type='text/html'))
 p.set_default_timeout(30000)
 p.add_init_script('localStorage.setItem("shindai.intro","off")')
 p.goto('http://localhost:8080/',wait_until='domcontentloaded')
 p.click('#c-go')
 fx=p.locator('#eyefx')
 def verify(label):
  fx.wait_for()
  assert fx.get_attribute('aria-label')==label,(fx.get_attribute("aria-label"),label)
  assert fx.bounding_box()['width']>=389
  p.wait_for_timeout(700)
  assert fx.locator('canvas').evaluate("""cv=>{
   const c=cv.getContext('2d'),d=c.getImageData(0,0,cv.width,cv.height).data;
   let n=0;for(let i=0;i<d.length;i+=64)if(d[i]+d[i+1]+d[i+2]>315)n++;
   return n>30;
  }""")
  fx.click(force=True)
  fx.wait_for(state="detached")
 for name,label in [('kawarama','Fissure Vent'),('itama','Turning Wall')]:
  assert p.evaluate("id=>checkBrother(id)",'char_'+name+'_senju')
  verify(('Volcano Release · ' if name=='kawarama' else 'Typhoon Release · ')+label)
 for key,title in [('volcano','Fissure Vent'),('typhoon','Turning Wall'),('wood','The Living Rampart'),('seal','The Tide Seal'),('brothers','Sons of the Senju')]:
  assert p.evaluate("k=>FoundingFX.play(k)",key)
  verify(title)
 p.evaluate("localStorage.setItem('shindaiEyeFx','off')")
 assert not p.evaluate("FoundingFX.play('wood')")
 assert not errors,errors
 print('Five mobile effects, two real casts, skip and disabled setting passed')
 b.close()
