// Alarme d'évacuation des bâtiments publics : elle sonne dès l'appel, l'équipage la coupe une fois la reconnaissance faite.
const PUBLIC_STYLES=new Set(['mall','civic']);
export const alarmRinging=c=>c?.type==='INC'&&c.status!=='closed'&&!c.reconComplete&&c.site?.kind==='building'&&PUBLIC_STYLES.has(c.site.style);
export const buildingAlarmGain=(calls,gainAt)=>Math.max(0,...calls.filter(alarmRinging).map(c=>gainAt(c.site.position)));
