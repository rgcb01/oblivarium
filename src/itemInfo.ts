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
  ]
};
export function previewStats(owned:Iterable<Item>,id:Item){
 const ids=[...owned],before=compileAttack(ids),after=compileAttack([...ids,id]);
 const values=[['DMG',before.damage,after.damage],['RATE',1000/before.cooldown,1000/after.cooldown],['SHOT SPD',before.speed,after.speed]] as const;
 return values.map(([name,a,b])=>({name,before:a,after:b,delta:b-a}));
}
