# Nena on the phone (web version)

Nena means "speak". This page works in two directions:

- **Ishara:** a person signs in front of the camera, the phone shows and says the Swahili word.
- **Sauti:** a person speaks or types Swahili, and a drawn figure makes the signs.

It also has a dictionary with 60 signs (**Kamusi**), a test that shows how well the app recognises you (**Jaribio**), and a place where Deaf people teach the app (**Fundisha**).

Everything runs in the phone's browser. There is no server, no key and no monthly cost. Camera pictures never leave the phone. After the first visit the page also opens without internet (only the microphone needs it).

> **Test version.** The signs come from the team's own videos. Deaf users and a sign language teacher still have to confirm them.

## Use it on Android

1. Open the page in Chrome.
2. Menu, then "Add to Home screen". Now it opens like an app.
3. The first time, use Wi-Fi: the hand tracking is about 30 MB.

## How it recognises a sign

1. MediaPipe Holistic (Google, Apache 2.0) finds 33 points of the body and 21 points of each hand.
2. `core.js` turns them into 34 numbers per moment: where the hands are (measured from shoulders and mouth), which fingers are stretched, where the palm looks.
3. It compares this movement with the 60 examples in `signs.json`. Faster and slower movements are allowed, and so are left-handed people.
4. If the answer is clear, the phone says it. If not, it shows three words to choose from. **It asks instead of guessing.**

The background, the clothes and the face play no part.

## How Deaf people teach it

Open **Fundisha**. Nobody needs to write code, and little reading is needed.

- **Anza kufundisha:** make any sign. Nena guesses, and the figure shows what it understood. Answer in front of the camera: thumb up is right, thumb down is wrong (or press). After a thumb down Nena shows its next guess, or six pictures to choose from. It learns at once.
- **Ongeza neno jipya:** write a word and make its sign three times. Nena shows the sign back. After a yes it knows the word, in both directions.
- **Hakiki ishara za Nena:** look at the 60 signs one after the other: right, wrong, or "I do not know". For a wrong sign, show the right one.

The same two thumbs are under each word in **Ishara**, so the app also learns while people use it.

**What happens inside.** This is learning from human feedback, a simple form of reinforcement learning. Each sign has one or more examples. A right answer is a reward for the example that gave it (+1), a wrong answer is a penalty (-1.5), and the person's own movement is kept as a new example. A sign that was spoken wrongly is spoken more carefully the next time. "Tengua la mwisho" takes the last lesson back completely. There is no training on a server, and nothing leaves the phone.

**From one phone to all phones.** Each phone learns for itself. To share it:

1. The teacher presses "Tuma kwa timu". The file holds points of the hands and answers, no pictures and no name. Ask the person first, and say what the file is used for.
2. The team joins the files:

```bash
node tools/merge.cjs files/*.txt            # only shows what would change
node tools/merge.cjs files/*.txt --write    # writes signs.json
```

Nothing is taken over from one person alone: two people must agree, or one person and the film of the team. If the test gets worse, nothing is written.

## The mouth

When the figure signs, its mouth says the Swahili word at the same time, and a large picture of the mouth shows it syllable by syllable. A word that has no sign yet is mouthed while the hands wait. The shapes are worked out from the spelling (`avatar.js`), not recorded from a person, so **a Deaf person still has to check them**. The button "Toa sauti" also says each word aloud.

A sign now ends 0.25 seconds after the hands go down (before: 0.35). Making the wait much shorter cuts signs in two in the tests.

## What was tested (31 December 2026)

| Test | Result |
|---|---|
| Same 54 sign films, other wall | 54 of 54 right |
| Other wall, camera further away | 54 of 54 right |
| Other wall, other shirt colour, darker | 52 of 54 right |
| Long stream of 54 signs, 5 to 10 pictures a second | 52 or 53 of 54 right, never a wrong word spoken |
| Four films in a real browser | 4 of 4 right |
| Teaching, simulated people who sign 8 words in another way | 85% right before, 100% after each sign was taught once |
| Simulated new person, after three others taught the app | 84% before, 97% after |

**Not tested yet: new people.** The films are the ones that the app learned from, only with another background, and the teachers in the test are simulated by a computer. Please use **Jaribio** with at least five people and write down the results.

Run the tests yourself: `node tests/run.cjs` (no installation).

## Add a new sign

```bash
pip install "mediapipe==0.10.21" opencv-python-headless numpy scipy
python tools/add_sign.py hapana.mp4 --id hapana --label Hapana --group salamu --code S0071 --words hapana la
node tests/run.cjs
```

Film: one person, one sign, 1 to 4 seconds, head to waist, good light, arms down at the beginning and at the end. The film is not stored, only the points. Then raise `VERSION` in `sw.js`, so that phones load the new file.

The app itself lists the words that people asked for and that have no sign yet: Mipangilio, "Maneno yasiyo na ishara bado".

## Known limits

- One example per sign at the beginning. More people per sign make it better: see "How Deaf people teach it".
- No sign yet for "hapana" and "ndiyo". A sentence that says no gets a red mark, so that its meaning is not turned around.
- The figure makes the signs in the order of the Swahili words. Sign language has its own order. A sign language teacher should check whole sentences.
- "Muuguzi, Dereva, Polisi, Mkuu, Mfanyakazi, Mgeni" come from 12 pictures each, not from the full film, so their movement is less smooth.
- If a phone has no Swahili voice, the page uses recorded words (see LICENSES.md).

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js` | The page |
| `core.js` | Recognition and Swahili rules, no camera code, fully tested |
| `avatar.js` | The drawn figure and its mouth |
| `signs.json` | The 60 signs: movement and features, only points |
| `words.mp3` | Recorded words for phones without a Swahili voice |
| `sw.js`, `manifest.webmanifest` | Offline use and the icon on the phone |
| `tools/add_sign.py` | Adds a sign from a film (Python) |
| `tools/merge.cjs` | Joins what Deaf teachers taught (Node) |
| `tests/` | Tests (Node) |
