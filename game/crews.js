// Side story and curbside encounters. The story record owns persistent choices.
// Cast members are visual pedestrians and never occupy the traffic simulation.
const crews=(()=>{
  const gangs=[
    {name:'RIVETS',lead:'NELL',q:1,color:'#ffa344',style:2},
    {name:'NEONS',lead:'KIT',q:2,color:'#ff66b6',style:5}
  ];
  let record,stops,scene,wait,previous;
  function reset(file,curbs){
    record=file.crews??={step:0,side:null,ending:null};
    stops=curbs;scene=null;wait=2;previous=-1;
  }
  function card(m){
    const first=gangs[record.side??0],other=gangs[1-(record.side??0)];
    if(m?.crew)return [m.who+' / '+boroughs[m.q].name,'ON THE CLOCK',
      'Meet '+m.who+' inside the green ring. Walk in or slow down in a car.'];
    if(!record.step)return ['NELL & KIT / RIALTO','ONE NIGHT ONLY',
      'The city gave us one permit for the midnight show. Nell and the Rivets want it in Foundry. Kit and the Neons want South Strip. Who gets the original?'];
    if(record.step===1)return [first.lead+' / '+first.name,'THE SECOND STAGE',
      'You brought us the permit. Now '+other.lead+' has the only generator. Invite the '+other.name+' to share the stage, or take our acoustic set to Rialto and keep the gate money.'];
    return record.ending==='share'?[other.lead+' / '+other.name,'TWO ENCORES',
      'You got us on the same bill. Both crews sang the last verse. We’ll remember that.']:
      [first.lead+' / '+first.name,'SOLD OUT','Just us on stage at the Rialto. We split the door. '+other.lead+' left before the first song.'];
  }
  function choices(option,close){
    function start(side,ending,reward){
      const team=gangs[side],q=ending==='solo'?0:team.q;
      const origin=q===0?SPAWN:P;
      const dest=stops.filter(s=>areaAt(s.x,s.y)===q).sort((a,b)=>
        Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y))[0];
      if(!dest){toast('No curb available');return}
      G.mission={type:'story',crew:true,side,ending,reward,q,who:team.lead,...dest,
        time:60+Math.hypot(P.x-dest.x,P.y-dest.y)/14,hold:0};
      close();sfx.ring();
    }
    if(!record.step)gangs.forEach((g,i)=>option(g.name+' · $750',()=>start(i,null,750)));
    else if(record.step===1){
      option('SHARE · $1,200',()=>start(1-record.side,'share',1200));
      option('SOLO · $1,800',()=>start(record.side,'solo',1800));
    }
  }
  function finish(m,credit){
    if(!record.step){
      record.side=m.side;
      credit(gangs[m.side].q,2);credit(gangs[1-m.side].q,-1);
    }else{
      record.ending=m.ending;
      if(m.ending==='share')gangs.forEach(g=>credit(g.q,2));
      else{credit(0,2);credit(gangs[1-record.side].q,-1)}
    }
    record.step++;
    scene=null;wait=2;
  }
  function tick(dt){
    if(G.mission||G.state!=='play'){scene=null;wait=3;return}
    const q=areaAt(P.x,P.y);
    if(scene){
      scene.age+=dt;
      if(scene.age>17||scene.q!==q||Math.hypot(scene.x-P.x,scene.y-P.y)>240){
        scene=null;wait=5+Math.random()*6;
      }
      return;
    }
    if((wait-=dt)>0)return;
    wait=1.5;
    const nearby=stops.filter(s=>{
      const d=Math.hypot(s.sx-P.x,s.sy-P.y);
      if(d<32||d>104||areaAt(s.sx,s.sy)!==q)return false;
      for(let i=-16;i<=16;i+=4)
        if(tileP(s.sx+i*Math.cos(s.a),s.sy+i*Math.sin(s.a))!==T_SIDE)return false;
      return true;
    });
    if(!nearby.length)return;
    const clear=nearby.filter(s=>!cars.some(c=>Math.hypot(c.x-s.sx,c.y-s.sy)<18));
    if(!clear.length)return;
    const s=clear[Math.floor(Math.random()*clear.length)];
    const side=q===1?0:q===2?1:Math.random()<.5?0:1;
    const kind=(previous+1+Math.floor(Math.random()*(previous<0?4:3)))%4;
    previous=kind;
    scene={x:s.sx,y:s.sy,a:s.a,side,q,kind,age:0};
  }
  function greeting(side){
    const g=gangs[side],rep=stories.file.rep[g.q];
    if(record.ending==='share')return 'Thanks for the encore!';
    if(record.step&&record.side!==side)return record.ending?'Sold us out.':'Where’s our permit?';
    if(rep<0)return 'Keep walking.';
    if(record.step)return 'You kept your word.';
    if(rep>0)return 'Good to see you!';
    return side?'Catch our show!':'You new here?';
  }
  function draw(cx,cy,inV){
    if(!scene||G.mission||!inV(scene.x,scene.y,80))return;
    const {x,y,a,side,kind,age:t}=scene,g=gangs[side];
    const near=Math.hypot(x-P.x,y-P.y)<48;
    const rep=stories.file.rep[g.q];
    const titles=['SAVE THE RIALTO','DANCE OFF','TURF DISPUTE','STREET GIG'];
    const rival=kind===2&&record.ending!=='share';
    ctx.save();
    for(let i=-1;i<=1;i++){
      const actor=rival&&i===1?gangs[1-side]:g;
      const swing=Math.sin(t*(side?5:3)+i);
      let offset=i*10;
      if(kind===0)offset+=5*Math.sin(t*.8);
      else if(kind===2)offset-=i*3*Math.sin(t*5);
      else offset+=swing*2;
      if(near&&rep!==0)offset+=i*(rep<0?2:-2);
      const px=x+Math.cos(a)*offset,py=y+Math.sin(a)*offset;
      person({x:px,y:py,a:near&&rep>=0?Math.atan2(P.y-py,P.x-px):a+(i>0?Math.PI:0)+swing*.35,
        skin:i?'#b77754':'#f3bf85',hair:'#281e35',col:actor.color,anim:t*7+i,look:actor.style},cx,cy,false);
      if(kind===0&&i){
        fr(ctx,px-cx,py-cy-7,1,6,'#edc28e');
        fr(ctx,px-cx-4,py-cy-10,9,5,'#fff2c7');
        fr(ctx,px-cx-3,py-cy-9,7,2,g.color);
      }
    }
    const label=near?g.lead+' · '+greeting(side):g.name+' / '+(kind===2&&!rival?'JOINT SHOW':titles[kind]);
    ctx.font='bold 5px monospace';ctx.textAlign='center';
    const w=ctx.measureText(tr(label)).width+6,px=clamp(x-cx,w/2+2,viewW/cam.z-w/2-2),py=y-cy-17-Math.abs(Math.sin(a))*11;
    fr(ctx,px-w/2,py,w,9,'#0c1026ed');fr(ctx,px-w/2,py+8,w,1,g.color);
    ctx.fillStyle=g.color;ctx.fillText(tr(label),px,py+6);
    ctx.restore();
  }
  return {reset,card,choices,finish,tick,draw,greeting,get scene(){return scene}};
})();
