import {itemOrder,type Item} from './items';
export type Layer='back'|'skin'|'head'|'face'|'body'|'hand'|'aura';
type Mark={layer:Layer; x:number;y:number; pixels:string[]};
const mark=(layer:Layer,x:number,y:number,...pixels:string[]):Mark=>({layer,x,y,pixels});
export const mutationCatalog:Record<Item,Mark>={
 prism:mark('head',12,0,'...b...','..b4b..','.8b4b8.','888b888','.88888.','..888..'),
 battery:mark('body',11,22,'111111','1bb1a1','1b41a1','1bbbb1','111111'),
 mushroom:mark('head',2,1,'...666...','..66466..','.6666666.','666666666','..33333..','...333...'),
 spring:mark('back',2,19,'bbb.','..b.','bbb.','b...','bbb.','..b.'),
 metronome:mark('body',20,22,'..a..','.aaa.','.a4a.','a44aa','11111'),
 needle:mark('hand',26,17,'...b','..b.','.b..','b...','a...'),
 mirror:mark('face',4,13,'aaaa','ab4a','ab4a','aaaa'),
 fang:mark('face',18,17,'444.','.444','..44','..4.'),
 eye:mark('face',14,9,'.333.','34443','34b43','34443','.333.'),
 firecracker:mark('back',24,8,'..a.','..9.','.999','.949','.999'),
 kaleidoscope:mark('face',22,11,'8888','8b48','8a88','8888'),
 bell:mark('body',14,27,'..a..','.aaa.','aaaaa','..4..'),
 apple:mark('head',22,2,'..6..','.696.','99999','.999.'),
 ribbon:mark('head',5,5,'9...9','99.99','.999.','9...9'),
 clock:mark('body',6,22,'.aaa.','a444a','a414a','a441a','.aaa.'),
 marble:mark('face',7,9,'.bbb.','b44bb','bb88b','.bbb.'),
 scissors:mark('hand',25,24,'b...b','.b.b.','..b..','.9.9.','9...9'),
 compass:mark('body',19,27,'.aaa.','a9b4a','a4b4a','.aaa.'),
 dice:mark('head',0,8,'33333','34143','34443','33333'),
 candle:mark('head',16,0,'..a..','..9..','..4..','..4..','.aaa.'),
 tooth:mark('face',11,17,'44444','.4.4.'),
 magnet:mark('back',25,20,'9...9','9...9','b999b','.999.'),
 spool:mark('body',2,23,'aaaaa','.999.','.999.','aaaaa'),
 feather:mark('back',0,16,'...44','..443','.443.','443..','3....'),
 radio:mark('back',23,13,'..b..','.111.','1aab1','1bbb1','11111'),
 shell:mark('back',8,19,'..333..','.34343.','3434343','.33433.','..333..'),
 mask:mark('face',9,12,'.44444.','4144414','4444444','.41414.','..444..'),
 hourglass:mark('body',26,26,'aaaaa','.4a4.','..a..','.a4a.','aaaaa'),
 rose:mark('head',26,5,'.999.','99999','.999.','..6..','..6..'),
 star:mark('aura',2,2,'..a..','a.a.a','.aaa.','aaaaa','.a.a.')
};
const order:Layer[]=['aura','back','skin','body','head','face','hand'];
export function visualLayers(items:Iterable<Item>){const owned=new Set(items);return order.flatMap(layer=>itemOrder.filter(id=>owned.has(id)&&mutationCatalog[id].layer===layer).map(id=>({id,...mutationCatalog[id]})));}
