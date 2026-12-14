// Only assigned patrols pursue. Keep the current assignment until a much
// closer unit is available, so cars do not swap roles at every intersection.
const patrol=(()=>{
  let team=new Set();
  const limit=level=>[0,1,2,3,4][level];
  const unit=c=>c.kind==='police'&&c.drv==='ai';
  const active=c=>unit(c)&&team.has(c)&&stars()>0;
  const distance=c=>Math.hypot(c.x-P.x,c.y-P.y);
  function assign(){
    const n=limit(stars());
    if(!n){team.clear();return}
    const aim=G.trace||P;
    const score=c=>Math.hypot(c.x-aim.x,c.y-aim.y)-(team.has(c)?45:0);
    team=new Set(cars.filter(unit).sort((a,b)=>score(a)-score(b)).slice(0,n));
  }
  function follow(c,direct,dist){
    const level=stars();
    const cruise=[0,67,81,106,119][level];
    if(!direct)return cruise;
    const target=P.car?Math.hypot(P.car.vx,P.car.vy):0;
    const cap=[0,80,96,124,138][level];
    // Aim for a controlled stop beside the player. Reserve space to brake.
    const gap=Math.max(0,dist-(P.car?15:12));
    const safe=Math.sqrt(gap*310);
    let speed=Math.min(cap,target+gap*1.35,safe);
    if(!P.car)speed=Math.min(speed,65);
    const v=Math.hypot(c.vx,c.vy);
    if(v>speed+5){
      const scale=(speed+5)/v;
      c.vx*=scale;c.vy*=scale;
    }
    return speed;
  }
  function contact(a,b,nx,ny){
    if(!unit(a)&&!unit(b))return null;
    const officer=unit(a)?a:b;
    const other=officer===a?b:a;
    const sign=officer===a?1:-1;
    const approach=-(officer.vx*nx+officer.vy*ny)*sign;
    const incoming=(other.vx*nx+other.vy*ny)*sign;
    const pushed=approach>=incoming;
    return {pushed,scale:pushed?.18:.55,other};
  }
  return {assign,active,unit,limit,follow,contact,reset:()=>team.clear()};
})();
// Each cruiser owns one officer. G.bust is only the HUD's highest progress.
const footPatrol=(()=>{
  const speed=c=>Math.hypot(c.vx,c.vy);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const door=(c,s=-1,r=8)=>({x:c.x-Math.sin(c.a)*s*r,y:c.y+Math.cos(c.a)*s*r});
  const clear=p=>!circleTiles(p.x,p.y,1.35);
  function phase(o,state){
    o.state=state;o.t=0;o.hold=0;o.route=[];o.replan=0;
  }
  // Short local paths around cars and building corners, refreshed for moving targets.
  function path(o,to,home){
    const obs=cars.filter(c=>dist(c,o)<85).map(c=>[c,Math.cos(c.a),Math.sin(c.a)]);
    function free(p){
      if(!clear(p))return false;
      for(const [c,x,y] of obs){
        const dx=p.x-c.x,dy=p.y-c.y;
        if(Math.abs(x*dx+y*dy)<10&&Math.abs(x*dy-y*dx)<5.6)return false;
      }
      return true;
    }
    const queue=[{x:o.x,y:o.y,i:0,j:0}],seen=new Set([0]);
    let best=queue[0],d=dist(o,to);
    for(let k=0;k<queue.length&&k<650&&d>2.25;k++){
      const v=queue[k];
      for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const i=v.i+a,j=v.j+b,key=i*512+j;
        if(seen.has(key))continue;
        seen.add(key);
        const p={i,j,x:o.x+i*3,y:o.y+j*3,prev:v};
        if(!free(p))continue;
        queue.push(p);
        const delta=dist(p,to);
        if(delta<d){best=p;d=delta}
      }
    }
    const r=[];
    while(best.prev){r.push(best);best=best.prev}
    return r;
  }
  function walk(o,to,dt,home=false){
    o.replan-=dt;
    if(o.replan<=0&&(!o.route.length||dist(o.goal,to)>3)){o.goal={x:to.x,y:to.y};
      o.route=path(o,to,home);o.replan=.23;
    }
    let budget=dt*(home?27:33);
    while(o.route.length&&budget>0){
      const p=o.route[o.route.length-1],d=dist(p,o);
      o.a=Math.atan2(p.y-o.y,p.x-o.x);
      if(d<=budget){o.x=p.x;o.y=p.y;o.route.pop();budget-=d}
      else{o.x+=budget*Math.cos(o.a);o.y+=budget*Math.sin(o.a);break}
    }
  }
  function tick(dt){
    G.bust=0;
    for(const c of cars){
      if(!patrol.unit(c)){delete c.officer;continue}
      const near=dist(c,P),active=patrol.active(c);
      const slow=!P.car||speed(P.car)<10;
      let o=c.officer;
      if(!o){
        if(!active||!slow||near>25||speed(c)>18||!los(c.x,c.y,P.x,P.y))continue;
        const side=clear(door(c))?-1:1;
        if(!clear(door(c,side)))continue;
        o=c.officer={side,col:'#2455ab',hair:'#132747',skin:'#e4ae80',look:2,a:c.a,...door(c,side)};
        phase(o,'stop');c.rev=c.stuck=0;
      }
      o.t+=dt;
      const base=door(c,o.side);
      if(o.state==='stop'){
        if(!active||!slow||near>28){delete c.officer;continue}
        if(o.t>=.5)phase(o,'out');
      }else if(o.state==='out'){
        Object.assign(o,door(c,o.side,8*clamp((o.t-.16)/.5,0,1)));
        if(o.t>=.8)phase(o,'run');
      }else if(o.state==='run'){
        const target=P.car||P;
        if(target!==o.target){o.target=target;o.hold=0;o.replan=0}
        const goal=P.car?door(P.car):P;
        if(!active||!slow||near>51||o.t>6&&!o.hold){
          phase(o,'react');
        }else if(dist(o,goal)<(P.car?3.5:4.8)&&los(o.x,o.y,P.x,P.y)){
          o.a=Math.atan2(P.y-o.y,P.x-o.x);
          o.hold+=dt;
          G.bust=Math.max(G.bust,o.hold);
        }else{
          o.hold=0;walk(o,goal,dt);
        }
      }else if(o.state==='react'){
        if(o.t>=.6)phase(o,'back');
      }else if(o.state==='back'){
        if(dist(o,base)<3.6||o.t>5&&near>180||o.t>8)phase(o,'in');
        else{
          walk(o,base,dt,true);
          if(o.t>2.5&&!o.route.length&&dist(o,c)<14){
            o.side=Math.sign((o.y-c.y)*Math.cos(c.a)-(o.x-c.x)*Math.sin(c.a))||1;
            phase(o,'in');
          }
        }
      }else if(o.state==='in'){
        Object.assign(o,door(c,o.side,8*clamp(1-(o.t-.2)/.54,0,1)));
        if(o.t>=1.2){delete c.officer;c.wasDirect=false;continue}
      }
      streetArt.move(o,dt);
    }
    if(G.bust>=1.2)endRun('bust');
  }
  function panel(c){
    const o=c.officer;
    if(!o||!['out','in'].includes(o.state))return;
    const t=o.state==='out'?o.t:1-o.t;
    ctx.save();ctx.translate(3,o.side*4);ctx.rotate(-o.side*1.14*clamp(Math.min(t,.8-t)*5,0,1));
    fr(ctx,-6,-.95,6,1.9,'#121831');fr(ctx,-5.7,-.55,5.5,1.1,'#faf6de');ctx.restore();
  }
  function draw(cx,cy){
    for(const c of cars){
      const o=c.officer;
      if(!o||o.state==='stop'||dist(c,o)<4)continue;
      drawPed(o,cx,cy);
      const x=o.x-cx,y=o.y-cy;
      ctx.save();ctx.translate(x,y);ctx.rotate(o.a);
      circ(ctx,0,0,1.84,'#102753');fr(ctx,.65,-1.5,1.4,3,'#4889ed');circ(ctx,1,0,.52,'#ffde70');ctx.restore();
      if(o.hold){
        fr(ctx,x-7,y-7,14,2,'#141828');fr(ctx,x-6.5,y-6.5,13*o.hold/1.2,1,'#ffad54');
      }
    }
  }
  return {tick,panel,draw};
})();
