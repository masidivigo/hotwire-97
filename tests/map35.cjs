const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert');
let time=0,frames=[],timers=[],els={},saved={},stage;
function el(tag='div'){
 const o=tag==='canvas'?createCanvas(480,240):{};
 return Object.assign(o,{style:{setProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(k,f){this[k]=f},getBoundingClientRect(){return {width:480,height:240,left:0,top:0}},appendChild(x){this.append(x)},append(x){this.lastChild=x;this.children.push(x);if(x.id)els[x.id]=x},replaceChildren(){this.children=[]},setAttribute(){},click(){this.onclick()},querySelector(){return el()},querySelectorAll(){return []},focus(){}})
}
global.window=global;Object.assign(global,{innerWidth:840,innerHeight:390,devicePixelRatio:1,performance:{now:()=>time},matchMedia:()=>({matches:true}),location:{search:''},addEventListener(){},setTimeout:f=>timers.push(f),requestAnimationFrame:f=>frames.push(f),localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v,removeItem:k=>delete saved[k]},document:{body:el(),documentElement:el(),getElementById:k=>k==='gig'?els.options.lastChild:els[k]??=el(['sky','game','mini','bigmap','atlasView','map'].includes(k)?'canvas':'div'),querySelectorAll:()=>[],addEventListener(){},createElement:t=>{let e=el(t);if(t==='div')Object.defineProperty(e,'innerHTML',{set(v){if(v.startsWith('<canvas'))stage=this.firstChild=el('canvas')}});return e}}})
let src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
require('vm').runInThisContext(src.replace('window.__sfx =','window.test={atlas35,CLASS,models,stores,listOffers,damageCar,tr,switchLanguage,arcade,hud,addMoney,endRun,endMission,city,patrol,carVsCar,updateCar,updatePed,vehicleMass,clips,AUDIO_BANK,collision(a,b){const old=cars;cars=[a,b];carVsCar();cars=old},night,setPause,press(){actP=true},underworld,drawBigMap,home,leaveStore,drawInterior,shopKey,mkCar,trial,navigation,pads,readInput,input:()=>INP,releaseControls,stories,encore,render,update,updateMission,previewTurn,instruments,stickDrive,handling,updateWanted,collisionSound,setAudio(a){AC=a;MASTER=a.createGain()}};window.__sfx ='));
timers.forEach(f=>f());__G.startGame(false);console.log(__G.G.state);test.update(.016);frames=[];
const c=els.atlasView;Object.assign(c,{clientWidth:840,clientHeight:336,setPointerCapture(){}})
const ev=(pointerId,clientX,clientY=160)=>({pointerId,clientX,clientY,preventDefault(){}})
const level=()=>els.atlasLevel.textContent;
els.mini.click();assert.equal(__G.G.state,'pause');assert.equal(level(),'3×')
fs.writeFileSync('maptest.png',c.toBuffer('image/png'));
els.atlasAll.click();assert.equal(level(),'1×');
els.atlasHome.click();assert.equal(level(),'3×')
c.onpointerdown(ev(1,320));c.onpointerdown(ev(2,520));c.onpointermove(ev(2,720));assert.equal(level(),'6×')
c.onpointerup(ev(2,720));let last=c.toBuffer('image/png');c.onpointermove(ev(1,490));assert.notDeepEqual(c.toBuffer('image/png'),last);c.onpointerup(ev(1,490));
for(let i=0;i<10;i++)els.atlasMore.click();assert.equal(level(),'12×')
c.wheel({...ev(1,320),deltaY:150});assert.notEqual(level(),'12×')
els.atlasClose.click();assert.equal(__G.G.state,'play');assert(els.atlas35.hidden);
els.mini.click();hotBack();assert.equal(__G.G.state,'play');
test.setPause(true);assert.equal(els.pause.style.display,'flex');test.setPause(false);
console.log('MAP OK');
