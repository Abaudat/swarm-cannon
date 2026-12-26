# Swarm Cannon: Brainstorm log

Append-only. Each entry is dated; never rewrite earlier entries.

---

## 2026-12-26: Seed from Mob Control research

Source: `D:\Obsidian\General\Projects\Swarm Cannon\Mob Control Research.md` (focus: ads, in-game and UA creatives). Source quality is mixed: Voodoo's own account is sponsored, analytics blogs repeat AppMagic estimates and conflict on numbers. Treat figures as rough.

### Reference: Mob Control (Voodoo, April 2021)
Gameplay reference. Started as a one-week hypercasual prototype, later "hybridised" into hybrid-casual (ads first, then a meta layer of cards, base building, season pass).

**Core loop:** one-thumb portrait gate runner. Shoot blue soldiers through multiplier gates to grow the crowd, which destroys enemy bases and blocks red soldiers. Variety comes from obstacles, enemy types, gate values and small objectives (e.g. hit one specific gate). Each round pays blue bricks scaled by performance, spent on a numbered base (upgrades give stars).

**In-game ads**
- Rewarded video is the core format. Placements: pre-level offer to unlock one of four power-ups; end-of-level reward multiplier (gambling-flavoured, a good run makes it worth more); revives; currency multipliers; card sources.
- Interstitials (unverified: ~1 per 5 matches, max ~5s) and banners exist. Any IAP, subscription included, removes both. A $2.99 starter pack is cited as the first-purchase incentive.
- Skip'its: earn or buy them, included in the subscription. Skip a rewarded ad and still get the reward. Rewarded video plus Skip'its is cited at 18%+ of IAP revenue.
- Google Play bans unexpected full-screen interstitials, so placement needs care.

**Monetization beyond ads**
- Revenue split: ~15% IAP / 85% ads (Voodoo, 2022) vs roughly half and half now (Udonis).
- Season pass (~$4.99, $2.99 with VIP) is ~20% of IAP; soft-currency packs a similar share. Monthly cadence gives UA a fresh angle each season.
- Club subscriptions replaced a one-off £9.99 Triple Cannon purchase.
- Meta: four card categories (Cannons, Champions, Mobs, Ultimates), base building, Champions League, weekly LiveOps events.
- Transformers crossover (2024) lifted IAP ~10% in best weeks. Payers are a wide base of mid-priced buyers, not whales.

**Numbers (AppMagic via Udonis, estimates):** ~302M lifetime downloads, ~$77.5M lifetime net IAP (other sources: $86M, or $200M+ including ads). Peak $2.3M/month (Oct 2024), now ~$1.8M. Retention D1 36.1%, D7 13.9%, D30 4.7%, D90 2.1%, D365 0.7%. Session ~14 min, ~2.8/day. ARPDAU ~$0.02. US ~58% of revenue.

**UA creatives**
- Volume: reportedly 300-500 creatives/week; 500+ unique Meta ads and 100+ on AppLovin live at once. Later drift toward somewhat more polished ads.
- Styles: satisfying crowd-multiplying gameplay, cartoon animation, UGC/influencer reactions, fail/struggle hooks ("can you beat this level?"). 15-30s on Meta, longer on YouTube.
- Some ads don't show real mechanics or never resolve (single-analyst claim).
- Playable end cards on 64 of 90 observed ad instances (AdMapix 2026).
- Branded creatives (Transformers) had higher CPI and none beat the best non-branded.
- Target 150% ROAS at 4 months; no verified CPI figures.

### Takeaways recorded in the research
- The best ad hook (crowd multiplying through gates) is also the core visual, so the prototype should make that moment look good on camera.
- Start with rewarded placements around the run (pre-run power-up, end-of-run multiplier), not interstitials.
- A "pay to skip rewarded ads but keep the reward" product is worth copying in concept.

### Open questions for brainstorming
- Visual references (none yet beyond Mob Control)
- Elevator pitch
- Hook: what do we bring that Mob Control doesn't?
- Concrete game loop
- Ambience / feel
- Style (2D/3D, camera) and why
- Scope of ads and monetization in a prototype: simulated or absent?

---

## 2026-12-26: Mob Control ad visuals and feel (what makes it enticing)

### How this was gathered, and limits
Written sources say almost nothing about the visuals of Mob Control ads. The AdMapix, MobileAction and PocketGamer pages only describe them as "a 30-second crowd-runner gameplay clip" or "animated beings in a mob". The only direct creative insight found is generic: failure hooks, text prompts, "riveting music", "powerful visual effects". The NextBigGames breakdown is paywalled.

So the observations below come from **sampling frames of three videos on the YouTube channel "Mob Control Ads"** ("The 999 Wall: One x5 Gate to Break It", "Outnumbered at the Final x100 Gate", "Snowy Death Run (Mob FAILED)"; 43-60s, 16:9). I could not hear audio, could not watch motion, and saw about 10 frames per video. Everything about **sound, animation timing and camera motion is therefore unknown**. These are also not guaranteed to be the paid UA creatives, only ad-style clips from the same brand.

### What is on screen (observed)
- **Camera:** high, behind the cannon, looking down a single narrow road that runs to a boss/base at the top. The player's whole world is one lane, so the eye always knows where to look.
- **Palette:** a near-monochrome, desaturated environment (grey asphalt, beige desert, pale snow and fog) with a few saturated accents: **blue = player** (crowd, +1 tiles), **red = enemy** (a solid red carpet of units, red base), **purple = multiplier gates** (x2, x3, x4, x99, x100), **orange/yellow = fire, explosions and power-ups**. Colour carries all the game state with zero reading required.
- **Numbers as the main visual language:** big white numerals on dark plates ("1000", "590", "99"), HP bars over bosses, ever-longer rows of "+1" and "x16/x17/x18" tiles. Numbers growing is the spectacle.
- **Scale contrast:** a handful of blue units against a huge enemy mass and giant bosses (a 1000-HP skeleton, a stone golem, a blue brute, a screaming horror in the snow ad). The crowd is tiny, then huge, then the enemy is tiny: size escalation is the story.
- **Gates as set pieces:** purple glowing multiplier panels, stacked x2/x3/x4 rows, one huge final x99/x100. Each gate is a visible "your decision pays off" moment.
- **Crowd rendering:** hundreds to thousands of tiny blue units rendered as a dense, flowing mass, with each unit visible at the edges. It reads as one liquid object rather than a list of characters.
- **Effects:** fire trails on projectiles, glowing yellow ring under the cannon, flame bursts on impact, glowing gate flashes. Effects are saturated and large compared to the muted world.
- **Branding:** a small logo pinned in the top-left corner the whole time, a big colourful key-art end card (blue character mascots, explosion, fiery blue-to-orange gradient) and a fake search bar typing "Mob Control" as the call to action.
- **Fail ad ("Snowy Death Run"):** the same game footage, but a **red vignette pulses around the screen edges** as the crowd shrinks against a boss (HP 920 → 191), with a single green crowd, a thin lane and a near-black enemy mass. Visual tension is carried by the red border plus numbers dropping, with no text needed in the frames sampled.

### Why it is enticing (interpretation, partly backed by the written sources)
1. **Instant readability.** Blue vs red vs purple means a viewer understands who is winning in under a second, in any language. Fits the Telegram ads profile's note that Voodoo creative is "light on language".
2. **Numbers going up is the reward.** x2, x3, x99, x100 are visible arithmetic escalation. The ad sells "your crowd gets absurdly big", which is the exact payoff of the game.
3. **Tension and release.** The 999 wall, the final x100 gate and the failing run all set up a threshold ("can the crowd beat the boss?") and then resolve or fail. This matches the PocketGamer / AppsFlyer finding that failure and near-miss tension can outperform pure success (AppsFlyer 2025: "Pure Failure" +65% IPM on social for casual games).
4. **Muted world, hot accents.** Desaturated terrain makes the saturated crowd and effects pop on a phone-sized feed, and the single lane focuses attention.
5. **Real gameplay is the ad.** The creative and the game share the same camera and look, so there is no expectation gap (the one analyst who calls some ads misleading refers to other creatives, not these).
6. **Brand pinned in a corner and a search-bar end card** make the whole thing a direct "go find this game" prompt even without a store button.

### Implications for Swarm Cannon (not decisions)
- The "money shot" (crowd multiplying through gates into a boss) must look good at phone-feed size: strong colour coding, desaturated environment, few big numbers.
- Think of every level as a clip: a threshold, an escalation, and either a win or a fail that is readable without text.
- To be tested: whether we want the same palette logic (player/enemy/gate colours) or a deliberately different identity that stays readable.

---

## 2026-12-26: User's additional observations on Mob Control (ads and gameplay)

Adrian's own reading of the footage, which refines the frame-sampling notes above:
- **Multiplier gates** are the central visual, obviously.
- **Statues:** destructible "statues" on the lane. Killing one **swaps the cannon for a different one with another type of attack**. This is the in-run weapon progression.
- **Two gate lanes side by side:** an **endless lane of small gates (+1, +1, +1...)** that keeps feeding the crowd, and a **second lane of larger bonus gates** (+99, x2, x4, x10). This corrects the earlier reading of the "+1" rows as mere tiles: they are a continuous small-gate lane, with the big multipliers on the other lane.
- **Huge enemy swarm** that stretches **all the way offscreen**, so the threat always looks bigger than what is visible.
- **Huge bosses with large health bars that advance together with the enemies.** Boss health **scales with distance**: the farther the boss, the more HP it has, so reaching the far bosses requires a much bigger crowd.

Notes: together these give three distinct decisions or sources of growth in one lane (steady +1 trickle, risky big gates, weapon swaps) and a built-in difficulty ramp along the lane length. The bosses advancing toward the player turns the lane into a race rather than a static target.

---

## 2026-12-26: Core loop and personal hook (user's direction)

### The three-lane choice (core decision)
The player controls a swarm and must choose, moment to moment, what to spend their attention and fire on. Three lanes:
1. **Enemy lane:** shoot the enemies (and bosses) to hold them back.
2. **Stream lane:** grab the stream of small +1 gates to grow the swarm.
3. **Static-object lane:** deal damage to a static object (the statues) to unleash bigger bonuses: status effects, big multipliers, etc.

Tension: the player can only be in one place, so every lane they serve is a lane they neglect.

### Swarm and statues
- The player controls a **swarm of entities**. At first these are cannons.
- When a statue is broken it **unleashes its content**. If the player **grabs** it, the whole swarm **transforms into that** (example: a laser tank that shoots an instant laser).
- The player may choose **not** to grab it and let it go offscreen. Grabbing is a choice with a cost (it takes the player away from other lanes, and it replaces the current weapon).

### Entity count management: evolution levels
- Each entity in the swarm **shoots a bullet every so often**.
- To keep the number of entities and bullets manageable, entities have **evolution levels**. When the swarm reaches **15 entities, 5 of them morph into the next level** of that entity (bigger, shinier, stronger cannon).
- An evolved entity shoots **a single but more powerful bullet**, which deals more damage at once to a boss or kills **up to n enemies**.
- Applies to both entities and bullets (fewer, stronger of each).
- Interpretation to confirm: the 5 low-level entities merge into 1 evolved entity, so the swarm shrinks while the firepower stays or grows, and the process repeats at each level.

### Personal hook: magic theme
- Keep the **silhouette-style simple enemy** (the mass of small enemies stays simple and readable).
- Make the **player and the bosses magic-themed**: the player is a **wizard**, the bosses are **typical RPG creatures** (dragons, goblins, centaurs, ...).
- This replaces the blue-soldiers-vs-red-soldiers military feel with a fantasy one while keeping the readability.

### Open points raised by this entry
- What are the swarm entities in a wizard setting (they start as "cannons")? The name "Swarm Cannon" may need to fit.
- Which levels/lengths, how fast bosses advance, and how the three lanes are laid out on screen (side by side, one fixed camera) are not decided.
- Still needed: elevator pitch, visual references beyond Mob Control, ambience, 2D/3D choice.

---

## 2026-12-26: Swarm entities

Decision: the swarm entities are **apprentices or familiars** (not cannons or turrets). The player is the wizard directing them. Exact split between apprentices and familiars, and the evolution chain, still to be defined.

---

## 2026-12-26: Apprentices, familiars and evolution chain (decided)

- **Swarm = apprentices** (tiny robed wizards, readable as a crowd silhouette). The player is the wizard directing them.
- **Statues give familiars.** Grabbing one transforms the whole swarm into a different school of magic or attack type (examples: fire casters, an instant arcane beam, the equivalent of the laser tank). Evolution is about how many casters you have and how strong each is; statues are about how they cast.
- **6 evolution levels**, merge ratio 5 into 1 (trigger at 15 entities, 5 merge into 1 of the next level):

| Level | Name | Worth (apprentices) |
|---|---|---|
| 1 | Apprentice | 1 |
| 2 | Adept | 5 |
| 3 | Mage | 25 |
| 4 | Sorcerer | 125 |
| 5 | Archmage | 625 |
| 6 | Grand Wizard | 3,125 |

- Level 1 fires a small bolt; higher levels fire one big projectile that deals more damage to bosses or kills up to n enemies.
- Each level must read at a glance in a mixed swarm (size, robe colour, aura).
- The user wanted more than 3 levels; 6 accepted over a longer chain. Names are placeholders.

---

## 2026-12-26: Run structure

Decision: **endless run, no score.** No end boss and no level completion. Bosses keep coming, with HP scaling with distance, so difficulty only rises.
Open: how the player measures progress without a score, what happens when the run ends, and how a lose condition works.

---

## 2026-12-26: Damage and lose condition

- **The swarm is the health.** There is no separate health bar and no lives.
- Each **enemy** that connects deals **1**. Each **boss** deals a **scaling number** (grows with the boss).
- **Each point of damage removes 1 from the player swarm**, **un-merging if necessary**: if no level-1 apprentice is left to remove, a higher-level entity splits back into 5 of the level below, then one is removed.
- Interpretation to confirm: damage is counted in apprentice-equivalents (the table of worth values), so merging does not change total health, only the count on screen and the bullet count.
- The run ends when the swarm is gone (consistent with endless, no score).
- Open: where and how enemies connect with the swarm, and how the player moves between lanes.

---

## 2026-12-26: Damage model clarified (supersedes the "interpretation" above)

Damage is counted in apprentice-equivalents. A hit on a lone Grand Wizard (3,125) leaves 3,124, which splits into **4 Archmages, 4 Sorcerers, 4 Mages, 4 Adepts and 4 Apprentices** (4x625 + 4x125 + 4x25 + 4x5 + 4x1). In general, removing 1 breaks the smallest unit that can cover it into 4 of every level below it plus 4 of level 1 (the swarm is always representable in base 5 with at most 4 of each level).

---

## 2026-12-26: Merge rule (decided, supersedes the "15 entities" trigger)

- **Merge when 5 entities of the same level exist**: they become 1 entity of the next level. The swarm therefore never holds more than 4 of any level, which is at most 24 bodies with 6 levels (4 each of levels 1-5, plus Grand Wizards at the top).
- This is consistent with the damage rule: removing 1 apprentice-equivalent always leaves a valid swarm that needs no re-merge.
- The earlier "15 entities, 5 morph" wording is replaced by this rule.

---

## 2026-12-26: Swarm movement and firing

- The swarm **follows the player's move** (finger or mouse, horizontal), as a formation with some width.
- Each entity **fires straight ahead** (up the screen), so a swarm that is wide enough **can split its fire between lanes**: entities over the enemy lane hit enemies, entities over the stream lane catch +1 gates, entities over the static lane damage the statue.
- Consequence: swarm width (body count and spacing) and where the player parks it decide how much firepower each lane gets. Higher levels mean fewer, stronger bodies and therefore a narrower, more focused swarm.
- Open: exact lane layout and how enemies connect with the swarm.

---

## 2026-12-26: Enemy contact

- Enemies and bosses advance down the enemy lane toward a **line in front of the swarm**. Each one that crosses it deals its damage (1 per enemy, a scaling amount per boss) and is consumed. The swarm's position does not physically block anyone; the defence is shooting them before they reach the line.
- Interpretation to confirm: the line is a fixed row just in front of the swarm's resting row, not something that follows the swarm sideways.

---

## 2026-12-26: Elevator pitch (draft v1, user's wording)

> Your apprentices multiply, merge and grow into archmages. Hold back an endless horde while growing your magical squad.

My draft that preceded it (for the log): "...but you can only fight on one lane at a time. Hold back an endless horde, catch the stream of free recruits, or crack open the statues for a new spell, before the next dragon reaches your line." The user's version drops the one-lane-at-a-time tension and the statue/spell choice.
Open: whether the lane-splitting choice is the hook and should appear in the pitch; the pitch is still fairly generic.

---

## 2026-12-26: Hook (decided)

The hook is the one in the user's pitch: **your apprentices multiply, merge and evolve into archmages** (satisfying growth of a magical squad against an endless horde). The three-lane split of attention is the supporting mechanic that makes growth a decision rather than automatic, but the pitch leads with the growth.
Interpretation: "the hook I shared" read as the merge-and-evolve growth in pitch v1; the magic/RPG theme is the personal twist on top of it.
Pitch v1 stands as the working pitch.

---

## 2026-12-26: Ambience reference ("The Midnight Express" prompt) and adapted art-direction prompt

### Reference the user likes
A long art-direction prompt for a real-time 3D scene, "The Midnight Express": a luxurious magical passenger train crossing a snowy mountain wilderness at night. Key qualities the user is drawn to:
- Feeling: **warm, safe, enchanted, immersed; solitude, adventure and childhood wonder**.
- **Warm amber interior light against cool silvery-blue moonlight and snow**, northern lights, deep emerald and midnight-blue, brass and mahogany.
- Ambition of a high-budget animated feature: soft rich lighting, bounce light, tactile materials, filmic tone mapping, restrained bloom and grain, careful colour grading, layered depth and atmosphere, everything authored from scratch (procedural, no external assets).
- Subtle, layered, never-synchronized ambient motion; no interface clutter.
Visual/ambience reference only; the game is not a train.

### Adapted prompt for Swarm Cannon (proposal, not yet confirmed as a decision)

**Swarm Cannon: The Lantern Road**

Create a gorgeous, fully realized, real-time 3D prototype of a tiny wizard and a growing swarm of apprentices defending an enchanted snowy road against an endless horde through a moonlit winter night. Aim for the artistic ambition of a high-budget animated feature film, but keep it a playable, readable game that runs smoothly on a phone browser held in portrait.

*The feeling.* Warm, safe, enchanted, with childhood wonder, and a cosy sense of solitude and adventure: a small circle of lantern-light holding back an endless dark. The player is a proud teacher watching their students grow. The threat is big but never grim.

*Everything from scratch.* All geometry, materials, textures, shaders, particles and animation are procedural and authored for this project. No asset packs, downloaded textures or HDRIs.

*The playfield.* A raised, cobbled road of three lanes running up the screen into the distance: the enemy lane, the stream lane of endless small glowing +1 gates, and the statue lane with large bonus gates and ancient stone statues. The camera sits high and behind the swarm, looking up the road (portrait first). Around the road: snow-laden pine forest with organic silhouettes, jagged moonlit mountains, valleys of mist, a veiled moon, a starfield with slow turquoise and emerald aurora, falling snow of varying flake sizes. Distant tiny cabin windows. Depth through layered fog, atmospheric perspective and parallax, with the road disappearing into mist where the horde comes from.

*The cast and colour coding.* Readability comes first: warm vs cold, and a few strong shapes.
- **Apprentices:** chunky, cute, tiny robed wizards, each carrying a warm lantern or glowing staff tip. The swarm reads as a river of warm amber-gold light against the cold blue night. The six evolution levels (Apprentice, Adept, Mage, Sorcerer, Archmage, Grand Wizard) each have a clear silhouette and size, robe colour (emerald and midnight-blue family with gold trim) and aura, so a mixed swarm stays legible. Merging is a small celebration: five gather, a flash of light, one grander figure appears.
- **The horde:** a huge mass of simple, dark silhouettes with faint cold or ember eyes, running off past the top of the screen. No detail; the volume and the cold colour are the point.
- **Bosses:** big RPG creatures (dragons, goblin chiefs, centaurs, ...), the most detailed and characterful models in the game, with big health bars, advancing with the horde. They are the scale payoff: moonlit rim light, breath and eyes glowing.
- **Statues:** weathered, mossy stone with frost and rune carvings. When broken they burst open and release a glowing familiar of a school of magic (fire, lightning, ice, arcane beam). The whole swarm takes on that school's colour and attack.
- **Gates:** glowing rune portals: soft, small ones on the +1 stream; bigger, brighter, richer ones for x2, x4, x10, +99. Numbers are big, clean and legible.

*Lighting.* The most important part. Pools of golden lantern light from the swarm, buttery soft shadows with penumbra, coloured bounce light on snow (warm gold near the swarm, blue away from it), cool silvery moonlight across the scene, volumetric light shafts and floating motes, glowing rune gates casting coloured light on the snow, spell bolts lighting the horde as they pass. Clear hierarchy: the swarm and the gate in front of you are the brightest things on screen; the background is quiet and dim.

*Materials.* Distinct and tactile: snow with soft diffusion, crystalline sparkle and blue shadows; wet stone cobbles; frosted weathered statue stone; wool and velvet robes with a soft sheen; brass and gold trim; glowing rune glass. Bevelled edges that catch the light; no flat untreated primitives.

*Motion and atmosphere.* Layered and never synchronized: the swarm bobbing and swaying in formation, lanterns swinging, robes and scarves fluttering, snow swirling, mist drifting, aurora slowly evolving, spell trails, hit and merge effects with satisfying weight. The horde flows like a liquid. Exercise restraint; the effects serve readability.

*Rendering and grade.* HDR with filmic tone mapping, graceful highlight roll-off, soft restrained bloom around lights and spells, ambient and contact occlusion, subtle depth of field, light film grain and vignette, solid antialiasing. Warm amber highlights, deep emerald midtones, cool midnight-blue shadows, graded as one cohesive identity. No washed-out light, over-bloom, over-saturation or aggressive sharpening.

*Game-first constraints.* Thousands of units on screen (instancing, billboards or cheap impostors for the horde, fake global illumination with light blobs, baked-style gradients and additive glow rather than expensive real GI). Stable frame rate on a mid-range phone. Clean, minimal UI: lane feedback, boss health bars, nothing else. The world must read at the size of a phone feed: the clip of a swarm of apprentices merging into archmages and a boss falling should look beautiful in a short video. No exploration or first-person camera; instead, subtle camera sway, boss entrance moments, and a small cinematic push-in on merges and evolutions.

*Final polish.* Inspect the rendered result in motion, from the phone viewport, and critique it as an art director: anything flat, artificial, repetitive, noisy or hard to read gets refined. I want to open the game and want to stay inside that little circle of lantern light for just one more run.

---

## 2026-12-26: Style decisions and prototype requirements

Decided:
- **Tone: warm storybook.** The adapted "Lantern Road" art direction above is accepted as the direction.
- **Style: real-time 3D**, high camera behind the swarm, portrait-first for mobile.

Requirements for the prototype (carry into the spec):
- **Performance:** must stay smooth when running tests on desktop and mobile browser (thousands of units; instancing, impostors, cheap effects). Measure frame rate during testing, do not assume.
- **No text in the game**, except numbers in the UI (gate multipliers, health bars, damage/count numbers). No words, tutorials in text, menus labels or logos in text; communication is through icons, colour, shape and animation. (This also applies to localisation: nothing to translate in-game.)
- **No Z-fighting:** coplanar surfaces (road markings, decals, lane edges, gates on ground, shadows blobs, snow layers) must be offset or use depth-bias/polygon offset/render order, and the camera near/far must be tuned (consider logarithmic or reversed depth if needed).
- **Balance:** the game must not be beatable by mindlessly spamming shots at the enemy lane. The three-lane choice must be a real decision: ignoring any lane for long must lose the run.

---

## 2026-12-26: Balance rule (decided)

- **Killing gives nothing.** Shooting enemies and bosses only buys survival; no drops, no rewards.
- The swarm grows only through the +1 stream, the big gates and the statues.
- The horde (count, boss HP, boss damage) ramps faster than a non-growing swarm can handle, so shooting alone eventually loses; neglecting the enemy lane loses too (each enemy crossing the line removes 1).
- Gates and statues that are not grabbed or broken scroll offscreen and are gone, so greed in one lane costs the others.
- Next step: user said "let's get to it", so the spec freeze is proposed next.

---

## 2026-12-26: Spec freeze approved

User approved the draft spec with one change: **start the run with 1 apprentice** (not 5). Filled defaults accepted: 4 familiars (fire, lightning, ice, arcane beam), boss escalation goblin chief, centaur, ogre, wyvern, dragon, then repeat; start values for gate and statue cadence. spec.md written from this log.
