"""Render the published page in mobile Chromium, using a fresh temporary life."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil,sys
root=Path(__file__).resolve().parents[1]
html=Path(sys.argv[1] if len(sys.argv)>1 else root/'index.html').read_text()
hook="""window.inspectFate={kind:signatureKind,draw:signatureDraw,cast:signatureCast,
play:MOMENTS.fate,spend:izUse,update:f=>{f(S);save()},ids:()=>Object.keys(D.techs)};"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion="no-preference")
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('**/*',lambda r:r.abort())
 p.route('http://localhost:8080/',lambda r:r.fulfill(body=html.replace('ENGINE.seal();',hook+'ENGINE.seal();'),content_type='text/html'))
 p.set_default_timeout(30000)
 p.clock.install(time="2026-01-01T10:00:00Z")
 p.goto('http://localhost:8080/',wait_until='domcontentloaded')
 assert not errors,errors
 p.wait_for_selector('#shindai-opening')
 p.wait_for_timeout(2720)
 p.screenshot(path='/tmp/threads-title.png')
 p.locator('#shindai-opening button').first.click(force=True) if p.locator('#shindai-opening').count() else None
 p.evaluate("localStorage.setItem('shindai.intro','off')")
 p.click('#c-go')
 print(p.evaluate("""()=>{
 const {kind,draw,ids}=inspectFate,cv=document.createElement('canvas'),ctx=cv.getContext('2d');
 cv.width=390;cv.height=844;
 const bones=ids().filter(k=>k.startsWith('tq_kaguya_'));
 if(bones.length!==18||bones.some(k=>!kind(k)||kind(k)==='roots'))throw Error('wrong Kaguya mapping');
 if(!ids().some(k=>k.includes('wood')&&kind(k)==='roots'))throw Error('wood missing');
 for(const id of bones)for(const t of [.18,.52,.86,1.42,1.85]){
 ctx.save();draw(ctx,390,844,{signature:kind(id),id},t);ctx.restore();
 }
 return bones.length
 }"""))
 p.evaluate("inspectFate.cast('tq_kaguya_rib_guard')")
 p.wait_for_timeout(710)
 p.screenshot(path='/tmp/threads-guard.png')
 p.locator('#eyefx').click(force=True)
 p.wait_for_timeout(320)
 # Hold each scene while Chromium captures it and taps Skip, even on slow renderers.
 p.clock.pause_at("2026-01-01T11:00:00Z")
 for j in range(3,12):
  p.evaluate("""j=>inspectFate.play(j,'The Hidden Leaf',j===10?['Age 0 · Akira','Age 9 · Genin','Age 27 · Kage']:null)""",j)
  # Allow the 240ms asset fallback and the first frame before sampling the shot.
  p.clock.fast_forward(252)
  p.clock.fast_forward(32)
  p.clock.fast_forward(1250)
  p.locator('#shindai-moment').screenshot(path='/tmp/threads-%s.png'%j)
  p.locator('#shindai-moment button').click()
  assert not p.locator('#shindai-moment').count()
 p.clock.resume()
 p.evaluate("inspectFate.update(s=>s.rank='chunin')")
 p.evaluate("inspectFate.update(s=>s.rank='jonin')")
 p.wait_for_selector('#shindai-moment.cine')
 assert p.locator('#shindai-moment').get_attribute('aria-label').startswith('Jōnin · ')
 p.wait_for_timeout(650)
 p.locator('#shindai-moment button').click()
 p.evaluate("inspectFate.update(s=>{})")
 assert not p.locator('#shindai-moment').count()
 p.evaluate("inspectFate.update(s=>s.rank='kage')")
 p.wait_for_selector('#shindai-moment')
 p.locator('#shindai-moment button').click()
 p.evaluate("inspectFate.update(s=>{})")
 assert not p.locator('#shindai-moment').count()
 # A triggered scene must finish or be skipped before a life ending covers it.
 p.evaluate("inspectFate.update(s=>{s.crisis={active:{id:'ford',t:0},past:{}}})")
 p.wait_for_selector('#shindai-moment.cine')
 assert 'Last Crossing' in p.locator('#shindai-moment').get_attribute('aria-label')
 p.locator('#shindai-moment button').click()
 p.evaluate("inspectFate.update(s=>s.crisis.active.t++)")
 assert not p.locator('#shindai-moment').count()
 p.evaluate("inspectFate.update(s=>{s.crisis.active=null;s.ey={arm:1};})")
 assert p.evaluate("inspectFate.spend('Killed in a duel')")
 p.wait_for_selector('#eyefx.cine')
 assert p.locator('#eyefx').get_attribute('aria-label')=='Izanagi'
 assert p.evaluate("ShinobiLife.state().ey.arm===0&&ShinobiLife.state().health===40")
 p.locator('#eyefx button').click()
 p.wait_for_selector('#eyefx',state='detached')
 p.evaluate("ShindaiCinema.cast({},'tq_uzumaki_reaper_death_seal');inspectFate.update(s=>s.alive=false)")
 assert not p.locator('#shindai-moment').count()
 p.locator('#eyefx button').click()
 p.wait_for_selector('#shindai-moment.cine')
 assert 'A Life Remembered' in p.locator('#shindai-moment').get_attribute('aria-label')
 p.locator('#shindai-moment button').click()
 p.evaluate("localStorage.setItem(EYEFX.KEY,'off');inspectFate.play(3,'test')")
 assert not p.locator('#shindai-moment').count()
 assert not errors,errors
 print('Opening, bone casts, nine moments, frozen clock, Izanagi, Reaper before death, Jōnin and Kage transitions, skip, repeat save and disabled playback passed')
 b.close()
