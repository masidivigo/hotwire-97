// Two original sixteen-bar instrumental loops and local, pre-rendered voice breaks.
const fm=(()=>{
  let station=1,queue=[],next=0,index=0,voice,track,channel,caption='',until=0,works=0,fires=0,wet=false;
  const decoded={},songs={};
  function music(n){
    if(songs[n])return songs[n];
    const rate=22050,step=60/(n===1?98:122)/4;
    const buf=AC.createBuffer(1,Math.round(rate*step*256),rate),out=buf.getChannelData(0);
    let seed=97;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
    const roots=n===1?[45,41,48,43]:[38,41,36,43];
    const lead=n===1?[12,19,22,24,26,19,15,12]:[24,15,19,22,27,19,24,22];
    const hz=k=>440*2**((k-69)/12);
    function note(beat,pitch,len,amp,bass=false){
      const offset=Math.round(beat*step*rate),w=2*Math.PI*hz(pitch)/rate;
      for(let j=0;j<len*rate;j++){
        const t=j/rate,phase=w*j,env=Math.min(1,t*110)*Math.exp(-4*t/len)*(1-t/len);
        out[(offset+j)%out.length]+=amp*env*(Math.sin(phase)+.28*Math.sin(phase*2.004)+(bass?.11:.18)*Math.sin(phase*3));
      }
    }
    for(let i=0;i<256;i++){
      const b=i%16,bar=i>>4,root=roots[bar%4],start=Math.round(i*step*rate);
      const kick=n===1?[0,7,10].includes(b):b%4===0;
      const snare=b===4||b===12;
      for(let j=0;j<rate*.21;j++){
        const t=j/rate,r=noise();
        const drum=(kick?.39*Math.sin(305*t+8*(1-Math.exp(-45*t)))*Math.exp(-22*t):0)+
          (snare?.14*r*Math.exp(-32*t):0)+(i%2===0?.045*r*Math.exp(-100*t):0);
        out[(start+j)%out.length]+=drum;
      }
      if([0,6,10,14].includes(b))note(i,root-12+(b===14?7:0),step*5,.32,true);
      if(b===0||b===9)for(const d of [0,bar%4===0?3:4,7,14])note(i,root+d,step*13,.068);
      if(bar%4!==3&&[2,5,8,11,14].includes(b)){
        const key=root+lead[(bar*3+(b-2)/3+(bar>>2))%8];
        note(i,key,step*5,.155);note(i+3,key,step*4,.051);
      }
    }
    return songs[n]=buf;
  }
  function stop(){
    if(channel){channel.disconnect();channel=null}
    if(track){track.stop();track=null}
    if(voice){voice.stop();voice=null}
    caption='';until=0;
  }
  function reset(){
    stop();queue=[];next=0;index=works=fires=0;wet=false;
    try{station=Number(localStorage.getItem('hw97fm')??1)}catch{station=1}
    if(![0,1,2].includes(station))station=1;
  }
  function tune(){
    if(!P.car||G.state!=='play')return;
    stop();station=(station+1)%3;next=0;index=0;
    try{localStorage.setItem('hw97fm',station)}catch{}
    audio();ui();
  }
  function news(key,priority=false){
    queue=queue.filter(k=>k!==key);
    if(priority){queue.unshift(key);next=0}
    else if(queue.length<3)queue.push(key);
  }
  function decode(){
    for(const [key,[,data]] of Object.entries(FM_VOICES)){
      if(key in decoded)continue;
      decoded[key]=null;
      AC.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,
        buf=>decoded[key]=buf,()=>decoded[key]=false);
    }
  }
  let rainSource,rainLevel,shower;
  function rainSound(active){
    const volume=active?weather.rain()*mix.city/100:0;
    if(!volume){
      if(rainSource){rainSource.stop();rainSource=null}
      return;
    }
    if(!rainSource){
      if(!shower){
        shower=AC.createBuffer(1,44100,22050);
        const samples=shower.getChannelData(0);
        let seed=13,last=0;
        for(let i=0;i<samples.length;i++){
          seed=Math.imul(seed,1664525)+1013904223>>>0;
          last=last*.81+(seed/2147483648-1)*.19;
          samples[i]=last;
        }
      }
      rainSource=AC.createBufferSource();rainSource.buffer=shower;rainSource.loop=true;
      rainLevel=AC.createGain();rainLevel.gain.value=0;
      rainSource.connect(rainLevel);rainLevel.connect(MASTER);rainSource.start();
    }
    rainLevel.gain.setTargetAtTime(volume*(P.car ? .033 : .065),AC.currentTime,.12);
  }
  function sound(active){
    rainSound(active);
    if(!active||!station||!P.car){if(channel)stop();return}
    const now=AC.currentTime,t=G.time;
    if(!channel){
      decode();
      channel=AC.createGain();channel.gain.value=.001;channel.connect(MASTER);
      track=AC.createBufferSource();track.buffer=music(station);track.loop=true;
      track.connect(channel);track.start(0,t%track.buffer.duration);
    }
    if(city.stats.extinguished>fires){fires=city.stats.extinguished;news('fire')}
    if(city.stats.roadworks>works){works=city.stats.roadworks;news('works')}
    const raining=weather.rain()>.5;
    if(raining&&!wet)news('rain');
    wet=raining;
    if(voice&&now>=until){voice=null;caption=''}
    if(!voice&&t>=next){
      const list=[station===1?'wave':'pulse','garage','cinema'];
      const key=queue[0]||list[index%list.length],buf=decoded[key];
      if(buf===null)return;
      if(queue.length)queue.shift();else index++;
      caption=FM_VOICES[key][0];next=t+19;
      if(buf){
        voice=AC.createBufferSource();voice.buffer=buf;
        const level=AC.createGain();level.gain.value=.38;
        voice.connect(level);level.connect(MASTER);voice.start();until=now+buf.duration;
      }else until=now+4;
    }
    channel.gain.setTargetAtTime(now<until?.064:.24,now,.08);
  }
  function ui(){
    $('band').textContent=tr(['FM OFF','WAVE 97','PULSE FM'][station]);
    $('airline').textContent=tr(caption&&AC&&AC.currentTime<until?caption:station?['','Midnight Transfer','Second Shift'][station]:'Tap to tune');
  }
  return {reset,tune,news,sound,ui,get station(){return station},get caption(){return caption}};
})();

const weather=(()=>{
  const windowAt=(a,b)=>clamp(Math.min((G.time%360-a)/6,(b-G.time%360)/7),0,1);
  const rain=()=>Math.max(windowAt(20,66),windowAt(186,254));
  const fog=()=>Math.max(windowAt(67,100),windowAt(286,350));
  const wetness=()=>Math.max(rain(),windowAt(31,83),windowAt(199,279));
  function road(cx,cy,w,h,inV){
    const t=G.time,wet=wetness();
    if(!wet)return;
    const night=t%360>165&&t%360<307;
    ctx.save();ctx.globalAlpha=wet*(night?.26:.15);
    for(let x=Math.floor(cx/16)*16;x<cx+w;x+=16)for(let y=Math.floor(cy/16)*16;y<cy+h;y+=16){
      if(tileP(x+8,y+8)!==T_ROAD)continue;
      fr(ctx,x-cx,y-cy,16,16,'#487398');
      for(let j=0;j<3;j++){
        const f=(x*17+y*31+j*157)&255;
        fr(ctx,x-cx+f%8,y-cy+(f%15),2+f%7,.55,'#c3dce4');
      }
    }
    for(const c of cars){
      if(!inV(c.x,c.y,20)||c.kind==='wreck')continue;
      const dx=Math.cos(c.a)*6,dy=Math.sin(c.a)*6;
      for(const s of [-1,1])for(let i=0;i<12;i++){
        const u=c.x+s*dx+Math.sin(i*3+t*6)*1.5,v=c.y+s*dy+5+i*1.3;
        if(tileP(u,v)!==T_ROAD)continue;
        ctx.globalAlpha=wet*(night?.55:.23)*(1-i/12);
        fr(ctx,u-cx-3,v-cy,6,.87,s===1?'#ffe9a8':'#ff5849');
      }
    }
    ctx.restore();
  }
  function sky(w,h){
    const r=rain(),f=fog(),t=G.time;
    if(!r&&!f)return;
    ctx.save();
    if(f){
      ctx.globalAlpha=f*.38;
      const grad=ctx.createRadialGradient(w/2,h/2,10,w/2,h/2,Math.max(w,h)*.58);
      grad.addColorStop(0,'#c1d9e535');grad.addColorStop(1,'#c1d9e5');
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      ctx.globalAlpha=f*.047;
      for(let i=0;i<12;i++){
        ctx.beginPath();ctx.ellipse((i*73+t*5)%(w+200)-100,(i*43)%h,112,23,-.12,0,7);ctx.fill();
      }
    }
    if(r){
      ctx.globalAlpha=.13*r;fr(ctx,0,0,w,h,'#233c67');
      ctx.strokeStyle='#c9e8ff';ctx.globalAlpha=.43*r;ctx.lineWidth=.55;
      ctx.beginPath();
      for(let i=0;i<135;i++){
        const x=((i*137.23-t*31)%w+w)%w,y=(i*67.35+t*(114+i%7*9))%h;
        ctx.moveTo(x,y);ctx.lineTo(x-1.6,y+5+i%4);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  return {rain,fog,road,sky,wetness};
})();
