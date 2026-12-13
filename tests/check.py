from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME"))
 for w,h in [(873,393),(640,320),(960,432)]:
  p=b.new_page(viewport=dict(width=w,height=h), device_scale_factor=2.5,is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.set_default_timeout(4500)
  p.route('**/*',lambda route:route.fulfill(path=Path(__file__).resolve().parents[1]/'assets/index.html',content_type='text/html'))
  p.goto('https://appassets.androidplatform.net/index.html')
  ev=p.evaluate
  p.wait_for_function("document.querySelector('#goBtn').textContent.includes('TAP')")
  def shot(n):
   if os.getenv('SNAPS'):p.screenshot(scale="css",path='/tmp/'+n+str(w)+'.png')
  assert ev("document.documentElement.lang==='en' && document.querySelector('#goBtn').textContent==='TAP TO START'")
  shot('title')
  p.tap('#goBtn');p.wait_for_timeout(450)
  print(w,errors,ev('[__G.G.state,__G.cars.filter(c=>Math.hypot(c.x-__G.P.x,c.y-__G.P.y)<19).map(c=>c.col)]'),flush=True)
  shot('start')
  assert ev("document.querySelector('#game').width >= innerWidth*1.9")
  ev("__G.G.time=240");p.wait_for_timeout(240);shot("night");ev("__G.G.time=0")
  p.tap('#bAct')
  p.wait_for_function('!!__G.P.car')
  assert ev('__G.P.car.col')=='#f43932'
  ev("""()=>{const {G,P,startMission,garages}=__G;for(let i=0;i<100;i++){
   G.mission=null; startMission(); let m=G.mission;
   if(m.type==='deliver' && !garages.some(g=>g.x===m.x && g.y===m.y))throw Error('garage');
  }G.money=8000;G.heat=6;G.mission={type:'getaway',time:25,reward:2500};hotPause()}""")
  assert ev('__G.G.state')=='pause'
  assert ev("document.querySelector('#pause h2').textContent==='PAUSED'")
  if w==873:
   # Simulate the mission identifier persisted in Alpha 0.8.
   ev("(()=>{const save=__G.loadSave();save.mission.type='fuga';localStorage.setItem('hotwire97save',JSON.stringify(save))})()")
  p.reload();p.wait_for_selector('#contBtn');shot('resume')
  assert ev("document.querySelector('#contBtn').textContent.includes('CONTINUE · $8,000')")
  p.tap('#contBtn')
  assert ev('__G.P.car.col==="#f43932" && __G.G.money===8000 && __G.G.heat>=6 && __G.G.mission.time>23 && __G.G.mission.type==="getaway"')
  assert ev('hotBack()')
  p.tap('#zoomChoice');assert ev("__G.G.state==='pause' && localStorage.getItem('hwCamera')==='1'");p.tap('#bigmap')
  ev("__G.endRun('bust')")
  assert ev("(__G.loadSave().money===6000 && __G.loadSave().lives===2)")
  p.reload();p.tap('#contBtn')
  assert ev("!__G.P.car && __G.G.money===6000 && __G.G.lives===2 && !__G.G.mission")
  ev("__G.G.mission={type:'getaway',time:10,reward:2500};__G.addMoney(31000)")
  p.wait_for_timeout(400)
  assert ev("__G.G.state==='won' && __G.G.mission.time===10")
  p.tap('#msg')
  p.wait_for_function("__G.G.mission.time<10")
  p.reload();p.wait_for_selector('#contBtn');p.tap('#goBtn')
  assert ev("__G.G.state==='title'")
  p.tap('#goBtn')
  assert ev("__G.loadSave().money===0")
  assert not errors,errors
  print('OK',w,h)
  p.close()
