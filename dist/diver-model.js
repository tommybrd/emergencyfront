import {dressedPerson} from './models.js';
import {setHat} from './human-model.js';
export function diverResponder(parent,x=0,z=0){
 const g=dressedPerson(parent,x,z,'diver');g.name='Plongeur · combinaison et gilet de flottabilité';g.userData.uniform='diver';
 setHat(g,'dive','#171e22','Cagoule et masque de plongée');return g;
}
