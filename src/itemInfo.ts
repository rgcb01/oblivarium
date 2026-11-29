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
    "Shot speed +35%; damage -20%.",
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
    "Wavy shots; cooldown +20%.",
    "Unravel me."
  ],
  "clock": [
    "Shot lifetime +0.8 s; speed -15%.",
    "It stopped for you."
  ],
  "marble": [
    "One extra bounce; speed +10%; damage -10%.",
    "Round and round."
  ],
  "scissors": [
    "One extra pierce and split projectile.",
    "Cut the ties."
  ],
  "compass": [
    "Weak homing; damage -15%.",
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
    "Shot attraction radius +70 px; cooldown +30%.",
    "Some things never let go."
  ],
  "spool": [
    "Lifetime +0.5 s; wavy shots; damage -30%.",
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
    "Damage -30%; cooldown +30%.",
    "A face with nothing beneath."
  ],
  "hourglass": [
    "Lifetime +1 s; speed -40%; cooldown +20%.",
    "Time forgot to move."
  ],
  "rose": [
    "Death burst radius +50 px; damage -25%.",
    "Love dries out."
  ],
  "star": [
    "Adds one backward shot.",
    "Wish carefully."
  ],
  thimble: ["Two extra pierces; damage +20%.","Small enough to hide."],
  kite: ["Stronger wave motion; shot speed -15%.","The wind forgot me."],
  yoYo: ["Shots turn back halfway through their lifetime; +0.6 s lifetime.","Come back."],
  crayon: ["Damage -40%; dark shots.","Outside the lines."],
  musicbox: ["Two delayed repeat volleys; cooldown +15%.","One more song."],
  button: ["One extra bounce; cooldown +15%.","Hold yourself together."],
  rattle: ["Two side shots; damage -35%.","Nobody came."],
  crown: ["Damage +45%; cooldown +10%.","King of nothing."],
  lantern: ["Expired shots explode within 70 px.","A little light remains."],
  match: ["Impact blast +55 px; lifetime -35%.","Burn quickly."],
  snowglobe: ["Hits slow enemies by 40%; impact blast +45 px.","Winter never ends."],
  pocketwatch: ["Cooldown -30%; lifetime -20%.","Time is borrowed."],
  gear: ["Curving shots; damage -20%.","Nothing fits."],
  coil: ["Shots accelerate; initial speed -20%.","Build the current."],
  plug: ["Cooldown +55%; weak electrical splash.","Disconnected."],
  pendulum: ["Shots curve counterclockwise; lifetime +0.4 s.","Tick, but not tock."],
  blackPearl: ["Damage +60%; three extra pierces.","The ocean keeps secrets."],
  moth: ["Homing and one split projectile.","Drawn to the end."],
  thorn: ["Damage +0.6; speed -25%.","Even dead things sting."],
  acorn: ["Damage -25%; lifetime -35%.","Nothing will grow."],
  rib: ["Two perpendicular shots; damage -15%.","Something is missing."],
  tear: ["Larger hit radius; damage +25%.","It never dried."],
  finger: ["Weak homing; cooldown +20%.","Point elsewhere."],
  tongue: ["Shot speed -45%; damage -15%.","Nothing left to say."],
  halo: ["Shots orbit briefly before flying; damage -10%.","Not quite holy."],
  reliquary: ["Death burst +75 px; cooldown +25%.","Faith without proof."],
  tarot: ["Strong curvature; shot speed -35%.","No future written."],
  keyhole: ["Four-direction fire and one delayed repeat.","Every door opens inward."],
  ink: ["Larger shots; hits slow enemies by 20%.","The story leaked."],
  eraser: ["Half damage; one extra bounce.","Some things cannot be erased."]
};
export function previewStats(owned:Iterable<Item>,id:Item){
 const ids=[...owned],before=compileAttack(ids),after=compileAttack([...ids,id]);
 const values=[['DMG',before.damage,after.damage],['RATE',1000/before.cooldown,1000/after.cooldown],['SHOT SPD',before.speed,after.speed]] as const;
 return values.map(([name,a,b])=>({name,before:a,after:b,delta:b-a}));
}
