import type {Obstacle} from './dungeon';
import type {Environment} from './environment';
export const COLS=13,ROWS=7,TILE=60;
export type Tile='.'|'R'|'r'|'P'|'B'|'F'|'D';
export type Template={id:string;rows:string[]};
export type Fire={x:number;y:number;hp:number};
export const cell=(c:number,r:number)=>({x:120+c*TILE,y:150+r*TILE});
const patterns:readonly (readonly [number,number,Tile][])[]=[
 [[2,2,'R'],[10,4,'R'],[2,4,'r'],[10,2,'r']],
 [[3,1,'P'],[3,2,'P'],[3,4,'P'],[3,5,'P'],[3,3,'B']],
 [[2,1,'P'],[3,1,'P'],[9,5,'P'],[10,5,'P']],
 [[3,2,'r'],[4,2,'r'],[8,4,'r'],[9,4,'r']],
 [[2,2,'F'],[10,4,'F'],[4,5,'R'],[8,1,'R']],
 [[2,1,'R'],[2,2,'R'],[10,4,'R'],[10,5,'R']],
 [[4,1,'P'],[5,1,'P'],[7,5,'P'],[8,5,'P'],[2,4,'F']],
 [[3,2,'R'],[3,4,'R'],[9,2,'R'],[9,4,'R']],
 [[1,2,'F'],[11,4,'F'],[4,1,'r'],[8,5,'r']],
 [[2,2,'P'],[2,3,'P'],[2,4,'P'],[10,2,'P'],[10,3,'P'],[10,4,'P']],
 [[4,2,'r'],[8,2,'r'],[4,4,'r'],[8,4,'r'],[2,5,'F']],
 [[1,1,'R'],[2,1,'r'],[10,5,'r'],[11,5,'R'],[4,4,'F']]
];
export function buildLibrary():Template[]{
 const result:Template[]=[],seen=new Set<string>();
 for(let n=0;n<patterns.length;n++)for(let flip=0;flip<4;flip++)for(let variant=0;variant<3;variant++){
 const grid=Array.from({length:ROWS},()=>Array<Tile>(COLS).fill('.'));
 for(const [x,y,t] of patterns[n])grid[flip&2?ROWS-1-y:y][flip&1?COLS-1-x:x]=t;
 // A reserved cross keeps doorway and reward access open. Decorations never block movement.
 for(const [x,y] of [[1,5],[11,1],[1,1],[11,5]])if(grid[y][x]==='.'&&(x+y+variant)%3!==0)grid[y][x]='D';
 if(variant===1&&grid[1][4]==='.')grid[1][4]='r';
 if(variant===2&&grid[5][8]==='.')grid[5][8]='F';
 const rows=grid.map(r=>r.join('')),key=rows.join('/');
 if(!seen.has(key)&&validTemplate(rows)){seen.add(key);result.push({id:'infantia-'+n+'-'+flip+'-'+variant,rows});}
 }
 return result;
}
export function validTemplate(rows:readonly string[]){
 if(rows.length!==ROWS||rows.some(r=>r.length!==COLS||/[^.RrPBFD]/.test(r)))return false;
 const open=(x:number,y:number)=>x>=0&&x<COLS&&y>=0&&y<ROWS&&'.BD'.includes(rows[y][x]);
 const targets=[[0,3],[12,3],[6,0],[6,6],[6,3],[6,2]];
 if(targets.some(([x,y])=>!open(x,y)))return false;
 const q=[[6,3]],seen=new Set(['6,3']);
 for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(open(a,b)&&!seen.has(k)){seen.add(k);q.push([a,b]);}}}
 return targets.every(([x,y])=>seen.has(x+','+y))&&rows.every((row,y)=>[...row].every((_,x)=>!open(x,y)||seen.has(x+','+y)));
}
export const roomLibrary=buildLibrary();
export function materializeRoom(template:Template):{environment:Environment;fires:Fire[]}{
 const environment:Environment={pits:[],bridges:[],rocks:[],decor:[]},fires:Fire[]=[];
 template.rows.forEach((row,r)=>[...row].forEach((t,c)=>{const {x,y}=cell(c,r);const o:Obstacle={x,y,w:TILE,h:TILE,breakable:false};
 if(t==='P')environment.pits.push(o);
 if(t==='B')environment.bridges.push({x,y,w:TILE,h:TILE});
 if(t==='R'||t==='r')environment.rocks.push({...o,w:48,h:48,breakable:t==='r'});
 if(t==='F')fires.push({x,y,hp:2});
 if(t==='D')environment.decor.push({x,y,kind:(['toy','button','paper','crayon'] as const)[(c+r)%4]});
 }));
 return {environment,fires};
}
