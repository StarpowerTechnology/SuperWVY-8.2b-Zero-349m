# SuperWVY v1: notes from the art, and the weight plan

## What I looked at
| Source | How |
|---|---|
| WVY-World-Art on GitHub, 130 pieces | All 120 previews viewed; every scene-and-camera doc digested by script; giraffes scene source read in full; giraffes, RA$CO 360, observer-effect, tiny-code-art, film, character, nature and small-worlds skills read (some in part) |
| WVY-Generated-Weights | All code read. SuperWVY extends this method |
| WVY_Blueprint.md | Read in full. Its ground rules are followed below |
| Three PDFs, fine-tune JSONL | Openings and samples only |

## What the style is
- **One unit makes the world.** A knit V stitch with a dark square behind it, so gaps read as shadow. Ground, animals, trees, sea and the sun are all that stitch.
- **Never one flat colour.** 3 or 4 close shades per wool, picked per stitch.
- **Sky = same-size brush strokes** repainted for ever, circling the sun and running sideways further out.
- **The sun is the seven-point star**, white face, black offset edge, two tall oval eyes.
- **Lens:** measured over the docs, median 36 degrees, mostly 24 to 46. 60 second loops most often. Fog at the horizon colour. Focus is pulled in 1/distance, late in the move.
- **Camera etiquette:** drag looks and is never inverted, hover focuses, scroll zooms, shift+scroll is aperture, 3 still seconds gives the film back.
- **Motion is f(t).** One ground function that everything asks.
- **One biped skeleton** for every two-legged character; only the parts swap.
- **Voice:** lowercase, chill, "ok bet..", says what it doesn't know. Not corny.

## Blueprint rules kept
The model works alone: the page runs matrix arithmetic and opens the file the model writes. No retrieval, classifier, app-side template or helper engine. Every knob lives in a data line. Edits keep everything that wasn't mentioned.

## Final design (no training, no corpus, no loss)
1. Knowledge is written as short blocks with open slots. Each place in each block becomes one neuron: block + place - 1, so it only switches on when both match, then votes 200 for its token.
2. Layer 1 finds the current block and the distance into it, and reads the last two words. Binding neurons join word pairs: "purple fox" colours the fox, "green sky" the sky, "no snow" removes snow.
3. Layer 2 is eight memory heads: now, ever, mine, before, topic, done, said, copy. Its neurons turn averages back into yes or no.
4. Layer 3 joins two facts, mostly for edits: the old choice counts only when a change was asked for.
5. Layer 4 votes by meaning, only at the place where the choice is made, and blocks parts already written.
6. The reply starts with a plan in plain words. The code follows that plan, which keeps the description and the film in agreement.

Final size: 677 blocks, 54,346 places, 77,858 neurons, 349,987 nonzero weights, 262,144 context, 56,000 reply limit.
