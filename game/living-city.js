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
      if(distance(spot,P)<45||distance(spot,P)>380||tileP(curb.x,curb.y)!==T_SIDE)continue;
      if(work&&distance(work.spot,spot)<95||jobs.some(j=>distance(j.spot,spot)<90))continue;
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
  function dispute(a,b){
    if(G.time<disputeClock||distance(a,P)>155)return;
    if([a,b].some(c=>!active(c)||c.kind!=='civ'||c.sub||routes.has(c)))return;
    disputeClock=G.time+14;
    a.complaint='HEY!';b.complaint='MY CAR!';
    a.disputeUntil=G.time+1.6;b.disputeUntil=G.time+2.4;
    count('disputes');
  }
  function drive(c,dt){
    if(c.disputeUntil>G.time&&active(c)){c.vx=c.vy=0;return true}
    const r=routes.get(c);
    if(!r||c.drv!=='ai'||c.burn>0||c.kind==='wreck')return false;
    const {l,goal,speed}=r,left=goal-along(l,c);
    if(Math.abs(across(l,c))>10||left< -10){release(c);return false}
    const stop=cars.some(o=>o!==c&&Math.abs(across(l,o))<9&&along(l,o)>along(l,c)&&along(l,o)-along(l,c)<18);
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
    hornClock-=dt;nextJob-=dt;workClock-=dt;
    visit(dt);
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
    if(work)steer(work.l,work.t,27);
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
    if(c.waiting<2.8||hornClock>0)return;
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
    const w=ctx.measureText(label).width+5;
    fr(ctx,x-w/2,y-5,w,8,'#101825e8');fr(ctx,x-w/2,y+2,w,1,color);
    ctx.fillStyle=color;ctx.fillText(label,x,y+.5);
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
    ctx.save();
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
  return {reset,tick,drive,avoid,stops,dispute,horn,road,overlay,incident,customer,traffic,stats,
    held:p=>actors.has(p)&&valid(p),onCall:c=>routes.has(c)&&!c.sirenOff};
}
const city=createLivingCity();
