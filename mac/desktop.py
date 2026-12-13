"""Generate the standalone desktop version from the shared Android game."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
src=(root/'assets/index.html').read_text()
def replace(a,b):
    global src
    if a not in src: raise ValueError(a)
    src=src.replace(a,b)
def cut(a,b,value):
    global src
    src=src[:src.index(a)]+value+src[src.index(b,src.index(a)):]
cut('const TOUCH =',';\n','const TOUCH=false')
cut("addEventListener('keydown',", "addEventListener('keyup',", """function desktopFull(){
  const native=window.webkit?.messageHandlers?.screenMode;
  if(native){native.postMessage('toggle');return;}
  if(document.fullscreenElement)document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else document.documentElement.webkitRequestFullscreen?.();
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  const k=e.code, enter=k==='Enter'||k==='NumpadEnter';
  if(k.startsWith('Arrow')||k==='Space'||enter)e.preventDefault();
  if(e.repeat)return;
  if(stories.key(k)){e.preventDefault();return;}
  if(G.state==='play'&&shopKey(k)){e.preventDefault();return;}
  if(k==='KeyF'){desktopFull();return;}
  if(k==='KeyM'){toggleSound();return;}
  if(G.state==='title'){
    if(enter||k==='Space')startGame(!!loadSave());
    else if(k==='KeyN')$('goBtn').dispatchEvent(new Event('pointerdown'));
    return;
  }
  if(G.state==='over'||G.state==='won'){
    if(enter||k==='Space')$('msg').dispatchEvent(new Event('pointerdown'));
    return;
  }
  if(k==='KeyV'){$('zoomChoice').dispatchEvent(new Event('pointerdown'));if(G.state==='play')toast($('zoomChoice').textContent);return;}
  if(k==='KeyP'||k==='Escape'||(G.state==='pause'&&enter)){togglePause();return;}
  if(G.state!=='play')return;
  if(k==="KeyJ")shifts.start();
  if(k==='Space'||k==='KeyX')queuePunch();
  K[k]=true;
  if(k==='KeyE'||enter)actP=true;
  if(k==='KeyQ')cycleWeapon();
  audio();
});
""")
replace('CONFIRM NEW GAME','PRESS N AGAIN TO CONFIRM')
replace('TAP TO START','ENTER  ·  START GAME')
replace('ALPHA 0.14 · STREET DETAILS','MAC  /  ALPHA 0.14')
replace('Tap the map to resume','Press P or Enter to resume')
replace('Tap to restart','Press Enter to restart')
replace('WASD · Move     E · Enter or exit     P · Map     M · Sound','F  Full screen     /     M  Sound     /     N  New game')
replace('Stand by a car and press E','Press E to get in the red car')
replace('CONTINUE · $','ENTER · CONTINUE · $')
replace('<p id="help"></p>',"""<div class="keys">
<div><kbd>WASD</kbd> or <kbd>↑ ↓ ← →</kbd>  Drive and walk</div>
<div><kbd>E</kbd> Enter / exit &nbsp; <kbd>Space</kbd> Punch / fire / handbrake</div>
<div><kbd>P</kbd> Pause and map &nbsp; <kbd>C</kbd> Story &nbsp; <kbd>R</kbd> FM &nbsp; <kbd>J</kbd> Job &nbsp; <kbd>V</kbd> Camera &nbsp; <kbd>Q</kbd> Cycle gear</div>
</div><p id="help"></p>""")
replace('</style>',"""#title h1{font-size:min(9vw,15vh)}
#cover{margin-bottom:14vh}
#title .go,#contBtn{margin-top:2.5vh;font-size:clamp(13px,1.35vw,21px);padding:1.75vh 1vw}
#title p{font-size:clamp(12px,1.28vw,19px)}
.keys{position:absolute;bottom:10vh;left:7vw;font-size:clamp(11px,1.1vw,17px);text-align:left;color:#fff4db;text-shadow:1px 2px 3px #070d18;line-height:1.95}
kbd{font:inherit;font-weight:bold;color:#ffda60}
#title #help{font-size:clamp(10px,1vw,15px)!important;max-width:90vw;white-space:pre-wrap}
.go:hover,#contBtn:hover,.sbtn:hover,#zoomChoice:hover{filter:brightness(1.15);cursor:pointer}
#pause p{font-size:16px}
#touch{display:none!important}
@media(max-height:540px){.keys{display:none}#cover{margin-bottom:0}#title h1{font-size:13vh}}
@media(max-aspect-ratio:1/1){#cover{margin-left:5vw;width:90vw}.keys{left:5vw}#title #help{white-space:normal}}
</style>""")
replace('Math.round(Math.min(w, h) / 230)','Math.round(Math.min(w, h) / 285)')
replace("  const px=P.x-cx,py=P.y-cy;", "  const px=P.x-cx,py=P.y-cy;")
replace("  const w = innerWidth, h = innerHeight;", "  const w = innerWidth, h = innerHeight;")
replace('function toggleSound() { muted = !muted;',"""function toggleSound() { muted = !muted;""")
replace('</body>', '<!--\n'+(root/'LICENSE').read_text().replace('--','- -')+'\n-->\n</body>')
src=re.sub(r'<meta name="claude:search".*?\n','',src)
(root/'Hotwire97-Mac.html').write_text(src)
