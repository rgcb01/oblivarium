import {random,roomKey,adjacent,connected,isHiddenRoom,type Room} from './dungeon';
import {COLS,ROWS,TILE} from './roomGrid';
export type Cell={x:number;y:number};
export type Shape='1x1'|'2x1'|'1x2'|'2x2'|'L';
export type Side='west'|'east'|'north'|'south';
export type Port={id:string;to:string;cell:Cell;side:Side;x:number;y:number;secret:boolean};
export type Boundary={cell:Cell;side:Side;port?:string};
export type GeometryRoom={id:string;shape:Shape;anchor:Cell;origin:Cell;cells:Cell[];width:number;height:number;ports:Port[];boundary:Boundary[]};
export type FloorGeometry={rooms:GeometryRoom[];occupied:Record<string,string>};
export const CELL_WIDTH=COLS*TILE,CELL_HEIGHT=ROWS*TILE;
const directions:readonly {dx:number;dy:number;side:Side}[]=[{dx:-1,dy:0,side:'west'},{dx:1,dy:0,side:'east'},{dx:0,dy:-1,side:'north'},{dx:0,dy:1,side:'south'}];
export const opposite:Record<Side,Side>={west:'east',east:'west',north:'south',south:'north'};
export function shapeSize(shape:Shape):[number,number]{return shape==='2x1'?[2,1]:shape==='1x2'?[1,2]:shape==='2x2'||shape==='L'?[2,2]:[1,1];}
export function rectangle(origin:Cell,shape:Shape):Cell[]{const [w,h]=shapeSize(shape);return Array.from({length:w*h},(_,i)=>({x:origin.x+i%w,y:origin.y+Math.floor(i/w)}));}
export function footprint(origin:Cell,shape:Shape,missing=3):Cell[]{const cells=rectangle(origin,shape);return shape==='L'?cells.filter((_,i)=>i!==missing):cells;}
export function roomBounds(g:GeometryRoom){return {x:0,y:0,width:g.width,height:g.height};}
export function localCell(g:GeometryRoom,c:Cell){return {x:(c.x-g.origin.x)*CELL_WIDTH,y:(c.y-g.origin.y)*CELL_HEIGHT};}
export function portPoint(g:GeometryRoom,c:Cell,side:Side){const p=localCell(g,c);return {x:p.x+(side==='west'?0:side==='east'?CELL_WIDTH:CELL_WIDTH/2),y:p.y+(side==='north'?0:side==='south'?CELL_HEIGHT:CELL_HEIGHT/2)};}
export function potentialLink(a:Room,b:Room){if(!adjacent(a,b))return false;if(!isHiddenRoom(a)&&!isHiddenRoom(b))return true;const other=isHiddenRoom(a)?b:a;return other.kind==='start'||other.kind==='combat';}
export function portState(rooms:readonly Room[],from:GeometryRoom,p:Port):'hidden'|'locked'|'combat'|'open'{
 const a=rooms.find(r=>roomKey(r)===from.id),b=rooms.find(r=>roomKey(r)===p.to);
 if(!a||!b||(p.secret&&!connected(a,b)))return 'hidden';
 if(!a.cleared)return 'combat';if(b.locked)return 'locked';return 'open';
}
export function plannedShapeBudget(floor:number,rng:()=>number){return floor<=1?(rng()<.55?1:0):floor===2?1+(rng()<.45?1:0):2+(rng()<.5?1:0);}
function shuffled<T>(xs:readonly T[],rng:()=>number){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// Geometry is built separately from live arena coordinates, preserving existing saves and gameplay.
// Every original doorway keeps its anchor cell; new shared walls do not imply new doors.
export function buildFloorGeometry(rooms:readonly Room[],seed:number,floor:number,irregular=false,perimeter=false):FloorGeometry{
 const rng=random((seed^0x47454f4d)>>>0),occupied:Record<string,string>={},byId=new Map(rooms.map(r=>[roomKey(r),r]));
 const result:GeometryRoom[]=rooms.map(r=>{const id=roomKey(r),anchor={x:r.x,y:r.y};occupied[id]=id;return {id,shape:'1x1',anchor,origin:{...anchor},cells:[{...anchor}],width:CELL_WIDTH,height:CELL_HEIGHT,ports:[],boundary:[]};});
 const eligible=shuffled(rooms.filter(r=>r.kind==='combat'&&(r.depth??1)>=2),rng);
 let remaining=plannedShapeBudget(floor,rng);
 for(const r of eligible){
  if(!remaining)break;
  const g=result.find(g=>g.id===roomKey(r))!;
  const shapes:Shape[]=floor>=2?shuffled(irregular?['2x1','1x2','2x2','L']:['2x1','1x2','2x2'],rng):shuffled(['2x1','1x2'],rng);
  let placed=false;
  for(const shape of shapes){
   const [w,h]=shapeSize(shape),origins=shuffled(Array.from({length:w*h},(_,i)=>({x:r.x-i%w,y:r.y-Math.floor(i/w)})),rng);
   for(const origin of origins){
    const omissions=shape==='L'?shuffled([0,1,2,3],rng):[3];
    for(const missing of omissions){
    const cells=footprint(origin,shape,missing);if(!cells.some(c=>roomKey(c)===g.id))continue;const extras=cells.filter(c=>roomKey(c)!==g.id);
    if(extras.some(c=>occupied[roomKey(c)]!==undefined))continue;
    // Do not add physical contacts to special rooms, hidden rooms, or start.
    // Contacts with other normal rooms may be solid walls; ports remain explicit.
    if(extras.some(c=>directions.some(({dx,dy})=>{const owner=occupied[roomKey({x:c.x+dx,y:c.y+dy})];return owner!==undefined&&owner!==g.id&&byId.get(owner)?.kind!=='combat';})))continue;
    Object.assign(g,{shape,origin,cells,width:w*CELL_WIDTH,height:h*CELL_HEIGHT});
    for(const c of cells)occupied[roomKey(c)]=g.id;
    remaining--;placed=true;break;
    }
    if(placed)break;
   }
   if(placed)break;
  }
 }
 for(const g of result){
  const a=byId.get(g.id)!;
  for(const b of rooms){if(!potentialLink(a,b))continue;const dir=directions.find(d=>a.x+d.dx===b.x&&a.y+d.dy===b.y)!;
   const cell={...g.anchor};g.ports.push({id:g.id+':'+dir.side,to:roomKey(b),cell,side:dir.side,...portPoint(g,cell,dir.side),secret:isHiddenRoom(a)||isHiddenRoom(b)});
  }
 }
 if(perimeter){
  // Optional loops only between ordinary combat rooms, no additional special entrances.
  const byGeometry=new Map(result.map(g=>[g.id,g])),used=new Set<string>();
  for(const g of result){if(g.cells.length===1||byId.get(g.id)?.kind!=='combat'||used.has(g.id))continue;
   const candidates=g.cells.flatMap(c=>directions.map(dir=>({c,dir,to:occupied[roomKey({x:c.x+dir.dx,y:c.y+dir.dy})]}))).filter(({to})=>to&&to!==g.id&&byId.get(to)?.kind==='combat'&&!used.has(to)&&!g.ports.some(p=>p.to===to));
   if(!candidates.length)continue;const {c,dir,to}=candidates[Math.floor(rng()*candidates.length)],other=byGeometry.get(to)!,target={x:c.x+dir.dx,y:c.y+dir.dy};
   g.ports.push({id:g.id+':'+roomKey(c)+':'+dir.side,to,cell:{...c},side:dir.side,...portPoint(g,c,dir.side),secret:false});
   other.ports.push({id:other.id+':'+roomKey(target)+':'+opposite[dir.side],to:g.id,cell:target,side:opposite[dir.side],...portPoint(other,target,opposite[dir.side]),secret:false});used.add(g.id);used.add(to);
  }
 }
 for(const g of result){const own=new Set(g.cells.map(roomKey));for(const c of g.cells)for(const dir of directions){if(own.has(roomKey({x:c.x+dir.dx,y:c.y+dir.dy})))continue;const p=g.ports.find(p=>roomKey(p.cell)===roomKey(c)&&p.side===dir.side);g.boundary.push({cell:{...c},side:dir.side,...(p?{port:p.id}:{})});}
 }
 return {rooms:result,occupied};
}
export function geometrySummary(plan:FloorGeometry){const counts:Record<Shape,number>={'1x1':0,'2x1':0,'1x2':0,'2x2':0,L:0};for(const r of plan.rooms)counts[r.shape]++;return {counts,cells:Object.keys(plan.occupied).length,rooms:plan.rooms.length,ports:plan.rooms.reduce((n,r)=>n+r.ports.length,0)};}
