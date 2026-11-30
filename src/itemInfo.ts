import {compileAttack,type Item} from './items';
export const itemInfo:Record<Item,[description:string,quote:string]>={
  "prism": [
    "Triples the number of forward shots.",
    "Nothing stays whole."
  ],
  "mushroom": [
    "Damage x2.",
    "It grows where light dies."
  ],
  "battery": [
    "Electric splash: +1 damage within 120 px.",
    "Still holding a charge."
  ],
  "spring": [
    "Shot speed +12%.",
    "Always under tension."
  ],
  "metronome": [
    "Shot cooldown -25%.",
    "Keep the beat."
  ],
  "needle": [
    "Damage +1.",
    "A small thing can hurt."
  ],
  "mirror": [
    "Shots bounce twice more.",
    "Look away."
  ],
  "fang": [
    "Shots pierce two additional enemies.",
    "Something still hungers."
  ],
  "eye": [
    "Strong homing toward nearby enemies.",
    "It still watches."
  ],
  "firecracker": [
    "Impact blast radius +65 px.",
    "One last bang."
  ],
  "kaleidoscope": [
    "Shots split into two on impact, once.",
    "A thousand little worlds."
  ],
  "bell": [
    "Deaths trigger a chain burst within 90 px.",
    "For those who never returned."
  ],
  "apple": [
    "Shots curve toward enemies within 100 px.",
    "Everything falls eventually."
  ],
  "ribbon": [
    "Slightly larger projectiles.",
    "Unravel me."
  ],
  "clock": [
    "Shot lifetime +0.8 s.",
    "It stopped for you."
  ],
  "marble": [
    "One extra bounce; shot speed +5%.",
    "Round and round."
  ],
  "scissors": [
    "One extra pierce and split projectile.",
    "Cut the ties."
  ],
  "compass": [
    "Weak homing.",
    "There is no way home."
  ],
  "dice": [
    "Doubles the forward shot pattern.",
    "The odds remember."
  ],
  "candle": [
    "Impact blast radius +35 px.",
    "Make a wish."
  ],
  "tooth": [
    "Damage +15%.",
    "The fairy never came."
  ],
  "magnet": [
    "Shot attraction radius +70 px.",
    "Some things never let go."
  ],
  "spool": [
    "Shot lifetime +0.5 s.",
    "Follow the wrong thread."
  ],
  "feather": [
    "Shot speed +20%.",
    "Something fell from above."
  ],
  "radio": [
    "Electric splash: +0.5 damage within 80 px.",
    "Nobody is listening."
  ],
  "shell": [
    "One extra pierce and bounce.",
    "The sea left it behind."
  ],
  "mask": [
    "Damage +5%.",
    "A face with nothing beneath."
  ],
  "hourglass": [
    "Shot lifetime +0.3 s.",
    "Time forgot to move."
  ],
  "rose": [
    "Death burst radius +40 px.",
    "Love dries out."
  ],
  "star": [
    "Adds one backward shot.",
    "Wish carefully."
  ],
  thimble: ["Two extra pierces; damage +20%.","Small enough to hide."],
  kite: ["Shot lifetime +0.65 s.","The wind forgot me."],
  yoYo: ["Adds a returning projectile effect; shot lifetime +0.6 s.","Come back."],
  crayon: ["Damage +6%; dark shots.","Outside the lines."],
  musicbox: ["Two delayed repeat volleys.","One more song."],
  button: ["One extra bounce.","Hold yourself together."],
  rattle: ["One extra angled shot.","Nobody came."],
  crown: ["Damage +45%.","King of nothing."],
  lantern: ["Expired shots explode within 70 px.","A little light remains."],
  match: ["Impact blast radius +40 px.","Burn quickly."],
  snowglobe: ["Hits slow enemies by 40%; impact blast +45 px.","Winter never ends."],
  pocketwatch: ["Shot cooldown -30%.","Time is borrowed."],
  gear: ["Shot speed +10%; one extra pierce.","Nothing fits."],
  coil: ["Shots accelerate.","Build the current."],
  plug: ["Electric splash: +0.2 damage within 35 px.","Disconnected."],
  pendulum: ["Shot cooldown -6%; lifetime +0.4 s.","Tick, but not tock."],
  blackPearl: ["Damage +60%; three extra pierces.","The ocean keeps secrets."],
  moth: ["Homing and one split projectile.","Drawn to the end."],
  thorn: ["Damage +0.25.","Even dead things sting."],
  acorn: ["Damage +8%.","Nothing will grow."],
  rib: ["Two additional perpendicular shots.","Something is missing."],
  tear: ["Larger hit radius; damage +25%.","It never dried."],
  finger: ["Weak homing.","Point elsewhere."],
  tongue: ["Shot speed +5%.","Nothing left to say."],
  halo: ["Adds an orbital shot effect.","Not quite holy."],
  reliquary: ["Death burst radius +45 px.","Faith without proof."],
  tarot: ["Shot cooldown -3%.","No future written."],
  keyhole: ["Four-direction fire and one delayed repeat.","Every door opens inward."],
  ink: ["Larger shots; hits slow enemies by 20%.","The story leaked."],
  eraser: ["Slightly increases projectile hit radius.","Some things cannot be erased."],
  teacup: ["Damage +0.12.","The tea went cold."],
  doormat: ["Shot lifetime +0.4 s.","Nobody knocked."],
  clothespin: ["One extra pierce; shot speed +6%.","Still holding on."],
  spoon: ["Damage +12%; slightly larger shots.","A place at the table."],
  soap: ["Hits slow enemies by 18%; speed +8%.","Wash it away."],
  rollingPin: ["Damage +0.35.","One more loaf."],
  iron: ["Damage +25%; two extra pierces.","Smooth out the past."],
  kettleLid: ["Two extra bounces; +0.4 splash damage within 55 px.","Keep it covered."],
  fuse: ["Accelerating shots; +0.6 splash damage within 75 px.","It burned for you."],
  familyPhoto: ["One delayed repeat volley; damage +20%.","Everyone was here."],
  chandelier: ["Two extra angled shots; +0.8 splash damage within 90 px.","The lights are still on."],
  houseKey: ["Strong homing; two extra pierces; damage +35%.","There is no door left."]
};
export function previewStats(owned:Iterable<Item>,id:Item){
 const ids=[...owned],before=compileAttack(ids),after=compileAttack([...ids,id]);
 const values=[['DMG',before.damage,after.damage],['RATE',1000/before.cooldown,1000/after.cooldown],['SHOT SPD',before.speed,after.speed]] as const;
 return values.map(([name,a,b])=>({name,before:a,after:b,delta:b-a}));
}
