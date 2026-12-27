// « Prochain départ » et « prochain appel » : ellipse. Les panneaux s'effacent, l'heure défile en grand et la garde avance vraiment,
// par petites tranches à chaque image : jamais de calcul en un bloc, donc jamais d'écran figé.
export const LAPSE={fade:350,run:2800,lead:3,before:12,tail:8,minGap:8,maxGap:180,retry:10,retries:6};
const ease=k=>(1-Math.cos(k*Math.PI))/2;
// Heure d'arrivée : le prochain appel de la journée qui convient à l'engin, sinon dans une heure environ.
export function lapseTarget(s,fits,random=Math.random){
 const next=s.schedule.find((c,i)=>i>=s.next&&!c.noDispatch&&!c.handover&&fits(c));
 const at=next?Math.max(s.minute+LAPSE.minGap,Math.min(next.at,s.minute+LAPSE.maxGap)):s.minute+30+random()*60;
 return Math.max(s.minute+LAPSE.lead,Math.min(at,s.shiftEnd-6));
}
// before() passe douze minutes avant l'arrivée : les engins placés avant dans l'ordre partent sur leurs propres appels.
// step() avance la simulation d'une tranche ; bring() fait arriver l'appel (faux si l'engin n'est pas prêt) ; departed() : l'engin est déclenché ou le téléphone sonne.
// keepPause : une partie en pause le redevient à l'arrivée.
export function createTimeLapse({state,step,bring,before=()=>{},departed,show,clock=()=>performance.now(),calm=()=>false}){
 let run=null;
 const length=()=>calm()?1200:LAPSE.run;
 function start(to,now=clock(),keepPause=false){
  if(run)return false;
  run={phase:'open',at:now,from:state.minute,to,speed:state.speed,paused:keepPause&&state.paused,brought:false,early:false,tries:0,k:0};state.paused=false;show(run,0,0);return true;
 }
 function close(now){run.phase='close';run.at=now;state.speed=run.speed;if(run.paused)state.paused=true;show(run,1,0);}
 function tick(now=clock()){
  if(!run)return;
  if(run.phase==='open'){if(now-run.at>=LAPSE.fade){run.phase='run';run.at=run.seen=now;}else return;}
  if(run.phase==='close'){if(now-run.at>=LAPSE.fade)run=null,show(null,0,0);return;}
  if(state.paused||state.ended)return close(now);
  const k=Math.min(1,(now-run.at)/length()),over=(now-run.at-length())/1000;run.k=k;
  // Temps de calcul borné par image ; plus large si l'écran est lent, pour que l'ellipse garde sa durée.
  // Une fois l'heure atteinte, on laisse encore quelques minutes au CODIS pour déclencher l'engin.
  const wanted=over>0?run.to+over*10:run.from+(run.to-run.from)*ease(k),budget=clock()+Math.max(12,Math.min(250,(now-run.seen)*.5));run.seen=now;
  state.speed=Math.min(480,Math.max(90,(run.to-run.from)*240/160));
  let guard=0;
  while(state.minute<wanted&&guard++<400){
   if(!run.early&&state.minute>=run.to-LAPSE.before){run.early=true;before();}
   if(!run.brought&&state.minute>=run.to-LAPSE.lead){
    run.brought=bring();
    if(!run.brought){if(++run.tries>LAPSE.retries||run.to+LAPSE.retry>state.shiftEnd-6)return close(now);run.to+=LAPSE.retry;}
   }
   step();
   if(departed()||state.paused||state.ended)return close(now);
   if(clock()>budget)break;
  }
  if(run.brought&&state.minute>=run.to+LAPSE.tail)return close(now);
  const done=Math.min(1,(state.minute-run.from)/(run.to-run.from));show(run,done,calm()?0:Math.sin(k*Math.PI));
 }
 return {start,tick,active:()=>!!run,running:()=>!!run&&run.phase!=='close',sweep:()=>run?.phase==='run'&&!calm()?Math.sin(run.k*Math.PI):0};
}
// Habillage : bandes de cinéma, grande horloge et trait de progression.
export function lapseView(root,body,minuteOf){
 const digits=root.querySelectorAll('[data-digit]'),line=root.querySelector?.('.lapseLine i');let shown='';
 return (run,done,shade)=>{
  if(!run){root.hidden=true;body?.classList?.remove('lapse','lapsing');return;}
  if(run.phase==='close'){body?.classList?.remove('lapsing');root.classList.remove('on');return;}
  if(root.hidden!==false){root.hidden=false;void root.offsetWidth;}
  body?.classList?.add('lapse','lapsing');root.classList.add('on');
  const m=Math.floor(minuteOf())%1440,text=String(Math.floor(m/60)).padStart(2,'0')+String(m%60).padStart(2,'0');
  if(text!==shown){shown=text;digits.forEach((d,i)=>d.textContent=text[i]);}
  if(line)line.style.width=`${Math.round(done*100)}%`;root.style.backgroundColor=`rgba(16,36,58,${(shade*.28).toFixed(2)})`;
 };
}
