"""Test animation state, directional body damage and saved repairs in Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

src=Path('assets/index.html').read_text().replace('window.__G = {',
    'window.__G = {streetArt,damageCar,updateGarage,garages,drawCar,ctx,tryEnter,render,writeSave,')
src=src.replace('requestAnimationFrame(frame);','')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page=browser.new_page(viewport=dict(width=940,height=472),has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.route('**/*',lambda route:route.fulfill(body=src,content_type='text/html'))
    page.goto('https://appassets.androidplatform.net/index.html')
    ready='window.__G && document.querySelector("#goBtn").textContent!=="LOADING CITY…"'
    page.wait_for_function(ready)
    page.tap('#goBtn')
    page.evaluate("""()=>{
      const {P,G,tryEnter,streetArt:art,damageCar,writeSave,render}=__G;
      const actor={x:1,y:1,a:3.1,anim:0};
      art.move(actor,.05);
      actor.x++;actor.a=-3.1;art.move(actor,.05);
      const walking=art.motion(actor,false);
      if(walking.pace<.5||walking.angle<3)throw Error('walk or angle wrap');
      for(let i=0;i<20;i++)art.move(actor,.05);
      if(art.motion(actor,false).pace>.01)throw Error('idle');
      tryEnter();
      for(let i=0;i<4;i++){
        const car={...P.car,a:Math.PI/2};
        damageCar(car,25,...[[0,-1],[0,1],[1,0],[-1,0]][i]);
        if(!car.panels[i]||car.panels.filter(Boolean).length!==1)throw Error('wrong panel '+i);
      }
      P.car.a=0;damageCar(P.car,32,-1,0);damageCar(P.car,34,0,1);
      G.time=40;render(0);writeSave();
    }""")
    page.reload()
    page.wait_for_function(ready)
    page.tap('#contBtn')
    page.evaluate("""()=>{
      const {P,G,garages,updateGarage,render}=__G;
      const car=P.car;
      if(!car.panels[0]||!car.panels[3]||car.hp!==29)throw Error('saved damage');
      const g=garages[0];
      P.x=car.x=g.x;P.y=car.y=g.y;car.vx=car.vy=0;g.cd=0;
      updateGarage(.05);updateGarage(2.4);render(0);
      if(car.hp!==car.maxHp||car.panels)throw Error('repair');
    }""")
    assert not errors,errors[:2]
    print('Gait, four impact directions, damage persistence and respray OK')
    browser.close()
