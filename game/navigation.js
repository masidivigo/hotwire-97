// Reuse the generated tile map. Build a reverse road-distance field only
// when the destination changes, then follow it from each new player tile.
const navigation=(()=>{
  const count=TW*TH,queue=new Int32Array(count),cost=new Int32Array(count);
  const links=new Int32Array(count),seen=new Uint32Array(count);
  const network=new Uint8Array(count),steps=[1,TW,-1,-TW];
  let stamp=0,pin=null,goal=null,route=[],tail=[],last=-1,placing=false;
  const color=() => goal?.manual?'#ffae53':'#66f8ec';
  const tile=p=>Math.floor(p.x/TILE)+Math.floor(p.y/TILE)*TW;
  const center=n=>({x:(n%TW+.5)*TILE,y:(Math.floor(n/TW)+.5)*TILE});
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const here=()=>P.car||P;
  function adjacent(u,i){
    if(i===0&&u%TW===TW-1||i===2&&u%TW===0)return -1;
    const v=u+steps[i];
    return v>=0&&v<count?v:-1;
  }
  function flood(start){
    cost.fill(-1);cost[start]=0;queue[0]=start;
    let end=1;
    for(let k=0;k<end;k++){
      const u=queue[k];
      for(let i=0;i<4;i++){
        const v=adjacent(u,i);
        if(v<0||cost[v]>=0||tiles[v]!==T_ROAD)continue;
        cost[v]=cost[u]+1;queue[end++]=v;
      }
    }
  }
  function reset(save){
    if(!network.some(Boolean)){
      const [i,j]=NODELIST[0];
      flood(tile({x:cxs[i],y:cys[j]}));
      for(let n=0;n<count;n++)network[n]=cost[n]>=0?1:0;
    }
    const p=save?.pin;
    pin=p&&p.x>=0&&p.x<WW&&p.y>=0&&p.y<WH&&!solidT(tileP(p.x,p.y))?
      {x:p.x,y:p.y,name:String(p.name||'PIN').slice(0,20),manual:true}:null;
    last=-1;route=[];goal=null;tail=[];placing=false;
    sync();
  }
  // Walkable connections to doorways, sidewalks and parking spaces.
  function access(start){
    if(start<0||start>=count||solidT(tiles[start]))return [];
    if(network[start])return [start];
    stamp++;queue[0]=start;seen[start]=stamp;links[start]=-1;
    let end=1;
    for(let k=0;k<end;k++){
      const u=queue[k];
      if(network[u]){
        const chain=[];
        for(let n=u;n!==-1;n=links[n])chain.push(n);
        return chain.reverse();
      }
      for(let i=0;i<4;i++){
        const v=adjacent(u,i);
        if(v<0||seen[v]===stamp||solidT(tiles[v]))continue;
        links[v]=u;seen[v]=stamp;queue[end++]=v;
      }
    }
    return [];
  }
  function build(start){
    if(!tail.length)return [];
    // On the last sidewalk segment, keep walking to the door.
    const arrival=tail.indexOf(start);
    if(arrival>=0)return tail.slice(arrival).map(center);
    const path=access(start);
    if(!path.length)return [];
    let u=path[path.length-1],prev=-1;
    while(cost[u]>0){
      let dir=-1,best=Infinity;
      for(let i=0;i<4;i++){
        const v=adjacent(u,i);
        if(v<0||cost[v]!==cost[u]-1)continue;
        // Prefer continuing straight to avoid zigzags on wide roads.
        const score=(i===prev?-WW:0)+gap(center(v),goal);
        if(score<best){best=score;dir=i}
      }
      if(dir<0)return [];
      prev=dir;u+=steps[dir];path.push(u);
    }
    path.push(...tail.slice(1));
    return path.map(center);
  }
  function target(){
    const m=G.mission;
    if(!m)return pin;
    if(!['story','shift','deliver','trial'].includes(m.type))return null;
    return {x:m.x,y:m.y,name:m.who|| (m.type==='deliver'?'GARAGE':m.kind.toUpperCase())};
  }
  function sync(){
    if(!G.mission&&pin&&gap(pin,here())<20&&G.state==='play'){
      toast(pin.name+'  ·  ARRIVED',1800);pin=null;writeSave();
    }
    const t=target();
    if(!t){if(!goal)return;goal=null;route=[];last=-1;return}
    if(!goal||goal.x!==t.x||goal.y!==t.y||goal.manual!==t.manual){
      last=-1;tail=access(tile(t)).reverse();
      if(tail.length)flood(tail[0]);
    }
    goal=t;
    const n=tile(here());
    if(n!==last){last=n;route=build(n)}
  }
  function trace(g,x,y,scale,width){
    if(!goal||!route.length)return;
    g.save();g.lineJoin='round';g.lineCap='round';
    g.beginPath();g.moveTo((here().x-x)*scale,(here().y-y)*scale);
    for(const a of route)g.lineTo((a.x-x)*scale,(a.y-y)*scale);
    g.lineTo((goal.x-x)*scale,(goal.y-y)*scale);
    g.strokeStyle='#071525cb';g.lineWidth=width+Math.min(1.6,width*.85);g.stroke();
    g.strokeStyle=color();g.lineWidth=width;g.stroke();
    g.restore();
  }
  function map(g,wx=0,wy=0,small=false,k=1){
    if(!goal)return;
    trace(g,wx*TILE,wy*TILE,1/TILE,small?1.55:4.5*k);
    const x=goal.x/TILE-wx,y=goal.y/TILE-wy;
    const r=small?2.45:8*k;
    circ(g,x,y,r+1.1*k,'#0c1825');circ(g,x,y,r,color());circ(g,x,y,r*.45,'#0e2531');
  }
  function street(cx,cy,inV){
    if(!goal)return;
    const c=color();
    if(route.length&&gap(here(),goal)>24){
      ctx.save();ctx.globalAlpha=.25;
      trace(ctx,cx,cy,1,1.1);
      ctx.globalAlpha=.42;
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i];
        if(!inV(a.x,a.y,9)||gap(a,here())<13||gap(a,goal)<24)continue;
        const bend=i>1&&(route[i-2].x!==b.x&&route[i-2].y!==b.y);
        if(i%3!==1&&!bend)continue;
        ctx.save();ctx.translate(a.x-cx,a.y-cy);
        ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        ctx.beginPath();ctx.moveTo(-2,-3);ctx.lineTo(1.7,0);ctx.lineTo(-2,3);
        ctx.strokeStyle='#082333';ctx.lineWidth=3.1;ctx.stroke();
        ctx.strokeStyle=c;ctx.lineWidth=1.65;ctx.stroke();ctx.restore();
      }
      ctx.restore();
    }
    if(goal.manual&&inV(goal.x,goal.y,24)){
      ctx.save();ctx.beginPath();ctx.arc(goal.x-cx,goal.y-cy,17,0,Math.PI*2);
      ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#ffae5338';ctx.fill();ctx.restore();
    }
  }
  function cue(cx,cy){
    if(!goal)return;
    if(goal.manual)drawArrow(goal.x,goal.y,cx,cy,color());
  }
  function arrow(x,y,cx,cy){
    if(!goal||goal.x!==x||goal.y!==y||!route.length)return null;
    // Point to the first point beyond the viewport, not through the next block.
    for(const p of route){
      if(p.x<cx||p.y<cy||p.x>cx+viewW/cam.z||p.y>cy+viewH/cam.z)return p;
    }
    return null;
  }
  function controls(){
    $('setPin').textContent=tr(placing?'CANCEL':'SET PIN');
    $('setPin').setAttribute('aria-pressed',String(placing));
    $('bigmap').style.cursor=placing?'crosshair':'pointer';
    $('clearPin').disabled=!pin;
    $('routeNote').textContent=tr(placing?'Tap a street on the map':G.mission?
      (pin?'After job · '+pin.name:goal?'Job · '+goal.name:'Job in progress'):pin?pin.name:'Select a destination');
  }
  function savePin(t){
    pin=t;placing=false;sync();writeSave();drawBigMap();
  }
  function choose(x,y){
    // Pin clicks on buildings or the river snap to the nearest connected street.
    let best=-1,dist=Infinity;
    for(let n=0;n<count;n++){
      if(!network[n])continue;
      const dx=(n%TW+.5)*TILE-x,dy=(Math.floor(n/TW)+.5)*TILE-y;
      if(dx*dx+dy*dy<dist){best=n;dist=dx*dx+dy*dy}
    }
    if(best<0)return;
    const p=center(best);
    savePin({...p,name:boroughs[areaAt(p.x,p.y)].name+' PIN',manual:true});
  }
  function pause(){
    placing=false;sync();controls();trial.ui();pads.sync();arcade.pause();
  }
  function shortcuts(){
    $('destinations').addEventListener('pointerdown',e=>e.stopPropagation());
    $('setPin').onclick=()=>{placing=!placing;controls()};
    $('clearPin').onclick=()=>savePin(null);
    $('resumeCity').onclick=()=>setPause(false);
    $('bigmap').addEventListener('pointerdown',e=>{
      if(!placing)return;
      e.stopPropagation();e.preventDefault();
      const box=$('bigmap').getBoundingClientRect();
      choose(WW*(e.clientX-box.left)/box.width,WH*(e.clientY-box.top)/box.height);
    });
    for(const b of document.querySelectorAll('[data-destination]')){
      b.dataset.baseLabel=original.find(([n])=>n.parentNode===b)?.[1];
      b.onclick=()=>{
        const k=b.dataset.destination;
        const item=night.sites[k]?night.sites[k]:k==='palm'?home.villa:k==='house'?home.door:k==='bus'?city.nearestStop():k==='home'?SPAWN:k==='paint'?garages.filter(g=>g.cd<=0).sort((a,b)=>gap(a,here())-gap(b,here()))[0]:stores.find(s=>s.id===Number(k));
        if(!item){$('routeNote').textContent=tr(k==='bus'?'No stop nearby':'No garage available');return}
        savePin({x:item.x,y:item.y,name:(b.dataset.baseLabel||b.textContent).toUpperCase(),manual:true});
      };
    }
  }
  shortcuts();
  return {savePin,reset,sync,street,cue,arrow,map,controls,pause,get pin(){return pin},get goal(){return goal},get route(){return route}};
})();
