const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert');
let time=0,frames=[],timers=[],els={},saved={},stage;
function el(tag='div'){
 const o=tag==='canvas'?createCanvas(480,240):{};
 return Object.assign(o,{style:{setProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(k,f){this[k]=f},getBoundingClientRect(){return {width:480,height:240,left:0,top:0}},appendChild(x){this.append(x)},append(x){this.lastChild=x;this.children.push(x);if(x.id)els[x.id]=x},replaceChildren(){this.children=[]},setAttribute(){},click(){this.onclick()},querySelector(){return el()},querySelectorAll(){return []},focus(){}})
}
global.window=global;Object.assign(global,{innerWidth:840,innerHeight:390,devicePixelRatio:1,performance:{now:()=>time},matchMedia:()=>({matches:true}),location:{search:''},addEventListener(){},setTimeout:f=>timers.push(f),requestAnimationFrame:f=>frames.push(f),localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v,removeItem:k=>delete saved[k]},document:{body:el(),documentElement:el(),getElementById:k=>k==='gig'?els.options.lastChild:els[k]??=el(['sky','game','mini','bigmap','atlasView','map'].includes(k)?'canvas':'div'),querySelectorAll:()=>[],addEventListener(){},createElement:t=>{let e=el(t);if(t==='div')Object.defineProperty(e,'innerHTML',{set(v){if(v.startsWith('<canvas'))stage=this.firstChild=el('canvas')}});return e}}})
let src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
require('vm').runInThisContext(src.replace('return {fault39,pileup','return {event39,get stalled(){return stop39},get fault(){return dark39},fault39,pileup').replace('return {door:main','return {drive,door:main').replace('window.__sfx =','window.test={writeSave,rare39,engine39,updateGarage,tryEnter,get cars(){return cars},jumps36,drawCar,ctx,only(c){cars=c;peds=[]},atlas35,CLASS,models,stores,listOffers,damageCar,tr,switchLanguage,arcade,hud,addMoney,endRun,endMission,city,patrol,carVsCar,updateCar,updatePed,vehicleMass,clips,AUDIO_BANK,collision(a,b){const old=cars;cars=[a,b];carVsCar();cars=old},night,setPause,press(){actP=true},underworld,drawBigMap,home,leaveStore,drawInterior,shopKey,mkCar,trial,navigation,pads,readInput,input:()=>INP,releaseControls,stories,encore,render,update,updateMission,previewTurn,instruments,stickDrive,handling,updateWanted,collisionSound,setAudio(a){AC=a;MASTER=a.createGain()}};window.__sfx ='));
timers.forEach(f=>f());__G.startGame(false);console.log(__G.G.state);test.update(.016);frames=[];
const {rare39:R,home:H,city,engine39:E}=test,{P,G}=__G;
for(let i=0;i<4;i++){const c=R.locate(i);assert(c);console.log(i,c.x,c.y)}
Object.assign(els.atlasView,{clientWidth:840,clientHeight:336,setPointerCapture(){}})
els.mini.click();els.rare39.click();assert(test.navigation.pin.manual);
let st=false,signal=false;
for(let i=0;i<150;i++){
 G.time+=.5;city.event39(.5)
 if(city.stalled)st=true
 if(city.fault)signal=true
}
console.log("events",st,signal);assert(st&&signal)
const c=R.locate(0);P.x=c.x;P.y=c.y;test.tryEnter();assert.equal(P.car,c);
test.damageCar(c,c.maxHp*2.8,0,-1);
console.log('damage',c.hp,c.panels,E(c));assert(E(c)<1&&E(c)>.8);test.drawCar(c,0,0);
P.x=c.x=H.door.x+37;P.y=c.y=H.door.y+12;G.heat=0;G.mission=null;
assert(H.park());assert.equal(R.count(),1);assert.deepEqual(H.slots[0].panels,c.panels);test.drawInterior();
test.writeSave();const parkedSave=__G.loadSave();const earned=test.arcade.data.score;H.drive(0);assert(P.car.rare===0);assert(!R.collect(P.car));assert.equal(earned,test.arcade.data.score);
G.spray={car:P.car,g:{},t:.01};test.updateGarage(.02);assert(!P.car.panels);assert.equal(E(P.car),1);
console.log('repair ok')
test.writeSave();__G.startGame(true);assert.equal(R.count(),1);assert.equal(__G.P.car?.rare,0);assert.equal(test.cars.filter(c=>c.rare===0).length,1);console.log('drive reload ok')
localStorage.setItem('hotwire97save',JSON.stringify(parkedSave));__G.startGame(true);assert.equal(H.slots[0].rare,0);assert.deepEqual(H.slots[0].panels,c.panels);assert(!R.locate(0));assert.equal(test.cars.filter(c=>c.rare!=null).length,3);console.log('reload ok')
