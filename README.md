<h1 align="center">Swarm Cannon</h1>

<p align="center"><b>Your apprentices multiply, merge and grow into archmages.<br>Hold back an endless horde while growing your magical squad.</b></p>

<p align="center">
  <a href="https://abaudat.github.io/swarm-cannon/"><img alt="Play now" src="https://img.shields.io/badge/%E2%96%B6%20PLAY%20NOW-ffb347?style=for-the-badge&labelColor=0f1b36"></a>
</p>

<p align="center">
  <img src="docs/boss-portrait.png" alt="A goblin chief marches down the road toward a swarm of apprentices" height="520">
  &nbsp;
  <img src="docs/swarm-landscape.png" alt="The swarm of apprentices at the end of the lantern-lit road" height="520">
</p>

A snowy night. A cobbled road. One wizard's apprentices, each carrying a lantern, and an endless horde of silhouettes marching down on them. A one-thumb lane game in the spirit of *Mob Control*, with a warm storybook look, played in your browser on phone or desktop. No install, no sign-up, no text to read.

## The game in 20 seconds

Drag to slide your swarm left and right. Every apprentice fires straight ahead, so a wide swarm can **split its fire across lanes**. Three lanes, one swarm, and every lane you serve is a lane you neglect:

| Lane | What is there | What you do |
|---|---|---|
| **Left** | The horde and its bosses: goblin chief, centaur, ogre, wyvern, dragon | Shoot them before they cross your line |
| **Middle** | An endless stream of small **+1** gates | Slide through them to recruit |
| **Right** | Stone **statues** and big **x2 / x3 / +N** gates | Shoot statues to break them, then grab what falls out |

- **Merge:** every 5 apprentices of one level become 1 of the next. Apprentice, Adept, Mage, Sorcerer, Archmage, Grand Wizard. Fewer, bigger, shinier wizards fire one heavier, piercing bolt.
- **Familiars:** a statue can release a familiar of fire, lightning, ice or arcane beam. Grab it and your whole swarm casts that school.
- **You are the health bar.** Every enemy that crosses the line costs one apprentice. Bosses cost far more. A hit on a lone Grand Wizard splits it down into 4 Archmages, 4 Sorcerers, 4 Mages, 4 Adepts and 4 Apprentices.
- **Killing gives nothing.** Shooting only buys survival. Growth comes from the gates, so you cannot win by spamming shots at the horde. You also cannot win by never shooting.
- **Endless, no score.** The only measure is how far down the boss line you get.

## Controls

| | |
|---|---|
| Touch | Drag anywhere |
| Mouse | Move the mouse |
| Keyboard | Left / Right arrows or A / D |

## Under the hood

- Real-time 3D in the browser with [three.js](https://threejs.org/) (vendored in `vendor/`, MIT licensed). Every model, texture, shader and effect is generated procedurally. There are no asset files.
- A thousand-strong horde on a phone: instanced meshes, impostor blob shadows, a pooled GPU particle system, fake global illumination from light halos, and adaptive resolution and quality that react to your frame rate.
- The game rules live in a pure simulation module (`src/sim.js`) with no rendering. A headless balance tool runs bots through it: `node tools/balance.mjs [seconds] [seeds]`. A bot that only shoots, only collects or only chases rewards loses within a minute. A bot that switches lanes survives much longer.
- Add `?debug=1` to the URL for an FPS and draw-call overlay, or `?q=0|1|2` to force a quality level.

## Run it locally

```sh
python -m http.server 8000   # or any static file server
# open http://localhost:8000
```

## Design docs

The full brainstorm log and the frozen specification are in [`spec/`](spec/).

---

*Inspired by Mob Control (Voodoo). Not affiliated.*
