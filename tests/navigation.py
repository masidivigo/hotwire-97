"""Check map taps, pin persistence and the walk from Rialto to Milo."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport=dict(width=873,height=393),is_mobile=True,has_touch=True)
    p.set_default_timeout(6000)
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    html=Path("assets/index.html").read_text().replace("window.__G = {","window.__G = {navigation,render,hud,updateMission,tileP,solidT,TILE,")
    html=html.replace("requestAnimationFrame(frame);","")
    p.route("**/*",lambda r:r.fulfill(body=html,content_type="text/html"))
    p.goto("https://appassets.androidplatform.net/index.html")
    ready="window.__G && document.querySelector('#goBtn').textContent!=='LOADING CITY…'"
    p.wait_for_function(ready)
    ev=p.evaluate
    draw="__G.render(1);__G.hud()"
    p.tap("#goBtn")
    ev(draw)
    p.tap("#bPau")
    for key in ("home","paint","341","342"):
        p.tap('[data-destination="'+key+'"]')
        assert ev("__G.navigation.route.length"),(key,errors)
    p.tap("#clearPin")
    assert ev("!__G.navigation.goal")
    p.tap("#setPin")
    p.tap("#bigmap",position={"x":36,"y":50})
    pin=ev("__G.navigation.pin")
    assert pin and ev("__G.G.state==='pause'"),errors
    for w,h in [(393,850),(640,320),(1280,720),(873,393)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert ev("""[...document.querySelectorAll('#pause button,#bigmap,#mixPanel')].every(e=>{
            const b=e.getBoundingClientRect()
            return b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth})"""),(w,h)
    p.tap("#resumeCity")
    p.reload()
    p.wait_for_function(ready)
    p.tap("#contBtn")
    assert ev("__G.navigation.pin")==pin
    ev(draw)
    money=ev("__G.G.money")
    p.tap("#brief")
    p.tap("#options button")
    ev(draw)
    assert ev("__G.navigation.goal.name==='MILO'"),errors
    ev("""()=>{
        const {P,navigation:n}=__G,origin={x:P.x,y:P.y};
        P.x=n.pin.x;P.y=n.pin.y;n.sync();
        if(!n.route.length||n.route[0].x!==P.x||n.route[0].y!==P.y||n.goal.name!=='MILO')
            throw Error('Route did not follow detour');
        Object.assign(P,origin);n.sync()
    }""")
    if os.getenv("SNAPS"):
        ev(draw)
        p.tap("#bPau")
        p.screenshot(path="/tmp/map16.png")
        p.tap("#bigmap")
        p.screenshot(path="/tmp/street16.png")
    print(ev("""()=>{
      const {navigation:n,P,G,tileP,solidT,TILE,updateMission}=__G;
      const path=n.route;
      if(!path.length)throw Error('Missing road connection');
      for(const [i,t] of path.entries()){
        if(solidT(tileP(t.x,t.y)))throw Error('Obstacle');
        if(i&&Math.hypot(path[i-1].x-t.x,path[i-1].y-t.y)!==TILE)throw Error('Gap');
        if(!G.mission)break;
        P.x=t.x;P.y=t.y;n.sync();updateMission(.15)
      }
      if(G.mission)updateMission(.4);
      return [path.length,G.state,G.money]
    }"""))
    assert ev("__G.G.state==='story'&&__G.G.money")==money+900,errors
    p.tap("#later")
    ev(draw)
    assert ev("__G.navigation.goal")==pin
    ev("Object.assign(__G.P,{x:__G.navigation.pin.x,y:__G.navigation.pin.y});__G.navigation.sync()")
    assert ev("!__G.navigation.pin")
    assert not errors,errors
    browser.close()
