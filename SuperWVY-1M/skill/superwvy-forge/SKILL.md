---
name: superwvy-forge
description: Build a small language model by computing its weights, without training, from a repo of three.js art. Use to extend SuperWVY-1M with new objects, materials, places, lessons or stories, or to make a similar model.
---
# SuperWVY forge

Turn a library of three.js scenes into a model that writes new ones. Weights are written by a compiler. Nothing is trained.

## 1. Split pages into parts
- Group object pages by their shared kit (hash the `knit` function). Lines found in 85% or more of a group are the kit. The rest is the object.
- Drop studio walls, floors and shot lists. Keep `act` (movement) and `see` (points of interest).
- Point kit code at a shared `{scene, gl, time, sun}` so parts from different kits can share a scene. Give each kit its own function scope, or names collide.

## 2. Test every part in a real browser
Build each one alone in headless Chrome. Record errors, shader failures, size and a picture. Only passing parts go in.

## 3. Stage any part
`bring(kit, name, options)` collects what the part added to the scene, measures it, centres it, compresses its scale so small and large can share a picture, and stands it on the ground.
- Call `see` before and after moving the group. A point that did not move is in local space and needs transforming. One that moved is already in world space. Without this check, close-ups miss the face.
- Push cast members apart by radius, then push scenery away from the cast.

## 4. Finishes
A finish has `dye(colour, position, index)` and optional `skin`, the settings of a `MeshPhysicalMaterial`.
- Divide position by the size of the part, so patterns fit an ant and an elephant.
- Keep the old material's `onBeforeCompile`, so wind and stitch shading survive.
- Metals need something to reflect. Bake the sky palette into a small room with `PMREMGenerator`.

## 5. Creatures and people
One four-legged body plan takes numbers: leg, len, thick, neck, rise, head, snout, ear, tail, coat, pattern, horns, wings, trunk, mane, spikes. A new animal is a new row in `PLANS` in `src/own.mjs`. People take an `OUTFIT`.

## 6. Physics
- Cloth: Verlet points, five passes over straight, diagonal and skip-one threads, then push out of the ball.
- Balls: fixed 1/240 second steps, impulse J = (1 + e) * speed / (1/m1 + 1/m2).

## 7. Compile to weights
Templates use markers: `«call:x»` runs a module, `«@class.field»` picks by concept, `«if:c»`, `«each:hero»`, and `{{a|b}}` for a free choice.
- Each token becomes a state. Repeated lines are stored once and called.
- An `if` is a branch with a bias of -12 and a gate of +30. A free choice has equal bias.
- Phrase vectors are hashed trigrams, a whole-word feature, a consonant skeleton and sorted letters, scaled to length 1.

## 8. Extend it
| To add | Edit |
| --- | --- |
| Material, colour, sky, place, camera | `src/visual.mjs` |
| Person, creature, thing | `src/own.mjs` |
| Lesson | `src/lessons.txt` |
| Story rules | `src/story.mjs` |
| Replies | `src/replies.mjs` |
| New phrases for an object | `GEN` in `compile.mjs` |

Then run `npm run compile`, talk to it with `npm run chat`, render a batch of random combinations, and look at the pictures.

## Mistakes to avoid
- Adjectives leaking between animals: clear message-level concepts while writing one cast member.
- Two scopes using one name: give scenery its own variable names.
- Filling gaps: when a word is unknown, name it and leave it out.
