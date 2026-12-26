# SuperWVY v1

A small language model that writes yarn films in three.js. Nobody trained it. Every weight was calculated from written rules based on the WVY World Art style.

[![Watch how SuperWVY was made](video/preview.gif)](video/SuperWVY-v1.mp4)

**[Watch the video](video/SuperWVY-v1.mp4)** (2 minutes, with sound). It covers how the model was made, how it works inside, and what it can't do. SuperWVY wrote every film in it, and the music too.

## Try it

1. Download [`SuperWVY Chat.html`](SuperWVY%20Chat.html) and open it in a browser. The whole model is inside that one file.
2. Type something like `make a purple dragon flying over the city at night in the rain`.
3. Then change it: `no rain, and make it a pink sky`.

There's no server and no key. Film previews need internet, because the films load three.js from a CDN.

Or use Node, with nothing to install:

```bash
node src/chat.js 1 "make a fox in the snow at night" "make the sky pink"
```

The `1` is the seed. The same seed and messages give the same answer.

## Specs

| | |
|---|---|
| Type | Sparse decoder-only transformer |
| Weights | **349,987 nonzero** |
| Training | None. No dataset, no loss, no gradients |
| Layers | 4 |
| Attention heads | 11 (3 in layer 1, 8 in layer 2) |
| Neurons (ReLU) | 77,858 (59,684 / 8,064 / 1,234 / 8,876) |
| Width (`d_model`) | 20,767 |
| Vocabulary | 5,822 tokens |
| Context | 262,144 tokens |
| Longest reply | 56,000 tokens |
| Usual film | about 15,000 to 23,000 tokens |
| Weights file | 4.2 MB safetensors, stored sparse as index + value |
| Precision | 32-bit weights, 64-bit math while running |
| Size if every zero was stored | about 8.24 billion numbers |
| Speed | 18,477 tokens in 0.49 s, on one Mac in Node |
| Input | Text, plus a picture's colors and brightness |
| Output | Chat, three.js films, tunes with a MIDI file |

The real size is 349,987. The 8.24 billion is almost all zeros, so don't compare it to a trained 8B model.

It needs its own runner, [`src/run.js`](src/run.js). It won't load in `transformers`, Ollama or LM Studio.

## What it knows

- **47 characters:** fox, wolf, dog, cat, lion, tiger, cheetah, bear, panda, horse, zebra, unicorn, deer, cow, sheep, elephant, giraffe, rabbit, pig, mouse, dragon, frog, turtle, flamingo, owl, penguin, parrot, eagle, duck, bird, whale, dolphin, shark, fish, jellyfish, octopus, skater, surfer, astronaut, dancer, musician, boy, girl, man, woman, wizard, monkey
- **11 places:** island, meadow, savanna, desert, snow, woods, reef, open sea, moon, skate park, city street
- **19 skies:** sunrise, sunset, noon, dusk, night, aurora, storm, deep water, and 11 colors
- **14 actions:** standing, walking, running, flying, swimming, leaping, dancing, skating, surfing, playing guitar, waving, sitting, sleeping, howling
- **Extras:** rain, snow, petals, fireflies, bubbles, trees, flowers, mushrooms, crystals, planets and more, plus 12 colors for characters, ground, water, leaves and flowers
- **Talk:** 205 written ideas on color, light, cameras, editing, story, painters, people, nature, math, machine learning and itself

## How it was made

1. **Study the style.** The knit stitch, the brush-stroke skies, the lens, how the camera moves and when the focus lands. The notes are in [`NOTES.md`](NOTES.md).
2. **Write the rules.** 1,081 lines in [`knowledge/`](knowledge): how to build a wolf, how to light a sunset, what to say when someone's stuck.
3. **Turn rules into neurons.** [`src/build.js`](src/build.js) gives every step of every rule its own neuron. It switches on when the model is in that rule, on that step, and votes for the token that goes there.
4. **Write the file.** The same script lays all the numbers into matrices. That's the whole model.

### Inside the four layers

| Layer | What it does |
|---|---|
| 1 | Finds which rule and step it's on. Ties words together, so in "purple dragon" the dragon turns purple and not the sky. |
| 2 | Memory. Eight heads for what you just said, everything you said, what it promised, the last film, the last topic, parts already written, ideas already used, and choices to keep in an edit. |
| 3 | Puts two facts together, like "you asked for a change" and "last time it was a city". |
| 4 | Votes on the choices that depend on meaning, and blocks repeats. |

Then it picks the next token from the odds and goes again. The runner only does the math. It doesn't hold any templates or film code.

## What it can't do

- **It's not a general AI.** It only knows its rules. It can mix them in new ways, but it can't learn or invent a new object. Ask for a robot and it says it can't build one.
- **Long talks run out.** It picks from the 205 ideas, so it repeats itself if you keep digging.
- **It doesn't see what's in a picture.** It only gets the colors and brightness.
- **No cloth or collision physics.** Movement follows calculated paths, and clothes are knitted onto the body.
- **It can't edit your video footage.** It can only talk about editing.
- **Some shots miss.** Sometimes a tree blocks the view or the character drifts out of frame.

## Checks

| Check | Result |
|---|---|
| 117 generations across the test prompts | All took the right kind of reply, and all film and tune code parsed |
| Separate NumPy version of the math | Same probabilities on 1,591 tokens, biggest gap 3e-15 |
| One long chat | Kept working past 252,000 tokens |
| Forced long reply | Reached the full 56,000 tokens |

The films were checked as still frames, not for frame rate on different devices.

## Files

| Path | What it is |
|---|---|
| `SuperWVY Chat.html` | The chat page with the model inside |
| `model/` | Weights, config, tokenizer, vocab |
| `knowledge/` | The rules. Edit these to change what it knows |
| `src/build.js` | Calculates the weights from the rules |
| `src/run.js` | Runs the transformer |
| `src/test.js`, `src/long.js`, `src/parity.py` | The checks |
| `samples/chats.md` | Three real test chats, not edited |
| `samples/files/` | The films and tunes from those chats |
| `video/` | The video, its subtitles, and the code that made it |

Change a rule, then rebuild the weights:

```bash
node src/build.js
```

`src/ui.js` rebuilds the chat page. It needs the original WVY chat page, which isn't in this repo.
