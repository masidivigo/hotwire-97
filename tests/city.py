"""Check perspective and architectural variants on the generated island."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page=browser.new_page(viewport={'width':873,'height':393},device_scale_factor=2.5,has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    code=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
    page.set_content(code.replace('window.__G = {','window.__G = { render, next:()=>fno++,'))
    page.wait_for_function('window.__G && __G.bld.length && document.querySelector("#goBtn").textContent.includes("TOCCA")')
    print(page.evaluate("""()=>{
      const {G,P,bld,skyline,next,NODELIST,cxs,cys}=__G;
      const stats={towers:0,radio:0,sheds:0,stacks:0,projections:0};
      for(const b of bld){
        if(b.kind===1)stats.towers++;
        if(b.radio)stats.radio++;
        if(b.kind===5)stats.sheds++;
        if(b.kind===6)stats.stacks++;
      }
      if(stats.radio!==1||!stats.sheds||!stats.stacks)throw Error('missing landmark');
      for(const [i,j] of NODELIST){
        next();P.x=cxs[i];P.y=cys[j];
        const blocks=skyline(P.x-220,P.y-100,440,200);
        if(new Set(blocks.map(o=>o.b.id)).size!==blocks.length)throw Error('duplicate building');
        for(const {x,y,w,h,u,v,z} of blocks){
          if(!Number.isFinite(u+v+z)||z<=1)throw Error('invalid projection');
          if(u<220 && u+w*z>220 && v<100 && v+h*z>100)throw Error('road occluded');
          stats.projections++;
        }
      }
      return stats;
    }"""))
    for kind in [1,5,6]:
        page.evaluate("""kind=>{
          const {G,P,cam,bld,render}=__G;
          const b=bld.find(b=>kind===1?b.radio:b.kind===kind);
          P.x=b.x+b.w*.5;P.y=b.y+b.h+16;G.time=kind===1?235:60;
          cam.x=P.x-218;cam.y=P.y-140;cam.z=1;
          for(const id of ['title','hud','touch'])document.getElementById(id).style.display='none';
          render(0);
        }""",kind)
        if os.getenv('SNAPS'):page.screenshot(path='/tmp/city%d.png'%kind,scale='css')
    assert not errors,errors
    browser.close()
