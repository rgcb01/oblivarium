import type {Room,Obstacle} from './dungeon';
export const limits={shots:512,bullets:256,particles:300,effects:100,echoes:64} as const;
export function obstacleKey(o:Obstacle){return [o.x,o.y,o.w,o.h,+o.breakable,+!!o.destroyed, +!!o.movable,o.furniture??'',o.hp??''].join(':');}
export function hudKey(hp:number,rooms:readonly Room[],current:Room){return hp+'|'+current.x+','+current.y+'|'+rooms.map(r=>[+!!r.visited,+!!r.cleared,+!!r.locked,+!!r.hidden,(r.secretDoors??[]).join(';')].join(':')).join('');}
export function visualBudget(shots:number,bullets:number,manual:boolean){const crowded=shots+bullets>=280;return {simple:manual||crowded,particleLimit:manual?0:crowded?80:limits.particles,effectLimit:manual?0:crowded?20:limits.effects,lightInterval:crowded?100:50};}
