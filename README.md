# Topple

**Learn how AI works with a line of dominoes. Then build each part yourself.**

[![A line of dominoes falls. Each tile is larger than the one before it.](docs/dominoes.gif)](https://sudhanshumukherjeexx.github.io/topple/)

### [Open the course](https://sudhanshumukherjeexx.github.io/topple/)

In a language model, one word pushes the next, like a line of dominoes. Topple shows the 14 parts of a model as 3D domino machines. After each machine, you write that part in Python, in your browser.

It is free. It has no account, no ads, and no tracking. All the text is in simple English.

![Four screens of the course on a phone: tokens, next token, attention, and agents](docs/screens.png)

## What you get

- **A real language model in the page.** It is very small, with 935,040 weights. Type a sentence to see its tokens, its attention, and its next word. It learned from children's stories, so it writes only stories, and it makes errors.
- **14 units.** Each unit has a short explanation, worked code, two Python problems with tests, and a quiz.
- **28 problems that run in the browser.** You do not install Python.
- **A broken AI product to repair.** The [library bot](https://sudhanshumukherjeexx.github.io/topple/lab.html) gives wrong answers until you correct its search, its rules, and its tools.
- **158 engineering posts and 40 videos.** The posts come from teams such as Anthropic, OpenAI, Meta, Pinterest, LinkedIn, Apple, and Netflix.

## The units

| | Unit | What you do |
| --- | --- | --- |
| 1 | [Tokens](https://sudhanshumukherjeexx.github.io/topple/#tokens) | Explain why a model sees numbers, not words, and build a small tokenizer. |
| 2 | [Vectors and embeddings](https://sudhanshumukherjeexx.github.io/topple/#vectors) | Compare the meaning of two texts with simple math. |
| 3 | [How a network learns](https://sudhanshumukherjeexx.github.io/topple/#learning) | Train a small model by hand with gradient descent. |
| 4 | [Predict the next token](https://sudhanshumukherjeexx.github.io/topple/#next-token) | Build a language model from counts, then control its randomness. |
| 5 | [Attention and the transformer](https://sudhanshumukherjeexx.github.io/topple/#attention) | Calculate attention by hand and explain what each part does. |
| 6 | [Train, tune, and align](https://sudhanshumukherjeexx.github.io/topple/#training) | Estimate the size and the cost of training, and select a tuning method. |
| 7 | [Fast and cheap inference](https://sudhanshumukherjeexx.github.io/topple/#inference) | Find the memory and the speed limits of a model in production. |
| 8 | [Retrieval (RAG)](https://sudhanshumukherjeexx.github.io/topple/#retrieval) | Build a search step and measure if it finds the correct text. |
| 9 | [Evaluations](https://sudhanshumukherjeexx.github.io/topple/#evals) | Prove with numbers that a change made your product better. |
| 10 | [Agents and tools](https://sudhanshumukherjeexx.github.io/topple/#agents) | Write the agent loop yourself, without a framework. |
| 11 | [Context engineering](https://sudhanshumukherjeexx.github.io/topple/#context) | Decide what the model sees, and keep the cost low. |
| 12 | [Safety and security](https://sudhanshumukherjeexx.github.io/topple/#security) | Find the dangerous combination in an agent, and remove one part of it. |
| 13 | [Production engineering](https://sudhanshumukherjeexx.github.io/topple/#production) | Keep an AI service alive when parts of it fail. |
| 14 | [AI system design](https://sudhanshumukherjeexx.github.io/topple/#systems) | Design a large search or recommendation system in clear stages. |

You must know basic Python: lists, dictionaries, loops, and functions. A good speed is one unit each week.

## How it is made

There is no framework and no build step. The site is plain HTML, CSS, and JavaScript.

| File | Contents |
| --- | --- |
| `chain.js` | The 3D dominoes, made with three.js. There are no model files. |
| `mind.js` | The language model, in plain JavaScript |
| `data/mind.json` | The weights of the model, as 8-bit numbers |
| `tools/mind/` | The Python code that trained the model |
| `content/course.py` | The text, the code, and the problems of each unit |
| `app.js`, `style.css` | The pages |
| `img/` | Still pictures, for visitors who do not use 3D |

The site uses the still pictures when a visitor asks for less motion, saves data, or has no WebGL. The Python problems use [Pyodide](https://pyodide.org).

## Run it on your computer

```
git clone https://github.com/sudhanshumukherjeexx/topple
cd topple
python3 -m http.server
```

Then open `http://localhost:8000`.

## Change it

**Add a post or a video.** Add one line to `content/blogs.txt` or `content/videos.txt`. Then run `python3 tools/build.py`.

**Change a unit.** Edit `content/course.py`, and run `python3 tools/build.py`. The program stops if a solution does not pass its own tests.

**Check your English.** Run `python3 tools/check_english.py`. It finds long sentences and difficult words.

**Train the model again.**

1. Download the TinyStories training and validation text files from Hugging Face. Save the first 170 MB as `train.txt` and the second file as `valid.txt` in `tools/mind/`.
2. In that folder, run `python3 data.py`, and then `python3 train.py 3600`. The number is the time in seconds.
3. Run `python3 tools/export_mind.py tools/mind`.

If you find an error, please open an issue.

## Keep it correct with Claude

This repository has a [skill](.claude/skills/update-topple/SKILL.md) for Claude. Ask Claude to “check Topple”. It tests the code, looks for dead links and old facts, and adds the best new posts. To find dead links without Claude, run `python3 tools/check_links.py`.

## Daily update

GitHub runs `.github/workflows/refresh.yml` each day. It collects new posts from 33 engineering blogs and updates the Hacker News points.

## Read more

[Take Five](https://sudhanshumukherjeexx.github.io/take-five/) is the library of this project. It gives you five good things to read, from a vault of more than 900 free essays, memos, letters, and blog posts.

## Credits

- [three.js](https://threejs.org) 0.170.0, MIT license. `vendor/three.js` is a small part of it.
- [TinyStories](https://arxiv.org/abs/2305.07759) by Ronen Eldan and Yuanzhi Li. The model learned from this data.
- The text follows the main rules of ASD-STE100, Simplified Technical English. No official body checked it.
- Made by [Sudhanshu Mukherjee](https://github.com/sudhanshumukherjeexx) with Claude.

Each author keeps all rights to the linked posts and videos. This repository has only links and our own notes.
