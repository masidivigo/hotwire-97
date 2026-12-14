const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert');
let time=0,frames=[],timers=[],els={},saved={},stage;
function el(tag='div'){
 const o=tag==='canvas'?createCanvas(480,240):{};
 return Object.assign(o,{style:{setProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(k,f){this[k]=f},getBoundingClientRect(){return {width:480,height:240,left:0,top:0}},appendChild(x){this.append(x)},append(x){this.lastChild=x;this.children.push(x);if(x.id)els[x.id]=x},replaceChildren(){this.children=[]},setAttribute(){},click(){this.onclick()},querySelector(){return el()},querySelectorAll(){return []},focus(){}})
}
global.window=global;Object.assign(global,{innerWidth:840,innerHeight:390,devicePixelRatio:1,performance:{now:()=>time},matchMedia:()=>({matches:true}),location:{search:''},addEventListener(){},setTimeout:f=>timers.push(f),requestAnimationFrame:f=>frames.push(f),localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v,removeItem:k=>delete saved[k]},document:{body:el(),documentElement:el(),getElementById:k=>k==='gig'?els.options.lastChild:els[k]??=el(['sky','game','mini','bigmap','atlasView','map'].includes(k)?'canvas':'div'),querySelectorAll:()=>[],addEventListener(){},createElement:t=>{let e=el(t);if(t==='div')Object.defineProperty(e,'innerHTML',{set(v){if(v.startsWith('<canvas'))stage=this.firstChild=el('canvas')}});return e}}})
let src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
require('vm').runInThisContext(src.replace('window.__sfx =','window.test={jumps36,drawCar,ctx,only(c){cars=c;peds=[]},atlas35,CLASS,models,stores,listOffers,damageCar,tr,switchLanguage,arcade,hud,addMoney,endRun,endMission,city,patrol,carVsCar,updateCar,updatePed,vehicleMass,clips,AUDIO_BANK,collision(a,b){const old=cars;cars=[a,b];carVsCar();cars=old},night,setPause,press(){actP=true},underworld,drawBigMap,home,leaveStore,drawInterior,shopKey,mkCar,trial,navigation,pads,readInput,input:()=>INP,releaseControls,stories,encore,render,update,updateMission,previewTurn,instruments,stickDrive,handling,updateWanted,collisionSound,setAudio(a){AC=a;MASTER=a.createGain()}};window.__sfx ='));
timers.forEach(f=>f());__G.startGame(false);console.log(__G.G.state);test.update(.016);frames=[];
const {G,P}=__G,{jumps36:J,ctx}=test;
const dt=1/60;
function jump(r,speed,offset=0){
 const c=P.car=test.mkCar(r.x-r.v*offset,r.y+r.u*offset,r.d*Math.PI/2,'civ','player')
 test.only([c]);P.x=c.x;P.y=c.y;
 c.vx=speed*r.u;c.vy=speed*r.v;J.launch(c,dt);
 if(speed<65){assert(!c.flight36);return}
 assert(c.flight36);let high=0;
 for(let i=0;i<100&&c.flight36;i++){
   test.updateCar(c,dt);high=Math.max(high,c.flight36.z);
   if(i===22){
     const other=test.mkCar(c.x+1,c.y,0,'civ',null);let x=c.x,y=c.y;
     test.carVsCar();assert.equal(c.x,x);assert.equal(c.y,y);test.only([c]);
     J.draw(c.x-100,c.y-65,()=>true);test.drawCar(c,c.x-100,c.y-65)
   }
   P.x=c.x;P.y=c.y;test.carVsCar();J.land()
 }
 console.log(r.id,speed,high,J.count(),test.arcade.data.score)
 assert(!c.flight36);assert(high>7)
}
for(const r of J.sites){
 jump(r,55);
 const speed=(Math.sqrt(.51*.51+.012*r.target)-.51)/.006;
 jump(r,speed);assert.equal(J.count(),r.id+1)
}
let save=__G.loadSave();assert.equal(save.arcade.jumps.mask,31);
__G.startGame(true);assert.equal(J.count(),5)
Object.assign(els.atlasView,{clientWidth:840,clientHeight:336,setPointerCapture(){}})
els.mini.click();els.ramp36.click();assert.equal(G.state,'play');assert(test.navigation.pin.manual)
console.log('STUNTS PASS')
