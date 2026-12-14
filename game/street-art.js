// Cached neighbourhood artwork. No new collision geometry or world random draws.
const streetArt=(()=>{
  function path(g,points,color,width){
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
    else{g.closePath();g.fillStyle=color;g.fill()}
  }
  function star(g,x,y,r,color){
    const p=[];
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.46:r;
      p.push(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    path(g,p,color);
  }
  function paving(g,x,y,tx,ty,t){
    const q=areaAt(x+8,y+8),hash=(Math.imul(tx,15731)^Math.imul(ty,789221))>>>0;
    if(t===T_LOT){
      fr(g,x,y,16,16,['#41304850','#433d35a0','#291e47a3','#e9c69268','#23395475'][q]);
      if(q===1){
        if(hash%5===0){
          circ(g,x+6,y+9,4,'#35292632');circ(g,x+10,y+8,2,'#24263045');
        }
        if(ty%6===0){
          fr(g,x,y+7,16,.85,'#ffd34e9a');fr(g,x,y+9,16,.65,'#efd26599');
        }
      }else if(q===3){
        for(let i=4;i<16;i+=4)fr(g,x,y+i,16,.45,'#85543840');
      }else if(q===2&&hash%11===1){
        star(g,x+8,y+8,5,'#ffb3cf66');
      }else if(q===4&&hash%9===2){
        fr(g,x+3,y+3,10,10,'#30384980');
        for(let i=4;i<13;i+=1.4)fr(g,x+i,y+4,.6,8,'#d7e5df80');
      }
      return;
    }
    if(t!==T_SIDE)return;
    fr(g,x,y,16,16,['#b86a4c55','#584b3885','#49345f99','#ffdfa099','#667f9b88'][q]);
    if(q===0||q===4){
      for(let j=0;j<4;j++){
        fr(g,x,y+j*4,16,.42,'#422a3445');
        for(let i=0;i<2;i++)fr(g,x+i*8+(j%2)*4,y+j*4,.42,4,'#422a3445');
      }
    }
    const dirs=[[0,1],[-1,0],[0,-1],[1,0]];
    const k=dirs.findIndex(([a,b])=>tileAt(tx+a,ty+b)===T_ROAD);
    if(k<0)return;
    g.save();g.translate(x+8,y+8);g.rotate(k*Math.PI/2);
    const n=k%2?ty:tx;
    if(q===1&&n%7<3){
      fr(g,-8,4,16,3,'#2c3037');
      for(let u=-8;u<8;u+=4)path(g,[u,7,u+2,4,u+4,4,u+2,7],'#f4b83a');
    }else if(q===2){
      fr(g,-8,4,16,1,'#ff9fc6');fr(g,-8,5,16,1,'#2b354e');
      if(n%2===0){circ(g,0,-1,4,'#452e55');star(g,0,-1,3.8,'#ffb98a')}
    }else if(q===3){
      fr(g,-8,3.5,16,2.5,'#32877e');
      for(let j=-8;j<8;j+=4)path(g,[j,5,j+2,3.8,j+4,5],'#d2efc9',.7);
    }else if(q===4){
      fr(g,-8,4,16,1.3,'#2c4562');
      if(n%3===0)for(let i=-6;i<7;i+=3)fr(g,i,4,1.5,1.3,'#c7e9ef');
    }else if(q===0&&n%6<2){
      fr(g,-8,5,16,1.5,'#924237');
      for(let i=-8;i<8;i+=4)fr(g,i,5,2,1.5,'#ffe9c2');
    }
    if(n%8===3){
      fr(g,-4,-4,8,6,'#16233455');fr(g,-5,-5,8,6,'#343c47');
      for(let i=-4;i<3;i+=2)fr(g,i,-4,.8,4,'#97a3a6');
    }
    g.restore();
  }
  function parking(g,x,y,n,d){
    const q=areaAt(x+2,y+2);
    for(let i=0;i<=n;i++){
      const u=x+i*9;
      fr(g,u,y,.76,d,['#f2ded2','#e1b152','#fa93b7','#fff6cf','#b0d1e4'][q]);
      if(i===n)break;
      fr(g,u+2,y+2,5.5,1.55,'#25253188');fr(g,u+1.6,y+1.5,5.5,1.2,'#d7d2ba');
      if((i+Math.floor(x/9))%5===2){
        fr(g,u+1,y+4,7,d-5,'#15203328');
        for(let j=5;j<d-2;j+=3)path(g,[u+1,y+j+2,u+8,y+j],'#ffedaa9c',.75);
      }else if(i%3===0){
        for(const k of [2,6])fr(g,u+k,y+6,1.1,d*.43,'#25163724');
      }
    }
    fr(g,x,y,n*9+1,.8,'#efebce');
  }
  function frontage(g,b){
    const {q,w,h}=b;
    if(!b.sign||w<58||h<44)return;
    g.save();g.translate(w/2,h-21);
    if(q===1){
      for(const side of [-1,1]){
        const x=side*12;
        circ(g,x+1,-7,7.6,'#15182690');circ(g,x,-8,7.5,'#a6a6a2');
        circ(g,x,-8,6.6,'#263242');
        g.save();g.translate(x,-8);
        for(let i=0;i<8;i++){g.rotate(Math.PI/4);path(g,[0,0,2,-2.5,6,-1,5,1],'#83949c')}
        circ(g,0,0,1.8,'#202c37');circ(g,0,0,1.1,'#ffb35b');g.restore();
      }
    }else if(q===2){
      const size=Math.min(w/2-3,73);
      fr(g,-size,-1,2*size,16,'#231830');
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const x=side*(size-3);
          path(g,[x,2+4*i,side*27,2+4*i],i===1?'#77f1eb':'#ee559a',1.45);
        }
        for(let x=28;x<size-7;x+=13)star(g,side*(x+6),6,4.7,'#ffcf68');
      }
      for(let x=-size+2;x<size;x+=3)circ(g,x,13,.75,'#fff0ab');
    }else if(q===3){
      const size=Math.min(84,w/2-4);
      fr(g,-size,-1,2*size,15,'#855638');
      for(let i=-size;i<size-1;i+=2)fr(g,i,-1,1.6,14,'#dcac69');
      for(const side of [-1,1]){
        for(let j=33;j<size-6;j+=17){
          const x=side*j;
          circ(g,x+1,7,6.1,'#59342880');
          for(let k=0;k<8;k++){
            const a=k*Math.PI/4;
            g.beginPath();g.moveTo(x,5);g.arc(x,5,5.6,a,a+.79);
            g.fillStyle=k%2?'#fff5ce':'#199d96';g.fill();
          }
          circ(g,x,5,.88,'#ed803d');
        }
      }
      if(w>115){
        fr(g,-27,-18,54,16,'#ffebc5');fr(g,-25,-16,50,12,'#207481');
        fr(g,-24,-15,49,11,'#3bbfc4');
        for(let j=0;j<20;j++)fr(g,-23+j*7%40,-14+j*3%10,4,.56,'#cdf7dcaa');
      }
    }else if(q===4){
      // A sloped blue-glass conservatory with a copper ridge.
      const size=Math.min(53,w/2-5);
      fr(g,-size,-16,size*2,16,'#183447');
      for(let x=-size+1;x<size-4;x+=5){
        fr(g,x,-15,4,6,'#70a4ba');fr(g,x,-8,4,7,'#2a5873');
        path(g,[x,-11,x+4,-14],'#c4ede98a',.9);
      }
      fr(g,-size,-9,size*2,1.4,'#c5885c');
    }else{
      for(let i=-24;i<=24;i+=6)star(g,i,-4,2.2,'#ffcf7e');
    }
    g.restore();
  }
  function arrows(g,i,j){
    const exits=EDGE[i][j];
    for(let d=0;d<4;d++){
      if(!exits[d]||!exits[(d+2)%4])continue;
      const dx=DX[d],dy=DY[d],width=dx?AXY.wid[j]:AXX.wid[i];
      if(width<2)continue;
      const lane=width>=4?width*2:width*4;
      const dist=(dx?AXX.wid[i]:AXY.wid[j])*8+34;
      const x=cxs[i]+dist*dx+lane*dy,y=cys[j]+dist*dy-lane*dx;
      if(tileP(x,y)!==T_ROAD||tileP(x+dx*18,y+dy*18)!==T_ROAD)continue;
      g.save();g.translate(x,y);g.rotate(d*Math.PI/2+Math.PI);
      fr(g,9,-lane,1.1,lane*1.95,'#d7d6c6ab');
      path(g,[-7,-1,1,-1,0,-3.3,7,0,0,3.3,1,1,-7,1],'#d2d3c3a6');
      for(let k=0;k<5;k++)fr(g,k*2-5,k%2-.7,.45,.52,'#45414a');
      g.restore();
    }
  }
  function roof(g,b){
    const {w,h,q,id}=b;
    if(w<32||h<28||b.kind===7||b.radio||rialtoIDs.has(id))return;
    g.save();
    const bottom=h-5,top=b.sign?h-22:h-7;
    // Raised parapets and a light-catching coping along the street.
    fr(g,2,2,w-4,1,'#fff6d58a');fr(g,2,3,w-4,1.5,'#1c17285f');
    fr(g,2,h-4,w-4,2,'#14172685');
    if(q===1){
      for(let k=0;k<(w>=88?2:1);k++){
        const x=12+k*17,y=12;
        circ(g,x+3,y+3,7,'#161f2b83');circ(g,x,y,7,'#292d38');
        circ(g,x,y,6,'#d28350');circ(g,x,y,5,'#ffc386');
        circ(g,x+.5,y+.5,4.6,'#71524a');circ(g,x+.5,y+.5,3.2,'#252730');
        for(let i=0;i<6;i++){
          g.save();g.translate(x,y);g.rotate(i*Math.PI/3);fr(g,3,-.4,2,.8,'#e1ac79');g.restore();
        }
      }
      if(w>65){
        fr(g,w-30,7,17,11,'#232a36');fr(g,w-29,8,15,9,'#a35035');
        for(let j=0;j<4;j++)fr(g,w-27+j*3,8,.7,9,'#e6a56a');
      }
    }else if(q===2){
      // A pink and turquoise theatre marquee with stepped ends.
      const u=w/2;
      for(let i=0;i<3;i++){
        const v=Math.min(w/2-3,40-i*4);
        fr(g,u-v,bottom-5+i*1.6,v*2,1.3,['#ff679f','#472049','#74ece5'][i]);
      }
      for(let i=6;i<w-5;i+=4)circ(g,i,4,.72,i%8===2?'#ffde82':'#ff739e');
      if(w>=64&&top>22){
        g.save();g.translate(w/2,13);
        fr(g,-24,-8,48,16,'#251735');fr(g,-23,-7,46,14,'#482153');
        for(const side of [-1,1])for(let i=0;i<3;i++){
          const x=side*(11+i*4);
          path(g,[x,-4,x+side*3,0,x,4],i===1?'#52ebe5':'#ff72a7',1.25);
        }
        star(g,0,0,7,'#ff7da1');star(g,0,0,4,'#ffe79d');g.restore();
      }
    }else if(q===3){
      if(b.kind!==3){
        // Reed canopy, turquoise blinds and planted terrace corners.
        for(let x=3;x<w-5;x+=3)fr(g,x,4,1.35,Math.min(11,h-10),'#f4c98580');
        for(let x=3;x<w-5;x+=6)fr(g,x,h-6,5.9,3,x%12===3?'#37b6a2':'#fff4c2');
      }
      if(w>48&&h>=38)for(const x of [11,w-11]){
        circ(g,x+1,12,6,'#593d3566');circ(g,x,11,5,'#fbdf9d');
        for(let k=0;k<8;k++){
          g.save();g.translate(x,11);g.rotate(k*.785+id);
          path(g,[0,0,3,-1.7,7,0,2,1.5],k%2?'#186451':'#439460');
          fr(g,.2,0,5,.36,'#96c864');g.restore();
        }
      }
    }else if(q===4){
      if(top>=20&&w>54){
        // Brick chimney stacks and copper ventilation ducts.
        for(const x of [w-24,w-15]){
          fr(g,x+2,9,7,9,'#101c3385');fr(g,x,6,7,9,'#a15e48');
          fr(g,x,6,7,1.6,'#e4b692');fr(g,x+1,8,5,5,'#553e3b');
          fr(g,x+2,9,3,3,'#211d26');
        }
      }
      for(let k=4;k<w-7;k+=6)fr(g,k,h-5,4.5,2.55,k%12===4?'#49648d':'#ebd3a9');
    }else{
      for(let i=4;i<w-4;i+=5)fr(g,i,h-5,3.4,2,i%10===4?'#cf5947':'#ffc676');
      if(w>=50&&top>20){
        fr(g,w-26,6,20,11,'#162530');fr(g,w-25,7,18,9,'#5295a0');
        for(let x=w-22;x<w-7;x+=4)fr(g,x,7,.7,9,'#d0e7dc');
        fr(g,w-25,11,18,1,'#264e5a');
      }
    }
    g.restore();
    frontage(g,b);
  }
  // Pose data stays outside actors and their saved state.
  const poses=new WeakMap();
  function move(p,dt){
    const pose=poses.get(p);
    if(!pose){poses.set(p,{x:p.x,y:p.y,dir:p.a,pace:0,phase:0});return}
    const d=Math.hypot(p.x-pose.x,p.y-pose.y);
    pose.x=p.x;pose.y=p.y;
    if(d>6||p.dead){pose.dir=p.a;pose.pace=0;return}
    pose.dir+=wrap(p.a-pose.dir)*(1-Math.exp(-dt*17));
    pose.pace+=(Math.min(1.55,d/Math.max(.001,dt*19))-pose.pace)*(1-Math.exp(-dt*21));
    pose.phase=(pose.phase+d*(pose.pace>1.12?.43:.60))%(2*Math.PI);
  }
  function motion(p,hero){
    const pose=poses.get(p),pace=pose?.pace??(p.anim?1:0),phase=pose?.phase??(p.anim||0);
    const style=hero?0:p.look||0;
    const stride=Math.sin(phase)*Math.min(2.6,pace*1.94);
    return {style,pace,phase,stride,angle:hero?p.a:pose?.dir??p.a,
      bob:Math.sin(phase*2)*pace*.16,look:pace<.15?.36*Math.sin(G.time*1.7+style):0};
  }
  function extras(p,pose,skin,hair,cloth){
    const {style,stride,pace}=pose;
    if(style===1||style===6){
      circ(ctx,-1.34,.1,.97,hair);circ(ctx,-2.14,stride*.18,.67,hair);
    }
    if(style===2||style===5){
      const color=style===2?'#e35340':'#63a5aa';
      circ(ctx,.13,0,1.42,color);fr(ctx,1,-1.05,1.37,2.1,color);
      fr(ctx,1.87,-1,.4,2,'#19213777');circ(ctx,-.28,-.43,.34,'#ffeede');
    }
    if(style===3){
      fr(ctx,-2.34,-1.54,1.65,3.05,'#152130');fr(ctx,-2.13,-1.27,1.27,2.52,'#965438');
      fr(ctx,-1.92,-1.2,.36,2.3,'#ffb25b');
    }
    if(style===4&&p.panic<=0){
      const x=-stride*.55;
      fr(ctx,x-.32,2.4,.6,.84,skin);fr(ctx,x-1.6,3,3.2,1.25,'#322231');
      fr(ctx,x-1.43,3.1,2.95,.49,'#b07545');
    }
    if(p.role==='runner'||p.role==='court')fr(ctx,-.35,-1.46,.63,2.92,'#ffefe3');
    if(style&&style%2===1&&weather.rain()>.27&&!p.role&&!p.panic&&!interior&&pace<1.38){
      ctx.save();ctx.translate(-.25,.25);ctx.rotate(.1*Math.sin(G.time*2+style));
      circ(ctx,.6,.84,3.85,'#0e122568');
      for(let i=0;i<8;i++){
        ctx.rotate(Math.PI/4);
        path(ctx,[0,0,3.92,0,3.1,1.3,2.77,2.77],i%2?cloth:shade(cloth,.65));
        path(ctx,[0,0,3.92,0],'#fff4d281',.13);
      }
      circ(ctx,0,0,.4,'#ffe1a3');ctx.restore();
    }
  }
  // Project collision normals into the car's forward and lateral axes.
  function hit(c,nx,ny,d){
    if(c.kind==='wreck'||!nx&&!ny||d<=0)return;
    const ca=Math.cos(c.a),sa=Math.sin(c.a);
    const x=nx*ca+ny*sa,y=ny*ca-nx*sa;
    const panel=Math.abs(x)>.72?(x<0?0:1):(y<0?2:3);
    const marks=c.panels??=[0,0,0,0];
    marks[panel]=Math.min(1,marks[panel]+d/(c.maxHp||100));
  }
  function damage(c,w,h){
    const loss=1-c.hp/(c.maxHp||100);
    if(loss<.015||c.kind==='wreck')return;
    ctx.save();ctx.scale(w/16,h/10);
    const marks=c.panels?.some(n=>n>0)?c.panels:[loss,0,0,0];
    for(let i=0;i<4;i++){
      const n=marks[i];if(!n)continue;
      ctx.save();
      if(i<2){
        ctx.scale(i===0?1:-1,1);
        path(ctx,[7,-2.8,5.6,-1.9,6.1,-.9,4.4,.8,6.5,-.35,6.2,-1.4,7.4,-1.8],'#352e36c9');
        path(ctx,[6.7,-2.65,5.6,-1.82,6,-.9,4.45,.8],'#e1d4b8',.22);
        if(n>=.2||loss>=.32){
          fr(ctx,6.29,-3.3,1.35,1.6,'#16161e');
          path(ctx,[7.8,-2,6.37,-1,7,.5,6.53,2,7.82,2.7],'#252533');
          path(ctx,[7.7,-2,6.72,-1,7.35,.5,6.8,2,7.82,2.7],'#aba69d',.32);
        }
        if(n>=.4||loss>=.48){
          const u=i?3.92:2.91;
          for(const [x,y] of [[-.94,-2.1],[.74,-1.92],[-1,1.93],[.74,2.8],[.55,.7]]){
            path(ctx,[u,-.3,u+x*.39,-.2+y*.6,u+x,y],'#e4faffcf',.16);
          }
          circ(ctx,u,-.3,.43,'#a9ccdb');
        }
      }else{
        ctx.scale(1,i===2?1:-1);
        path(ctx,[-5,3.4,-.8,2.83,1.7,3.31,4.9,3.18],'#332f39',.68);
        path(ctx,[-4.5,3.58,-.8,3.04,1.6,3.52,4.2,3.35],'#f2d4a3',.24);
        if(n>.19){
          path(ctx,[-2.8,4.18,-.5,3.37,1.6,3.68,3.5,4.22],'#121925');
          fr(ctx,1.4,3.8,1.34,1.02,'#272733');
        }
      }
      ctx.restore();
    }
    if(loss>=.4&&Math.max(marks[0],marks[1])>.05){
      const front=marks[0]>=marks[1];
      ctx.save();ctx.scale(front?1:-1,1);
      const bend=clamp(loss*2-0.65,0,1.3);
      path(ctx,[7.85,-3.6,7.85,3.55,7.2,2,7.1-bend,.5,7.45,-1.8],'#101823ef');
      path(ctx,[7.4,-3,6.45,-1.8,7.1-bend,.5,7.28,2.7],'#ffe7c0',.32);
      if(loss>=.6){
        path(ctx,[4,-2.8,5.6,-1.5,4.7,.35,6.3,1.8,4,2.7],'#1b2432bc');
        fr(ctx,6.35,1.86,1.4,1.45,'#131720')
      }
      ctx.restore()
    }
    if(loss>=.6&&!c.burn){
      const ca=Math.cos(c.a),sa=Math.sin(c.a);
      const dx=clamp(-c.vx*.085,-10,10)+2,dy=clamp(-c.vy*.085,-10,10)-9;
      for(let n=0;n<6;n++){
        const f=(G.time*.95+n/6)%1;
        ctx.globalAlpha=(1-f)*(loss>.8?.82:.55);
        circ(ctx,5+f*(dx*ca+dy*sa)+Math.sin(n*13+f*5)*f,f*(dy*ca-dx*sa),.78+f*2.7,loss>.8?'#332f37':'#a3abb2');
      }
    }
    ctx.restore();
  }
  return {arrows,paving,parking,roof,move,motion,extras,hit,damage};
})();
