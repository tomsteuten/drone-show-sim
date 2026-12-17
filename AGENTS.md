# Drone Show Sim

A browser-based drone light-show simulator and choreography designer.
The player designs shows — formations, morphs, colours, music sync — and
watches them performed over a night waterfront. This is about the shows
themselves, not a business/tycoon game. No money, no hiring, no menus of
upgrades. Beauty and creative play are the product.

## Tech stack (non-negotiable)
- Vanilla JS + Three.js (latest r1xx) via ES modules from CDN (unpkg/jsdelivr)
  with an import map. No build step, no framework, no npm install needed to
  run — it must work by opening index.html through a static server and on
  GitHub Pages.
- Post-processing: EffectComposer + UnrealBloomPass for glow. This is the
  single most important visual element. Tune threshold/strength so drones
  glow without washing out the scene.
- Drones rendered as instanced points/sprites (THREE.Points with custom
  shader, or InstancedMesh) — must hold 60fps with 2,000 drones.
- Web Audio API for music playback and beat sync. No audio libraries.
- All state in plain JS objects; save/load shows as JSON in localStorage
  and via export/import file.

## Art direction
- Night waterfront scene: dark blue-black sky with stars, subtle horizon
  glow, water plane with reflections of the drone lights (fake it with a
  mirrored, blurred, dimmer copy of the point cloud under the waterline if
  real reflections are too costly — it looks great and is cheap).
- Silhouetted city skyline / shoreline, low detail, mostly darkness.
- Drones are points of coloured light with soft round falloff, slight
  size attenuation, additive blending. No visible drone bodies at show
  distance; tiny blinking nav lights only in close camera modes.
- UI: minimal, dark glass panels, one accent colour, clean sans-serif.
  The show is the hero; UI recedes during playback.
- Reference feel: real drone shows (Intel, Verge Aero) + the calm of a
  good screensaver. If a screenshot doesn't look like a photo of a real
  show, keep iterating.

## Core systems
1. **Formation library** — point-cloud generators: sphere, cube, torus,
   heart, whale/fish, rocket, text (render text to offscreen canvas,
   sample pixels), image import (sample a user image the same way),
   spiral galaxy, wave grid, Aussie flag colours, Christmas tree,
   fireworks burst, countdown numbers.
2. **Choreography timeline** — sequence of cues; each cue = formation +
   duration + transition time + colour scheme + easing. Drones interpolate
   between formations with per-drone stagger and slight arc/curve paths,
   never straight-line robotic lerps. Assignment problem: match drones to
   target points to minimise total travel (greedy nearest is fine).
3. **Colour** — per-formation gradients, rainbow waves, pulse on beat,
   twinkle. Colour is data per drone, updated in shader.
4. **Music sync** — load an audio file (or built-in generated ambient
   track via Web Audio oscillators), cues snap to a BPM grid, beat pulse
   effects. Scrubbable timeline.
5. **Simulation constraints (gentle, toggleable)** — max drone speed,
   wind drift, battery drain with low-battery drones peeling off to land,
   geofence box. These add realism and puzzle: a morph that's too far
   looks messy, and that's the player's problem to choreograph around.
6. **Camera modes** — Crowd (fixed, slight handheld sway), Orbit (drag to
   rotate/zoom), Drone POV (ride one drone), Cinematic (slow automated
   dolly/orbit, cuts on cue changes).
7. **Show library** — 3 built-in demo shows (e.g. "New Year's Eve",
   "Ocean Life", "Space") + save/load/export/import JSON.

## Milestones (build in this order, commit after each)
1. Scene + 1,000 glowing drones in a sphere formation, bloom, water
   reflection, orbit camera. Screenshot and self-critique vs art direction.
2. Formation library (8+ generators) + morph transitions with stagger,
   arc paths, greedy assignment. Formation picker UI.
3. Timeline editor: add/remove/reorder cues, durations, colour schemes,
   play/pause/scrub. Demo show #1.
4. Text + image formations. Colour effects (gradient, wave, beat pulse).
5. Music loading + BPM grid + beat sync. Camera modes incl. Cinematic.
6. Simulation constraints (speed, wind, battery) with toggles.
7. Save/load/export/import, 3 demo shows, polish pass: UI, performance,
   mobile layout, loading screen.

## Working rules
- After every milestone: run the page headlessly (Playwright or similar),
  screenshot at 1600x900, actually look at the screenshot, list what looks
  wrong vs the art direction, fix it, re-screenshot. Do not declare a
  milestone done on code alone.
- Keep files modular: index.html, css/, js/ (scene.js, formations.js,
  choreography.js, audio.js, ui.js). No single 3,000-line file.
- Performance budget: 60fps at 2,000 drones on a mid laptop; degrade
  gracefully (reduce bloom resolution) before dropping frames.
- Never break the previous milestone to build the next. Commit each one
  with a clear message.
