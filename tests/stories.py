"""Test both endings, save recovery, local bonuses, FM and weather."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for mobile in (True,False):
        p=browser.new_page(viewport=dict(width=873,height=393),is_mobile=mobile,has_touch=mobile)
        p.set_default_timeout(10000)
        errors=[]
        p.on("pageerror",lambda e: errors.append(str(e)))
        html=Path("assets/index.html" if mobile else "Hotwire97-Mac.html").read_text()
        html=html.replace("window.__G = {","window.__G = {stories,weather,areaAt,tryEnter,updateMission,updateAudio,fm,hud,render,")
        html=html.replace("requestAnimationFrame(frame);","")
        p.route("**/*",lambda route:route.fulfill(body=html,content_type="text/html"))
        p.goto("https://appassets.androidplatform.net/index.html")
        ready="window.__G && document.querySelector('#goBtn').textContent!=='LOADING CITY…'"
        p.wait_for_function(ready)
        ev=p.evaluate
        def act(selector,key):
            if mobile:
                p.tap(selector)
            else:
                p.keyboard.press(key)
        def snap(tag):
            if os.getenv("SNAPS") and mobile:
                p.screenshot(path="/tmp/story-"+tag+".png")
        act("#goBtn","Enter")
        ev("__G.tryEnter();__G.hud();__G.render(1);__G.updateAudio()")
        p.wait_for_function("()=>{__G.updateAudio();return __G.fm.caption.length>0}")
        ev("__G.hud()")
        snap("start")
        for station in (2,0,1):
            act("#radio","r")
            assert ev("__G.fm.station")==station
        for t in (40,80,224):
            ev("t=>{__G.G.time=t;__G.render(1);__G.updateAudio();__G.hud()}",t)
            assert ev("__G.weather.rain()+__G.weather.fog()")>0
            snap(str(t))
        for i in range(3):
            act("#brief","c")
            assert ev("__G.G.state")== "story"
            snap("card"+str(i))
            option=2 if i==1 and not mobile else 1
            act("#options button:nth-child(%d)"%option,str(option))
            assert ev("__G.G.mission?.type")=="story",errors
            assert ev("(()=>{const m=__G.G.mission;return __G.areaAt(m.x,m.y)===m.q})()")
            if i==1:
                p.reload()
                p.wait_for_function(ready)
                act("#contBtn","Enter")
                assert ev("__G.G.mission.route")==("air" if mobile else "sell")
            ev("""()=>{
                const {P,G,hud,render,updateMission}=__G,m=G.mission;
                P.x=P.car.x=m.x;P.y=P.car.y=m.y;P.car.vx=20;updateMission(1);
                if(m.hold)throw Error('moving car');
                P.car.vx=P.car.vy=0;updateMission(.15);render(1);hud()
            }""")
            snap("meet"+str(i))
            ev("__G.updateMission(.25);__G.hud()")
            assert ev("__G.G.state==='story'")
            assert "+$" in p.inner_text("#receipt")
            act("#later","Escape")
            assert ev("__G.stories.file.chapter")==i+1
        assert ev("__G.G.money")== (4000 if mobile else 4500)
        assert ev("__G.stories.file.rep")==([2,2,0,-1,2] if mobile else [0,2,2,2,-1])
        assert ev("__G.stories.shift({kind:'taxi',x:__G.P.x,y:__G.P.y})")==50
        act("#brief","c")
        snap("ending")
        act("#later","Escape")
        assert not errors,errors[:2]
        print("Story OK",mobile,flush=True)
        p.close()
    browser.close()
