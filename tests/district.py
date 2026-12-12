"""Exercise both render paths, the park boundary and day/night transitions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
src=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
src=src.replace('window.__G = {','window.__G = {render,SPAWN,tileP,gpu:()=>rialto.active,local:rialtoIDs,')
with sync_playwright() as pw:
    for gpu in (True,False):
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader' if gpu else '--disable-webgl'])
        p=browser.new_page(viewport=dict(width=960,height=480),has_touch=True,is_mobile=True)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_content(src)
        p.wait_for_function('window.__G && document.querySelector("#goBtn").textContent.includes("TOCCA")')
        p.tap('#goBtn')
        assert p.evaluate("""()=>{
          const {P,G,render,cam,SPAWN:{x,y},tileP,gpu,bld,local}=__G;
          G.state='pause';
          if(bld.filter(b=>local.has(b.id)).length!==15||tileP(x+839,y+120)!==5||tileP(x+840,y+120)!==3)throw Error('map changed');
          for(const d of [0,800,1700,0]){
            P.x=x+d;P.y=y;cam.x=P.x-240;cam.y=y-120;cam.z=1;
            for(const t of [45,235]){G.time=t;render(0)}
          }
          return gpu();
        }""")==gpu
        assert not errors,errors
        print('Rialto OK, WebGL',gpu)
        browser.close()
