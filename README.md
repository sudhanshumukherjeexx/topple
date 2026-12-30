# Topple

Topple is a free course about how AI works. In a language model, one word pushes the next, like a line of dominoes. You see the 14 parts of a model, and then you build each part yourself.

- **The dominoes:** a 3D scene, made with code. It works on phones, tablets, and computers.
- **The small model:** a real language model with 935,040 weights runs in the page. You can type a sentence and see its tokens, its attention, and its next word.
- **Course:** 14 units, from tokens to system design. Each unit has worked code and two Python problems. The problems run in the browser, and tests check them.
- **Blogs:** 150 engineering posts from teams such as Anthropic, OpenAI, Meta, Pinterest, LinkedIn, Apple, Netflix, and Stripe.
- **Videos:** 40 talks and lessons.

The site has no server, no account, and no build step.

## Publish the site

1. Open **Settings**, then **Pages**.
2. Set **Source** to *Deploy from a branch*.
3. Select the branch `main` and the folder `/ (root)`. Press **Save**.
4. Wait for two minutes. GitHub shows the address at the top of the page.

The Library link opens `../old-news/`. If your library has a different address, set `window.LIBRARY_URL` in `index.html` before `app.js`.

## Run the site on your computer

```
python3 -m http.server
```

Then open `http://localhost:8000`.

## The files

| File | Contents |
| --- | --- |
| `chain.js` | The 3D dominoes, made with three.js |
| `mind.js` | The language model, in plain JavaScript |
| `data/mind.json` | The weights of the model, as 8-bit numbers |
| `tools/mind/` | The Python code that trained the model |
| `app.js`, `style.css` | The pages |
| `img/` | Pictures of the dominoes, for visitors who do not use 3D |

The front page uses the pictures when the visitor asks for less motion, saves data, or has no WebGL.

## Train the model again

1. Download the TinyStories training and validation text files from Hugging Face. Save the first 170 MB as `train.txt` and the second file as `valid.txt` in `tools/mind/`.
2. In that folder, run `python3 data.py`, and then `python3 train.py 3600`. The number is the time in seconds.
3. Run `python3 tools/export_mind.py tools/mind`.

## Add a text or a video

1. Open the correct file in `content/`: `blogs.txt` or `videos.txt`.
2. Add one line. Use the same sequence of fields as the other lines.
3. Run `python3 tools/build.py`. The program finds the reading time and the Hacker News points.
4. Run `python3 tools/check_english.py`. It looks for long sentences and difficult words.

## The daily update

`.github/workflows/refresh.yml` runs each day. It collects new posts from 33 company blogs and updates the points.

## The language

We write this site with the main rules of ASD-STE100, Simplified Technical English. No official body checked the text.

## Rights

Each author keeps all rights to the linked text. This repository has only links and our own notes. `vendor/three.js` is a small part of three.js 0.170.0 (MIT license, three.js authors). The model learned from TinyStories by Ronen Eldan and Yuanzhi Li (CDLA-Sharing-1.0).
