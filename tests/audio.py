from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page(viewport=dict(width=873,height=393),is_mobile=True,has_touch=True)
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 code=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
 code=code.replace('cp.connect(AC.destination);','cp.connect(AC.destination); window.meter=AC.createAnalyser();cp.connect(meter);window.ctxAudio=AC;')
 p.route('**/*',lambda route:route.fulfill(body=code,content_type='text/html'))
 p.goto('https://appassets.androidplatform.net/index.html')
 p.wait_for_function("document.getElementById('goBtn').textContent.includes('TOCCA')")
 p.tap('#goBtn')
 p.wait_for_timeout(650)
 ev=p.evaluate
 print('decoded',ev('Object.keys(__mix.clips)'),errors,flush=True)
 p.wait_for_function('Object.keys(__mix.clips).length===21')
 p.tap('#bAct')
 p.wait_for_function('!!__mix.LOOPS.drive')
 ev("""()=>{__G.G.heat=6;__G.G.crimeCd=10;const a=__G.cars.find(c=>c!==__G.P.car&&c.drv==='ai');a.kind='police';a.x=__G.P.x+125;a.y=__G.P.y;}""")
 p.wait_for_function('!!__mix.LOOPS.pol')
 for key in ['scream','pistol','crash','boom']:
  ev('k=>__sfx[k](__G.P.x,__G.P.y)',key);p.wait_for_timeout(230)
 def peak():
  return ev('()=>{const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}')
 print('active peak',peak())
 assert peak()>0.0001
 p.tap('#bPau')
 p.wait_for_timeout(500)
 assert peak()<.0001
 assert ev('Object.keys(__mix.LOOPS).length===0')
 p.locator('#sirensVol').fill('0')
 assert ev("__mix.mix.sirens===0 && __G.G.state==='pause'")
 p.tap('#bigmap')
 p.wait_for_function('!!__mix.LOOPS.drive')
 assert ev('!__mix.LOOPS.pol')
 assert not errors,errors
 print('Audio, pause, mix and resume OK')
