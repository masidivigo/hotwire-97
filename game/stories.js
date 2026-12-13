// The Last Tape. Only plain progress and the current destination enter the save.
const stories=(()=>{
  let file,stops;
  const teal='#73f5df';
  const names=['THE LAST TAPE','SIDE A / SIDE B','ONE MORE SHOW','CREDITS'];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function reset(save){
    file={chapter:0,route:null,rep:[0,0,0,0,0],...save?.story};
    stops=city.stops();crews.reset(file,stops);
    $('episode').hidden=true;
    $('radio').hidden=true;
    $('brief').hidden=true;
  }
  function credit(q,n=1){
    file.rep[q]=clamp(file.rep[q]+n,-5,10);
  }
  function shift(m){
    const q=areaAt(m.x,m.y),extra=Math.max(0,file.rep[q])*25;
    credit(q);
    fm.news(m.kind==='amb'?'medic':m.kind);
    return extra;
  }
  function close(){
    if(G.state!=='story')return;
    $('episode').hidden=true;G.state='play';last=performance.now();
    audio();writeSave();hud();
  }
  function launch(route){
    const i=file.chapter,air=route==='air';
    const [q,x,y,who,fee]=i===0?[1,3690,2930,'MILO',900]:
      i===1?(air?[4,2550,3850,'JUNE',1000]:[3,5020,3650,'VALE',2500]):
      air?[0,SPAWN.x+100,SPAWN.y,'MILO',2100]:[2,4400,4910,'JUNE',1100];
    const dest=stops.filter(s=>areaAt(s.x,s.y)===q).sort((a,b)=>distance(a,{x,y})-distance(b,{x,y}))[0];
    if(!dest){close();toast('No curb available');return}
    const seconds=55+distance(P,dest)/14;
    G.mission={type:'story',route,...dest,who,q,time:seconds,reward:fee,hold:0};
    close();sfx.ring();
  }
  function open(receipt,street=false){
    if(G.state!=='play'||interior||G.mission&&G.mission.type!=='story')return;
    releaseControls();writeSave();G.state='story';updateAudio();
    const i=file.chapter,air=file.route==='air',m=G.mission;
    const lines=[
      ['JUNE / WAVE 97','Milo found a cassette in an old projector case. The last gig at the Rialto, before the roof came down. Meet him inside the green ring in Foundry. Walk in or slow down in a car.'],
      ['MILO / PROJECTIONIST','Hear that whistle before the encore? That’s my dad. June wants the whole city to hear it. Vale wants the only copy for his collection. Your call.'],
      air?['JUNE / WAVE 97','We played the tape. Now half the city is outside the Rialto. Take my portable transmitter to Milo. We’re going live.']:
        ['VALE / COLLECTOR','The screening is private. June can have her recorder back. Take it to South Strip. Leave the cassette with me.'],
      air?['MILO / RIALTO','They whistled back. A thousand people, right on cue. I wish he could have heard it.']:
        ['JUNE / SOUTH STRIP','Vale got the tape. I kept the microphone running outside his door. All you can hear is one man clapping.']
    ];
    street=street||!!m?.crew;
    if(street){
      const [speaker,title,line]=crews.card(m);
      $('chapter').textContent='STREET LIFE  /  '+speaker;
      $('episodeTitle').textContent=title;
      $('dialogue').textContent=line;
    }else{
      $('chapter').textContent='CITY STORIES  /  0'+(i+1)+'   •   '+lines[i][0];
      $('episodeTitle').textContent=names[i];
      $('dialogue').textContent=lines[i][1];
    }
    $('receipt').textContent=typeof receipt==='string'?receipt:'';
    $('respect').replaceChildren();
    boroughs.forEach((b,q)=>{
      const tag=document.createElement('span');tag.style.color=b.accent;
      tag.textContent=b.name+' '+(file.rep[q]>=0?'+':'')+file.rep[q];$('respect').append(tag);
    });
    const buttons=$('options');buttons.replaceChildren();
    function option(text,action){
      const b=document.createElement('button');b.textContent=text;b.onclick=action;buttons.append(b);
    }
    if(m){
      option('RESUME',close);
      option('DROP CALL',()=>{G.mission=null;G.boothCd=5;close()});
    }else if(street)crews.choices(option,close);
    else if(i===1){
      option('1  /  ON AIR  ·  $1,000',()=>launch('air'));
      option('2  /  SELL  ·  $2,500',()=>launch('sell'));
    }else if(i<3)option(i===0?'MEET MILO  ·  $900':air?'GO LIVE  ·  $2,100':'RETURN THE RECORDER  ·  $1,100',()=>launch(file.route));
    const toggle=$('switchStory');
    toggle.hidden=!!m;
    toggle.textContent='3  /  '+(street?'THE LAST TAPE':'STREET LIFE');
    toggle.onclick=()=>{
      if(G.mission||G.state!=='story')return;
      G.state='play';open(null,!street);
    };
    pressed=null;$('episode').hidden=false;
  }
  function key(k){
    if(G.state==='story'){
      if(k==='Escape'||k==='KeyC')close();
      if(k==='Digit3')$('switchStory').click();
      if(['Digit1','Digit2','Enter','NumpadEnter'].includes(k))$('options').children[k==='Digit2'?1:0]?.click();
      return true;
    }
    if(G.state!=='play'||interior)return false;
    if(k==='KeyC'){open();return true}
    if(k==='KeyR'){fm.tune();return true}
    return false;
  }
  function tick(m,dt){
    if(m.time<=0)return endMission(false,'CALL MISSED · Retry in STORY');
    const c=P.car;
    const inside=distance(c||P,m)<=24;
    if(!inside){m.hold=0;return}
    if(c){
      // A slow arrival counts even if the player is still rolling.
      if(Math.hypot(c.vx,c.vy)>18){m.hold=0;return}
      m.hold=(m.hold||0)+dt;
      if(m.hold<.35)return;
      c.vx=c.vy=c.lat=0;
    }
    if(m.crew){
      crews.finish(m,credit);
      G.mission=null;G.boothCd=5;
      addMoney(m.reward,undefined,undefined,true);sfx.door();
      hud();open(m.who+'  ·  +$'+fmt(m.reward),true);
      return;
    }
    const i=file.chapter++,air=m.route==='air';
    file.route=m.route;credit(m.q,2);
    if(i===1)credit(air?3:4,-1);
    fm.news(i===0?'tape':i===1?(air?'air':'sale'):(air?'live':'private'),true);
    G.mission=null;G.boothCd=5;
    addMoney(m.reward,undefined,undefined,true);sfx.door();
    toastT=0;$('toast').classList.remove('on');
    hud();open(m.who+'  ·  +$'+fmt(m.reward)+'  ·  '+boroughs[m.q].name+' +2');
  }
  function label(m){
    const d=distance(P.car||P,m);
    const hint=m.hold?'Meeting '+m.who+'…':d<50?(P.car?'Slow down in the ring':'Walk into the ring'):'Meet '+m.who;
    if(m.crew)return '<b>STREET LIFE</b> · '+Math.ceil(m.time)+'s<br>'+hint+' · '+boroughs[m.q].name;
    return '<b>STORY 0'+(file.chapter+1)+'</b> · '+Math.ceil(m.time)+'s<br>'+hint+' · '+boroughs[m.q].name;
  }
  function draw(cx,cy){
    const m=G.mission;
    if(m?.type!=='story')return;
    ctx.save();drawArrow(m.x,m.y,cx,cy,teal);
    const x=m.x-cx,y=m.y-cy;
    ctx.strokeStyle=teal;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.stroke();ctx.fillStyle='#73f5df30';ctx.fill();
    if(m.hold>0){
      ctx.beginPath();ctx.arc(x,y,21,-Math.PI/2,Math.PI*2*Math.min(1,m.hold/.35)-Math.PI/2);
      ctx.strokeStyle='#fff9ce';ctx.lineWidth=3.2;ctx.stroke();
    }
    person({x:m.sx,y:m.sy,a:m.a-Math.PI/2,skin:'#cf936d',hair:'#251827',col:m.crew?(m.side?'#ff66b6':'#ffa344'):m.who==='MILO'?'#ff965e':m.who==='JUNE'?teal:'#ccccff',anim:0},cx,cy,false);
    ctx.font='bold 6px monospace';ctx.textAlign='center';
    fr(ctx,m.sx-cx-13,m.sy-cy-18,26,9,'#0a1922');
    ctx.fillStyle=teal;ctx.fillText(m.who,m.sx-cx,m.sy-cy-11);ctx.restore();
  }
  function ui(){
    const m=G.mission;
    $('brief').hidden=!!m;
    $('brief').textContent=file.chapter===3?'STORIES':'STORY  /  0'+(file.chapter+1);
    $('mission').style.pointerEvents=m?.type==='story'?'auto':'none';
    $('radio').hidden=!P.car||G.state!=='play';
    if(P.car)fm.ui();
  }
  // A tap on Continue may end on an automatically opened dialogue.
  // Only accept a pointer click that began on that very button.
  let pressed=null;
  const panel=$('episode');
  panel.addEventListener('pointerdown',e=>{pressed=e.target.closest('button')},true);
  panel.addEventListener('pointercancel',()=>{pressed=null});
  panel.addEventListener('click',e=>{
    if(e.detail&&e.target.closest('button')!==pressed){
      e.preventDefault();e.stopPropagation();
    }
    pressed=null;
  },true);
  $('brief').onclick=open;$('mission').onclick=open;$('later').onclick=close;
  $('radio').onclick=()=>fm.tune();
  return {reset,ui,open,close,key,draw,tick,label,shift,get file(){return file}};
})();
