"""Test English UI, legacy saves, pickups and the unarmed action."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
src=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
src=src.replace('window.__G = {','window.__G = {areaAt,tileP,items:()=>crates,crowd:()=>peds,updateSwing,updatePed,updateCrates,resetSwing,queuePunch,cycleWeapon,')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page=browser.new_page(viewport=dict(width=940,height=472),has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=src,content_type='text/html'))
    page.goto('https://appassets.androidplatform.net/index.html')
    page.wait_for_function('window.__G && document.querySelector("#goBtn").textContent==="TAP TO START"')
    page.tap('#goBtn')
    page.wait_for_function('document.querySelector("#bFire").textContent==="PUNCH"')
    page.tap('#bFire')
    print(page.evaluate("""()=>{
      const {P,G,areaAt,tileP,items,crowd,updateSwing,updatePed,updateCrates,resetSwing,queuePunch,cycleWeapon}=__G;
      const crates=items(),extra=crates.filter(c=>c.districtPickup);
      const n=[0,1,2,3,4].map(q=>extra.filter(c=>areaAt(c.x,c.y)===q).length);
      if(!n.every(v=>v===10)||extra.some(c=>tileP(c.x,c.y)!==1))throw Error('district distribution '+n);
      resetSwing();P.a=-Math.PI/2;
      const list=crowd();list.splice(2);
      const [a,b]=list;
      Object.assign(a,{x:P.x,y:P.y-6,role:null,dead:false});
      Object.assign(b,{x:P.x,y:P.y+6,role:null,dead:false});
      const cash=G.money;
      queuePunch();updateSwing(.06);
      if(a.stagger)throw Error('early impact');
      updateSwing(.06);
      if(!a.stagger||b.stagger||a.dead||!a.panic||!b.panic||G.money!==cash)throw Error('punch');
      const y=a.y;updatePed(a,.1);
      if(a.y>=y)throw Error('reaction');
      const item=extra[0];P.x=item.x;P.y=item.y;updateCrates(.016);
      if(!item.cd||!P.wp)throw Error('pickup');
      cycleWeapon();if(P.wp)throw Error('fists unavailable');
      G.mission={type:'getaway',time:21,reward:2500};hotPause();
      const save=__G.loadSave();save.mission.type='fuga';save.crates=save.crates.filter(c=>!c.districtPickup);
      localStorage.setItem('hotwire97save',JSON.stringify(save));
      return {districts:n,total:crates.length};
    }"""))
    page.reload()
    page.tap('#contBtn')
    page.wait_for_function("__G.G.mission?.type==='getaway' && __G.items().length===89")
    page.wait_for_function("document.querySelector('#mission').textContent.includes('GETAWAY')")
    assert not errors,errors
    browser.close()
