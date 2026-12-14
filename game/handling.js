// Arcade vehicle dynamics. Transient suspension and particles are never serialized.
function vehicleMass(c){
   if(c.municipal==='bus')return 4.5;
   if(c.municipal==='waste'||c.sub==='fire')return 3.5;
   if(c.sub==='amb')return 2.25;
   if(c.kind==='police')return 1.25;
   switch(c.body){
     case 'mini':return .75;
     case 'racer':case 'sports':return .95;
     case 'pickup':return 1.45;
     case 'van':return 1.8;
     default:return 1.1;
   }
 }
const handling=(()=>{
  let springs=new WeakMap(),debris=[],props=[],grid=new Map(),seed=97;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const key=(x,y)=>(x>>7)+128*(y>>7);
  function reset(){
    springs=new WeakMap();debris=[];props=[];grid.clear();seed=97;
    for(const [i,l] of lamps.entries()){
      delete l.dark;
      if(i%3===1)continue;
      const o={x:l.x,y:l.y,lamp:l};
      props.push(o);
      const k=key(o.x,o.y);
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(o);
      const x=l.x+(i%2?18:-18),y=l.y;
      if(i%4===0&&tileP(x,y)===T_SIDE&&!stores.some(s=>Math.hypot(s.x-x,s.y-y)<30)){
        const bin={x,y};props.push(bin);
        const j=key(x,y);
        if(!grid.has(j))grid.set(j,[]);
        grid.get(j).push(bin);
      }
    }
  }
  function state(c){
    if(!springs.has(c))springs.set(c,{pitch:0,roll:0,dp:0,dr:0,steer:0,emit:0,trail:null});
    return springs.get(c);
  }
  const brake=(s,f)=>Math.sign(s)*Math.max(0,Math.abs(s)-f);
  function drive(c,gas,steer,hb,dt){
    const p=state(c),wet=weather.wetness();
    const tall=c.body==='van'||c.body==='pickup'||c.sub==='fire'||c.sub==='amb';
    const sport=c.body==='sports'||c.body==='racer';
    const mass=vehicleMass(c),weight=clamp(Math.sqrt(mass),.85,1.65);
    const agility=clamp(1.12-.19*(mass-1)+(sport?.055:0),.68,1.22);
    const accel=c.acc*engine39(c)/clamp(Math.pow(mass,.22),.93,1.38);
    const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
    for(let i=0;i<steps;i++){
      const forward=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a),speed=Math.abs(forward);
      const motion=clamp(speed/15,0,1);
      const surface=1-wet*(.17+.08*motion);
      const response=steer*p.steer<=0||Math.abs(steer)<Math.abs(p.steer)?55:32/weight;
      p.steer+=(steer-p.steer)*(1-Math.exp(-h*response));
      const slide=hb?clamp((speed-16)/38,0,1):0;
      const turn=profiles[profile].turn*c.turn*p.steer*motion*agility*(1.12-.25*clamp(speed/145,0,1))*(forward<0?-1:1);
      c.a+=turn*h*(1+.34*slide);
      if(!steer&&!hb&&forward>27&&profile!==2&&!c.yaw){
        const offset=wrap(Math.round(c.a/(Math.PI/2))*Math.PI/2-c.a);
        if(Math.abs(offset)<(profile===0?.12:.055))c.a+=offset*(1-Math.exp(-h*7));
      }
      const dx=Math.cos(c.a),dy=Math.sin(c.a);
      let s=c.vx*dx+c.vy*dy,side=c.vy*dx-c.vx*dy;
      const before=s;
      if(INP.service&&c===P.car)s=brake(s,365*surface*h/weight);
      else if(hb)s=brake(s,(235-slide*129)*surface*h/weight);
      else if(Math.abs(gas)>.05){
        const reverse=gas<0;
        if(s*gas<0&&Math.abs(s)>4)s=brake(s,300*surface*Math.abs(gas)*h);
        else s+=accel*(reverse?.65:1)*gas*h*(1-.09*wet);
      }else s=brake(s,(c.soft?215:65)*h*(1-wet*.18));
      const ceiling=c.maxV*profiles[profile].cap;
      if(s>ceiling)s=before<=ceiling?ceiling:Math.max(ceiling,Math.min(s,before-180*h));
      s=clamp(s,-c.maxV*.4,c.maxV);
      // Transfer load to the front axle under braking and the outside wheels in a turn.
      const pitch=clamp((before-s)/Math.max(.001,245*h),-1,1)*weight;
      const roll=clamp(-turn*forward/225,-1,1)*weight;
      const stiffness=sport?215:tall?112:158;
      p.dp+=((pitch-p.pitch)*stiffness-16*p.dp)*h;
      p.dr+=((roll-p.roll)*stiffness-15*p.dr)*h;
      p.pitch+=p.dp*h;p.roll+=p.dr*h;
      const grip=(sport?13.5:tall?10.3:12.4)*(1-.13*Math.abs(p.roll)-.08*Math.abs(p.pitch));
      const lateral=slide?3.1+(1-slide)*5:grip*profiles[profile].grip*1.15;
      side*=Math.exp(-h*lateral*(1-.30*wet*motion));
      if(Math.abs(s)<3&&hb)side=brake(side,125*surface*h);
      c.vx=dx*s-dy*side;c.vy=dy*s+dx*side;c.lat=Math.abs(side);
    }
  }
  function pose(c){
    const p=springs.get(c);if(!p||c.drv!=='player')return;
    ctx.translate(.72*p.pitch,.88*p.roll);
    ctx.transform(1,-p.roll*.018,p.pitch*.021,1,0,0);
  }
  function emit(type,x,y,vx,vy,life){
    if(debris.length>=160)debris.shift();
    debris.push({type,x,y,vx,vy,life,max:life,angle:rnd()*6.28});
  }
  function impact(c,nx,ny,d){
    if(!nx&&!ny||c.kind==='wreck'||Math.hypot(c.x-P.x,c.y-P.y)>320)return;
    const p=state(c),dx=Math.cos(c.a),dy=Math.sin(c.a);
    const long=nx*dx+ny*dy;
    p.dp-=long*Math.min(11,d*.5);p.dr+=(nx*dy-ny*dx)*Math.min(11,d*.45);
    if(Math.abs(long)<.72||d<5)return;
    const old=c.panels?.[long<0?0:1]||0;
    if(old>=.28||old+d/(c.maxHp||100)<.28)return;
    const side=long<0?1:-1,x=c.x+dx*side*4,y=c.y+dy*side*4;
    for(let i=0;i<18;i++)emit('glass',x,y,c.vx*.22+rnd()*72-36,c.vy*.22+rnd()*72-36,.5+rnd()*.7);
    sample('glass',x,y,.42,280,1,.1);
  }
  function tires(c,dt,hb){
    const wet=weather.wetness(),speed=Math.hypot(c.vx,c.vy);
    const sliding=speed>29&&(hb||c.lat>21),spray=wet>.15&&speed>43;
    const p=state(c),dx=Math.cos(c.a),dy=Math.sin(c.a);
    if(!sliding)p.trail=null;
    if(!sliding&&!spray){p.emit=0;return}
    const x=c.x-dx*5,y=c.y-dy*5;
    p.emit-=dt;
    for(const s of [-1,1]){
      const u=x-s*dy*3,v=y+s*dx*3;
      if(p.emit<=0){
        const scale=spray?1.7:1;
        emit(spray?'spray':'smoke',u,v,-dx*9-s*dy*10*scale+rnd()*6-3,-dy*9+s*dx*10*scale+rnd()*6-3,spray?.38:.73);
      }
      if(sliding&&p.trail){
        const a=p.trail,xx=a.x-s*a.dy*3,yy=a.y+s*a.dx*3;
        const r=Math.hypot(xx-u,yy-v);
        if(r<12)decal(u,v,r+1,g=>{
          g.beginPath();g.moveTo(xx,yy);g.lineTo(u,v);g.lineWidth=1.35;
          g.strokeStyle=wet>.5?'#b4d7e32e':'#10131c99';g.stroke();
        });
      }
    }
    if(sliding)p.trail={x,y,dx,dy};
    if(p.emit<=0)p.emit=.048;
  }
  function collide(c){
    const speed=Math.hypot(c.vx,c.vy);
    if(speed<17||c.drv!=='player')return;
    const ca=Math.cos(c.a),sa=Math.sin(c.a);
    for(let i=(c.x-12)>>7;i<=(c.x+12)>>7;i++)for(let j=(c.y-12)>>7;j<=(c.y+12)>>7;j++){
      const list=grid.get(i+128*j);if(!list)continue;
      for(const o of list){
        if(o.fall)continue;
        const dx=o.x-c.x,dy=o.y-c.y;
        if(Math.hypot(dx*ca+dy*sa-clamp(dx*ca+dy*sa,-5,5),dy*ca-dx*sa)>5.5)continue;
        o.fall={time:G.time,a:Math.atan2(c.vy,c.vx)};
        if(o.lamp)o.lamp.dark=true;
        const f=o.lamp?.88:.965;
        c.vx*=f;c.vy*=f;state(c).dp+=4;
        for(let n=0;n<9;n++)emit(o.lamp?'spark':'paper',o.x,o.y,(rnd()-.5)*53+c.vx*.22,(rnd()-.5)*53+c.vy*.22,.44+rnd()*.56);
        collisionSound(o.x,o.y,Math.min(85,speed*.62),'prop');
      }
    }
  }
  function tick(dt){
    for(let i=debris.length-1;i>=0;i--){
      const p=debris[i];p.life-=dt;
      if(p.life<=0){debris.splice(i,1);continue}
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      const k=Math.exp(-dt*2);p.vx*=k;p.vy*=k;
    }
    for(const o of props)if(o.fall&&G.time-o.fall.time>45&&Math.hypot(P.x-o.x,P.y-o.y)>430){
      o.fall=null;if(o.lamp)o.lamp.dark=false;
    }
  }
  function street(cx,cy,inV){
    for(const o of props){
      if(!inV(o.x,o.y,24))continue;
      ctx.save();ctx.translate(o.x-cx,o.y-cy);
      const t=o.fall?clamp((G.time-o.fall.time)/.42,0,1):0;
      if(o.lamp){
        ctx.rotate(o.fall?o.fall.a:-.8);
        const l=4+12*Math.sin(t*1.571);
        fr(ctx,0,-.8,l,1.7,'#182032');fr(ctx,0,-.52,l,.7,'#a4a9af');
        fr(ctx,l-1,-1.3,3,2.6,'#30384a');fr(ctx,l,-1,1.5,2,o.fall?'#555765':'#ffe6a9');
      }else{
        if(o.fall){ctx.rotate(o.fall.a);ctx.translate(14*(2*t-t*t),0);ctx.rotate(4*t)}
        fr(ctx,-1.5,-1.5,4.7,5,'#12162c66');fr(ctx,-2,-2.4,4,4.8,'#143c36');
        fr(ctx,-1.7,-2,3.4,3.6,'#489070');fr(ctx,-1.4,-1.5,2.8,1,'#152c2c');
      }
      ctx.restore();
    }
  }
  function effects(cx,cy){
    ctx.save();
    for(const p of debris){
      const f=1-p.life/p.max,x=p.x-cx,y=p.y-cy;
      ctx.globalAlpha=1-f;
      if(p.type==='smoke'||p.type==='spray'){
        const spray=p.type==='spray';
        ctx.globalAlpha*=spray?.47:.36;
        circ(ctx,x,y-f*3,.9+f*(spray?2.3:4.7),spray?'#b6e1ff':'#ddd8ce');
      }else{
        const h=7*Math.abs(Math.sin(f*6.28))*(1-f);
        ctx.save();ctx.translate(x,y-h);ctx.rotate(p.angle+f*10);
        fr(ctx,-1,-.38,2,p.type==='paper'?1.5:.76,p.type==='spark'?'#ffbf4c':p.type==='paper'?'#f8dfba':'#c3eeff');
        ctx.restore();
      }
    }
    ctx.restore();
  }
  return {reset,state,drive,tires,impact,collide,pose,tick,street,effects};
})();
