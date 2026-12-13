"""District identities, evening lighting and life at Rialto."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
src=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
src=src.replace('window.__G = {','window.__G = {render,areaAt,SPAWN,tiles,localCast,routine,castNow:()=>cast,')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=940,height=472),has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content(src)
    page.wait_for_function('window.__G && document.querySelector("#goBtn").textContent.includes("TOCCA")')
    page.tap('#goBtn')
    print(page.evaluate("""()=>{
      const {render,areaAt,SPAWN,tiles,localCast,routine,castNow,bld,cam,G,P}=__G;
      G.state='pause';
      const actors=castNow();
      if(actors.length!==9||areaAt(SPAWN.x,SPAWN.y)!==0)throw Error('Rialto');
      const p=actors[0],x0=p.x;
      G.time=1;
      if(!routine(p,.05)||p.x===x0)throw Error('basketball motion');
      p.panic=1;
      if(routine(p,.05)||p.role)throw Error('panic');
      const count=[];
      for(let q=0;q<5;q++){
        const a=bld.filter(b=>b.q===q),b=a.find(b=>b.sign);
        if(!b||areaAt(b.x+5,b.y+5)!==q)throw Error('district '+q);
        count.push(a.length);
        P.x=b.x+b.w/2;P.y=b.y+b.h+15;
        cam.x=P.x-235;cam.y=P.y-118;cam.z=1;
        for(const t of [45,235]){G.time=t;render(0)}
      }
      P.x=SPAWN.x+1700;localCast();P.x=SPAWN.x;P.y=SPAWN.y;localCast();localCast();
      if(castNow().length!==9||actors.some(p=>p.role))throw Error('duplicate actors');
      return {count,terrain:tiles.reduce((v,t)=>Math.imul(v^t,16777619)>>>0,2166136261)};
    }"""))
    assert not errors,errors
    browser.close()
