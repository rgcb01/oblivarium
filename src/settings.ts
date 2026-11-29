export type Settings={lighting:boolean;shake:boolean;hints:boolean;tutorial:boolean;reducedMotion:boolean;highContrast:boolean;lowEffects:boolean;musicVolume:number;sfxVolume:number};
export type ToggleSetting=Exclude<keyof Settings,'musicVolume'|'sfxVolume'>;
export const defaults:Settings={lighting:true,shake:true,hints:true,tutorial:true,reducedMotion:false,highContrast:false,lowEffects:false,musicVolume:.6,sfxVolume:.7};
const key='oblivarium.settings.v1';
function volume(n:unknown,fallback:number){return typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;}
export function decodeSettings(value:unknown):Settings{const raw=value&&typeof value==='object'?value as Partial<Settings>:{};const s={...defaults};for(const k of ['lighting','shake','hints','tutorial','reducedMotion','highContrast','lowEffects'] as const)if(typeof raw[k]==='boolean')s[k]=raw[k]!;s.musicVolume=volume(raw.musicVolume,defaults.musicVolume);s.sfxVolume=volume(raw.sfxVolume,defaults.sfxVolume);return s;}
export function loadSettings():Settings{try{return decodeSettings(JSON.parse(localStorage.getItem(key)??'{}'));}catch{return {...defaults};}}
export const settings=loadSettings();
function save(){try{localStorage.setItem(key,JSON.stringify(settings));}catch{}}
export function toggleSetting(name:ToggleSetting){settings[name]=!settings[name];save();return settings[name];}
export function cycleVolume(name:'musicVolume'|'sfxVolume'){settings[name]=Math.round(settings[name]*10)>=10?0:Math.min(1,Math.round(settings[name]*10+1)/10);save();return settings[name];}
