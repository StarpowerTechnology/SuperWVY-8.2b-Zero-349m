# SuperWVY-1M

A small language model that writes complete three.js films in the WVY World style, teaches the craft behind them, and writes stories. It has 1,376,165 weights. **They were computed and written down directly. There was no training run.**

![A knitted horse in front of a painted sky](site/cover.jpg)

## Try it

```bash
npm install
npm run serve     # then open http://localhost:8080
npm run chat      # type or pipe messages in the terminal
```

`site/` is the whole chat page. It is static, so any web host works. The model runs in the browser in plain JavaScript. The films load three.js from a CDN.

## What it holds

| | |
| --- | --- |
| Objects | 328, about 300 of them from WVY-World-Art |
| Finishes | 40, from jade and damascus steel to leopard and stained glass |
| Skies, places | 23 and 16 |
| Lessons | 41, on three.js, art, film, animation, physics, math, psychology and machine learning |
| Longest recorded reply | about 114,500 tokens (o200k count), three captioned films |

Example requests: "a jade tiger in the snow, low angle", "make the tiger lava", "add three penguins", "tell me a story about a wolf and a rabbit", "the whole trilogy about a fox and an owl", "explain cloth".

## How it works

**Reading.** Each known phrase is a 256-number vector made by hashing its letter trigrams, its consonants and its sorted letters. Words in a message are compared with all of them by dot product. A distance score then ties each adjective to the noun it belongs to.

**Writing.** The model steps through 757,200 states with a call stack. Most states hold one next token. At a branch, the odds are a softmax over a bias plus the ideas active in the message.

**Knowledge.** `compile.mjs` turns the source parts, lessons and story rules into those states. Nothing is fitted and no loss is computed.

## Limits

- It is closer to a compiled grammar than to a GPT. It generalizes by combining parts it holds, and it cannot reason about anything outside them.
- Large blocks of the code it writes are stored, not invented.
- Lessons are fixed text. Stories are mixed from written options.
- Some typos are missed ("drgon" works, "tigar" does not).
- Some close-ups frame too near or behind the subject.

## Files

| Path | What it is |
| --- | --- |
| `build/` | The weights (`wvy-forge.bin`), config and engine |
| `site/` | The chat page and three recorded chats, unedited |
| `src/` | Engine, materials, skies, places, cameras, new parts, lessons, story rules |
| `compile.mjs` | Writes the weights |
| `parts.py`, `parts.json` | Splits WVY-World-Art pages into reusable parts, and the result |
| `part-tests.json` | Browser test result for every part |
| `docs/` | The original prompt, and scene and camera details |
| `skill/` | The method as a `.skill` |

## Rebuild

Clone WVY-World-Art next to this folder, or set `WVY_ART` to its path.

```bash
npm run compile   # writes build/
npm run chats     # reruns the three chats and refreshes site/
```

Built with Claude.
