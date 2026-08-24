# Shasthriya Sangeetam

Carnatic music taken apart, in the browser: **time on one side, pitch on the other.**

Two tabs.

**Tala** — hear any tala kept the way it actually is: not a flat click, but a **cycle of hand
gestures**, each gesture given its own tone. Set a tempo, pick a tala from the traditional
groupings, and listen to the avartana turn over.

**Raga** — all **72 melakartas** on a wheel, generated from the rules rather than looked up,
with the katapayadi cipher that hides each one's number inside its own name, and the janya
ragas born from each.

**→ [Open the app](https://bluejee.github.io/Shasthriya_Sangeetam/)**

> Domain references: **[TALAS.md](TALAS.md)** · **[RAGAS.md](RAGAS.md)**
> Build plan: **[WORKPLAN.md](WORKPLAN.md)**

Fully static — no backend, no build step at runtime, no data leaves the browser.
Every setting lives in the URL, so a link carries the exact configuration.

![The raga tab](docs/raga.png)

---

## The raga tab

### The wheel

![The melakarta wheel](docs/wheel.png)

Six angular sectors, one per Ri–Ga pair. Two rings: shuddha madhyama inside (1–36), prati
madhyama outside (37–72). Six cells across each sector, one per Dha–Ni pair.

The arrangement earns its keep: **every mela sits directly under its mirror.** Shankarabharanam
(29) is radially aligned with Kalyani (65) — the same scale with the other Ma, one note apart.
Press <kbd>M</kbd> to flip between them and hear it. The tritone relationship is not annotated
on the wheel; it *is* the wheel. A browser test asserts the alignment geometrically, so a
future layout change cannot quietly break the one thing the shape is for.

### Nothing is tabulated

There is no table of 72 scales anywhere in the source. Each is derived from its number:

```
chakra c = ⌈n / 6⌉        Ri–Ga  = pair ((c − 1) mod 6) + 1
     p   = ((n−1) mod 6)+1  Dha–Ni = pair p
                            Ma     = M1 if n ≤ 36 else M2
```

The document and the code therefore cannot drift apart. If the derivation breaks, all 72
tests fail at once rather than one row being quietly wrong — the same discipline the 35 talas
already use.

### Katapayadi

![The katapayadi panel](docs/katapayadi.png)

Every melakarta name encodes its own index. *Dhī-ra*-sankarabharanam → dha = 9, ra = 2 → "92"
→ read right to left → **29**. It is also why nobody says "Mechakalyani" at a concert: the
prefix exists only to make the cipher come out right.

**All 72 decode, with no exceptions** — but only under the correct rule, which is *the
consonant that begins the syllable*, not the usual "last consonant of a conjunct". The
decoder and all 72 expected values are in the test suite, so a mistyped name fails the build.
The story of getting that wrong is in [RAGAS.md §5](RAGAS.md).

### What is derived and what is data

The line is enforced, not just documented:

| Derived — generated and tested | Data — needs a source |
|---|---|
| all 72 scales, chakras, mirrors | janya arohana / avarohana |
| katapayadi decoding | janya parentage |
| semitones and playback pitch | anything about gamaka or phrasing |

Every janya carries a `source` field and a `verified` flag, and **a test fails the build if
either is missing.** Right now every entry is `verified: false` — reconstructed from common
practice, not transcribed from a cited text — and the list says so on its face, next to each
raga, rather than in a footnote. Disputed parentages (Abheri, Madhuvanti) carry a visible ⚠.

### Scale, not raga

The app says this where you play, not only in the docs. There is **no gamaka synthesis**, and
that is deliberate: a wrong kampita teaches a wrong raga. Arabhi and Devagandhari are both in
the catalogue with identical written lines, annotated as the standard demonstration that a
raga is not a scale.

---


## The tala tab

### Why it exists

A Western metronome gives you `1 2 3 4` with one accent. That is not how a tala works.
A tala is a sequence of **kriyas** — a palm-down beat, a finger count, a silent wave of
the hand — and knowing *which* one you are on is the whole point. A practitioner keeping
Adi tala does not think "beat five", they think "the first drutam".

So this app sounds the *gesture*, not the count:

| Gesture | What it is | How it sounds |
|---|---|---|
| **Beat** (palm down) | starts every anga | low, woody, weighty |
| **Finger count** | fills out a laghu | high, crisp tick |
| **Wave** (palm up, silent) | second half of a drutam | mid, soft, airy |
| **Sam** | count 1 of the cycle | the beat tone, brighter and louder |

Hear Adi tala and you hear `THOM · tik tik tik · TAK shh · TAK shh` — the structure is
audible without counting.

---

## Features

**Core**
- Tempo slider in **aksharas per minute**, plus tap-tempo and fine nudge.
- Tala browser grouped by tradition:
  - **Suladi Sapta Talas** — the 7 × 5 jati matrix (all 35), with traditional names.
  - **Chapu Talas** — Tisra (a.k.a. Rupaka), Khanda, Misra, Sankeerna, each showing its
    grouping and clap positions.
  - **Common practice** — Adi, Rupaka Chapu, Misra Chapu and friends, one tap away.
- Distinct timbre per kriya; accented sam.
- Live visual: the anga grid lights up, and an animated hand shows the current gesture.
- **Gati / nadai** sub-pulses (3, 4, 5, 7, 9) as quiet ghost ticks.
- **Kalai** multiplier (1, 2, 4) for concert-style stretched cycles.
- Count-in, avartana counter, and mute-cycle practice mode.

**Playing along**
- **Sam now** — one control for two jobs. Stopped, it starts the cycle with sam on your
  cue. Playing, it re-phases the running cycle onto your cue. Tap it whenever you drift
  out of sync; nothing to learn, and no need to stop first.
- **Fine nudge (±5 ms)** for when the cycle sits slightly ahead of or behind you.
- **Output latency is compensated** in the alignment maths, with a manual offset for
  Bluetooth, which adds delay the browser cannot see.

**Sound packs**
- *Kriya* (default) — abstract, clearly differentiated percussive tones.
- *Mridangam* — thom / tha / nam / dhi samples mapped onto the kriyas.
- *Wood + voice* — spoken count numbers layered over a wood block.

**Quality of life**
- Every setting is in the URL, so a configuration is a shareable link.
- Presets saved locally.
- Keyboard: `space` play/stop, `S` sam now, `,` `.` nudge ±5 ms, arrows tempo, `[` `]` tala.
- Works offline once loaded.

---

## Non-goals (at least for v1)

- Not a notation editor, and not a konnakol/solkattu transcriber.
- Not a mridangam accompaniment generator — no tani avartanam, no korvai engine.
- The **108 talas** are out of scope for v1 (see TALAS.md §8); they need extra anga types
  and belong behind an advanced toggle later.
- **No gamaka synthesis**, and no claim to render a raga as performed (see RAGAS.md §10).
- **Not raga against tala.** The obvious next idea, and a much larger problem — it needs a
  tala-aware phrase model. Deferred until both tabs are solid.

---

## How the model works

A tala is stored as its **anga pattern**, not as a list of beats. Beats are derived.

```ts
type Jati     = 3 | 4 | 5 | 7 | 9;
type AngaType = 'laghu' | 'drutam' | 'anudrutam';
type Kriya    = 'beat' | 'finger' | 'wave';

interface Tala {
  id: string;
  name: string;                              // "Triputa"
  family: 'suladi' | 'chapu';
  angas?: AngaType[];                        // ['laghu','drutam','drutam']
  chapu?: { groups: number[];                // [3, 2, 2] for Misra Chapu
            grouping: string };
  defaultJati?: Jati;                        // 4  → Adi tala
  traditionalNames?: Partial<Record<Jati, string>>;
  note?: string;
}

interface Beat {
  index: number;                // 0-based akshara within the avartana
  angaIndex: number;            // which limb (or chapu group) it belongs to
  kriya: Kriya;
  isSam: boolean;
  positionInAnga: number;       // 1-based, 1 = the limb's opening beat
  fingerOrdinal?: number;       // 1..n, for the hand animation
}
```

Expansion is a pure function — this is the piece worth unit-testing hardest:

```
expand(angas, jati) → Beat[]
  laghu     → [beat, finger × (jati - 1)]
  drutam    → [beat, wave]
  anudrutam → [beat]
```

Chapu talas are not built from the jati system, so they carry group lengths instead —
but each group expands by the same rule, as an anga of that fixed length:

```
expandChapu(groups) → Beat[]
  group of 1 → [beat]                     // like an anudrutam
  group of 2 → [beat, wave]               // like a drutam
  group of n → [beat, finger × (n - 1)]   // like a laghu of n
```

So Misra Chapu (3 + 2 + 2) is `beat, 1, 2 | beat, wave | beat, wave` — the groups of two
end in a **wave**, not a tick.

![Misra Chapu, on the wave of the second group](docs/chapu-misra.png)

Timing:

```
aksharaDuration = (60 / bpm) * kalai        // seconds
gatiPulse       = aksharaDuration / gati
avartana        = aksharaDuration * beats.length
```

---

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | React + TypeScript + Vite | fast HMR, tiny deploy, typed domain model |
| Audio | **Web Audio API**, hand-written lookahead scheduler | `setInterval` cannot hold rhythm; sample-accurate scheduling is non-negotiable |
| State | Zustand | audio engine needs to read state without re-render churn |
| Styling | Plain CSS with custom properties | one 9KB stylesheet, no build step, no dependency to keep current |
| Tests | Vitest, plus `node-web-audio-api` for offline render | the expansion and scheduling math must be provably correct — and the rendered audio checked, not assumed |
| Smoke test | Playwright against real Chrome | catches what unit tests cannot see |
| Deploy | Static host (Netlify / Vercel / Pages) | no backend needed |

**The one hard constraint:** timing runs off `AudioContext.currentTime`, scheduled ahead
in a lookahead window. The UI reads that clock; it never drives it. See WORKPLAN.md §3.

---

## Project layout

```
src/
  shell/              # the site: masthead, tab bar, ?tab= routing, shared URL state
  audio/context.ts    # the one AudioContext, shared by both tabs

  tala/
    domain/           # talas.ts · expand.ts · timing.ts · fingering.ts · types.ts
    audio/            # AudioEngine (lookahead scheduler) · sequencer · voices
    components/       # TempoControl · TalaBrowser · AngaGrid · HandVisualizer · …
    state/
    TalaTab.tsx

  raga/
    domain/           # swaras · melakarta(n) · katapayadi · names · phrase · pitch · janyas
    audio/            # tone (voice + drone) · RagaPlayer
    components/       # MelakartaWheel · ChakraList · RagaDetail · KatapayadiPanel · …
    state/
    RagaTab.tsx
```

Both tabs share one `AudioContext`, warmed on your first interaction with the page — that
warming is worth ~100 ms of start latency, and it would be thrown away by giving each tab
its own. Only one tab sounds at a time.

---

## Getting started

```bash
npm install
npm run dev              # http://localhost:5173
npm test                 # 96 tests: domain, scheduling, phase, and rendered audio
npm run build            # → dist/, a static folder
npm run preview          # serve the build on :4173
npm run verify           # browser smoke test against the preview (needs Chrome)
```

`npm run verify` drives the built app in real Chrome: it checks the 35-tala matrix
against the documented counts, plays Adi tala and confirms the highlight advances with
the audio clock, measures the start-on-cue lag and the accuracy of a realignment, and
reloads a shared URL to confirm state restores. Add `--shots` to
regenerate the screenshots in `docs/`.

![The app playing Adi tala](docs/screenshot.png)

---

## Starting on cue, and staying there

Two separate problems hide behind "it doesn't start when I want it to", and they need
different fixes.

**The lag.** Most of it was mine, not physics: the first event was scheduled 120 ms out as
a safety runway, and the `AudioContext` was created lazily on that very first Play click,
so it was cold. The context is now warmed on your first interaction with the page —
whatever it is — which lets the runway drop to 30 ms. Measured end to end in Chrome, the
click-to-first-sam lag went from ~150 ms to **~43 ms**, and `npm run verify` reports that
number on your machine.

**The cue.** Even at zero lag, clicking Play on the beat is the wrong interaction — you
would be trying to make your cue coincide with a button press. So the app inverts it:
**you** declare where sam falls, and the grid moves to you. That is one gesture, `S` or
the *Sam now* button, and it behaves sensibly whether or not the cycle is already running.

![The transport, with the sync controls](docs/transport.png)

The subtle part is the latency compensation. When you tap, you are responding to what you
*heard*, and what you hear now left the scheduler `outputLatency` ago — so the tap marks
scheduler-time `currentTime - latency`, not `currentTime`. Skip that subtraction and every
alignment lands late by exactly the output latency, which on Bluetooth (100–300 ms) is bad
enough to be worse than not aligning at all.

Alignment is applied past the scheduler's lookahead horizon, since events already handed
to Web Audio cannot be moved. A realignment therefore takes effect within ~100 ms rather
than instantly — and never repeats or drops an akshara, which is asserted in the tests.

## What the tests actually prove

**155 tests.** The things that would sink this app are silent timing drift, a wrong tala
table, a wrong scale, and invented raga data — so all four are gated by tests rather than
by inspection.

- **The tala table is generated, not typed.** All 35 akshara counts are derived from the
  seven anga patterns and asserted against the table in TALAS.md §4. The document and the
  code cannot drift apart without a failing test.
- **Zero cumulative drift.** Five minutes at 120 akshara/min holds every inter-onset
  interval within ±2 ms, and lands the 600th akshara within 1 ns of nominal — including
  across repeated mid-flight tempo changes.
- **The audio is rendered and measured, not assumed.** An offline Web Audio render plays
  the real voices, and onsets are detected back out of the PCM. This is what caught the
  two bugs described below.
- **Headroom is guaranteed.** Nothing clips at full mix, even at 300 akshara/min with
  sankeerna gati — every voice overlapping every other.
- **Alignment is exact and lossless.** After a realign, every subsequent sam lands on the
  cue grid, the cycle stays drift-free, and no akshara is repeated or skipped across the
  splice. Verified again in the browser: sams land within ~10 ms of the cue.

On the raga side:

- **No scale is stored, so none can be individually wrong.** All 72 are derived; the tests
  assert they are distinct, strictly ascending, split 36/36 on the madhyama, and that mela
  *n* and *n* + 36 differ in exactly one swara — which is the madhyama, every time.
- **All 72 are measured as rendered audio.** Each scale is rendered offline and its pitch
  detected back out with a YIN-style estimator: every one ascends monotonically, and the
  octave lands within 25 cents. Plain autocorrelation was tried first and reported Pa
  exactly 1200 cents sharp — the classic octave error — which is why the estimator takes the
  first qualifying dip rather than the strongest.
- **Raga data cannot lie about its parent.** Every janya's notes are checked against its
  parent mela; a note that is neither in the parent nor declared as a borrowed *anya swara*
  fails the build. So does a missing `source`, or a raga tagged `vakra` whose lines are
  actually monotonic — which caught Gowla, where I had straightened out the very feature
  the tag was claiming.
- **The wheel's geometry is asserted in the browser.** All 36 mirror pairs are measured to
  be radially aligned within 0.27°, with the mirror outside its partner.

### Two bugs the render test caught

Worth recording, because neither was visible from the code:

1. **Three voices clipped past full scale.** `gain` meant something different for each
   voice — high-passed noise peaks far hotter than a sine — so `sam` hit 1.24 and cracked.
   Each voice now carries a calibration factor, so a gain of 1.0 lands at a comparable
   peak everywhere and the mix values mean what they say.
2. **The wave was 5× too quiet to hear.** Band-passing cost it most of its level; next to
   a beat it would simply have vanished, which for the one *silent* gesture in the system
   is precisely the wrong failure. Same fix.

A third issue found in passing: the noise buffer used `Math.random()`, so the peak level
of every noise-based voice varied ~40% between page loads. It is now seeded.

## Accuracy note

Carnatic practice is a living tradition with real regional variation — most visibly in how
finger counts continue past five in misra and sankeerna laghus. Where traditions differ,
this app picks a documented default, says so in the UI, and makes the alternative
selectable rather than pretending there is one answer.

The raga tab draws the same line harder, because it has more room to be confidently wrong.
The 72 melakartas are arithmetic and are generated. Janya ragas are not: they are
repertoire, and every entry in the catalogue is currently marked **unverified** on its own
row — reconstructed from common practice, not transcribed from a cited text. Pitches are
equal-tempered, which the 22-shruti system is not, and the app says so where you play rather
than only here.
