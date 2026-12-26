# Swarm Cannon: Specification

## Pitch
Your apprentices multiply, merge and grow into archmages. Hold back an endless horde while growing your magical squad.

## References
- **Gameplay:** Mob Control (Voodoo): one-thumb portrait lane game where a crowd is grown through multiplier gates against enemy bases, with a large crowd, huge bosses with big health bars, statues that change the weapon, and a stream of small +1 gates beside bigger bonus gates.
- **Visual and ambience:** "The Midnight Express" art direction: warm amber lantern light against cool silvery-blue moonlight and snow, deep emerald and midnight blue, northern lights, soft filmic lighting, tactile materials, high-budget animated-film quality, everything built procedurally.

## Hook
The satisfaction of growing: apprentices multiply through gates, merge five at a time into stronger wizards, and end up as a few shining archmages. Growth is never free. The player has one swarm and three lanes that all matter, so every lane they serve is a lane they neglect.

## Setting and tone
A warm storybook winter night. The player is a wizard whose swarm of cute apprentices, each with a lantern, defends an enchanted snowy road against an endless horde. The horde is simple dark silhouettes. The bosses are classic RPG creatures. The feeling is warm, safe, enchanted, with childhood wonder: a circle of lantern light holding back the dark. The threat is big but never grim.

## Game loop
An endless run on one road with three lanes, seen from a high camera behind the swarm, scrolling toward the player.

| Lane | Content | What the player does |
|---|---|---|
| 1, enemy lane | The horde (1 HP silhouettes) and bosses, marching toward the player's line | Shoot them before they cross the line |
| 2, stream lane | An endless stream of small +1 gates | Move the swarm through them to collect |
| 3, reward lane | Statues, and big gates (x2, x3, x5, +N) | Shoot statues to break them, collect what they release, move through big gates |

Any gate, familiar or statue that is not collected or broken scrolls past the swarm and is lost.

### Swarm and controls
- The player controls one **swarm** with a pointer: touch drag on mobile, mouse on desktop. The swarm slides horizontally and follows the pointer with a short smooth lag. It stays at the bottom of the screen.
- Each swarm entity fires **straight ahead** at a fixed interval. A swarm wide enough straddles lanes and **splits its fire** between them. Collection also happens under whichever part of the swarm overlaps a gate.
- The swarm starts a run as **1 apprentice**.

### Swarm size, merging and evolution
The swarm's total strength is its **worth**, counted in apprentices. Worth is shown as entities: the swarm is always the base-5 representation of its worth, so no more than 4 entities of any level exist (except the top level), and **5 entities of one level merge into 1 of the next level** automatically.

| Level | Name | Worth |
|---|---|---|
| 1 | Apprentice | 1 |
| 2 | Adept | 5 |
| 3 | Mage | 25 |
| 4 | Sorcerer | 125 |
| 5 | Archmage | 625 |
| 6 | Grand Wizard | 3,125 |

- Every entity fires one bullet per fire interval. A level-L bullet deals 5^(L-1) damage to a boss (so total damage per worth is the same at every level) and **pierces** through several horde enemies at once (more at higher levels). It is also wider and brighter, and visibly distinct from lower levels.
- Higher levels are fewer, bigger bodies: the swarm becomes narrower and more focused as it evolves, so covering several lanes costs firepower.
- Each level has a distinct silhouette, size, robe colour and aura, readable at a glance in a mixed swarm. Merging is a short celebration: five gather, a flash of light, one grander figure appears.

### Gates
- **Small +1 gates** (stream lane): each adds worth +1.
- **Big gates** (reward lane): multiplier gates (x2, x3, x5) multiply the swarm's worth, and add gates (+N) add a fixed amount. Collecting a gate makes the new entities pop in and merge as needed.
- Gate numbers are shown large and clean; they are the main on-screen numbers apart from health bars.

### Statues and familiars
- A statue is a static stone object in the reward lane with hit points that must be shot down. Statue HP grows over the run.
- When broken, a statue releases its content, which then continues down the lane. If the swarm moves over it, the content is collected. It is lost otherwise.
- Content is either a **familiar** or a big gate.
- A **familiar** transforms the whole swarm to a school of magic, which **replaces the swarm's current attack** until another familiar is collected:

| School | Effect |
|---|---|
| Fire | Bullets burst into an area on impact |
| Lightning | Bullets chain between nearby enemies |
| Ice | Bullets slow what they hit |
| Arcane beam | Instant piercing laser |

- The swarm takes the school's colour and effects while it holds it.
- Familiar effects scale with entity level in the same way as bullet damage and piercing.

### Enemies and bosses
- **Horde:** one simple dark silhouette type with faint cold eyes, 1 HP. A huge mass of them runs down the enemy lane and stretches offscreen. Each one that crosses the line in front of the swarm deals **1** and disappears.
- **Bosses:** big RPG creatures in a fixed escalation: **goblin chief, centaur, ogre, wyvern, dragon**; then the cycle repeats with bigger numbers. A boss advances with the horde, has a large health bar, and has more HP the further into the run it appears. A boss that crosses the line deals a **scaling number** of damage and disappears.
- Boss HP and boss damage scale with how far into the run it is, tier by tier, faster than a non-growing swarm can handle.

### Damage and end of run
- The swarm **is** the health. There is no health bar for the player and no lives.
- Every point of damage removes 1 worth from the swarm. The swarm un-merges as needed. For example, a hit on a lone Grand Wizard (3,125) leaves 3,124, which is **4 Archmages, 4 Sorcerers, 4 Mages, 4 Adepts and 4 Apprentices**.
- The run ends when the swarm is gone, then the player can immediately start another run. There is no score. Progress is read from the boss reached.

### Balance
- **Killing gives nothing.** Shooting only buys survival. There are no drops or rewards from enemies or bosses.
- The swarm grows only through gates and statues.
- A swarm that never grows loses to the first boss. A swarm that ignores the enemy lane loses to the horde. A swarm that stays in a single lane for long loses.
- A player who alternates lanes well can survive indefinitely into later boss cycles.

### Tuning
- Start: 1 apprentice. Fire interval: 0.6 s per entity. Swarm moves up to 16 units/s toward the pointer.
- Stream lane: a +1 gate every 0.7 s. Reward lane: a big gate about every 8 s and a statue about every 12 s, never overlapping.
- Road scroll speed 4 units/s (gates, statues). The horde marches at 5 units/s and bosses at 4.5 units/s, so both advance relative to the ground.
- Horde density grows from 0.3 to 9 enemies per unit of road length over the run, starting 6 s in. A boss spawns 42 s in and then every 45 s; each boss arrives about 17 s after spawning.
- Strength reference curve R(t) = 8 x 2^(t/55). Big add gates give about 12% of R(t) (also x2.5 on a rarer variant), multiplier gates (x2, then x3 after 150 s, x4 after 300 s) never add more than 1.5 R(t), so no single gate can run away with the economy.
- Boss HP is 30 x R(arrival time) and boss damage is 14 x R(arrival time). Statue HP is 6 x 1.13^n for the n-th statue.
- Bullet pierce by level (horde enemies killed per bullet): 1, 3, 6, 12, 24, 48. Beam shots pierce twice as many. Top-level entities are capped at 10 bodies; any further worth makes each of them proportionally stronger.
- A headless bot simulation (`tools/balance.mjs`) checks the balance rules: bots that stay in one lane or only shoot die within about a minute, and a lane-switching bot survives much longer.

## Presentation
- **Style:** real-time 3D, warm storybook look, high camera behind the swarm, portrait-first for mobile and fully playable on desktop.
- **Scene:** a raised cobbled road with three lanes through a snowy night: pine forest, moonlit mountain peaks, valleys of mist, a veiled moon, a starfield with slow turquoise and emerald aurora, falling snow of varied flake sizes, and a few tiny warm cabin windows. The road disappears into fog where the horde comes from.
- **Cast:**
  - Apprentices carry warm lanterns, so the swarm reads as a river of amber light on a cold blue night.
  - The horde is dark silhouettes with faint cold eyes.
  - Bosses are the most detailed, characterful models, with moonlit rim light.
  - Statues are frosted, runed stone.
  - Gates are glowing rune portals.
- **Lighting:** pools of golden lantern light from the swarm, soft shadows, warm bounce on snow near the swarm and blue away from it, moonlight, volumetric light, glowing gates casting coloured light on the snow. The swarm and the next gate are the brightest things on screen.
- **Rendering:** HDR with filmic tone mapping, restrained bloom, soft shadows, light grain and vignette, graded warm amber highlights, emerald midtones and cool midnight-blue shadows.
- **Motion:** layered, never synchronized: swarm sway, swinging lanterns, drifting snow and mist, slow aurora, weighty hit and merge effects. The horde flows like a liquid.
- All assets are authored procedurally for this project. No external models, textures or HDRIs.

## UI
- **No text in the game.** The only text is numbers: gate multipliers, boss health bars and counts shown on gates and bars. Everything else is communicated through icons, colour, shape and animation. There is therefore nothing to translate in the game.
- Minimal interface: boss health bars, gate numbers, a clear start/restart affordance made of icons.

## Technical requirements
- **Platform:** browser, hosted on GitHub Pages, desktop and mobile.
- **Performance:** smooth with thousands of units on a mid-range phone (instancing, impostors, cheap effects, adaptive resolution). Frame rate is measured during testing.
- **Z-fighting:** none. Coplanar surfaces (lane markings, decals, blob shadows, snow layers, gates on the ground) use offsets, polygon offset or render order, and the camera near and far planes are tuned.
