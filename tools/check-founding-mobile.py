from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from shutil import which
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page(viewport={'width':390,'height':844})
 p.add_init_script('localStorage.setItem("shindai.intro","off")')
 p.route('https://**',lambda r:r.abort())
 errs=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto('http://127.0.0.1:%s/'%server.server_port)
 p.set_default_timeout(5000)
 p.evaluate("""async()=>{ShinobiLife.newLife({name:'Rei',by:-26,clan:'clan_uchiha',village:'village_konoha',sex:'m'});
 const s=ShinobiLife.state();s.age=7;s.saved={char_itama_senju:-15,char_kawarama_senju:-18};
 await _QUESTS_API.loadAllPacks()}""")
 for name in ['mito_uzumaki']:
  key='canon-'+name
  p.evaluate("""k=>{let s=ShinobiLife.state(),a=_QUESTS_API;s.age=a.getQuest(k+'-1').yearMin-s.by;a.openJournal('characters')}""",key)
  p.locator('[data-arc="'+key+'"]').click()
  for i in range(1,6): # the sixth chapter is the pact event
   p.evaluate("""id=>{const a=_QUESTS_API,s=ShinobiLife.state();
 s.age=a.getQuest(id).yearMin-s.by;let r=a.accept(id,s);if(!r.ok)throw Error(id+' '+r.reason);a.openQuest(id)}""",key+'-'+str(i))
   choices=p.locator('[data-qch]')
   assert choices.count()>=2,(name,i)
   for c in choices.all():
    c.scroll_into_view_if_needed()
    rect=c.bounding_box()
    assert rect['x']>=0 and rect['x']+rect['width']<=391 and c.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(name,i)
   p.evaluate("""id=>{const a=_QUESTS_API,s=ShinobiLife.state();
 for(let n=0;s.quests.active[id]&&n<9;n++)a.choose(id,a.liveScene(a.getQuest(id),s.quests.active[id],s).choices.find(c=>!c.battle).id,s)}""",key+'-'+str(i))
   p.wait_for_timeout(70)
   overlay=p.locator('#eyefx')
   if overlay.count():overlay.click(force=True)
  print(name,'passed',flush=True)
 assert not errs,errs
 b.close()
server.shutdown()
