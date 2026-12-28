// Both the background timer and animation frame share one clock, so time is
// never counted twice. Small batches also keep long-tab resumes responsive.
// pace : vitesse choisie par le joueur (1 normal, 3, 5, 10) ; elle accélère tout le jeu d'un même pas.
export const PACES=[1,3,5,10];
export const paceOf=state=>PACES.includes(state.pace)?state.pace:1;
export function simulationClock({now=()=>performance.now(),paused,advance,pace=()=>1}){
 let last=now(),debt=0;
 return {tick(at=now()){const seconds=Math.max(0,(at-last)/1000);last=Math.max(last,at);if(paused()){debt=0;return;}debt+=seconds*pace();const step=Math.min(60,debt);debt-=step;if(step>0)advance(step);},pending:()=>debt};
}

// The automatic clock slows during calls; road motion keeps the 24-minute pace.
// Un rythme fixe (speedMode « manual ») reste possible pour les tests, plus dans l'interface.
export function adaptSimulationSpeed(state,seconds){
 if(state.speedMode!=='auto')return state.speed;
 const active=state.incoming?.length||state.calls.some(c=>c.status!=='closed'&&!c.noDispatch);
 const target=active?13:90;
 state.speed=target<state.speed?target:Math.min(target,state.speed+Math.max(0,seconds)*8);
 return state.speed;
}

export function vehicleTimeScale(state){return (state.speedMode==='auto'?60:state.speed)/60;}
