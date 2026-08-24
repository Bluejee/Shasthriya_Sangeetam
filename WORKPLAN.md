# Workplan

> **Status: M0–M5 are built and verified.** 76 tests pass, the production build is
> clean, and a Playwright smoke test drives the real app in Chrome. What remains is
> M6 (sample packs, PWA) and the "later" items. See the status table below.

How this gets built, in what order, and what each piece is responsible for.

The guiding principle: **the domain model and the audio clock are the product.** The UI is
replaceable; a scheduler that drifts, or an expansion function that gets Khanda Ata wrong,
is not recoverable by good design. Build those first, prove them with tests, then paint.

---

## 1. Architecture at a glance

```
┌──────────────────────────────────────────────────────────┐
│  UI (React)                                              │
│  TempoControl · TalaBrowser · AngaGrid · HandVisualizer  │
└───────────────┬──────────────────────────▲───────────────┘
                │ settings (bpm, tala,     │ currentBeatIndex
                │ jati, gati, kalai)       │ (rAF-polled)
                ▼                          │
┌──────────────────────────────────────────┴───────────────┐
│  Store (Zustand)                                         │
└───────────────┬──────────────────────────────────────────┘
                │ reads
                ▼
┌──────────────────────────────────────────────────────────┐
│  AudioEngine                                             │
│   lookahead scheduler → schedules Beat[] events onto     │
│   AudioContext.currentTime, N ms ahead                   │
└───────────────┬──────────────────────────────────────────┘
                │ consumes
                ▼
┌──────────────────────────────────────────────────────────┐
│  Domain (pure, no React, no audio)                       │
│   talas.ts · expand(angas, jati) → Beat[]                │
└──────────────────────────────────────────────────────────┘
```

Data flows down, the beat index flows up. The domain layer imports nothing.

---

## 2. Components

### Domain layer (pure TypeScript)

| Module | Responsibility |
|---|---|
| `domain/types.ts` | `Tala`, `Beat`, `Jati`, `Kriya`, `AngaType`, settings types. |
| `domain/talas.ts` | The 7 Suladi Sapta anga patterns, the 4 chapu group patterns, default jatis, the 35 traditional names. Static data, no logic. |
| `domain/expand.ts` | `expand(angas, jati) → Beat[]`, plus `expandChapu(groups) → Beat[]` and `clapPositions(groups)`. Assigns `isSam`, `angaIndex`, `fingerOrdinal`. |
| `domain/timing.ts` | `aksharaDuration(bpm, kalai)`, `avartanaDuration(...)`, gati sub-pulse offsets. |
| `domain/fingering.ts` | Maps `fingerOrdinal → finger name` per convention (default / reverse / side-of-palm). Drives the hand visual only. |

### Audio layer

| Module | Responsibility |
|---|---|
| `audio/AudioEngine.ts` | The transport. Owns `AudioContext`, runs the lookahead loop, schedules kriya + gati events, exposes `start/stop/setTempo`, and publishes the currently-sounding beat index. |
| `audio/voices.ts` | Synthesised voices per kriya — beat (low sine + noise thump), finger (short filtered noise click), wave (soft band-passed puff), sam (beat + brighter partial). Zero-asset fallback. |
| `audio/packs/` | Sample-based packs (mridangam, wood+voice). Loaded lazily; each pack is a `Record<Kriya, AudioBuffer>` plus a sam variant. |
| `audio/unlock.ts` | The mobile/Safari `AudioContext.resume()` on first gesture. Boring and mandatory. |

### State

| Module | Responsibility |
|---|---|
| `state/useTalaStore.ts` | Selected tala, jati, bpm, gati, kalai, sound pack, mute settings, transport state. Persists to `localStorage`, syncs to URL query params. |

### UI components

| Component | Responsibility |
|---|---|
| `TempoControl` | The slider (30–240 akshara/min, log-ish feel), numeric entry, tap-tempo, ±1 nudge buttons. |
| `TalaBrowser` | Grouped picker. Tab 1: **Suladi Sapta** as a 7 × 5 matrix — rows are talas, columns are jatis, each cell shows akshara count and traditional name. Tab 2: **Chapu**. Tab 3: **Common** shortcuts (Adi, Misra Chapu, Khanda Chapu, Rupaka). |
| `AngaGrid` | The cycle drawn as limbs — each anga is a visually distinct block, each akshara a cell showing its kriya symbol (`\|`, `O`, `U` headers; ●/finger-dot/○ per cell). The active cell lights up. This is the primary "where am I" display. |
| `HandVisualizer` | Animated hand: palm-down strike, the specific finger for the count, palm-up wave. Optional, toggleable, purely cosmetic — never a timing source. |
| `Transport` | Play/stop, count-in toggle, avartana counter, current tala summary line ("Chatusra Triputa · Adi · 8 aksharas"). |
| `SettingsPanel` | Sound pack, gati, kalai, fingering convention, volume mix per voice, accent-sam toggle. |
| `PresetBar` | Save / load / share-link. |

---

## 3. The scheduler (the part that must be right)

JavaScript timers are not rhythm-grade — `setInterval` jitters tens of milliseconds and
drifts without bound. The standard solution, and what this uses:

- A `setInterval` **lookahead loop** runs every **25 ms**.
- Each tick, schedule every event falling in the next **100 ms** window, using
  `AudioContext.currentTime` + explicit offsets. Web Audio then fires them
  sample-accurately regardless of main-thread jank.
- Keep a running `nextEventTime` in **audio-clock seconds**, advanced by
  `aksharaDuration` — never by wall clock, never by accumulation of rounded values.
- Tempo changes take effect from the *next* scheduled event, so the cycle never lurches.
- The UI learns the current beat by polling `AudioContext.currentTime` in
  `requestAnimationFrame` against a small scheduled-event queue — the visual follows the
  audio, never the reverse.

**Acceptance test:** run 5 minutes at 120 akshara/min in Chatusra Triputa, record the
output, and assert inter-onset intervals stay within ±2 ms of nominal with **zero
cumulative drift**. If this test does not pass, nothing else matters.

---

## 4. Milestones

### Status

| Milestone | State | Evidence |
|---|---|---|
| M0 Scaffold | **done** | Vite + React + TS + Vitest; `npm run build` clean |
| M1 Domain + tests | **done** | 51 tests; the 35-tala table is generated and asserted against TALAS.md §4 |
| M2 Audio engine | **done** | Drift gate passes; 14 further tests measure the *rendered* audio |
| M3 Minimum usable app | **done** | Verified in Chrome: matrix, playback, highlight tracking, URL state |
| M4 Gati, kalai, count-in | **done** | Gati 3/4/5/7/9, kalai 1/2/4, count-in, avartana counter, per-voice mix |
| Phase alignment | **done** | Sam-now cue, ±5 ms nudge, output-latency compensation; ~43 ms start lag |
| M5 Presentation | **done** | Anga grid, hand visualiser, keyboard shortcuts, URL state, mobile layout |
| M6 Sound packs + PWA | not started | — |

Two deviations from the plan as written, both deliberate:

- **Plain CSS instead of Tailwind.** The whole UI is one 9KB stylesheet. Tailwind would
  have added a build dependency and a version to keep current for no benefit at this size.
- **No sample packs yet, and no limiter.** The synthesised voices turned out good enough
  to ship on, and once the voices were level-calibrated nothing clipped even at the
  worst case — so a master limiter would only have squashed dynamics for no gain.

Presets beyond the URL (a saved list) also slipped to later; the URL carries the full
configuration, which covers the sharing case that mattered.

### M0 — Scaffold
Vite + React + TS + Tailwind + Vitest. CI running tests. Deployed empty shell.
*Done when:* `npm run dev` and `npm test` both work and the app deploys.

### M1 — Domain model + tests  ← *the real foundation*
`types.ts`, `talas.ts`, `expand.ts`, `timing.ts`. Full test suite:
- all 35 Suladi Sapta akshara counts match the table in TALAS.md §4;
- Chatusra Triputa expands to exactly `beat, finger, finger, finger, beat, wave, beat, wave`;
- `isSam` is true exactly once per avartana;
- chapu patterns produce the documented clap positions **and the right gesture on every
  akshara** — a group of two ends in a wave, not a tick.

*Done when:* the table in TALAS.md is reproduced from code, not hand-written.

### M2 — Audio engine, synth voices only
Lookahead scheduler, four synth voices, play/stop, tempo. No visuals beyond a debug
readout. **The drift test must pass here.**
*Done when:* Adi tala is audible and structurally recognisable with no assets loaded.

### M3 — Minimum usable app
`TempoControl` + a plain `TalaBrowser` + `Transport` + a basic `AngaGrid`.
*Done when:* it is genuinely usable for daily practice. Ship it at this point and start
living with it — everything after is refinement.

### M4 — Gati, kalai, count-in
Sub-pulse ghost ticks, kalai multiplier, count-in bar, avartana counter, per-voice volume.

### M5 — Presentation
Polished `AngaGrid` (real anga blocks, kriya symbols), `HandVisualizer`, keyboard
shortcuts, URL state, presets, mobile layout.

### M6 — Sound packs + PWA  ← *next*
Mridangam and wood+voice packs, lazy loading, service worker for offline, install prompt.

### Phase alignment (added after first use)

Starting on cue turned out to be the first thing that mattered in practice, so it jumped
the queue ahead of M6:

- `Sequencer.nudge()` and `Sequencer.alignSam()`, both guarded so a shift can never
  schedule into the past and fire a burst of catch-up events.
- Output-latency compensation, since a tap responds to what was heard, not what was
  scheduled.
- Context warmed on first interaction, runway cut 120 ms → 30 ms.

### Later / optional
Practice modes (mute random avartanas, gradual tempo ramp), solkattu syllable display,
the 108 talas behind an advanced toggle (needs `guru`/`plutam`/`kakapadam` anga types),
tani-style layering.

---

## 5. Risks and how they are handled

| Risk | Handling |
|---|---|
| **Timing drift** | Audio-clock lookahead scheduling; automated drift test as a hard gate. **Passing** — 600 aksharas land within 1 ns of nominal. |
| **Mobile audio suspension** | Explicit `resume()` on first user gesture; re-sync the clock on `visibilitychange` rather than assuming the context kept running. |
| **Tones not distinguishable** | Voices are designed on three axes at once — pitch, attack and decay length — not just pitch. Now asserted: tests measure spectral centroid and decay time and require beat < wave < finger on both. Still worth a listen on phone speakers. |
| **Tradition disagreements** (misra fingering, Rupaka vs Rupaka Chapu) | Documented default + selectable alternative + a visible note. Never silently pick one. |
| **Data errors in the 35 talas** | The whole table is derived from anga patterns by code and asserted against TALAS.md §4 in tests. One source of truth. |
| **Scope creep into a mridangam simulator** | The non-goals in README.md are the contract. Tani/korvai work is a different app. |

---

## 6. Suggested order of first commits

1. `TALAS.md`, `README.md`, `WORKPLAN.md` *(done)*
2. M0 scaffold
3. `domain/types.ts` + `domain/talas.ts`
4. `domain/expand.ts` + its test suite — **do not skip ahead to audio**
5. `audio/AudioEngine.ts` + drift test
6. `audio/voices.ts`
7. The M3 UI trio, then use it for a week before continuing

All seven are done. The next commit is M6.

---

## 7. What to do next

1. **Live with it.** Everything below is refinement; a week of actual practice will
   reorder this list better than any planning can.
2. **Listen on a phone speaker.** The voice separation is asserted numerically, but the
   small-speaker check is the one that matters and it has not been done.
3. **M6**: mridangam sample pack, then the service worker.
4. **Saved presets**, if the URL turns out not to be enough in practice.

---
---

# Part II — Shasthriya Sangeetam

Everything above describes the Tala app as built. This part describes turning it into a
two-limbed site: **Shasthriya Sangeetam**, with **Tala** and **Raga** as tabs.

The research that grounds the second tab is in [RAGAS.md](RAGAS.md). Read §4 (how 72 is
derived), §5 (katapayadi) and §11 (data vs editorial) before writing any raga code — §11 in
particular is a build constraint, not commentary.

## 8. The shape of the change

The Tala app is not being rewritten. It is being *moved down one level* and given a sibling.

```
        ┌─────────────────────────────────────────────┐
        │  Shell — masthead, tab bar, URL routing     │
        │            Shasthriya Sangeetam             │
        └──────────────┬───────────────┬──────────────┘
                       │               │
              ┌────────▼──────┐  ┌─────▼─────────┐
              │  TALA tab     │  │  RAGA tab     │
              │  (as built)   │  │  (new)        │
              └────────┬──────┘  └─────┬─────────┘
                       │               │
        ┌──────────────▼───────────────▼──────────────┐
        │  Shared: AudioEngine core, clock, mix,       │
        │  URL/localStorage state, UI primitives       │
        └─────────────────────────────────────────────┘
```

### Directory move

| From | To | Note |
|---|---|---|
| `src/domain/*` | `src/tala/domain/*` | unchanged content |
| `src/components/*` | `src/tala/components/*` | unchanged content |
| `src/state/useTalaStore.ts` | `src/tala/state/…` | tab-scoped |
| `src/audio/AudioEngine.ts` | `src/audio/` | **stays shared** — the clock serves both tabs |
| — | `src/raga/domain/*` | new |
| — | `src/raga/components/*` | new |
| — | `src/shell/*` | new: `App`, `TabBar`, routing |

**The move is its own commit, with zero behaviour change and the existing 96 tests still
green.** Do not mix the restructure with new features; if raga work breaks a tala test
afterwards, the cause needs to be unambiguous.

### Routing

`?tab=raga&mela=29&janya=mohanam` — same approach as the tala tab already uses, so a link
still carries the whole configuration. `?tab` defaults to `tala`. Existing tala URLs must
keep working untouched, which they do since `tab` defaults correctly.

### Shared audio, one context

Both tabs use one `AudioContext`. Only one tab sounds at a time: switching tabs stops the
other's transport. The lookahead scheduler, latency compensation and the sam-alignment work
from Part I are all reusable as-is — a raga phrase is just a different event stream on the
same clock.

Later, and explicitly **not** in this plan: playing a raga phrase *against* a tala. It is the
obvious next idea and it is a much larger problem (it needs a tala-aware phrase model), so it
stays out until both tabs are solid.

---

## 9. The raga domain model

Mirrors the tala domain exactly in spirit: **generate, never tabulate.**

```ts
export type SwaraName = 'S'|'R1'|'R2'|'R3'|'G1'|'G2'|'G3'|'M1'|'M2'|'P'
                       |'D1'|'D2'|'D3'|'N1'|'N2'|'N3';

export interface Swara {
  name: SwaraName;
  degree: 1|2|3|4|5|6|7;      // Sa Ri Ga Ma Pa Dha Ni
  semitone: number;            // 0..11 from Sa
  fullName: string;            // 'Chatushruti Rishabha'
}

export interface Melakarta {
  n: number;                   // 1..72
  name: string;
  chakra: { index: number; name: string; means: string };
  position: number;            // 1..6 within the chakra
  madhyama: 'M1' | 'M2';
  swaras: Swara[];             // always 7, always ascending
  katapayadi: KatapayadiDecode;
  mirror: number;              // n ± 36
  asampurnaName?: string;      // only where source-checked
}

export interface Janya {
  id: string; name: string; parent: number;
  arohana: SwaraName[]; avarohana: SwaraName[];
  type: JanyaType[];           // 'audava' | 'vakra' | 'bhashanga' | …
  anyaSwara?: SwaraName[];
  source: string;              // REQUIRED — no source, no render
  disputed?: string;           // e.g. 'parentage disputed: 22 vs 28'
}
```

| Module | Responsibility |
|---|---|
| `raga/domain/swaras.ts` | The 16 swarasthanas, their semitones, full names, and the homophone pairs. Static, tiny. |
| `raga/domain/melakarta.ts` | `melakarta(n) → Melakarta`, from the §4 rules. **No table of 72 scales exists in the codebase.** |
| `raga/domain/katapayadi.ts` | `decode(name) → number \| null`, the consonant tables, and the **syllable-onset** rule from RAGAS.md §5. Names are stored in Devanagari/Malayalam as well as Roman — the Roman form loses the aspirate distinction (ṭa vs ṭha) that the cipher depends on. |
| `raga/domain/janyas.ts` | The catalogue. Data, each row carrying `source`. |
| `raga/domain/pitch.ts` | `semitone → Hz` against a moveable `saHz`. Equal-tempered, and labelled as such. |

### The tests that must exist before any UI

Same gate as the tala domain had:

1. All 72 generate; all 72 scales are **distinct**; every scale is **strictly ascending**.
2. Mela *n* and *n* + 36 differ in **exactly one** swara, and it is the madhyama.
3. Chakra membership matches RAGAS.md §4 for all 72.
4. **Every one of the 72 names decodes to its own number, with no exceptions.** This is a
   single clean assertion, and it doubles as a spell-check on the name list: a mistyped
   name — or a Roman transliteration that drops an aspirate — fails the build. Mela 10
   (ṭa → 1) and mela 20 (ṭha → 2) must both be present, as they are the pair that catches
   exactly that error.
5. Known spot-checks by hand: 29 = S R2 G3 M1 P D2 N3, 65 = S R2 G3 M2 P D2 N3,
   8 = S R1 G2 M1 P D1 N2, 15 = S R1 G3 M1 P D1 N3.
6. Every janya's arohana and avarohana use **only** its parent's swaras, unless it declares
   `anyaSwara` — this catches data-entry errors mechanically.
7. Every janya has a non-empty `source`.

Tests 6 and 7 are the mechanism from RAGAS.md §11. They make the editorial line enforceable
rather than aspirational.

---

## 10. The melakarta wheel

The primary selector, because the structure genuinely is circular: twelve chakras of six,
with the outer half the tritone mirror of the inner.

### Layout

```
        an SVG, 12 sectors × 2 rings

   outer ring  ·  chakras  7–12  ·  Prati Madhyama  (37–72)
   inner ring  ·  chakras  1–6   ·  Shuddha Madhyama (1–36)

   each sector = one chakra = 6 cells, stepping Dha–Ni pairs outward
   radial position within a sector = position 1..6
```

Putting M1 inside and M2 outside means **a mela and its mirror sit on the same radial
line** — Shankarabharanam directly under Kalyani. That relationship is the single most
useful thing the wheel can teach, and it comes free from the geometry.

Each cell shows the number always, and the name on hover/focus or when the wheel is large
enough. Chakra names ride the rim.

### Interaction

| Input | Behaviour |
|---|---|
| Click / tap a cell | select that mela |
| Hover / focus | preview: name, scale, katapayadi decode — no audio |
| `←` `→` | step ±1 mela (walks the Dha–Ni pairs within a chakra) |
| `↑` `↓` | jump ±6 (same position, next chakra) |
| `M` | toggle to the mirror (*n* ± 36) — the tritone flip, audibly one note |
| `space` | play the selected scale |
| Type a number | jump to that mela |
| Type a name | fuzzy search, with the katapayadi decode shown as you type |

### Mobile

A 72-cell wheel is not usable at 360 px. Below a breakpoint, fall back to the **chakra
list** — twelve collapsible rows of six — which preserves the structure and stays tappable.
The wheel is the desktop affordance, not the only one. This mirrors the decision already
taken for the 7 × 5 tala matrix.

### Components

| Component | Responsibility |
|---|---|
| `MelakartaWheel` | The SVG. Pure presentation over `melakarta(n)`; owns no state beyond hover. |
| `ChakraList` | The mobile fallback selector. |
| `RagaDetail` | Selected mela: full name, chakra and what it means, position, scale with swara full names and semitones, mirror link, asampurna name where known. |
| `KatapayadiPanel` | The decode, syllable by syllable, in the original script with the reversal shown. Since the scheme is fully regular, the panel can promise that and always deliver — it is the best teaching moment in the whole app; give it room. |
| `SwaraKeyboard` | The 12 semitones with the 16 names laid over them, showing which are active and which two names share a pitch. |
| `JanyaList` | Janyas of the selected mela: name, arohana/avarohana, type badges, disputed marker, source on hover. |
| `ScalePlayer` | Transport for pitched playback: arohana, avarohana, both, loop; tempo; Sa pitch selector; drone toggle. |

---

## 11. Pitched audio

New work, but it sits on the existing clock.

| Piece | Approach |
|---|---|
| Voice | A plucked/bowed-ish tone: sine + odd partials, soft attack, medium decay. Deliberately plain — see below. |
| Tuning | Equal temperament against a moveable `saHz` (C, C♯, D, … selectable). **Labelled in the UI as a simplification** per RAGAS.md §11. |
| Drone | A tanpura-ish Sa–Pa (or Sa–Ma for Pa-less ragas) loop, low and continuous. Gives the scale a tonal centre; without it a scale is just a row of pitches. |
| Scale playback | Arohana up, avarohana down, one swara per beat, driven by the Part I scheduler. |
| Voice label | The UI says **"scale, not raga"** wherever a mela is played. |

**No gamaka synthesis.** It would be the difference between useful and toy, and doing it
badly is worse than not doing it — a wrong kampita teaches a wrong raga. The honest product
is an accurate scale with a clear label. This is the raga-tab equivalent of the tala tab's
refusal to become a mridangam simulator.

Render tests, in the style of the existing `render.test.ts`: offline-render each scale and
assert the detected fundamental of each note matches the expected semitone within a few
cents, and that all 72 scales ascend monotonically in measured pitch. The same approach that
caught the three voice bugs in Part I.

---

## 12. Raga milestones

| Milestone | State | Evidence |
|---|---|---|
| **R0 Restructure** | **done** | Shell + tab bar + `?tab=` routing; the 96 tala tests stayed green through the move, and old tala URLs still work because `tab` defaults to `tala` |
| **R1 Raga domain** | **done** | 33 tests. No table of 72 scales exists in the source — every scale is derived |
| **R2 Wheel** | **done** | All 72 selectable by pointer, keyboard, search and URL; mirror alignment asserted geometrically in the browser |
| **R3 Pitched audio** | **done** | 5 render tests, including all 72 measured as rendered audio; no clipping at full mix |
| **R4 Katapayadi + swara teaching** | **done** | Decode panel with the cipher table; swarasthana keyboard showing the four homophone pairs |
| **R5 Janyas** | **done** | 46 janyas, 14 integrity tests; every entry sourced and marked unverified on the face of the list |
| **R6 Polish** | **done** | Mobile chakra-list fallback, search, deep links, `npm run verify` drives both tabs |

**155 tests pass** and the production build is clean. Deviations from the plan as written:

- **46 janyas, not ~110.** The plan's number was a target for coverage; entering a raga
  whose arohana I am not confident of is exactly the failure mode the `source` field exists
  to prevent, so the catalogue stopped where confidence did. Every entry is marked
  `verified: false` — none has been checked against a cited text yet.
- **The wheel is 6 sectors × 2 rings, not 12 sectors × 2 rings.** Chakra *c* and *c* + 6
  share a Ri–Ga pair, so one angular sector holds both, with the madhyama on the radius.
  That is what puts every mela directly under its mirror.
- **Asampurna names are not shown at all**, per the open question below. The field exists in
  the docs; nothing renders until there is a source.

R0 through R3 is the point at which the tab is genuinely useful — the wheel plus accurate
scales. R5 is the largest single block of *human* work in the whole project, because it is
transcription against sources rather than code.

---

## 13. Raga risks

| Risk | Handling |
|---|---|
| **Fabricated janya data** | The `source` field is required and a test enforces it. Unsourced rows do not render. RAGAS.md §8 already refuses to guess the asampurna names for the same reason. |
| **Disputed parentage** (Abheri 22 vs 28, Anandabhairavi, Sindhubhairavi) | A `disputed` field, shown in the UI as a visible note — the same treatment tala already gives misra fingering. Never silently pick a side. |
| **"Scale = raga" misreading** | Stated in the UI at the point of playback, not only in the docs. Gamaka explicitly out of scope and said so. |
| **Equal temperament** | Labelled. The 22-shruti system is named in RAGAS.md §3 as out of scope rather than ignored. |
| **Wheel unusable on phones** | `ChakraList` fallback below the breakpoint, planned from the start rather than retrofitted. |
| **Restructure breaking the tala tab** | R0 is a behaviour-free commit gated on the existing 96 tests. |
| **Scope creep into raga+tala performance** | Explicitly deferred in §8. |

---

## 14. What to do next

R0–R6 are built. What remains is not code:

1. **Check the janya catalogue.** All 46 entries are marked unverified. The ones most worth
   a second look are the disputed parentages (Abheri, Madhuvanti) and any raga whose
   arohana I may have straightened out — Gowla is already annotated as a case where the
   real vakra descent is not captured by a straight-line model.
2. **Listen to the scales.** The pitches are asserted correct to within 12 cents by the
   render tests, but whether the tone and drone are pleasant to practise against is a
   judgement no test makes.
3. **Decide the authoritative janya source** (below), then flip entries to `verified: true`
   as they are checked.
4. Optional: the tala tab's M6 (sample packs, PWA) is still unstarted.

Two open questions, both editorial rather than technical:

- **Which janya list is authoritative** — *Sangraha Chudamani*, a modern reference, or a
  teacher's list. This determines the `source` values and should be settled once.
- **Whether to show asampurna names at all**, given they cannot be completed from memory.
  Currently deferred entirely: showing a two-thirds-complete column would imply the gaps
  are absences rather than gaps in my knowledge.
