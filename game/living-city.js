// Living City owns only transient street activity. Never serialize actor references.
function createLivingCity(){
  const stats={},jobs=[],visits=[],routes=new Map(),actors=new Set();
  let disputeClock=0,lanes=[],nextJob,visitorClock,hornClock,sequence,work,workClock;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const count=key=>stats[key]=(stats[key]||0)+1;
  const active=c=>c&&c.drv==='ai'&&c.kind!=='wreck'&&c.burn<=0&&cars.includes(c);
  const hour=()=> (8+G.time/15)%24;
  function traffic(){
    const h=hour();
    return h<6||h>=23?24:(h>=7&&h<10)||(h>=16&&h<19)?58:h>=20?34:44;
  }
  function reset(){
    stop39=dark39=null;delay39=10;sequence39=0;cargo=null;cargoDelay=4;lastLoad=-1;rescueDelay=0;shouts.clear();debris28.length=0;
    jobs.length=visits.length=0;routes.clear();actors.clear();
    for(const k of Object.keys(stats))delete stats[k];
    nextJob=1.2;visitorClock=2;sequence=0;work=null;workClock=15;hornClock=disputeClock=0;
    lanes=[];
    // Build curb lanes once from the connected road network, excluding bridges.
    for(const [i,j,d] of DEDGES){
      const dx=DX[d],dy=DY[d],w=2*(dx?lh[j]:lv[i]);
      const len=Math.hypot(cxs[i+dx]-cxs[i],cys[j+dy]-cys[j]);
      const start=2*(dx?lv[i]:lh[j])+12,end=len-2*(dx?lv[i+dx]:lh[j+dy])-18;
      if(end-start<155||w<20)continue;
      const l={x:cxs[i]-dy*(w-6),y:cys[j]+dx*(w-6),dx,dy,d,w,start,end};
      for(let t=start+40;t<end;t+=48){
        const p=point(l,t,11);
        if(tileP(p.x,p.y)===T_SIDE){lanes.push(l);break}
      }
    }
    network();
  }
  // Paired stops on unobstructed curb lanes. Timetables are local to the loaded neighbourhood.
  const lines=[],runs=[],walkers=[],crossings=[];
  let busClock,wasteClock,crossClock;
  function network(){
    lines.length=runs.length=walkers.length=crossings.length=0;
    busClock=.8;wasteClock=6;crossClock=1;
    for(const l of lanes){
      const sites=[];
      for(let t=l.start+36;t<l.end-19;t+=12){
        if([-14,-7,0,7,14].every(u=>{
          const p=point(l,t+u,12),q=point(l,t+u);
          return tileP(p.x,p.y)===T_SIDE&&tileP(q.x,q.y)===T_ROAD
        }))sites.push(t)
      }
      const a=sites[0],b=sites[sites.length-1];
      if(!(b-a>=86))continue;
      const start=point(l,a,12),end=point(l,b,12);
      if(lines.some(r=>distance(r.start,start)<125||distance(r.end,start)<95))continue;
      lines.push({l,a,b,start,end,no:lines.length+1})
    }
    for(const [i,j,d] of DEDGES){
      const dx=DX[d],dy=DY[d],w=2*(dx?lh[j]:lv[i]),t=2*(dx?lv[i]:lh[j])+10;
      const x=cxs[i]+dx*t,y=cys[j]+dy*t;
      const from={x:x-dy*(w+6),y:y+dx*(w+6)},to={x:x+dy*(w+6),y:y-dx*(w+6)};
      if(tileP(from.x,from.y)===T_SIDE&&tileP(to.x,to.y)===T_SIDE)crossings.push({i,j,d,x,y,from,to,w})
    }
    stats.lines=lines.length
  }
  function nearestStop(){
    let result=null,best=Infinity;
    for(const r of lines){
      const d=distance(P,r.start);
      if(d<best){result=r;best=d}
    }
    return result?.start
  }
  function dispatch(bus){
    const candidates=lines.filter(r=>distance(P,r.start)<(bus?340:410)&&
      !runs.some(k=>k.r===r||distance(k.r.start,r.start)<75)&&
      !(work&&work.l===r.l)&&!jobs.some(j=>j.l===r.l));
    candidates.sort((a,b)=>distance(a.start,P)-distance(b.start,P));
    for(const r of candidates){
      const {l,a,b}=r,t=bus?a:a+Math.min(50,(b-a)*.4);
      if(cars.some(c=>!c.drv&&Math.abs(across(l,c))<10&&along(l,c)>t-40&&along(l,c)<(bus?b:t)+22))continue;
      const car=carAt(l,Math.max(l.start,t-108),'civ',26);
      if(!car)continue;
      Object.assign(car,{body:'van',municipal:bus?'bus':'waste',maxV:92,acc:88,hp:145,maxHp:145,col:bus?'#28b7b3':'#e89735'});
      const people=[];
      if(bus)for(let k=0;k<(traffic()>45?3:2);k++){
        const p=actor(point(l,t+7-k*6,11),pick(SHIRT));p.a=l.d*Math.PI/2-Math.PI/2;people.push(p)
      }
      runs.push({r,t,bus,car,people,riders:[],phase:'approach',time:0});
      send(car,l,t,32);count(bus?'busRuns':'wasteRuns');return true
    }
    return false
  }
  function detach(run){
    const {car,r,people,worker}=run;
    for(const p of people)free(p);
    free(worker);
    if(run.riders.length&&distance(car,P)<530){
      const u=along(r.l,car);
      for(const dt of [-8,0,8,-16,16,-24,24]){
        const side=point(r.l,u+dt,12);
        if(tileP(side.x,side.y)!==T_SIDE||distance(side,car)<8)continue;
        const p=run.riders.shift();Object.assign(p,side);p.a=car.a;peds.push(p);count('earlyExits');
        if(!run.riders.length)break
      }
    }
    release(car);car.doors=false;
    runs.splice(runs.indexOf(run),1)
  }
  function service(dt){
    busClock-=dt;wasteClock-=dt;
    if(busClock<=0&&!runs.some(r=>r.bus))busClock=dispatch(true)?(traffic()>45?19:traffic()<30?44:28):2;
    if(wasteClock<=0&&!runs.some(r=>!r.bus))wasteClock=dispatch(false)?(hour()<10?26:53):3;
    for(const k of [...runs]){
      const {car:c,r,bus,people,riders,t}=k,{l,b}=r;
      k.time+=dt;
      if(!active(c)||!routes.has(c)||distance(c,P)>535||k.time>19){detach(k);continue}
      const phase=s=>{k.phase=s;k.time=0;k.wait=0};
      if(k.phase==='ride'&&!arrived(c)){
        k.wait=Math.hypot(c.vx,c.vy)<1?(k.wait||0)+dt:0;
        if(k.wait>5){detach(k);continue}
      }
      if(k.phase==='approach'&&arrived(c)){
        c.doors=true;
        if(bus)phase('board');
        else{k.worker=actor(point(l,t-7,6),'#ff9532');phase('collect')}
      }else if(k.phase==='board'){
        const p=people[0];
        if(!p){c.doors=false;phase('ride');send(c,l,b,39)}
        else if(!valid(p)){free(p);people.shift()}
        else if(k.time>.4&&walk(p,point(l,t+7,4.7),dt,13)){
          free(p,true);riders.push(people.shift());count('busBoarded');k.time=0
        }
      }else if(k.phase==='ride'&&arrived(c)){c.doors=true;phase('exit')}
      else if(k.phase==='exit'){
        if(!people.length&&riders.length&&k.time>.45){
          const p=riders.shift();Object.assign(p,point(l,b-6,5));actors.add(p);peds.push(p);people.push(p)
        }
        const p=people[0];
        if(p&&(!valid(p)||walk(p,point(l,b-8,12),dt,14))){
          p.a=c.a;free(people.shift());k.time=0;count('busAlighted')
        }
        if(!people.length&&!riders.length)detach(k)
      }else if(k.phase==='collect'){
        if(!valid(k.worker)){detach(k);continue}
        if(walk(k.worker,point(l,t-8,12),dt,9))phase('load')
      }else if(k.phase==='load'){
        if(!valid(k.worker)){detach(k);continue}
        if(k.time>1&&walk(k.worker,point(l,t-8,5),dt,9)){
          free(k.worker,true);count('collections');detach(k)
        }
      }
    }
  }
  function crossing(dt){
    crossClock-=dt;
    if(crossClock<=0&&walkers.length<4){
      crossClock=2.7;
      const near=crossings.filter(s=>distance(s,P)<235&&!walkers.some(w=>w.s===s));
      if(near.length){
        near.sort((a,b)=>distance(a,P)-distance(b,P));
        const s=near[0],flip=Math.random()<.5,p=actor(flip?s.to:s.from,pick(SHIRT)),dest=flip?s.from:s.to;
        p.a=Math.atan2(dest.y-p.y,dest.x-p.x);
        walkers.push({s,p,dest,time:0,go:false})
      }
    }
    for(const w of [...walkers]){
      const {s,p,dest}=w;w.time+=dt;
      if(!valid(p)||distance(P,p)>400||w.time>20){free(p);walkers.splice(walkers.indexOf(w),1);continue}
      if(!w.go&&w.time>.6&&(!hasLights(s.i,s.j)||lightAt(s.i,s.j,s.d)==='red')){
        w.go=!cars.some(c=>distance(c,s)<s.w+15+Math.hypot(c.vx,c.vy)*.38);
      }
      if(w.go&&walk(p,dest,dt,22)){
        p.a=s.d*Math.PI/2;free(p);walkers.splice(walkers.indexOf(w),1);count('crossings')
      }
    }
  }
  function yieldToWalker(c){
    if(c.kind!=='civ'||c.sub)return false;
    for(const w of walkers){
      if(!w.go)continue;
      const {s}=w,dx=s.x-c.x,dy=s.y-c.y,forward=dx*Math.cos(c.a)+dy*Math.sin(c.a);
      if((s.d&1)===(c.dir&1)&&forward>6&&forward<39&&Math.abs(dy*Math.cos(c.a)-dx*Math.sin(c.a))<s.w+4)return true
    }
    return false
  }
  function transitArt(cx,cy,inV){
    ctx.save();
    for(const r of lines){
      for(const s of [r.start,r.end]){
        if(!inV(s.x,s.y,28))continue;
        ctx.save();ctx.translate(s.x-cx,s.y-cy);ctx.rotate(r.l.d*Math.PI/2);
        fr(ctx,-14,2,26,4,'#10263499');fr(ctx,-13,1,24,3,'#127b83');fr(ctx,-12,1,22,.8,'#94fff0');
        fr(ctx,-13,-3,1,5,'#183842');fr(ctx,10,-3,1,5,'#183842');
        for(let i=-14;i<16;i+=6)fr(ctx,i,-8,4,.85,'#ffde74');
        ctx.restore();
        const x=s.x-cx,y=s.y-cy;
        fr(ctx,x-1,y-9,1,9,'#354658');fr(ctx,x-5,y-13,10,7,'#10243b');
        fr(ctx,x-4,y-12,8,5,'#56e4d4');fr(ctx,x-3,y-11,6,2,'#174057');
        if(s===r.start&&distance(s,P)<70)marker({x:s.x,y:s.y-6},cx,cy,'BUS '+r.no,'#80ffe8')
      }
    }
    for(const k of runs){
      const {car:c,r,t}=k;
      if(!k.bus){
        const f=k.phase==='load'?clamp(k.time-.6,0,1):0,p=point(r.l,t-9,13-7*f);
        fr(ctx,p.x-cx-2,p.y-cy-2-3*f,4,5,'#294135');fr(ctx,p.x-cx-2.5,p.y-cy-3-3*f,5,1.3,'#95d454')
      }
      if(!inV(c.x,c.y,22))continue;
      ctx.save();ctx.translate(c.x-cx,c.y-cy);ctx.rotate(c.a);
      if(c.doors&&k.bus)fr(ctx,k.phase==='exit'?-8:5,4,4,2,'#ffcc57');
      if(!k.bus&&Math.sin(G.time*10)>.1)halo(3,0,8,'#ffac34',.8);
      ctx.restore()
    }
    ctx.restore()
  }
  function point(l,t,side=0){return {x:l.x+l.dx*t-l.dy*side,y:l.y+l.dy*t+l.dx*side}}
  function along(l,p){return (p.x-l.x)*l.dx+(p.y-l.y)*l.dy}
  function across(l,p){return (p.y-l.y)*l.dx-(p.x-l.x)*l.dy}
  function site(kind,target){
    let best=null,score=Infinity;
    for(const l of lanes){
      const p=target||P;
      if(Math.abs(across(l,p))>(target?32:300))continue;
      const raw=along(l,p),taxi=kind==='taxi',siteWork=kind==='works';
      const min=l.start+(siteWork?38:94),max=l.end-(taxi?82:siteWork?40:18);
      if(max<min||raw<min-320||raw>max+320)continue;
      const t=clamp(raw+(target?0:taxi?108:82),min,max);
      const spot=point(l,t),curb=point(l,t,11);
      if(target&&distance(spot,target)>34)continue;
      if(distance(spot,P)<(kind==='response'?0:45)||distance(spot,P)>380||tileP(curb.x,curb.y)!==T_SIDE)continue;
      if(runs.some(k=>k.r.l===l)||work&&distance(work.spot,spot)<95||jobs.some(j=>distance(j.spot,spot)<90))continue;
      let drop;
      if(taxi){
        drop=[190,155,120,100,80].map(d=>t+d).find(u=>{
          const exit=point(l,u,11);
          return u<=l.end&&tileP(exit.x,exit.y)===T_SIDE;
        });
        if(!drop)continue;
      }
      if(!target&&cars.some(c=>distance(c,spot)<19))continue;
      if(!target&&!siteWork){
        const spawn=point(l,taxi?Math.max(l.start,t-178):t-65);
        if(distance(spawn,P)<22||cars.some(c=>distance(c,spawn)<20))continue;
      }
      const value=distance(spot,p)+(target?0:Math.random()*40+Math.max(0,Math.abs(spot.y-p.y)-65)*1.6);
      if(value<score){score=value;best={kind,l,t,spot,curb,drop}}
    }
    return best;
  }
  function carAt(l,t,sub,speed){
    const p=point(l,t);
    if(tileP(p.x,p.y)!==T_ROAD||distance(p,P)<22||cars.some(c=>distance(c,p)<20))return null;
    const c=mkCar(p.x,p.y,l.d*Math.PI/2,'civ','ai');
    Object.assign(c,{body:'car',taxi:sub==='taxi',sub:['amb','fire'].includes(sub)?sub:null,
      maxV:135,vmul:1,acc:145,hp:100,maxHp:100,dir:l.d,node:nodeAhead(c,l.d),
      vx:l.dx*speed,vy:l.dy*speed,col:sub==='taxi'?'#ffbf20':sub==='fire'?'#db3930':sub==='amb'?'#f0f3ea':'#768dab'});
    return c;
  }
  function send(c,l,goal,speed){
    routes.set(c,{l,goal,speed});
  }
  function release(c){
    if(c&&routes.delete(c)&&active(c)){reacquire(c);c.sirenOff=true}
  }
  function arrived(c){return routes.get(c)?.parked}
  // Short-lived street scenes. None of the cast goes into saved vehicles.
  let cargo=null, cargoDelay=5, lastLoad=-1, rescueDelay=0, crashID=0;
  const debris28=[],shouts=new Map(),events=new WeakMap();
  function say(p,line,seconds=2){
    shouts.set(p,{line,left:seconds});
  }
  function spill(c,n){
    const dx=Math.cos(c.a),dy=Math.sin(c.a);
    const pos={x:c.x-dx*10,y:c.y-dy*10};
    count('loads');
    for(let i=0;i<16;i++){
      const u=rnd(-38,6),v=rnd(-29,29);
      debris28.push({...pos,n,vx:dx*u-dy*v,vy:dy*u+dx*v,z:3,vz:rnd(12,37),life:rnd(4,7),r:rnd(0,6)});
    }
    const a=point(cargo.l,along(cargo.l,c)-4,11);
    if(tileP(a.x,a.y)===T_SIDE){
      cargo.driver=actor(a,'#ffd267');cargo.driver.a=c.a-Math.PI/2;
      say(cargo.driver,['MY ORANGES!','THE LAUNDRY!','FRESH FISH!'][n],3);
    }
    witnesses(pos,true)
  }
  function witnesses(p,funny){
    let seen=0;
    for(const a of peds){
      if(a.dead||actors.has(a)||a.role||a.stagger||a.panic>0||distance(a,p)>76||tileP(a.x,a.y)!==T_SIDE)continue;
      if(distance(a,p)<23&&!funny){
        a.panic=1.8;a.a=Math.atan2(a.y-p.y,a.x-p.x);
      }else{
        a.idle=1.4+Math.random();a.turnT=a.idle;
        a.a=Math.atan2(p.y-a.y,p.x-a.x);
        if(!seen)say(a,pick(funny?['FREE STUFF?','NICE ONE!','NOT AGAIN!']:['WHOA!','I SAW THAT!','CALL A CAB!']));
      }
      if(++seen>=4)break;
    }
  }
  function beginCargo(){
    if(G.mission||stars()||P.car&&Math.hypot(P.car.vx,P.car.vy)>24)return false;
    const choices=[];
    for(const l of lanes){
      if(jobs.some(j=>j.l===l)||runs.some(r=>r.r.l===l)||work?.l===l)continue;
      const t=clamp(along(l,P)+76,l.start+88,l.end-12);
      if(t>l.end-12)continue;
      const p=point(l,t),a=point(l,t-86),b=point(l,t,11);
      if(distance(p,P)<42||distance(p,P)>195||distance(a,P)<48||tileP(b.x,b.y)!==T_SIDE)continue;
      if(cars.some(c=>Math.abs(across(l,c))<10&&Math.abs(along(l,c)-t+43)<61))continue;
      choices.push({l,t,rank:Math.abs(p.x-P.x)+1.85*Math.abs(p.y-P.y)+rnd(0,24)})
    }
    const best=choices.sort((a,b)=>a.rank-b.rank)[0];if(!best)return false;
    const {l,t}=best,c=carAt(l,t-86,'civ',46);if(!c)return false;
    lastLoad=(lastLoad+1+Math.floor(Math.random()*2))%3;
    Object.assign(c,{body:'van',col:['#ff8336','#9edff9','#4bbcb4'][lastLoad],hp:125,maxHp:125,maxV:105,acc:100});
    cargo={l,c,t,left:5,stopped:false};send(c,l,t,46);return true
  }
  function chaosStep(dt){
    rescueDelay-=dt;cargoDelay-=dt;
    for(const [p,s] of shouts)if((s.left-=dt)<=0||p.dead||p===P.car)shouts.delete(p);
    for(let i=debris28.length-1;i>=0;i--){
      const a=debris28[i];if((a.life-=dt)<=0){debris28.splice(i,1);continue}
      const x=a.x+a.vx*dt,y=a.y+a.vy*dt;
      if(solidT(tileP(x,y))){a.vx*=-.4;a.vy*=-.4}else{a.x=x;a.y=y}
      a.vz-=86*dt;a.z+=a.vz*dt;
      if(a.z<0){a.z=0;a.vz*=-.39;a.vx*=.81;a.vy*=.81}
      a.r+=a.vx*.12*dt
    }
    if(!cargo){
      if(cargoDelay<=0&&!beginCargo())cargoDelay=2;
      return
    }
    const {c,l,driver}=cargo;cargo.left-=dt;
    if(!active(c)||!routes.has(c)||distance(c,P)>390||cargo.left<=0){
      if(driver)free(driver);release(c);cargo=null;cargoDelay=rnd(28,48);return
    }
    if(!cargo.stopped&&(arrived(c)||c.hp<125)){
      cargo.stopped=true;cargo.left=4.8;send(c,l,along(l,c),0);spill(c,lastLoad)
    }else if(driver&&valid(driver)&&cargo.left<3)walk(driver,point(l,along(l,c)-12,10),dt,9)
  }
  function chaosDraw(cx,cy,inV){
    for(const a of debris28){
      if(!inV(a.x,a.y,12))continue;
      ctx.save();ctx.translate(a.x-cx,a.y-cy);ctx.globalAlpha=Math.min(1,a.life*2);
      circ(ctx,1,1,1.8,'#0c102955');ctx.translate(0,-a.z);ctx.rotate(a.r);
      if(!a.n){circ(ctx,0,0,1.65,'#bf4821');circ(ctx,-.3,-.4,1.25,'#ffb32a');fr(ctx,0,-2,1.6,.9,'#94c050')}
      else if(a.n===1){fr(ctx,-2,-1.6,4,3.2,'#efffff');fr(ctx,-1,-1.6,1,3.2,'#738cfa')}
      else{fr(ctx,-2,-1,4,2,'#9bede8');fr(ctx,-3,-1.6,1,3.2,'#45748b');fr(ctx,1,-1,1,1,'#163044')}
      ctx.restore()
    }
    for(const [p,s] of shouts)if(inV(p.x,p.y,25))marker(p,cx,cy,s.line,'#ffdb91');
    for(const c of cars){
      const e=events.get(c);
      if(!e||!active(c)||e.until<G.time||!inV(c.x,c.y,20))continue;
      if(Math.sin(G.time*13)>0)for(const d of [-1,1]){
        const x=c.x-cx-7*Math.cos(c.a)-d*3*Math.sin(c.a),y=c.y-cy-7*Math.sin(c.a)+d*3*Math.cos(c.a);
        halo(x,y,7,'#ffae22',.85);circ(ctx,x,y,1,'#ffdf67')
      }
    }
  }
  function pileup(a,b,imp){
    if(distance(P,a)>270)return;
    const prior=[events.get(a),events.get(b)].find(e=>e&&e.until>G.time);
    if(!prior&&imp<39)return;
    const e=prior||{id:++crashID,until:G.time+3.8,group:new Set()};
    const before=e.group.size;
    for(const c of [a,b]){
      e.group.add(c);events.set(c,e);
      if(c.drv==='ai'&&c.kind==='civ'&&!c.sub&&!routes.has(c)&&!c.municipal){
        const mood=motorists.profile(c);c.disputeUntil=Math.max(c.disputeUntil||0,G.time+clamp(imp/42*mood.shock,.85,3.8));
        c.complaint=italian?mood.it:mood.en;
      }
    }
    if(e.group.size===before)return;
    if(!before){count('crashes');witnesses(a,false)}
    if(before<3&&e.group.size>=3){count('chains');b.complaint="PILE-UP!";say(b,'PILE-UP!',2.3)}
    if((imp>=78||e.group.size>=3)&&rescueDelay<=0&&jobs.length<2){
      const location=site('response',a);
      if(location){
        location.kind=imp>112?'fire':'amb';location.real=true;location.struck=a;
        location.person=actor(location.curb,'#f1cb94');location.person.a=location.l.d*Math.PI/2-Math.PI/2;
        stage(location,'call');jobs.push(location);count('calls');rescueDelay=16
      }
    }
  }
  function drive(c,dt){
    if(stop39?.c===c&&active(c)){c.vx=c.vy=0;return true}
    if(c.disputeUntil>G.time&&active(c)&&!routes.has(c)){
      if(Math.hypot(c.vx,c.vy)<3){c.vx=c.vy=0;return true}
      return false
    }
    const r=routes.get(c);
    if(!r||c.drv!=='ai'||c.burn>0||c.kind==='wreck')return false;
    const {l,goal,speed}=r,left=goal-along(l,c);
    if(Math.abs(across(l,c))>10||left< -10){release(c);return false}
    const stop=yieldToWalker(c)||cars.some(o=>o!==c&&Math.abs(across(l,o))<9&&along(l,o)>along(l,c)&&along(l,o)-along(l,c)<18);
    const v=stop?0:Math.min(speed,Math.max(0,left)*3,Math.hypot(c.vx,c.vy)+dt*105);
    const slide=clamp(-across(l,c)*2,-6,6);
    c.vx=l.dx*v-l.dy*slide;c.vy=l.dy*v+l.dx*slide;
    c.a=l.d*Math.PI/2;c.x+=dt*c.vx;c.y+=dt*c.vy;
    r.parked=left<1.6;
    if(r.parked){c.vx=c.vy=0;c.sirenOff=true}
    return true;
  }
  function actor(p,col){
    const a=newPed(p.x,p.y);a.col=col;actors.add(a);return a;
  }
  function walk(a,dest,dt,speed=17){
    const d=distance(a,dest);
    if(d<1)return true;
    const step=Math.min(d,dt*speed);
    a.a=Math.atan2(dest.y-a.y,dest.x-a.x);
    const x=a.x+step*Math.cos(a.a),y=a.y+step*Math.sin(a.a);
    if(solidT(tileP(x,y)))return false;
    a.x=x;a.y=y;a.anim+=step*.42;
    return d<=step+1;
  }
  function free(a,hide=false){
    if(!a)return;
    actors.delete(a);
    const idx=peds.indexOf(a);
    if(hide&&idx>=0&&!a.dead)peds.splice(idx,1);
  }
  const valid=a=>a&&!a.dead&&!a.stagger&&a.panic<=0&&peds.includes(a);
  function stage(j,phase){j.phase=phase;j.time=0}
  function start(kind,target=null){
    if(jobs.length>=2)return false;
    const j=site(kind,target);
    if(!j)return false;
    const {l,t,curb}=j;
    if(kind==='works'){
      work=j;work.left=26;work.worker=actor(point(l,t,10),'#ff921f');count('roadworks');return true;
    }
    if(kind==='taxi'){
      j.unit=carAt(l,Math.max(l.start,t-178),'taxi',42);
      if(!j.unit)return false;
      send(j.unit,l,t,46);
      j.person=actor(curb,'#f9b9ce');j.person.a=l.d*Math.PI/2-Math.PI/2;
      stage(j,'hail');
    }else if(target){
      j.target=target;stage(j,'call');
    }else{
      j.car=carAt(l,t-65,'civ',37);
      if(!j.car)return false;
      send(j.car,l,t,39);stage(j,'approach');
    }
    jobs.push(j);count(kind);return true;
  }
  function finish(j){
    if(j.person)j.person.down=false;
    release(j.unit);release(j.car);
    free(j.person);free(j.worker);
    if(j.rider&&j.unit){
      const c=j.unit,side=point(j.l,along(j.l,c),10);
      if(!solidT(tileP(side.x,side.y))&&distance(side,c)<30){j.rider.x=side.x;j.rider.y=side.y;peds.push(j.rider)}
    }
    jobs.splice(jobs.indexOf(j),1);
  }
  function taxi(j,dt){
    const {l,t,unit:c,person:a}=j;
    if(!active(c)||!routes.has(c)||a&&!valid(a))return finish(j);
    if(j.phase==='hail'&&arrived(c))stage(j,'board');
    if(j.phase==='board'&&walk(a,point(l,t,4),dt,10)){
      free(a,true);j.rider=a;j.person=null;
      stage(j,'ride');count('boarded');
      send(c,l,j.drop,39);
    }else if(j.phase==='ride'&&arrived(c)){
      const rider=j.rider,out=point(l,along(l,c),5);
      if(tileP(point(l,along(l,c),11).x,point(l,along(l,c),11).y)!==T_SIDE)return finish(j);
      rider.x=out.x;rider.y=out.y;peds.push(rider);actors.add(rider);
      j.person=rider;j.rider=null;stage(j,'alight');
    }else if(j.phase==='alight'&&walk(a,point(l,along(l,c),12),dt,10)){
      count('dropped');a.a=c.a;finish(j);
    }
  }
  function emergency(j,dt){
    const {l,t,kind,unit,car,spot}=j,fire=kind==='fire';
    if(car&&(!active(car)||!routes.has(car)))return finish(j);
    if(j.person&&(!peds.includes(j.person)||j.person.dead))return finish(j);
    if(j.target&&(!j.target.dead||!peds.includes(j.target)))return finish(j);
    if(j.phase==='approach'&&arrived(car)){
      sparks(car.x,car.y,7);sfx.crash(car.x,car.y);
      car.hp=46;
      j.person=actor(point(l,t+5,9),'#daf4af');
      j.person.a=car.a+Math.PI/2;
      if(!fire)j.person.down=true;
      stage(j,'call');
    }
    if(j.real&&j.struck&&distance(j.struck,spot)<24&&j.phase!=='return'&&Math.random()<dt*5)smoke(j.struck.x,j.struck.y);
    if(j.phase==='call'&&j.time>1){
      j.unit=carAt(l,Math.max(l.start,t-195),kind,56);
      if(!j.unit)return;
      send(j.unit,l,t-25,63);stage(j,'dispatch');return;
    }
    if(unit&&(!active(unit)||!routes.has(unit)))return finish(j);
    if(j.phase==='dispatch'&&arrived(unit)){
      j.worker=actor(point(l,t-22,7),fire?'#ffb933':'#ecfff7');stage(j,'respond');
    }
    if(j.worker&&!valid(j.worker))return finish(j);
    if(j.phase==='respond'){
      const dest=j.target||j.person;
      const goal=fire?point(l,t-13,8):{x:dest.x-l.dx*4,y:dest.y-l.dy*4};
      if(walk(j.worker,goal,dt)){stage(j,'assist');j.worker.a=l.d*Math.PI/2}
    }else if(j.phase==='assist'&&j.time>3.8){
      if(j.person)j.person.down=false;
      if(j.target){j.target.dead=false;j.target.panic=1.2;j.target.rt=0}
      if(car)car.hp=75;
      count(fire?'extinguished':'treated');stage(j,'return');
    }else if(j.phase==='return'&&walk(j.worker,point(l,t-25,5),dt)){
      free(j.worker,true);finish(j);
    }
  }
  function visit(dt){
    visitorClock-=dt;
    if(visitorClock<=0){
      visitorClock=5+Math.random()*6;
      const s=pick(stores);
      if(shopHours(s)&&distance(s,P)<410&&!visits.some(v=>v.s===s)){
        const dest={x:s.x,y:s.y-7},from={x:s.x+23,y:s.y+1};
        if(!solidT(tileP(from.x,from.y)))visits.push({s,dest,from,a:actor(from,pick(SHIRT)),time:0});
      }
    }
    for(const v of [...visits]){
      v.time+=dt;
      if(v.time>20||distance(v.s,P)>600||!v.inside&&!valid(v.a)){
        free(v.a);visits.splice(visits.indexOf(v),1);continue;
      }
      if(v.inside){
        if(v.time>5){
          peds.push(v.a);actors.add(v.a);v.inside=false;v.leaving=true;
          v.from.x-=44;count('exits');
        }
      }else if(walk(v.a,v.leaving?v.from:v.dest,dt,13)){
        if(v.leaving){free(v.a);visits.splice(visits.indexOf(v),1)}
        else{free(v.a,true);v.inside=true;v.time=0;count('entries')}
      }
    }
  }
  function tick(dt){
    event39(dt);hornClock-=dt;nextJob-=dt;workClock-=dt;
    visit(dt);service(dt);crossing(dt);chaosStep(dt);
    if(nextJob<=0){
      const pattern=['taxi','amb','taxi','fire','taxi','amb','fire'];
      if(start(pattern[sequence%pattern.length])){sequence++;nextJob=13+Math.random()*9}
      else nextJob=2;
    }
    if(work){
      work.left-=dt;
      if(work.left<=0||distance(work.spot,P)>580||!valid(work.worker)){
        free(work.worker);work=null;workClock=34+Math.random()*33;
      }else{
        const u=Math.sin(work.left*.8)*11;walk(work.worker,point(work.l,work.t+u,10),dt,10);
      }
    }else if(workClock<=0&&!start('works'))workClock=6;
    for(const j of [...jobs]){
      j.time+=dt;
      if(distance(j.spot,P)>510||j.time>13){
        if(j.person)j.person.down=false;
        finish(j);continue;
      }
      if(j.kind==='taxi')taxi(j,dt);
      else emergency(j,dt);
    }
  }
  // Only one new temporary incident at a time. Never store scene references on cars.
  let stop39=null,dark39=null,delay39=10,sequence39=0;
  function fault39(i,j){return dark39&&dark39.i===i&&dark39.j===j}
  function event39(dt){
    if(stop39){
      const e=stop39,{c,l,t,person}=e;
      e.left-=dt;
      if(e.left<=0||!active(c)||distance(c,P)>490||distance(c,e.spot)>12||!valid(person)){
        free(person);stop39=null;delay39=rnd(15,26);return
      }
      walk(person,point(l,t+5+3*Math.sin(e.left*1.6),10),dt,9);
      if(Math.random()<dt*6)smoke(c.x+l.dx*6,c.y+l.dy*6);
      return;
    }
    if(dark39){
      if((dark39.left-=dt)<=0||distance(P,dark39)>590){dark39=null;delay39=rnd(16,28)}
      return
    }
    if((delay39-=dt)>0||stars()||G.mission?.type==='trial')return;
    delay39=4;
    if(sequence39++%2===0){
      const e=site('works');if(!e||distance(e.spot,P)<65)return;
      if(jumps36.sites.some(r=>distance(r,e.spot)<160))return;
      const c=carAt(e.l,e.t,'stall',0);if(!c)return;
      const person=actor(e.curb,'#f8af46');say(person,italian?'IN PANNE!':'BROKEN DOWN!',3);
      stop39={...e,c,person,left:rnd(10,16)};
    }else{
      let best=355;
      for(const [i,j] of NODELIST){
        if(!hasLights(i,j))continue;
        const x=cxs[i],y=cys[j],d=Math.hypot(P.x-x,P.y-y);
        if(d>68&&d<best){dark39={x,y,i,j,left:17};best=d}
      }
    }
  }
  function incidentArt39(cx,cy,inV){
    if(stop39&&inV(stop39.c.x,stop39.c.y,24)){
      const c=stop39.c;ctx.save();ctx.translate(c.x-cx,c.y-cy);ctx.rotate(c.a);
      fr(ctx,3,-3.6,3.8,7.2,'#242333');fr(ctx,3,-3.6,1.25,7.2,c.col);
      if(Math.floor(G.time*3)%2)for(const x of [-7,6])for(const y of [-3,3])circ(ctx,x,y,1.35,'#ffb233');
      ctx.restore();
    }
    if(dark39&&inV(dark39.x,dark39.y,10)){
      const x=dark39.x-cx,y=dark39.y-cy;
      ctx.save();ctx.translate(x,y);ctx.rotate(.7854);fr(ctx,-5,-5,10,10,'#161829');fr(ctx,-4,-4,8,8,'#ffc549');ctx.restore();
      fr(ctx,x-.7,y-3,1.4,3.6,'#17192a');fr(ctx,x-.7,y+1.5,1.4,1.4,'#17192a')
    }
  }

  function incident(p){
    if(distance(p,P)<360&&!jobs.some(j=>j.kind==='amb'))start('amb',p);
  }
  function avoid(c,aim){
    if(c.kind!=='civ'||c.sub)return 0;
    let offset=0;
    // Taper the approach and return to the original lane after a roadside obstruction.
    const steer=(l,t,span)=>{
      if(c.dir!==l.d||Math.abs(across(l,c))>l.w)return;
      const gap=t-along(l,c);
      const amount=clamp(Math.min((gap+span+18)/20,(span+70-gap)/40),0,1);
      offset=Math.max(offset,amount);
    };
    if(cargo?.stopped)steer(cargo.l,cargo.t,27);
    if(work)steer(work.l,work.t,27);if(stop39)steer(stop39.l,stop39.t,24);
    for(const k of runs)if(k.car.doors)steer(k.r.l,along(k.r.l,k.car),24);
    for(const j of jobs)steer(j.l,j.t,42);
    if(offset){
      const shift=((c.dir%2?lv[c.node.ix]:lh[c.node.jy])-3)*offset;
      aim[0]+=DY[c.dir]*shift;aim[1]-=DX[c.dir]*shift;
    }
    return offset;
  }
  function horn(c,wait,dt){
    if(!wait||c.kind!=='civ'||c.sub||distance(c,P)>165){c.waiting=0;return}
    c.waiting=(c.waiting||0)+dt;
    if(c.waiting<(motorists.profile(c)?.horn??2.8)||hornClock>0)return;
    c.waiting=-5;hornClock=5+Math.random()*5;
    count('horns');c.honkUntil=G.time+.48;
    if(!ok()||!mix.city)return;
    const [gain,pan]=spat(c.x,c.y,220),now=AC.currentTime;
    const out=bus(.001,pan,.06);
    out.gain.linearRampToValueAtTime(.022*gain*mix.city/100,now+.03);
    out.gain.setTargetAtTime(.0001,now+.18,.027);
    for(const hz of [330,415]){
      const source=AC.createOscillator();source.type='triangle';source.frequency.value=hz;
      source.connect(out);source.start();source.stop(now+.36);
    }
  }
  function marker(p,cx,cy,label,color){
    const x=p.x-cx,y=p.y-cy-14;
    ctx.font='bold 5px sans-serif';ctx.textAlign='center';
    const w=ctx.measureText(tr(label)).width+5;
    fr(ctx,x-w/2,y-5,w,8,'#101825e8');fr(ctx,x-w/2,y+2,w,1,color);
    ctx.fillStyle=color;ctx.fillText(tr(label),x,y+.5);
  }
  function road(cx,cy){
    if(!work)return;
    const {l,spot}=work;
    ctx.save();ctx.translate(spot.x-cx,spot.y-cy);ctx.rotate(l.d*Math.PI/2);
    fr(ctx,-21,-5,42,10,'#252432');
    for(let i=0;i<6;i++)fr(ctx,-19+i*7,-3,4,6,i%2?'#615554':'#443e41');
    for(let i=-24;i<=24;i+=8){
      const y=Math.abs(i)===24?-2:-6;
      fr(ctx,i-1.6,y-1.6,3.8,3.8,'#191a26');
      circ(ctx,i,y,1.8,'#ff7329');circ(ctx,i,y,.9,'#ffefcc');
    }
    for(const x of [-27,26]){
      fr(ctx,x,-5,3,10,'#ff9b24');
      for(let j=-5;j<4;j+=4)fr(ctx,x,j,3,2,'#fff9e0');
      if(Math.sin(G.time*6)>0)halo(x,0,9,'#ff9f36',.92);
    }
    ctx.restore();
  }
  function overlay(cx,cy,inV){
    transitArt(cx,cy,inV);ctx.save();chaosDraw(cx,cy,inV);incidentArt39(cx,cy,inV);
    for(const j of jobs){
      if(j.kind==='taxi'){
        if(j.phase==='hail')marker(j.person,cx,cy,'TAXI!','#ffdc5d');
        if(j.phase==='board'||j.phase==='alight'){
          const {x,y,a}=j.unit;
          ctx.save();ctx.translate(x-cx,y-cy);ctx.rotate(a);
          ctx.rotate(-.5);fr(ctx,-5,4,6,1.4,'#ffbe27');ctx.restore();
        }
        continue;
      }
      if(j.phase==='approach')continue;
      if(j.car){
        const x=j.car.x-cx,y=j.car.y-cy;
        if(j.kind==='fire'&&j.phase!=='return'){
          const size=j.phase==='assist'?Math.max(0,1-j.time/3.8):1;
          halo(x,y,21,'#ff7220',size*.84);
          for(let n=0;n<11;n++){
            const phase=(G.time*1.6+n*.283)%1;
            circ(ctx,x+Math.sin(n*12+phase)*4,y-phase*10,size*(1-phase)*4,n%2?'#ff6430':'#ffe161');
            circ(ctx,x+phase*12,y-8-phase*15,size*phase*4,'#54516480');
          }
          if(j.phase==='assist'){
            const a=j.worker;
            ctx.beginPath();ctx.moveTo(a.x-cx,a.y-cy);ctx.quadraticCurveTo(x-3,y-10,x,y);
            ctx.strokeStyle='#c2edffdc';ctx.lineWidth=1.45;ctx.stroke();
            for(let i=0;i<6;i++)circ(ctx,x+4*Math.sin(G.time*13+i),y+3*Math.cos(G.time*8+i),1,'#e5faffcc');
          }
        }
        if(Math.sin(G.time*8)>0){
          for(let d of [-1,1])circ(ctx,x-j.l.dx*6-d*j.l.dy*3,y-j.l.dy*6+d*j.l.dx*3,1.4,'#ffad45');
        }
      }
      if(j.real&&j.kind==='fire'&&j.phase==='assist'){
        const x=j.spot.x-cx,y=j.spot.y-cy;
        ctx.beginPath();ctx.moveTo(j.worker.x-cx,j.worker.y-cy);ctx.quadraticCurveTo(x,y-14,x,y);ctx.strokeStyle='#ace5f6';ctx.lineWidth=1.3;ctx.stroke();
        for(let i=0;i<6;i++)circ(ctx,x+5*Math.sin(i+G.time*9),y+3*Math.cos(i+G.time*10),.9,'#cefaff');
      }
      if(j.real&&j.kind==='fire'&&j.worker)marker(j.worker,cx,cy,'FIRE CREW','#ff9855');
      if(j.kind==='amb'&&j.phase==='assist')marker(j.worker,cx,cy,'+  EMS','#62f4c2');
    }
    for(const c of cars){
      if(!inV(c.x,c.y,24))continue;
      if(c.disputeUntil>G.time&&active(c))marker(c,cx,cy,c.complaint,'#ffc399');
      else if(c.honkUntil>G.time)marker(c,cx,cy,'BEEP','#ffdb94');
      if(c.taxi&&c.kind!=='wreck'&&c.drv==='ai'){
        ctx.save();ctx.translate(c.x-cx,c.y-cy);ctx.rotate(c.a);
        fr(ctx,-1.7,-2.4,3.4,4.8,'#171422');fr(ctx,-1,-1.9,2,3.8,'#fff39f');ctx.restore();
      }
    }
    ctx.restore();
  }
  function customer(s){
    return visits.find(v=>v.s===s&&v.inside)?.a;
  }
  function stops(){
    const result=[];
    for(const l of lanes){
      for(let t=l.start+26;t<l.end-16;t+=72){
        const p=point(l,t),curb=point(l,t,11);
        if(tileP(p.x,p.y)===T_ROAD&&tileP(curb.x,curb.y)===T_SIDE)
          result.push({...p,sx:curb.x,sy:curb.y,a:l.d*Math.PI/2});
      }
    }
    return result;
  }
  return {fault39,pileup,nearestStop,yieldToWalker,lines,runs,walkers,reset,tick,drive,avoid,stops,horn,road,overlay,incident,customer,traffic,stats,
    held:p=>actors.has(p)&&valid(p),onCall:c=>routes.has(c)&&!c.sirenOff};
}
const city=createLivingCity();
