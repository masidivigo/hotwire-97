"""Simulate five minutes of outdoor play with no player input."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

html = Path("assets/index.html").read_text()
html = html.replace("window.__G = {", "window.__G = {city,render,update,peds,")
html = html.replace("requestAnimationFrame(frame);", "")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport=dict(width=940, height=472), is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("let seed=97; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296")
    page.route("**/*", lambda route: route.fulfill(body=html, content_type="text/html"))
    page.goto("https://appassets.androidplatform.net/index.html")
    page.wait_for_function('window.__G && document.querySelector("#goBtn").textContent.includes("TAP")')
    page.tap("#goBtn")
    result = page.evaluate("""()=>{
      const {city,G,P,update,render}=__G;
      const targets=[];
      for(let i=0;i<9000;i++){
        update(1/30);
        if(i%150===0){render(1);targets.push(city.traffic())}
      }
      return {state:G.state,hp:P.hp,pedestrians:__G.peds.length,stats:city.stats,targets:[...new Set(targets)]}
    }""")
    print(result, flush=True)
    assert result["pedestrians"] < 210
    assert not errors, errors[:2]
    assert result["state"] == "play" and result["hp"] > 0
    assert {24,58}.issubset(result["targets"])
    for key in ["boarded","dropped","treated","extinguished","roadworks","entries","exits","horns"]:
        assert result["stats"].get(key,0) > 0, key
    browser.close()
