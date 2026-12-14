"""Run after mac/desktop.py. Optional argument is a legacy HTML game to migrate."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    for src,touch in [('assets/index.html',True),('Hotwire97-Mac.html',False)]:
        page=browser.new_page(viewport={'width':846,'height':390},has_touch=touch,is_mobile=touch,locale='it-IT')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        game=[sys.argv[1] if len(sys.argv)>1 else src]
        page.route('https://game.test/**',lambda route:route.fulfill(content_type='text/html',body=Path(game[0]).read_text()))
        page.goto('https://game.test/')
        ev=page.evaluate
        tap=page.tap if touch else page.click
        page.wait_for_function('window.__G?.NODELIST.length>0')
        tap('#goBtn')
        page.wait_for_function('__G.G.state==="play"')
        mission=ev("""()=>{
          __G.G.money=17500;__G.startMission();hotPause();
          let s=__G.loadSave();s.homeCars[0]={body:'sports',hp:65,maxHp:95,col:'#f43932',maxV:165,acc:185};
          localStorage.setItem('hwLocale','it');
          localStorage.setItem('hotwire97save',JSON.stringify(s));return s.mission.type
        }""")
        game[0]=src
        page.reload()
        tap('#contBtn')
        assert ev("[__G.G.money,__G.G.mission.type,__G.loadSave().homeCars[0].hp,document.documentElement.lang]")==[17500,mission,65,'it']
        ev("""()=>{__G.K.KeyW=true;__G.K.brk=true;hotPause();hotPause()}""")
        assert ev("__G.G.state==='pause'&&!__G.K.KeyW&&!__G.K.brk")
        page.keyboard.press('Enter')
        page.wait_for_function("__G.G.state==='play'")
        page.wait_for_function("__ac().startsWith('running')")
        tap('#mini')
        page.wait_for_selector('#atlas35')
        ev('hotBack()')
        assert ev("__G.G.state==='play'")
        ev("""()=>{__G.G.money=19000;__G.writeSave();__G.G.money=20500;hotPause();localStorage.setItem('hotwire97save','{broken')}""")
        page.reload()
        page.wait_for_selector('#contBtn')
        assert 'RECUPERO' in page.inner_text('#rec')
        tap('#contBtn')
        assert ev('__G.G.money===19000&&__G.loadSave().money===19000')
        assert ev("""()=>{const before=localStorage.hotwire97save;
          const original=Storage.prototype.setItem;
          Storage.prototype.setItem=()=>{throw new Error('full')};
          __G.G.money=24000;const success=__G.writeSave();
          Storage.prototype.setItem=original;
          return success===false&&localStorage.hotwire97save===before}""")
        ev('__G.startGame(false)')
        assert ev("JSON.parse(localStorage.getItem('hotwire97save.previous')).money===0")
        assert not errors,errors
        print(src,'migration, pause, controls, sound, map, backup and full storage OK',flush=True)
        page.close()
    browser.close()
