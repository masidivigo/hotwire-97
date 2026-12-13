"""Exercise both input paths and simulate stops without driving between them."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for mobile in [True, False]:
        page = browser.new_page(viewport=dict(width=940,height=472), is_mobile=mobile, has_touch=mobile)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(7000)
        source = Path("assets/index.html" if mobile else "Hotwire97-Mac.html").read_text()
        source = source.replace("window.__G = {","window.__G = {shifts,tryEnter,exitCar,updateMission,hud,render,get fleetCars(){return cars},")
        source = source.replace("requestAnimationFrame(frame);","")
        page.route("**/*",lambda route:route.fulfill(body=source,content_type="text/html"))
        page.goto("https://appassets.androidplatform.net/index.html")
        ready = "window.__G && document.querySelector('#goBtn').textContent!=='LOADING CITY…'"
        page.wait_for_function(ready)
        if mobile:
            page.tap("#goBtn")
        else:
            page.keyboard.press("Enter")
        run = page.evaluate
        print(run("__G.fleetCars.filter(c=>c.stand).map(c=>[__G.shifts.role(c),c.x-__G.P.x,c.y-__G.P.y])"),flush=True)
        for kind in ["taxi","amb","fire"]:
            assert run("""k=>{
              const {P,fleetCars,shifts,tryEnter,hud,render}=__G;
              const car=fleetCars.find(c=>c.stand&&shifts.role(c)===k);
              P.x=car.x;P.y=car.y;tryEnter();hud();render(1);
              return shifts.role(P.car)
            }""",kind)==kind
            if mobile:
                assert page.inner_text("#bFire")=="JOB"
                page.tap("#bFire")
            else:
                page.keyboard.press("j")
            assert run("__G.G.mission.kind")==kind
            stop="""()=>{const {P,G,hud,render,updateMission}=__G,m=G.mission;
                P.x=P.car.x=m.x;P.y=P.car.y=m.y;P.car.vx=12;
                updateMission(1);if(m.hold)throw Error('moving stop');
                P.car.vx=0;updateMission(.5);hud();render(1);updateMission(4)}"""
            before=run("__G.G.money")
            run(stop)
            if kind!="fire":
                assert run("__G.G.mission.loaded")
                if kind=="taxi":
                    page.reload()
                    page.wait_for_function(ready)
                    if mobile:
                        page.tap("#contBtn")
                    else:
                        page.keyboard.press("Enter")
                    assert run("__G.G.mission.loaded && __G.P.car.taxi")
                run(stop)
            assert run("__G.G.mission===null && __G.G.money")>before
            run("__G.exitCar()")
        assert run("__G.shifts.record")==dict(taxi=1,amb=1,fire=1)
        run("__G.tryEnter();__G.shifts.start();__G.exitCar();__G.updateMission(.1)")
        assert run("__G.G.mission===null")
        assert not errors,errors[:2]
        print("Shifts OK",mobile,flush=True)
        page.close()
    browser.close()
