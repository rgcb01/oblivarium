import {describe,it,expect} from 'vitest';
import {buildFloorGeometry,geometrySummary,portState,portPoint,potentialLink,opposite,CELL_WIDTH,CELL_HEIGHT,rectangle,shapeSize} from './floorGeometry';
import {createFloor} from './floors';
import {roomKey,connected,type Room} from './dungeon';
describe('multicell geometry foundation',()=>{
 it('reserves rectangular footprints and explicit reciprocal boundary ports across 900 floors',()=>{
  const report=[];for(const floor of [1,2,3]){let expanded=0,wide=0,tall=0,hall=0,cells=0;for(let seed=0;seed<300;seed++){
   const rooms=createFloor(seed,floor,[]),snapshot=JSON.stringify(rooms),plan=buildFloorGeometry(rooms,seed,floor),summary=geometrySummary(plan);
   expect(JSON.stringify(rooms)).toBe(snapshot);expect(plan).toEqual(buildFloorGeometry(rooms,seed,floor));
   expect(plan.rooms).toHaveLength(rooms.length);expect(summary.cells).toBe(plan.rooms.reduce((n,r)=>n+r.cells.length,0));
   expect(new Set(plan.rooms.flatMap(r=>r.cells.map(roomKey))).size).toBe(summary.cells);
   for(const g of plan.rooms){const r=rooms.find(r=>roomKey(r)===g.id)!;const [w,h]=shapeSize(g.shape);
    expect(g.cells).toEqual(rectangle(g.origin,g.shape));expect(g.cells.some(c=>roomKey(c)===g.id)).toBe(true);
    expect(g.width).toBe(w*CELL_WIDTH);expect(g.height).toBe(h*CELL_HEIGHT);expect(g.boundary).toHaveLength(2*(w+h));
    if(g.shape!=='1x1'){expect(r.kind).toBe('combat');expect(r.depth).toBeGreaterThanOrEqual(2);}
    expect(g.ports.map(p=>p.to).sort()).toEqual(rooms.filter(b=>potentialLink(r,b)).map(roomKey).sort());
    for(const c of g.cells)expect(plan.occupied[roomKey(c)]).toBe(g.id);
    for(const p of g.ports){const other=plan.rooms.find(n=>n.id===p.to)!;const reverse=other.ports.find(q=>q.to===g.id)!;expect(reverse.side).toBe(opposite[p.side]);expect(g.boundary.some(b=>b.port===p.id)).toBe(true);expect({x:p.x,y:p.y}).toEqual(portPoint(g,p.cell,p.side));expect(p.x).toBeGreaterThanOrEqual(0);expect(p.x).toBeLessThanOrEqual(g.width);expect(p.y).toBeGreaterThanOrEqual(0);expect(p.y).toBeLessThanOrEqual(g.height);}
   }
   wide+=summary.counts['2x1'];tall+=summary.counts['1x2'];hall+=summary.counts['2x2'];expanded+=summary.counts['2x1']+summary.counts['1x2']+summary.counts['2x2'];cells+=summary.cells;
  }report.push({floor,expandedPerFloor:expanded/300,wide,tall,hall,meanCells:cells/300});}
  console.log('GEOMETRY_REPORT '+JSON.stringify(report));expect(report[0].hall).toBe(0);expect(report[0].wide+report[0].tall).toBeGreaterThan(0);expect(report[1].hall+report[2].hall).toBeGreaterThan(0);expect(report[2].expandedPerFloor).toBeGreaterThan(report[0].expandedPerFloor);
 },30000);
 it('keeps secret and key-gated ports stateful without rebuilding footprints',()=>{const a:Room={x:0,y:0,kind:'combat',cleared:true,depth:2,obstacles:[]},b:Room={x:1,y:0,kind:'secret',hidden:true,secretDoors:[],cleared:true,obstacles:[]},c:Room={x:0,y:1,kind:'treasure',locked:true,cleared:true,obstacles:[]};const rooms=[a,b,c],plan=buildFloorGeometry(rooms,42,3),g=plan.rooms[0],secret=g.ports.find(p=>p.to===roomKey(b))!,treasure=g.ports.find(p=>p.to===roomKey(c))!;expect(portState(rooms,g,secret)).toBe('hidden');expect(portState(rooms,g,treasure)).toBe('locked');b.hidden=false;b.secretDoors=[roomKey(a)];expect(portState(rooms,g,secret)).toBe('open');c.locked=false;a.cleared=false;expect(portState(rooms,g,treasure)).toBe('combat');expect(buildFloorGeometry(rooms,42,3)).toEqual(plan);});
 it('does not turn incidental shared walls into doors',()=>{for(let seed=0;seed<100;seed++){const rooms=createFloor(seed,3,[]),plan=buildFloorGeometry(rooms,seed,3);for(const g of plan.rooms)for(const b of g.boundary){const d=b.side==='west'?[-1,0]:b.side==='east'?[1,0]:b.side==='north'?[0,-1]:[0,1];const owner=plan.occupied[roomKey({x:b.cell.x+d[0],y:b.cell.y+d[1]})];if(owner&&owner!==g.id&&!b.port){expect(rooms.find(r=>roomKey(r)===owner)?.kind).toBe('combat');expect(rooms.find(r=>roomKey(r)===g.id)?.kind).toBe('combat');}}}});
});
