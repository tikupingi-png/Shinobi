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
 p.evaluate("""async()=>{ShinobiLife.newLife({name:'Rei',by:-22,clan:'clan_senju',village:'village_konoha',sex:'f'});
 let s=ShinobiLife.state();s.by=-24;s.age=9;await _QUESTS_API.loadAllPacks();_QUESTS_API.openJournal('characters')}""")
 p.locator('[data-arc="canon-naori_uchiha"]').click(timeout=4000)
 for i in [1,2,3,4,5,6]:
  p.evaluate("""i=>{const a=_QUESTS_API,id='canon-naori_uchiha-'+i,s=ShinobiLife.state();
 s.age=a.getQuest(id).yearMin-s.by;let r=a.accept(id,s);if(!r.ok)throw Error(r.reason);a.openQuest(id)}""",i)
  choices=p.locator('[data-qch]')
  assert choices.count()>=2
  for c in choices.all():
   c.scroll_into_view_if_needed()
   rect=c.bounding_box()
   assert rect['x']>=0 and rect['x']+rect['width']<=391 and c.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.evaluate("i=>{const s=ShinobiLife.state(),id='canon-naori_uchiha-'+i;delete s.quests.active[id];s.quests.resolved[id]={status:'completed',year:s.by+s.age}}",i)
 assert not errs,errs
 print('Naori, six chapters at 390px passed')
 b.close()
server.shutdown()
