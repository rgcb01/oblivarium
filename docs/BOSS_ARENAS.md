# Boss arenas (rooms.10)

New floors initialize the arena for their chapter-specific boss. Previously generated floors remain compatible without environmental hazards. Boss HP and projectile attack definitions are unchanged.

- Nursery Warden: four destructible toy/crate covers in quadrants, clear entrance/center lanes. Rocking Charge can smash nearby cover.
- Clockwork King: alternating gear plates, two plates from phase II, fixed safe central lane.
- Last Friend: one alternating fracture strip, two in phase III. Central and edge paths remain safe.
- Hollow Hearth: two alternating steam vents, three in phase III; all entrance approaches clear.

Arena clock advances only during living boss combat, with 6.4 s cycles: 3.5 s idle, 1.3 s warning, 0.7 s active, 0.9 s cooldown. Phase changes are sampled at the next cycle boundary, so no new active danger appears without warning. Steam and gear cycles are periodic rather than directly tied to individual attack animation. Hazards deactivate on victory, and use the normal player invulnerability rules. Clock, phase snapshot and obstacle states persist in saves. Art is procedural; real difficulty still needs playtesting. No unavoidable damage is intended, but no claim of proof against all projectile combinations.
