"""Verify both control schemes and persistent purchases using the real shop UI."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    for mobile in [True,False]:
        ctx=browser.new_context(viewport=dict(width=720 if mobile else 1280,height=360 if mobile else 720),is_mobile=mobile,has_touch=mobile)
        p=ctx.new_page()
        p.set_default_timeout(7000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        path=root/('assets/index.html' if mobile else 'Hotwire97-Mac.html')
        src=path.read_text().replace('window.__G = {','window.__G = {stores,room:()=>interior,bank:()=>bank,share:()=>lease,damageCar,')
        p.route('**/*',lambda r:r.fulfill(body=src,content_type='text/html'))
        p.goto('https://appassets.androidplatform.net/index.html')
        ev=p.evaluate
        key=p.keyboard.press
        hit=p.tap if mobile else p.click
        p.wait_for_function('window.__G && document.querySelector("#goBtn").textContent.includes("START")')
        hit('#goBtn')
        def visit(i):
            ev("""i=>{const {P,G,stores}=__G;
            if(P.car){P.car.drv=null;P.car=null}
            P.x=stores[i].x;P.y=stores[i].y;G.boothCd=8;
            }""",i)
            if mobile: hit('#bAct')
            else: key('e')
            p.wait_for_function('__G.room()!==null')
            p.keyboard.down('w')
            p.wait_for_function('__G.room().y<61')
            p.keyboard.up('w')
            if mobile: hit('#bAct')
            else: key('e')
            p.wait_for_selector('#shop')
        def choose(n):
            hit('#shelf button:nth-child(%d)'%n)
        def buy():
            if mobile:hit('#purchase')
            else:key('Enter')
        def leave():
            if mobile: ev('hotBack()');ev('hotBack()')
            else:key('Escape');key('Escape')
            assert ev('__G.room()===null')
        visit(0)
        assert p.is_disabled('#purchase')
        leave()
        ev('__G.addMoney(60000)')
        visit(0)
        if mobile: choose(5)
        else:key('ArrowDown');key('ArrowDown')
        buy()
        p.wait_for_function('__G.P.car?.model===4')
        assert ev('__G.G.money===10000 && __G.P.car.hp===2400 && __G.loadSave().fleet[4]')
        p.reload();hit('#contBtn')
        assert ev('__G.P.car.model===4 && __G.G.money===10000')
        visit(0);choose(5)
        assert p.is_disabled('#purchase')
        leave()
        visit(1);choose(3);buy()
        assert ev('__G.G.money===8200 && __G.loadSave().ammo.flame===50')
        leave()
        visit(2);choose(2);buy()
        assert ev('__G.bank()===1000 && __G.G.money===7200')
        choose(3);buy()
        assert ev('__G.bank()===0 && __G.G.money===8200')
        choose(4);buy()
        assert ev('__G.share()&&__G.G.money===3200')
        choose(1);buy()
        assert ev('__G.P.car.model===4&&__G.cars.filter(c=>c.model===4).length===1')
        p.reload();hit('#contBtn')
        assert ev('__G.share()&&__G.P.car.model===4&&__G.G.money===3200')
        assert not errors,errors
        print('Commerce OK',path.name,flush=True)
        ctx.close()
    browser.close()
