from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page=browser.new_page(viewport={"width":873,"height":393})
    code=(Path(__file__).resolve().parents[1]/'assets/index.html').read_text()
    page.set_content(code.replace('window.__G = {','window.__G = { updateCar, mkCar,'))
    page.wait_for_function("window.__G && __G.NODELIST.length>0")
    print(page.evaluate("""()=>{
      const {G,P,NODELIST,EDGE,lightAt,hasLights,approachLimit,cxs,cys,lv,lh,updateCar,mkCar}=__G;
      const nodes=NODELIST.filter(([i,j])=>hasLights(i,j));
      let tested=0;
      for(const [i,j] of nodes){
        for(let t=0;t<16;t+=.1){
          if(lightAt(i,j,0,t)==='green'&&lightAt(i,j,1,t)==='green')throw Error('conflicting greens');
        }
        if(!EDGE[i][j][2])continue;
        const stop=cxs[i]-lv[i]*2-25;
        const c=mkCar(stop-23,cys[j]+lh[j],0,'civ','ai');
        c.node={ix:i,jy:j};c.dir=0;c.sub=null;c.vx=42;
        P.x=P.y=-1000;G.time=26-(i*7+j*11)%16;
        for(let k=0;k<120;k++){updateCar(c,1/60);G.time+=1/60;}
        if(c.x>stop+1||c.x<stop-3||Math.abs(c.vx)>1)throw Error('red '+(c.x-stop));
        G.time=33-(i*7+j*11)%16;
        for(let k=0;k<25;k++){updateCar(c,1/60);G.time+=1/60;}
        if(c.x<=stop+2)throw Error('green');
        __G.cars.length=0;tested++;
      }
      if(!tested)throw Error('No approaches tested');
      return {intersections:nodes.length,stopAndGo:tested}
    }"""))
