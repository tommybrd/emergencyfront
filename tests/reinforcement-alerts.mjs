import assert from 'node:assert/strict';
import {initIncident,radio,reinforcementPanel,radioPanel} from '../dist/command.js';
const c={id:1,type:'SUAP'};initIncident(c);
radio(c,480,'VSAV 1','Victime grave : renfort SMUR conseillé.',()=>{},true);
radio(c,481,'SMUR 1','Médicalisation SMUR terminée.',()=>{},true);
assert.equal(c.reinforcementAlerts.length,1);assert(reinforcementPanel(c).includes('renfort SMUR conseillé'));assert(!radioPanel(c).includes('renfort SMUR conseillé'));assert(radioPanel(c).includes('Médicalisation SMUR terminée'));
radio(c,482,'Centre','Renfort incendie conseillé.',()=>{},true);assert.equal(c.reinforcementAlerts.length,2);c.reinforcementAlerts=[];assert.equal(reinforcementPanel(c),'');assert(radioPanel(c).includes('Renfort incendie conseillé'));
console.log('PASS persistent detailed reinforcement alerts, no duplicate feed entries, acknowledgement restores radio history');
