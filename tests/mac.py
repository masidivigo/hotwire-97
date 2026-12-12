from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'Hotwire97-Mac.html').as_uri()
with sync_playwright() as pw,tempfile.TemporaryDirectory() as profile:
    for run in range(2):
        browser=pw.chromium.launch_persistent_context(profile,executable_path=os.getenv('CHROME'),viewport=dict(width=1440,height=900),device_scale_factor=2)
        p=browser.pages[0]; errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto(url)
        p.wait_for_function("document.querySelector('#goBtn').textContent!=='CARICO LA CITTÀ…'")
        if os.getenv('SNAPS'):p.screenshot(path=f'/tmp/mac{run}.png',scale='css')
        key=p.keyboard.press
        assert p.evaluate("getComputedStyle(document.getElementById('touch')).display==='none'")
        if run:
            assert p.is_visible('#contBtn')
            key('Enter')
            p.wait_for_function('__G.G.state==="play" && !!__G.P.car && __G.G.money===975')
        else:
            key('Enter');p.wait_for_function('__G.G.state==="play"')
            key('e');p.wait_for_function('!!__G.P.car')
            p.keyboard.down('ArrowUp');p.wait_for_function("Math.hypot(__G.P.car.vx,__G.P.car.vy)>12");p.keyboard.up('ArrowUp')
            key('p');p.wait_for_function('__G.G.state==="pause"')
            key('v');assert p.evaluate("localStorage.hwCamera==='1'")
            key('Enter');key('m');key('f');p.wait_for_function('!!document.fullscreenElement');key('f')
            p.evaluate('__G.G.money=975');key('p');assert p.evaluate('__G.loadSave().money===975')
        assert not errors,errors
        print('Mac keyboard / saved game OK',run)
        browser.close()
