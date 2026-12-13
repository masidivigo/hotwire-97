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
  K[k]=true;
  if(k==='KeyE'||enter)actP=true;
  if(k==='KeyQ')cycleWeapon();
  audio();
});
""")
replace('TOCCA PER INIZIARE','INVIO  ·  INIZIA PARTITA')
replace('ALPHA 08 · CITY LIGHTS','MAC  /  ALPHA 08')
replace('Tocca la mappa per riprendere','P o Invio per riprendere')
replace('Tocca per continuare a giocare.','Premi Invio per continuare.')
replace('Tocca per ricominciare','Premi Invio per ricominciare')
replace('WASD · Muoviti     E · Entra o esci     P · Mappa     M · Audio','F  Schermo intero     /     M  Audio     /     N  Nuova partita')
replace('Avvicinati a un’auto e premi E','Premi E per salire sulla rossa')
replace('CONTINUA · $','INVIO · CONTINUA · $')
replace('<p id="help"></p>',"""<div class="keys">
<div><kbd>WASD</kbd> o <kbd>↑ ↓ ← →</kbd>  Guida e movimento</div>
<div><kbd>E</kbd> Entra / esci &nbsp; <kbd>Spazio</kbd> Freno a mano</div>
<div><kbd>P</kbd> Pausa e mappa &nbsp; <kbd>V</kbd> Visuale</div>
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
