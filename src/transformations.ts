import {catalog,type Item} from './items';
export const forms={
 Anatomica:'Abomination',Mechanica:'Automaton',Naturalia:'Overgrowth',Sacra:'Seraph',Occulta:'Hexborn',Infantia:'Plaything',Impossibilia:'Paradox',Domestica:'Caretaker'
} as const;
export type Collection=keyof typeof forms;
export function transformations(items:Iterable<Item>):Collection[]{
 const counts=new Map<string,number>();for(const id of new Set(items)){const c=catalog[id].collection;counts.set(c,(counts.get(c)??0)+1);}
 return (Object.keys(forms) as Collection[]).filter(c=>(counts.get(c)??0)>=3);
}
export function anatomy(items:Iterable<Item>){
 const owned=new Set(items),active=transformations(owned);
 const has=(c:Collection)=>active.includes(c);
 return {active,metal:has('Mechanica'),organic:has('Anatomica'),growth:has('Naturalia'),wings:has('Sacra')||owned.has('feather'),horns:has('Occulta'),toy:has('Infantia'),fractured:has('Impossibilia'),glassEye:owned.has('eye'),claw:owned.has('scissors'),fang:owned.has('fang'),caretaker:has('Domestica')};
}
