// Street jobs reuse the mission slot and store plain coordinates for save/resume.
const shifts=(()=>{
  const roles={
    taxi:{name:'TAXI',color:'#ffcb35',fee:450,delay:1},
    amb:{name:'EMS',color:'#57efc3',fee:700,delay:2},
    fire:{name:'FIRE CREW',color:'#ff8754',fee:800,delay:4}
  };
  const role=c=>c?.kind==='civ'?(c.taxi?'taxi':roles[c.sub]?c.sub:null):null;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let stops=[],record;
  function reset(save){
    record={taxi:0,amb:0,fire:0,...save?.shifts};
    stops=city.stops();
    // Give each parked vehicle a separate curb. Never overwrite a saved car.
    const occupied=cars.filter(c=>c===P.car||c.model!=null||save&&dist(c,P)<26);
    for(const [kind,x,y] of [['taxi',95,18],['amb',50,-155],['fire',14,160]]){
      const pin={x:SPAWN.x+x,y:SPAWN.y+y};
      const s=stops.filter(s=>dist(s,pin)<85&&!occupied.some(c=>dist(c,s)<30))
        .sort((a,b)=>dist(a,pin)-dist(b,pin))[0];
      if(!s||role(P.car)===kind)continue;
      cars=cars.filter(c=>dist(c,s)>22);
      const c=mkCar(s.sx,s.sy,s.a,'civ',null);
      Object.assign(c,{taxi:kind==='taxi',sub:kind==='taxi'?null:kind,body:'car',
        col:kind==='taxi'?'#ffbf20':kind==='amb'?'#f0f3ea':'#db3930',maxV:kind==='fire'?112:142,
        maxHp:120,hp:120,acc:145,vmul:1,stand:true});
      occupied.push(c);
    }
  }
  function select(origin,min,max,first){
    const choices=stops.filter(s=>{
      const d=dist(s,origin);
      return d>=min&&d<=max&&!cars.some(c=>dist(c,s)<21);
    });
    if(!choices.length)return null;
    choices.sort((a,b)=>dist(a,origin)-dist(b,origin));
    if(first){
      const ahead=choices.find(s=>s.a===origin.a&&dist(s,origin)<200&&
        (s.x-origin.x)*Math.cos(s.a)+(s.y-origin.y)*Math.sin(s.a)>70);
      if(ahead)return ahead;
    }
    return pick(choices.slice(0,first?4:24));
  }
  function start(){
    const kind=role(P.car);
    if(!kind||G.state!=='play'||interior||G.mission)return;
    const a=select(P.car,75,kind==='fire'?950:550,kind!=='fire');
    const b=a&&kind!=='fire'?select(a,330,1150,false):null;
    if(!a||kind!=='fire'&&!b){toast('No calls nearby. Try another block.');return}
    const distance=dist(P.car,a)+(b?dist(a,b):0);
    const reward=roles[kind].fee+Math.round(distance/10)*5;
    G.mission={type:'shift',kind,...a,next:b,time:35+distance/16,reward,hold:0,hp:P.car.hp};
    writeSave();toastT=0;$('toast').classList.remove('on');
  }
  function tick(m,dt){
    const c=P.car;
    if(role(c)!==m.kind||c.burn>0)return endMission(false,'OFF DUTY');
    if(m.time<=0)return endMission(false,'CALL EXPIRED');
    const parked=dist(c,m)<24&&Math.hypot(c.vx,c.vy)<5;
    m.hold=parked?m.hold+dt:0;
    if(m.hold<duration(m))return;
    if(m.next){
      Object.assign(m,m.next,{next:null,hold:0,loaded:true});
      sfx.door();toast(m.kind==='amb'?'Patient aboard · Clinic':'Passenger aboard · '+boroughs[areaAt(m.x,m.y)].name);
      writeSave();return;
    }
    if(m.kind!=='fire'){
      const p=newPed(m.sx,m.sy);p.col=m.kind==='amb'?'#daf4af':'#ffc4df';
      sfx.door();
    }
    const tip=c.hp>=m.hp?150:0;
    const n=++record[m.kind],local=stories.shift(m),pay=m.reward+local+tip+(n%3===0?300:0);
    G.mission=null;G.boothCd=5;
    addMoney(pay,undefined,undefined,true);arcade.award(pay,"SHIFT",true);
    toast(roles[m.kind].name+' #'+n+'  +$'+fmt(pay)+(local?' · REP +$'+local:'')+(n%3===0?' · Shift bonus':tip?' · Clean run':''),3000);
    writeSave();
  }
  const duration=m=>m.loaded?1:roles[m.kind].delay;
  function label(m){
    const instruction=m.kind==='fire'?'Put out fire':m.kind==='amb'?(m.loaded?'Clinic':'Collect patient'):(m.loaded?'Drop off':'Pick up');
    const hint=m.hold?'STOPPED '+Math.min(100,Math.floor(m.hold/duration(m)*100))+'%':dist(P.car||P,m)<24?'BRAKE':instruction;
    return '<b>'+roles[m.kind].name+'</b> · $'+fmt(m.reward)+' · '+Math.ceil(m.time)+'s<br>'+hint+' · '+boroughs[areaAt(m.x,m.y)].name;
  }
  function draw(cx,cy){
    const m=G.mission;
    if(m?.type!=='shift')return;
    const color=roles[m.kind].color,x=m.x-cx,y=m.y-cy,u=m.sx-cx,v=m.sy-cy;
    ctx.save();drawArrow(m.x,m.y,cx,cy,color);
    ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.stroke();
    ctx.fillStyle=color+'28';ctx.fill();
    if(m.hold){
      ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();
      ctx.arc(x,y,21,-Math.PI/2,Math.PI*2*m.hold/duration(m)-Math.PI/2);ctx.stroke();
    }
    if(m.kind==='fire'){
      fr(ctx,u-4,v-3,8,7,'#363742');
      for(let i=0;i<12;i++){
        const f=(i*.31+G.time*1.6)%1;
        circ(ctx,u+Math.sin(i*17)*3,v-10*f,4*(1-f)*(1-m.hold/4),i%2?'#ff7335':'#ffd65e');
      }
      if(m.hold&&P.car){
        ctx.strokeStyle='#a1eaff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(P.car.x-cx,P.car.y-cy);
        ctx.quadraticCurveTo(x,y-14,u,v);ctx.stroke();
        for(let i=0;i<6;i++)circ(ctx,u+Math.sin(G.time*13+i)*4,v+Math.cos(i)*3,1,'#e2ffff');
      }
    }else if(m.kind==='amb'&&m.loaded){
      fr(ctx,u-5,v-5,10,10,'#166756');
      fr(ctx,u-1.3,v-4,2.6,8,'#edffff');fr(ctx,u-4,v-1.3,8,2.6,'#edffff');
    }else if(!m.loaded){
      person({x:m.sx,y:m.sy,a:m.a-Math.PI/2,skin:'#db9875',hair:'#332849',col:m.kind==='amb'?'#daf4af':'#ffc4df',anim:0},cx,cy,false);
    }
    ctx.font='bold 6px sans-serif';ctx.textAlign='center';
    const name=m.kind==='fire'?'FIRE':m.kind==='amb'?(m.loaded?'CLINIC':'EMS'):(m.loaded?'STOP':'TAXI!');
    fr(ctx,u-14,v-18,28,9,'#101525');ctx.fillStyle=color;ctx.fillText(tr(name),u,v-11);
    ctx.restore();
  }
  return {reset,start,role,tick,label,draw,get record(){return record}};
})();
