export type Settings={lighting:boolean;shake:boolean;hints:boolean};
export const defaults:Settings={lighting:true,shake:true,hints:true};
const key='oblivarium.settings.v1';
export function loadSettings():Settings{try{const raw=JSON.parse(localStorage.getItem(key)??'{}');return {lighting:typeof raw.lighting==='boolean'?raw.lighting:defaults.lighting,shake:typeof raw.shake==='boolean'?raw.shake:defaults.shake,hints:typeof raw.hints==='boolean'?raw.hints:defaults.hints};}catch{return {...defaults};}}
export const settings=loadSettings();
export function toggleSetting(name:keyof Settings){settings[name]=!settings[name];try{localStorage.setItem(key,JSON.stringify(settings));}catch{}return settings[name];}
