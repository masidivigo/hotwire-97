"""Simulate matched player inputs, contact damage and first-story arrival."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page=browser.new_page(viewport=dict(width=940,height=472),has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    html=Path('assets/index.html').read_text()
    html=html.replace('window.__G = {','window.__G = {handling,driveCar,lamps,patrol,carVsCar,updateWanted,updateCar,updateMission,stories,hud,render,mkCar,addHeat,')
    html=html.replace('requestAnimationFrame(frame);','')
    page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html'))
    page.goto('https://appassets.androidplatform.net/index.html')
    page.wait_for_function('window.__G && document.querySelector("#goBtn").textContent.includes("TAP")')
    page.tap('#goBtn')
    print(page.evaluate("""()=>{
      const {handling,driveCar,lamps,patrol,carVsCar,updateWanted,G,P,mkCar,cars,addHeat,render,hud}=__G;
      const check=(v,name)=>{if(!v)throw Error(name)};
      function test(t,hz,brake){
        G.time=t;
        const c={drv:'player',body:'sports',a:0,turn:3.1,vx:110,vy:0,acc:185,maxV:165};
        let distance=0,slip=0;
        for(let i=0;i<hz;i++){
          driveCar(c,brake?0:.36,brake?0:.85,brake,1/hz);
          distance+=Math.hypot(c.vx,c.vy)/hz;
          slip=Math.max(slip,c.lat);
        }
        check(Number.isFinite(distance)&&(!brake||Math.hypot(c.vx,c.vy)<.1),'stop');
        return brake?distance:slip;
      }
      const result=[30,60,120].map(hz=>{
        const dry=test(5,hz,true),wet=test(40,hz,true),turnDry=test(5,hz,false),turnWet=test(40,hz,false);
        check(wet>dry*1.2&&turnWet>turnDry*1.15,'wet grip');
        return {hz,dry,wet,turnDry,turnWet}
      });
      const lamp=lamps[0];
      const driver={drv:'player',x:lamp.x,y:lamp.y,vx:75,vy:0,a:0};
      handling.collide(driver);
      check(lamp.dark&&driver.vx<75,'lamp collision');
      G.time+=50;handling.tick(.03);check(!lamp.dark,'lamp recovery');
      cars.length=0;G.heat=0;
      for(let i=0;i<7;i++)mkCar(P.x+20+40*i,P.y,0,'police','ai');
      addHeat(.7);check(G.heat===.7,'heat multiplier');
      for(const [heat,count] of [[.7,0],[1,1],[3,2],[6,3],[10,4]]){
        G.heat=heat;patrol.assign();check(cars.filter(patrol.active).length===count,'dispatch');
      }
      cars.length=0;
      const a=mkCar(P.x,P.y,0,'civ','player'),b=mkCar(P.x-16,P.y,0,'police','ai');
      P.car=a;G.heat=1;G.crimeCd=0;
      Object.assign(a,{hp:100,maxHp:100,sub:null,vx:0,vy:0,hitCd:0});
      Object.assign(b,{vx:110,vy:0,hitCd:0});
      patrol.assign();carVsCar();
      const loss=100-a.hp;
      check(loss>0&&loss<5&&G.heat===1,'police impact');
      G.heat=2;G.crimeCd=0;b.x=P.x+100;b.y=P.y;
      for(let i=0;i<60;i++)updateWanted(1/60);
      check(G.heat<1.92,'cooldown');
      G.heat=0;P.car=null;cars.length=0;hud();render(1);
      return {result,loss};
    }"""),flush=True)
    page.tap('#brief')
    page.tap('#options button')
    page.evaluate("""()=>{
      const {G,P,updateMission,render}=__G,m=G.mission;
      P.x=m.sx;P.y=m.sy;render(1);updateMission(1/60)
    }""")
    assert page.is_visible('#episode')
    assert "MILO" in page.inner_text('#receipt') and "$900" in page.inner_text('#receipt')
    assert page.locator('#options button').count()==2
    # A click that originated on Continue should never accept Milo's first offer.
    page.evaluate('''document.querySelector("#options button").dispatchEvent(
        new MouseEvent("click",{bubbles:true,detail:1}))''')
    assert page.evaluate('__G.G.state==="story" && __G.G.money===900 && !__G.G.mission')
    page.tap('#options button:nth-child(2)')
    assert page.evaluate('__G.G.mission.route==="sell"')
    assert not errors,errors[:2]
    print('Milo on foot OK')
    browser.close()
