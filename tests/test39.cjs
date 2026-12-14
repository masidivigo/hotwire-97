const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert');
let time=0,frames=[],timers=[],els={},saved={},stage;
function el(tag='div'){
 const o=tag==='canvas'?createCanvas(480,240):{};
 return Object.assign(o,{style:{setProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(k,f){this[k]=f},getBoundingClientRect(){return {width:480,height:240,left:0,top:0}},appendChild(x){this.append(x)},append(x){this.lastChild=x;this.children.push(x);if(x.id)els[x.id]=x},replaceChildren(){this.children=[]},setAttribute(){},click(){this.onclick()},querySelector(){return el()},querySelectorAll(){return []},focus(){}})
}
global.window=global;Object.assign(global,{innerWidth:840,innerHeight:390,devicePixelRatio:1,performance:{now:()=>time},matchMedia:()=>({matches:true}),location:{search:''},addEventListener(){},setTimeout:f=>timers.push(f),requestAnimationFrame:f=>frames.push(f),localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v,removeItem:k=>delete saved[k]},document:{body:el(),documentElement:el(),getElementById:k=>k==='gig'?els.options.lastChild:els[k]??=el(['sky','game','mini','bigmap','atlasView','map'].includes(k)?'canvas':'div'),querySelectorAll:()=>[],addEventListener(){},createElement:t=>{let e=el(t);if(t==='div')Object.defineProperty(e,'innerHTML',{set(v){if(v.startsWith('<canvas'))stage=this.firstChild=el('canvas')}});return e}}})
let src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
require('vm').runInThisContext(src.replace('window.__sfx =','window.test={CLASS,models,stores,listOffers,damageCar,tr,switchLanguage,arcade,hud,addMoney,endRun,endMission,city,patrol,carVsCar,updateCar,updatePed,vehicleMass,clips,AUDIO_BANK,collision(a,b){const old=cars;cars=[a,b];carVsCar();cars=old},night,setPause,press(){actP=true},underworld,drawBigMap,home,leaveStore,drawInterior,shopKey,mkCar,trial,navigation,pads,readInput,input:()=>INP,releaseControls,stories,encore,render,update,updateMission,previewTurn,instruments,stickDrive,handling,updateWanted,collisionSound,setAudio(a){AC=a;MASTER=a.createGain()}};window.__sfx ='));
timers.forEach(f=>f());__G.startGame(false);console.log(__G.G.state);test.update(.016);test.render(.016);frames=[];
const {P,G}=__G,{CLASS,damageCar,mkCar,models,listOffers,stores}=test;
const factor=4;
const car=(body,hp)=>Object.assign(mkCar(P.x,P.y,0,'civ','player'),{body,hp,maxHp:hp,hitCd:0,sub:null,vx:0,vy:0});
for(const [body,hp] of [...Object.entries(CLASS).map(([k,v])=>[k,v.hp]),['car',100],...models.map(v=>[v[2],v[6]])]){
 const c=P.car=car(body,hp);
 for(let i=1;i<=factor*4;i++){damageCar(c,hp/4,-1,0);assert.equal(c.hp,hp*(1-i/(4*factor)));assert.equal(!!c.burn,i===factor*4)}
}
const a=P.car=car('car',100),b=car('car',100);b.drv='ai';b.x+=17;a.vx=135;
test.collision(a,b);assert.equal(a.hp,100-30/factor);assert.equal(b.hp,a.hp);console.log('collision',a.hp,b.hp,a.vx,b.vx);
for(const [i,o] of listOffers(stores[0]).entries())assert(o.detail.includes(String(models[i][6]*factor).replace(/\B(?=(\d{3})+(?!\d))/g,',')));
let sav=__G.loadSave();sav.car=a;sav.car.hp=50;localStorage.setItem('hotwire97save',JSON.stringify(sav));__G.startGame(true);assert.equal(P.car.hp,50);damageCar(P.car,20);assert.equal(P.car.hp,50-20/factor);__G.writeSave();__G.startGame(true);assert.equal(P.car.hp,50-20/factor);
console.log('PASS',factor);
