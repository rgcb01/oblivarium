export type Settings={lighting:boolean;shake:boolean;hints:boolean;musicVolume:number;sfxVolume:number};
export const defaults:Settings={lighting:true,shake:true,hints:true,musicVolume:.6,sfxVolume:.7};
const key='oblivarium.settings.v1';
export function loadSettings():Settings{try{const raw=JSON.parse(localStorage.getItem(key)??'{}');return {lighting:typeof raw.lighting==='boolean'?raw.lighting:defaults.lighting,shake:typeof raw.shake==='boolean'?raw.shake:defaults.shake,hints:typeof raw.hints==='boolean'?raw.hints:defaults.hints,musicVolume:volume(raw.musicVolume,defaults.musicVolume),sfxVolume:volume(raw.sfxVolume,defaults.sfxVolume)};}catch{return {...defaults};}}
export const settings=loadSettings();
export function toggleSetting(name:'lighting'|'shake'|'hints'){settings[name]=!settings[name];try{localStorage.setItem(key,JSON.stringify(settings));}catch{}return settings[name];}

function volume(n:unknown,fallback:number){return typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;}
export function cycleVolume(name:'musicVolume'|'sfxVolume'){settings[name]=Math.round(settings[name]*10)>=10?0:Math.min(1,Math.round(settings[name]*10+1)/10);try{localStorage.setItem(key,JSON.stringify(settings));}catch{}return settings[name];}
