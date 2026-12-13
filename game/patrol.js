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
    const score=c=>distance(c)-(team.has(c)?45:0);
    team=new Set(cars.filter(unit).sort((a,b)=>score(a)-score(b)).slice(0,n));
  }
  function follow(c,direct,dist){
    const level=stars();
    const cruise=[0,76,92,106,119][level];
    if(!direct)return cruise;
    const target=P.car?Math.hypot(P.car.vx,P.car.vy):0;
    const cap=[0,91,109,124,138][level];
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
