"""Branch, save and resume both crew missions using touch and desktop input."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    for side in range(2):
        for ending in range(2):
            mobile=side==ending
            p=browser.new_page(viewport=dict(width=873,height=393),is_mobile=mobile,has_touch=mobile)
            p.set_default_timeout(12000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            html=Path('assets/index.html' if mobile else 'Hotwire97-Mac.html').read_text()
            html=html.replace('window.__G = {','window.__G = {stories,crews,navigation,updateMission,render,hud,')
            html=html.replace('requestAnimationFrame(frame);','')
            p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html'))
            p.goto('https://appassets.androidplatform.net/index.html')
            ev=p.evaluate
            def act(selector,key):
                if mobile:p.tap(selector)
                else:p.keyboard.press(key)
            def begin(resume=False):
                if resume:p.reload()
                p.wait_for_function("window.__G && document.querySelector('#goBtn').textContent!=='LOADING CITY…'")
                act('#contBtn' if resume else '#goBtn','Enter')
                ev('__G.render(1);__G.hud()')
            def choice(n):
                act('#options button:nth-child(%d)'%n,str(n))
            begin()
            ev('__G.crews.tick(3);__G.render(1)')
            print('Scene',ev('__G.crews.scene'),errors,flush=True)
            assert ev('!!__G.crews.scene')
            if os.getenv('SNAPS') and mobile:p.screenshot(path='/tmp/curb17.png')
            act('#brief','c')
            act('#switchStory','3')
            assert 'one permit' in p.inner_text('#dialogue')
            assert p.inner_text('#episodeTitle')=='ONE NIGHT ONLY',errors
            if os.getenv('SNAPS') and mobile:p.screenshot(path='/tmp/episode17.png')
            for step,n in enumerate([side,ending]):
                choice(n+1)
                begin(True)
                assert ev('__G.G.mission.crew && __G.navigation.route.length>0'),errors
                ev("""()=>{
                    const {P,G,updateMission}=__G;
                    P.x=G.mission.x;P.y=G.mission.y;updateMission(.1)
                }""")
                assert ev('__G.G.state')=='story',errors
                assert ev('__G.stories.file.crews.step')==step+1
                assert ev('__G.stories.file.chapter')==0
                assert 'Milo' not in p.inner_text('#dialogue')
            assert ev('__G.G.money')==[1950,2550][ending]
            act('#later','Escape')
            begin(True)
            assert ev('__G.stories.file.crews')==dict(step=2,side=side,ending=['share','solo'][ending])
            rep=ev('__G.stories.file.rep')
            assert rep[1+side]==[4,2][ending] and rep[2-side]==[1,-2][ending]
            assert ev('__G.crews.greeting(%d)'%(1-side))==['Thanks for the encore!','Sold us out.'][ending]
            assert not errors,errors
            print('OK',side,ending,flush=True)
            p.close()
    browser.close()
