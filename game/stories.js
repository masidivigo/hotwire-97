// The Last Tape. Only plain progress and the current destination enter the save.
// The Rialto ledger. Progress and the current leg are plain data in the existing save.
const underworld=(()=>{
  const teams=[{name:'ATLAS',boss:'VERA',color:'#ff9d57',base:1},{name:'SABLE',boss:'EZRA',color:'#bd9cff',base:2}];
  let rec,stops;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const zone=q=>boroughs[q].name;
  const owner=q=>teams[rec.control[q]];
  function reset(file,curbs){
    rec=file.under??={chapter:0,side:null,trust:[0,0],control:[-1,0,1,1,0],ending:null,jobs:0};
    stops=boroughs.map((_,q)=>curbs.filter(p=>areaAt(p.x,p.y)===q))
  }
  function options(){
    const a=rec.side??0,b=1-a;
    if(rec.chapter===0)return teams.map((g,i)=>({side:i,to:g.base,pay:1400,label:g.name,who:g.boss}));
    if(rec.chapter===1)return [
      {side:a,to:teams[b].base,pay:2600,label:'STAY LOYAL',who:teams[a].boss},
      {side:b,to:teams[a].base,pay:3500,label:'SWITCH SIDES',who:teams[b].boss}
    ];
    if(rec.chapter===2)return [
      {side:a,to:0,pay:4800,label:'SELL THE DEED',who:teams[a].boss},
      {side:-1,to:0,pay:1800,label:'SAVE RIALTO',who:'JUNE'}
    ];
    return teams.map((g,i)=>{
      const targets=[1,2,3,4].filter(q=>rec.control[q]!==i&&q!==g.base);
      const q=targets.length?targets[rec.jobs%targets.length]:([3,4][rec.jobs%2]);
      return {side:i,to:q,pay:1200+150*Math.max(0,rec.trust[i]),label:g.name+' / '+zone(q),who:g.boss}
    })
  }
  function card(m){
    const ally=teams[rec.side??0],rival=teams[1-(rec.side??0)];
    if(m){
      const stage=m.leg+1;
      return ['CONTRACT  /  '+stage+' OF '+m.path.length,'THE RIALTO LEDGER',
       instruction(m)+' in '+zone(m.q)+'. '+(stage<m.path.length?'Next stop · '+zone(m.path[stage].q)+'. ':'')+'Fee $'+fmt(m.reward)+' on completion.']
    }
    if(!rec.chapter)return ['01  /  MILO','THE RIALTO LEDGER','I found a book of debts under seat 97. Both crime syndicates want it. Vera runs Atlas in Foundry. Ezra runs Sable on South Strip. Choose a buyer, then collect the book at the Rialto.'];
    if(rec.chapter===1)return ['02  /  IRIS','THE OTHER SIGNATURE','You gave the book to '+ally.boss+'. Check the last page. Both gangs signed for the cinema. Pick me up by car in West End. Stay with '+ally.name+' or switch to '+rival.name+'. Whoever gets my testimony takes a rival district.'];
    if(rec.chapter===2)return ['03  /  JUNE','THE LAST SCREEN','Iris found the original deed. Collect it in Palm Heights. '+ally.boss+' wants the Rialto for a private club. Sell it or meet me on foot to keep it public (+$250 on shifts ending in Rialto).'];
    return ['DISTRICT CONTRACTS  /  '+rec.jobs+' DONE',rec.ending==='free'?'HOUSE FULL':'PRIVATE SHOW',
      (rec.ending==='free'?'The Rialto belongs to the city. Rialto shifts now pay an extra $250. ':'The old box office now checks names at the door. ')+
      'Choose a syndicate for a new job. Meet its contact, then deliver by car. Loyalty raises your fee. Rialto stays as you left it.']
  }
  function instruction(m){
    return m.mode==='car'?'Stop in a car':m.mode==='foot'?'Meet '+m.who+' on foot':'Meet '+m.who
  }
  function locate(q,origin){
    const list=stops[q];let best,score=Infinity;
    for(const s of list){
      const d=dist(s,origin),rank=d<130?5000-d:d;
      if(rank<score){score=rank;best=s}
    }
    return best
  }
  function leg(m,i,from){
    const p=m.path[i];Object.assign(m,p,{leg:i,hold:0,time:65+dist(from,p)/13});
  }
  function start(o,close){
    if(G.mission||G.state!=='story')return;
    const ch=rec.chapter,first=ch===0?0:ch===1?4:ch===2?3:teams[o.side].base;
    const a=locate(first,P),b=a&&locate(o.to,a);
    if(!b){$('receipt').textContent=tr('No route available');return}
    const path=[{...a,q:first,who:['MILO','IRIS','JUNE'][ch]||o.who,mode:ch===1?'car':'any'},
      {...b,q:o.to,who:o.who,mode:ch===1||ch===3?'car':ch===2?'foot':'any'}];
    const m={type:'story',under:true,path,reward:o.pay,team:o.side};
    leg(m,0,P);G.mission=m;close();navigation.sync();sfx.ring()
  }
  function choices(option,close){
    options().forEach((o,i)=>option((i+1)+' / '+o.label+' · $'+fmt(o.pay),()=>start(o,close)))
  }
  function tags(){
    $('respect').replaceChildren();
    for(let i=0;i<2;i++){
      const el=document.createElement('span'),n=rec.trust[i];
      el.style.color=teams[i].color;
      el.textContent=tr(teams[i].name+'  '+(n>=0?'+':'')+n+'  ·  '+rec.control.filter(v=>v===i).length+' / 5');
      $('respect').append(el)
    }
  }
  function tick(m,dt,credit,open){
    const c=P.car,p=c||P;
    if(dist(p,m)>24||(m.mode==='foot'&&c)||(m.mode==='car'&&!c)||(c&&Math.hypot(c.vx,c.vy)>15)){
      m.hold=0;return
    }
    m.hold+=dt;if(m.hold<.6)return;
    if(c)c.vx=c.vy=c.lat=0;
    if(m.leg===0){
      leg(m,1,p);navigation.sync();writeSave();sfx.door();
      toast(instruction(m)+' · '+zone(m.q),2700);return
    }
    const side=m.team,old=rec.control[m.q],ch=rec.chapter;
    if(side>=0){
      rec.trust[side]=Math.min(10,rec.trust[side]+2);
      rec.trust[1-side]=Math.max(-5,rec.trust[1-side]-1);
      rec.side=side
    }else rec.trust=rec.trust.map(n=>Math.max(-5,n-1));
    rec.control[m.q]=side;credit(m.q,side<0?3:1);
    if(ch===2)rec.ending=side<0?'free':'sold';
    if(ch<3)rec.chapter++;else rec.jobs++;
    G.mission=null;G.boothCd=5;addMoney(m.reward,undefined,undefined,true);arcade.award(m.reward,"STORY",true);sfx.door();
    navigation.sync();hud();
    const status=side<0?'INDEPENDENT':teams[side].name;
    open('+$'+fmt(m.reward)+' · '+zone(m.q)+(old===side?' / ':' → ')+status,false,true)
  }
  function label(m){
    return '<b>UNDERWORLD '+(m.leg+1)+'/2</b> · '+Math.ceil(m.time)+'s<br>'+instruction(m)+' · '+zone(m.q)
  }
  function map(g){
    if(!rec||(!rec.chapter&&!G.mission?.under))return;
    g.save();
    for(let y=0;y<TH;y+=3){
      let start=0,prev=rec.control[districts[y*TW]];
      for(let x=3;x<TW+3;x+=3){
        const id=x>=TW?-2:rec.control[districts[y*TW+x]];
        if(id===prev)continue;
        if(prev>=0)fr(g,start,y,x-start,3,teams[prev].color+'32');
        start=x;prev=id
      }
    }
    g.restore()
  }
  function badge(g,q,x,y){
    if(!rec||(!rec.chapter&&!G.mission?.under))return;
    const t=owner(q),s=t?.name||'FREE',w=g.measureText(tr(s)).width+8;
    fr(g,x-w/2,y+5,w,11,'#101427ed');g.fillStyle=t?.color||'#85f5d4';g.fillText(tr(s),x,y+14)
  }
  return {reset,choices,tick,card,tags,label,map,badge,instruction,owner,get record(){return rec}}
})();

const stories=(()=>{
  let file,stops;
  const teal='#73f5df';
  const names=['THE LAST TAPE','SIDE A / SIDE B','ONE MORE SHOW','CREDITS'];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function reset(save){
    file={chapter:0,route:null,rep:[0,0,0,0,0],...save?.story};
    stops=city.stops();crews.reset(file,stops);underworld.reset(file,stops);
    $('episode').hidden=true;
    $('radio').hidden=true;
    $('brief').hidden=true;
  }
  function credit(q,n=1){
    file.rep[q]=clamp(file.rep[q]+n,-5,10);
  }
  function shift(m){
    const q=areaAt(m.x,m.y),extra=Math.max(0,file.rep[q])*25+(q===0&&file.under.ending==='free'?250:0);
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
  // Radio Zero. Each pair identifies a district and the arrival condition.
  const reels=[["La voce fantasma", "Dead air", "JUNE", "0f1c", "Ho appena intervistato il sindaco. Poi mi ha chiamato per chiedere come fosse andata. Recupera la bobina e portala a Nora.", "I just interviewed the mayor. Then he called to ask how it went. Take the reel to Nora.", "Sulla bobina c’è una risata prima della domanda. Qualcuno conosce già il copione.", "The laugh comes before the question. Somebody knows the script."], ["Il tassametro", "On the meter", "NORA", "1c4w0f", "Dino, il tassista, ha riconosciuto la voce. Prendilo in auto e aspetta fuori dallo studio. Stavolta paga lui.", "Dino the cabbie knows the voice. Pick him up and wait outside the studio. This time he pays.", "Dino ha lasciato una ricevuta. Alla voce destinazione ha scritto «ieri».", "Dino left a receipt. Under destination he wrote “yesterday”."], ["Prova di applausi", "Canned applause", "DINO", "4w2s", "Lo studio affitta il pubblico a ore. Lascia che finiscano di applaudire e porta il nastro al Vela senza sbattere.", "The studio rents audiences by the hour. Wait for the applause to die and take the tape to Vela without a dent.", "Il pubblico è sempre lo stesso. Dodici persone. Una è mia madre.", "Same crowd every time. Twelve people. One of them is my mother."], ["La foto mossa", "Motion blur", "NORA", "2p0f", "Mi serve la foto del furgone della TV. Passa davanti alla vetrina mentre scatto, poi vieni a piedi a vedere la stampa.", "I need a shot of the TV van. Drive past the window as I shoot, then walk over to see the print.", "Sul vetro si legge il nome del proprietario. È la nostra radio.", "The owner’s name is reflected in the glass. It’s our own station."], ["Una busta per due", "One envelope too many", "JUNE", "0f3c", "La foto può finire in prima pagina o sulla scrivania di Vale. Lui paga meglio. Io, al massimo, posso dedicarti un disco.", "That photo can make the front page or land on Vale’s desk. He pays better. I can dedicate a record to you.", "Ho fatto una copia. Va bene fidarsi, ma lavoro alla radio.", "I made a copy. Trust is nice, but I work in radio."], ["Il sosia", "The stand-in", "DINO", "3c1f", "L’uomo della foto si chiama Lino. Imita il sindaco per battesimi e inaugurazioni. Portalo in fonderia. Entra a piedi.", "The man in the photo is Lino. He does the mayor at christenings and openings. Drive him to Foundry. Walk in.", "Lino ha aperto bocca ed è partito un applauso. Anche qui.", "Lino opened his mouth. Applause. Even here."], ["Due minuti di silenzio", "A moment of silence", "LINO", "1f4w", "Ho firmato un contratto di esclusiva. Per parlare con me dovete aspettare la pubblicità. Ci vediamo a West End.", "My voice is under contract. You’ll have to wait for the ad break to talk to me. Meet me in West End.", "Lo sponsor è un’impresa di demolizioni. Il jingle è un rumore di vetri rotti.", "The sponsor is a demolition firm. Their jingle is breaking glass."], ["Solo andata", "One way", "JUNE", "4c2b0c", "Segui il percorso del vecchio autobus. Alla prima fermata cambia auto e vieni alla seconda. Dino riconosce le targhe meglio delle facce.", "Follow the old bus route. Switch cars at the first stop and meet me at the second. Dino remembers plates better than faces.", "Tre fermate cancellate dalla mappa. In tutte e tre le case sono ancora abitate.", "Three stops erased from the map. People still live at all three."], ["Cemento fresco", "Wet cement", "NORA", "0w1p3f", "Aspetta che apra il cantiere. Passa sul sensore a velocità sostenuta. Poi porta il contatore a Iris.", "Wait for the site to open. Drive over the sensor at speed. Then take the counter to Iris.", "È passato un veicolo. Il contatore ne segna ottanta. Ecco perché serve una tangenziale.", "One car went past. The meter says eighty. No wonder they need a bypass."], ["L’originale", "The original", "IRIS", "3f0s", "Qui c’è il tracciato vero. Se lo vede June domani lo vedono tutti. Se lo vede Vale, domani avremo un’offerta.", "This is the real route. Show June and tomorrow everyone sees it. Show Vale and tomorrow we get an offer.", "La firma in fondo è di Dino. Non gli avevo mai chiesto il cognome.", "Dino signed the bottom. I never asked his last name."], ["Parentele", "Family business", "DINO", "2c3w4f", "Vale è mio fratello. È nato sette minuti prima e li ha messi in fattura. Portami da lui, aspetta fuori, poi cerca Nora.", "Vale is my brother. Born seven minutes earlier and billed me for them. Drive me there, wait outside, then find Nora.", "Mi ha offerto un posto da autista. Dopo trent’anni di taxi, finalmente farei carriera.", "He offered me a driving job. Thirty years in a cab and finally a promotion."], ["Il coro", "The choir", "LINO", "4f1c2w", "I dodici del pubblico vogliono testimoniare. Raccogli le firme e porta il foglio alla prova del coro. Aspetta il ritornello.", "The twelve audience members want to testify. Collect signatures and bring them to choir practice. Wait for the chorus.", "Tredici firme. Qualcuno ha firmato anche per il sindaco.", "Thirteen signatures. Someone signed for the mayor too."], ["A luci spente", "Lights out", "JUNE", "2c0b1s", "Il generatore della radio è sparito. Ritira quello del cinema, cambia mezzo al Rialto e portalo intero allo studio.", "Our generator is gone. Collect the cinema’s spare, swap cars at Rialto and get it to the studio in one piece.", "La luce è tornata. Il microfono era acceso. Da quanto, esattamente?", "Power’s back. The mic was live. For how long, exactly?"], ["La telefonata", "The call", "NORA", "1w3p4p", "Qualcuno vende in diretta i terreni degli ascoltatori. Registra la chiamata e attraversa i due punti di ascolto senza fermarti.", "Someone is auctioning listeners’ homes live on air. Record the call and drive through both listening posts at speed.", "La voce è quella di June. Ma June era seduta qui accanto a me.", "That’s June’s voice. But June was sitting right next to me."], ["Il prezzo del silenzio", "The price of silence", "VALE", "3c2f", "Ho comprato i diritti su tutte le voci. Anche sulla tua, se mai parlerai. Porta il contratto a me o a quella ficcanaso di June.", "I own every voice in town. Yours too, if you ever speak. Bring me the contract or give it to that snoop June.", "Manca una clausola. È incisa sul retro di un disco promozionale.", "One clause is missing. It’s on the back of a promotional record."], ["Lato B", "Flip side", "IRIS", "2f4s0w", "Il vinile è sottile come un’ostia. Portalo intatto da West End e aspetta che Milo trovi un giradischi.", "That record is wafer thin. Get it safely to West End and wait at Rialto while Milo finds a turntable.", "I diritti scadono se la città resta in silenzio per dieci secondi.", "The rights expire if the city falls silent for ten seconds."], ["Prove generali", "Dress rehearsal", "MILO", "0p1p4w", "Ho sincronizzato i semafori con la musica. Prova i primi due incroci di corsa, poi fermati al terzo per il segnale.", "I synced the lights to the music. Take the first two junctions at speed and stop at the third for the cue.", "Nove secondi. Poi Dino ha suonato il clacson. Dice che era un saluto.", "Nine seconds. Then Dino honked. He says he was saying hello."], ["Cambio di programma", "Change of plans", "DINO", "4c3b2f", "Stasera lascio il taxi. Portami a salutare mio fratello, prendi un’altra macchina e consegna le chiavi a June.", "I’m quitting the cab tonight. Drive me to my brother, switch cars and hand June the keys.", "Le chiavi aprono anche la cabina di regia. Mio fratello è un uomo di poche serrature.", "The keys fit the control booth too. My brother is a man of few locks."], ["Dieci secondi", "Ten seconds", "JUNE", "2s1q0p", "Porta il disco allo studio senza urti. Resta fermo dieci secondi al segnale e passa dal Rialto prima che riparta la musica.", "Bring the record to the studio without a scratch. Hold still for ten seconds at the cue, then race past Rialto before the music returns.", "Dieci secondi esatti. È la prima volta che sento il mare da qui.", "Ten seconds exactly. First time I’ve heard the sea from here."], ["Chi resta in onda", "Who stays on air", "LINO", "0f3c", "La frequenza è libera. June vuole aprire i microfoni alla città. Vale offre un assegno con parecchi zeri. Decidi tu chi parla per primo.", "The frequency is free. June wants open mics for the city. Vale has a cheque with a lot of zeroes. You decide who speaks first.", "Si accende la spia rossa.", "The red light comes on."]];
  const beats30=[["Nora ha il nastro. Sul cartone leggo la data di domani.", "Nora has the tape. Tomorrow’s date is on the box."], ["Dino ha spento la radio. La voce viene dal tassametro.", "Dino switched the radio off. The voice is coming from the meter."], ["La signora in prima fila ha chiesto il bis.", "The lady in the front row asked for an encore."], ["Ho la foto. Non togliere il casco, sei venuto bene.", "Got the shot. Leave your helmet on. You look good in it."], ["June ha già preparato il titolo.", "June already has a headline."], ["Lino non riesce a smettere. Ha appena inaugurato un tombino.", "Lino can’t stop. He just opened a manhole with a ribbon."], ["È partita la pubblicità. Lino, parla!", "The ads are on. Lino, speak!"], ["Lascia qui la macchina. Cercane un’altra.", "Leave this one. Find another car."], ["Sbarra aperta. Fai scattare il sensore.", "Gate’s open. Trigger that sensor."], ["La mappa è arrotolata nel sedile. Niente ammaccature.", "Map’s tucked in the seat. No dents."], ["Vale ha lasciato il tassametro acceso per dispetto.", "Vale left the meter running out of spite."], ["C’è una firma a matita. Tienila all’asciutto.", "One signature’s in pencil. Keep it dry."], ["Il generatore pesa. Ci serve un’altra auto.", "Heavy generator. We need another car."], ["Sono tutti in ascolto. Passa senza fermarti.", "Everybody’s listening. Drive straight through."], ["Non aprire la busta. Io l’ho già fatto.", "Don’t open the envelope. I already did."], ["Il disco è sul sedile. Occhio alle buche.", "Record’s on the seat. Watch the potholes."], ["Primo semaforo a tempo. Proviamo il secondo.", "First light on the beat. Try the second."], ["Dino lascia le chiavi. Trova un’altra auto.", "Dino’s handed over his keys. Find another car."], ["Ora fermati al segnale. Dieci secondi interi.", "Now stop at the signal. Ten full seconds."], ["June aspetta in diretta. Non farla aspettare troppo.", "June’s live. Don’t leave her hanging."]];
  function beat30(m){
    if(m.leg===0)return '';
    if(m.side&&m.id30===19)return bi('Vale ha già comprato lo spazio pubblicitario.','Vale has already bought the ad break.');
    if(m.side&&m.id30===4)return bi('Vale vuole anche il negativo.','Vale wants the negative too.');
    if(m.leg>1)return bi(['Segnale ricevuto.','Ultima tappa.','Ci siamo quasi.'][m.id30%3],['Signal received.','Last stop.','Almost there.'][m.id30%3]);
    return bi(...beats30[m.id30])
  }
  const serial=()=>file.radioZero??={index:0,choices:[]};
  const bi=(it,en)=>italian?it:en;
  const action30={
    f:['A piedi','On foot'],c:['Fermati in auto','Stop in a car'],b:['Cambia auto e fermati','Swap cars and stop'],
    s:['Fermati senza danni nuovi','No new damage · stop'],p:['Passa a 30+ km/h','Pass at 30+ km/h'],
    w:['Sosta 3 s in auto','Wait 3 s in a car'],q:['Sosta 10 s in auto','Wait 10 s in a car']
  };
  const need=m=>m.mode==='q'?10:m.mode==='w'?3:m.mode==='p'?0:.35;
  const instruction30=m=>bi(...action30[m.mode]);
  const fee30=(i,b)=>850+i*125+(b?950:0);
  function stage30(m,k){
    const from=P.car||P;
    Object.assign(m,m.path[k],{leg:k,hold:0,time:48+distance(from,m.path[k])/14,broken:false});
    if(m.id30===18&&k===2)m.time=22+distance(from,m)/25;
    if(m.mode==='b'&&P.car)P.car.wireMark=m.mark;
    if(m.mode==='s'&&P.car){P.car.wireSeal=m.mark;m.health=P.car.hp}
  }
  function launch30(side){
    if(G.state!=='story'||G.mission)return;
    const i=serial().index,row=reels[i];if(!row)return;
    const path=[];let from=P.car||P;
    for(const [k,pair] of row[3].match(/../g).entries()){
      const final=(k+1)*2===row[3].length,choice=final&&i%5===4;
      const q=choice?(side?3:0):+pair[0],mode=pair[1];
      const list=stops.filter(s=>areaAt(s.x,s.y)===q&&distance(s,from)>190);
      list.sort((a,b)=>distance(a,from)-distance(b,from));
      const pt=list[(i*3+k)%Math.min(6,list.length)];
      if(!pt){$('receipt').textContent=tr('No route available');return}
      const who=choice?(side?'VALE':'JUNE'):k===0?row[2]:['NORA','DINO','DINO','NORA','JUNE','LINO','LINO','NORA','IRIS','JUNE','VALE','LINO','MILO','NORA','VALE','MILO','MILO','DINO','JUNE','LINO'][i];
      path.push({...pt,q,mode,who});from=pt
    }
    const m={type:'story',radioZero:true,id30:i,side,path,mark:'RZ'+i+'-'+G.time,reward:fee30(i,side)};
    G.mission=m;stage30(m,0);navigation.sync();close();sfx.ring()
  }
  function epilogue30(){
    const a=serial().choices,publicVote=a.filter(n=>!n).length;
    if(!a[3])return publicVote>=3?bi('Dino apre i microfoni alla città. Il primo a chiamare è il sindaco. Vuole sapere se oggi ha già parlato.','Dino opens the lines. The mayor calls first. He wants to know if he has already spoken today.'):
      bi('June è in onda. Vale possiede ancora gli archivi. Ogni volta che June dice «libertà», parte una pubblicità.','June is on air. Vale still owns the archive. Every time June says “freedom”, an ad plays.');
    return publicVote>=2?bi('Vale si compra la frequenza. Nora distribuisce le copie. A mezzanotte ogni taxi trasmette Radio Zero.','Vale buys the frequency. Nora hands out copies. At midnight every cab broadcasts Radio Zero.'):
      bi('Vale manda in onda un disco di applausi. Dino chiude il tassametro. Stavolta la corsa l’hai pagata tu.','Vale plays a record of applause. Dino stops the meter. This time the ride was on you.')
  }
  function show30(){
    const s=serial(),m=G.mission,i=s.index,row=reels[i],prev=reels[i-1];
    const box=$('options');box.replaceChildren();$('respect').replaceChildren();
    $('receipt').textContent=tr(m&&m.leg?beat30(m):prev?bi(prev[6],prev[7]):bi('Una serie in venti puntate','A twenty-part serial'));
    $('chapter').textContent=tr('RADIO ZERO  /  '+(row?String(i+1).padStart(2,'0')+' · '+row[2]:'20 / 20'));
    $('episodeTitle').textContent=tr(row?bi(row[0],row[1]):bi('Fine delle trasmissioni','Signing off'));
    $('dialogue').textContent=tr(row?bi(row[4],row[5]):epilogue30());
    $('respect').textContent=tr(m?instruction30(m)+' · '+boroughs[m.q].name+' · '+(m.leg+1)+'/'+m.path.length:
      (s.choices.length?s.choices.map(b=>b?'VALE':'JUNE').join('  ·  '):''));
    function btn(t,fn){const b=document.createElement('button');b.textContent=tr(t);b.onclick=fn;box.append(b)}
    if(m){btn('RESUME',close);btn('DROP CALL',()=>{G.mission=null;G.boothCd=5;navigation.sync();close()})}
    else if(row){
      const choice=i%5===4;
      btn((choice?'1 / JUNE':bi('INIZIA','BEGIN'))+'  ·  $'+fmt(fee30(i,0)),()=>launch30(0));
      if(choice)btn('2 / VALE  ·  $'+fmt(fee30(i,1)),()=>launch30(1))
    }
    $('switchStory').hidden=$('syndicate').hidden=true;
    $('radioTab').hidden=!!m;$('radioTab').textContent=tr('6 / CITY STORIES');
    $('radioTab').onclick=()=>{G.state='play';open()};
    $('episode').hidden=false;$('reel').scrollTop=0;pressed=null
  }
  function tick30(m,dt){
    const c=P.car,p=c||P,v=c?Math.hypot(c.vx,c.vy):0;
    if(m.mode==='s'&&c){
      if(c.wireSeal!==m.mark){c.wireSeal=m.mark;m.health=c.hp}
      if(c.hp<m.health-.01)return endMission(false,bi('Carico danneggiato · Riprova in Radio Zero','Damaged cargo · Retry in Radio Zero'));
      m.health=c.hp
    }
    if(distance(p,m)>23||(m.mode==='f'?!!c:!c)||(m.mode==='p'?v<30/.504:v>=(need(m)>1?4:17))||
       (m.mode==='b'&&c?.wireMark===m.mark)){m.hold=0;return}
    m.hold+=dt;if(m.hold<need(m))return;
    if(m.leg+1<m.path.length){
      stage30(m,m.leg+1);navigation.sync();sfx.door();writeSave();
      toast(beat30(m),3900);return
    }
    const s=serial();if(m.id30%5===4)s.choices.push(m.side);s.index++;
    G.mission=null;G.boothCd=5;credit(m.q);addMoney(m.reward,undefined,undefined,true);arcade.award(m.reward,'RADIO ZERO',true);
    navigation.sync();hud();open(null,false,false,true);
    $('receipt').textContent=tr('+$'+fmt(m.reward)+'   /   '+bi(reels[m.id30][6],reels[m.id30][7]))
  }

  function open(receipt,street=false,under=false,zero=false){
    if(G.state!=='play'||interior||G.mission&&G.mission.type!=='story')return;
    releaseControls();writeSave();G.state='story';updateAudio();
    const i=file.chapter,air=file.route==='air',m=G.mission;
    if(zero||m?.radioZero)return show30();
    $('radioTab').hidden=!!m;$('radioTab').textContent=tr('6 / RADIO ZERO');
    $('radioTab').onclick=()=>{G.state='play';open(null,false,false,true)};
    const lines=[
      ['JUNE / WAVE 97','Milo found a cassette in an old projector case. The last gig at the Rialto, before the roof came down. Meet him inside the green ring in Foundry. Walk in or slow down in a car.'],
      ['MILO / PROJECTIONIST','Hear that whistle before the encore? That’s my dad. June wants the whole city to hear it. Vale wants the only copy for his collection. Your call.'],
      air?['JUNE / WAVE 97','We played the tape. Now half the city is outside the Rialto. Take my portable transmitter to Milo. We’re going live.']:
        ['VALE / COLLECTOR','The screening is private. June can have her recorder back. Take it to South Strip. Leave the cassette with me.'],
      air?['MILO / RIALTO','They whistled back. A thousand people, right on cue. I wish he could have heard it.']:
        ['JUNE / SOUTH STRIP','Vale got the tape. I kept the microphone running outside his door. All you can hear is one man clapping.']
    ];
    street=street||!!m?.crew;
    under=under||!!m?.under;
    if(under){
      const [speaker,title,line]=underworld.card(m);
      $('chapter').textContent=tr('UNDERWORLD  /  '+speaker);
      $('episodeTitle').textContent=tr(title);
      $('dialogue').textContent=tr(line);
    }else if(street){
      const [speaker,title,line]=crews.card(m);
      $('chapter').textContent=tr('STREET LIFE  /  '+speaker);
      $('episodeTitle').textContent=tr(title);
      $('dialogue').textContent=tr(line);
    }else{
      $('chapter').textContent=tr('CITY STORIES  /  0'+(i+1)+'   •   '+lines[i][0]);
      $('episodeTitle').textContent=tr(names[i]);
      $('dialogue').textContent=tr(lines[i][1]);
    }
    $('receipt').textContent=tr(typeof receipt==='string'?receipt:'');
    $('respect').replaceChildren();
    boroughs.forEach((b,q)=>{
      const tag=document.createElement('span');tag.style.color=b.accent;
      tag.textContent=tr(b.name+' '+(file.rep[q]>=0?'+':'')+file.rep[q]);$('respect').append(tag);
    });
    if(under)underworld.tags();
    const buttons=$('options');buttons.replaceChildren();
    function option(text,action){
      const b=document.createElement('button');b.textContent=tr(text);b.onclick=action;buttons.append(b);
    }
    if(m){
      option('RESUME',close);
      option('DROP CALL',()=>{G.mission=null;G.boothCd=5;close()});
    }else if(under)underworld.choices(option,close);
    else if(street)crews.choices(option,close);
    else if(i===1){
      option('1  /  ON AIR  ·  $1,000',()=>launch('air'));
      option('2  /  SELL  ·  $2,500',()=>launch('sell'));
    }else if(i<3)option(i===0?'MEET MILO  ·  $900':air?'GO LIVE  ·  $2,100':'RETURN THE RECORDER  ·  $1,100',()=>launch(file.route));
    if(!m&&!under){
      option('4 / '+(file.crews.ending?'ENCORE':'SOUNDCHECK'),encore.open);
      buttons.lastChild.id='gig';
    }
    const toggle=$('switchStory');
    toggle.hidden=!!m||under;
    const tab=$('syndicate');tab.hidden=!!m;
    tab.textContent=tr(under?'5 / CITY STORIES':'5 / UNDERWORLD');
    tab.onclick=()=>{if(!G.mission&&G.state==='story'){G.state='play';open(null,false,!under)}};
    $('reel').scrollTop=0;
    toggle.textContent=tr('3  /  '+(street?'THE LAST TAPE':'STREET LIFE'));
    toggle.onclick=()=>{
      if(G.mission||G.state!=='story')return;
      G.state='play';open(null,!street);
    };
    pressed=null;$('episode').hidden=false;
  }
  function key(k){
    if(encore.active){encore.key(k);return true}
    if(G.state==='story'){
      if(k==='Escape'||k==='KeyC')close();
      if(k==='Digit4')$('gig')?.click();
      if(k==='Digit3'&&!$('switchStory').hidden)$('switchStory').click();
      if(k==='Digit6'&&!$('radioTab').hidden)$('radioTab').click();
      if(k==='Digit5'&&!$('syndicate').hidden)$('syndicate').click();
      if(['Digit1','Digit2','Enter','NumpadEnter'].includes(k)){
        const btn=$('options').children[k==='Digit2'?1:0];
        if(btn&&btn.id!=='gig')btn.click();
      }
      return true;
    }
    if(G.state!=='play'||interior)return false;
    if(k==='Digit6'&&!G.mission){open(null,false,false,true);return true}
    if(k==='KeyC'){open();return true}
    if(k==='KeyU'){open(null,false,true);return true}
    if(k==='KeyR'){fm.tune();return true}
    return false;
  }
  function tick(m,dt){
    if(m.time<=0)return endMission(false,m.radioZero?bi('Tempo scaduto · Riprova in Radio Zero','Time up · Retry in Radio Zero'):'CALL MISSED · Retry in STORY');
    if(m.radioZero)return tick30(m,dt);
    if(m.under)return underworld.tick(m,dt,credit,open);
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
      addMoney(m.reward,undefined,undefined,true);arcade.award(m.reward,"STORY",true);sfx.door();
      hud();open(m.who+'  ·  +$'+fmt(m.reward),true);
      return;
    }
    const i=file.chapter++,air=m.route==='air';
    file.route=m.route;credit(m.q,2);
    if(i===1)credit(air?3:4,-1);
    fm.news(i===0?'tape':i===1?(air?'air':'sale'):(air?'live':'private'),true);
    G.mission=null;G.boothCd=5;
    addMoney(m.reward,undefined,undefined,true);arcade.award(m.reward,"STORY",true);sfx.door();
    toastT=0;$('toast').classList.remove('on');
    hud();open(m.who+'  ·  +$'+fmt(m.reward)+'  ·  '+boroughs[m.q].name+' +2');
  }
  function label(m){
    const d=distance(P.car||P,m);
    const hint=m.hold?'Meeting '+m.who+'…':d<50?(P.car?'Slow down in the ring':'Walk into the ring'):'Meet '+m.who;
    if(m.radioZero)return '<b>RADIO ZERO '+(m.id30+1)+'/20</b> · '+Math.ceil(m.time)+'s<br>'+(m.leg+1)+'/'+m.path.length+' · '+instruction30(m)+(m.hold&&need(m)>1?' '+Math.ceil(need(m)-m.hold)+'s':'')+' · '+boroughs[m.q].name;
    if(m.under)return underworld.label(m);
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
      ctx.beginPath();ctx.arc(x,y,21,-Math.PI/2,Math.PI*2*Math.min(1,m.hold/(m.radioZero?Math.max(.01,need(m)):m.under?.6:.35))-Math.PI/2);
      ctx.strokeStyle='#fff9ce';ctx.lineWidth=3.2;ctx.stroke();
    }
    person({x:m.sx,y:m.sy,a:m.a-Math.PI/2,skin:'#cf936d',hair:'#251827',col:m.under?['#ff9d57','#bd9cff'][m.team]||teal:m.crew?(m.side?'#ff66b6':'#ffa344'):m.who==='MILO'?'#ff965e':m.who==='JUNE'?teal:'#ccccff',anim:0},cx,cy,false);
    ctx.font='bold 6px monospace';ctx.textAlign='center';
    fr(ctx,m.sx-cx-13,m.sy-cy-18,26,9,'#0a1922');
    ctx.fillStyle=teal;ctx.fillText(tr(m.who),m.sx-cx,m.sy-cy-11);ctx.restore();
  }
  function ui(){
    const m=G.mission;
    $('brief').hidden=!!m;
    $('brief').textContent=tr(file.chapter===3?'STORIES':'STORY  /  0'+(file.chapter+1));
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
