# The Tala System — An Explainer

This document is the *domain reference* for the app. Every rule here maps to a data
structure or an audio event in the code.

---

## 1. What a tala actually is

A **tala** is not a time signature. It is a **cycle of hand gestures (kriyas)** that a
listener or performer executes to keep track of musical time. The sound you hear is
secondary; the *gesture* is the definition. This is why the app makes different tones for
different gestures — the tones are a proxy for the hand.

Two vocabulary items you need:

| Term | Meaning |
|---|---|
| **Akshara** | One count / one pulse of the cycle. The tempo unit. |
| **Avartana** | One complete cycle of the tala, from count 1 back to count 1. |
| **Sama / Sam** | The first akshara of the avartana — the point of resolution. |
| **Anga** | A "limb": a building block of the tala made of a fixed number of aksharas. |
| **Kriya** | The hand action performed on a given akshara. |
| **Gati / Nadai** | How many sub-pulses each akshara is internally divided into. |
| **Kalai** | A stretch factor — how many "units of time" each akshara occupies. |

---

## 2. The three angas

The entire Suladi Sapta system is built from exactly three limbs.

| Anga | Symbol | Aksharas | Kriyas performed |
|---|---|---|---|
| **Laghu** | `\|` | variable (3, 4, 5, 7 or 9) — set by the *jati* | 1 beat (palm down), then finger counts for the rest |
| **Drutam** | `O` | always 2 | 1 beat (palm down), then 1 wave (palm turned up) |
| **Anudrutam** | `U` | always 1 | 1 beat (palm down) |

The laghu is the only variable-length anga. Its length is chosen by the **jati**:

| Jati | Laghu length |
|---|---|
| Tisra | 3 |
| Chatusra | 4 |
| Khanda | 5 |
| Misra | 7 |
| Sankeerna | 9 |

---

## 3. Kriyas — the gestures, and therefore the tones

Kriyas split into **sashabda** (with sound — the hand strikes the thigh/palm) and
**nishabda** (silent — a gesture in the air). This distinction is the heart of the app's
sound design.

| Kriya | Type | Where it occurs | Suggested tone in app |
|---|---|---|---|
| **Dhruta / Tattu** (beat, palm down) | sashabda | first akshara of *every* anga | low, woody, weighty |
| **Viral eṇṇikkai** (finger count) | sashabda | aksharas 2..n of a laghu | high, crisp, dry tick |
| **Visarjita** (wave, palm turned up) | nishabda | second akshara of a drutam | mid, soft, airy — audibly "not a strike" |
| **Sam accent** | — | akshara 1 of the avartana | the beat tone, but brighter and louder |

**Finger counting order.** Counts 2..n of a laghu are marked on the fingers starting from
the little finger and moving toward the thumb: little, ring, middle, index, thumb. So a
chatusra laghu (4) is `beat, little, ring, middle`; a khanda laghu (5) is
`beat, little, ring, middle, index`.

For misra (7) and sankeerna (9) the five fingers run out, and **traditions differ** on how
to continue — some pattern schools reverse back down the hand (…thumb, index, middle),
others tap the side of the palm, others simply repeat. The app will ship the
reverse-back-down convention as default and expose the choice in settings, because the
*audio* is identical either way — only the on-screen hand differs.

---

## 4. The Suladi Sapta Talas — the seven

These seven anga-patterns, crossed with the five jatis, give the classical **35 talas**.

| # | Tala | Anga pattern | Formula (L = laghu length) |
|---|---|---|---|
| 1 | **Dhruva** | `\| O \| \|` | 3L + 2 |
| 2 | **Matya** | `\| O \|` | 2L + 2 |
| 3 | **Rupaka** | `O \|` | L + 2 |
| 4 | **Jhampa** | `\| U O` | L + 3 |
| 5 | **Triputa** | `\| O O` | L + 4 |
| 6 | **Ata** | `\| \| O O` | 2L + 4 |
| 7 | **Eka** | `\|` | L |

A memory aid for the order is the anga-count sequence **4, 3, 2, 3, 3, 4, 1**.

### The 35 talas — akshara counts

| Tala | Tisra (3) | Chatusra (4) | Khanda (5) | Misra (7) | Sankeerna (9) |
|---|---|---|---|---|---|
| Dhruva | 11 | **14** | 17 | 23 | 29 |
| Matya | 8 | **10** | 12 | 16 | 20 |
| Rupaka | 5 | **6** | 7 | 9 | 11 |
| Jhampa | 6 | 7 | 8 | **10** | 12 |
| Triputa | 7 | **8** | 9 | 11 | 13 |
| Ata | 10 | 12 | **14** | 18 | 22 |
| Eka | 3 | **4** | 5 | 7 | 9 |

Bold = the *default jati* traditionally assumed when the tala is named without a jati.

Each of the 35 also carries a traditional proper name — Chatusra Dhruva is *Srikara*,
Chatusra Matya is *Sama*, Khanda Ata is *Vidala*, Chatusra Triputa is *Adi*. The app
shows these as secondary labels in the matrix. The full set of 35 names lives in
`src/domain/talas.ts`.

### The two you will actually use most

- **Adi tala** = Chatusra jati Triputa, 8 aksharas: `beat, little, ring, middle | beat, wave | beat, wave`.
  The single most common tala in the repertoire.
- **Rupaka (chatusra)**, 6 aksharas: `beat, wave | beat, little, ring, middle`.
  In practice, concert "Rupaka" is very often played as **Rupaka Chapu** — a 3-count
  pattern at double the felt speed. The app treats these as two separate entries so the
  distinction stays honest.

---

## 5. The Chapu talas

Chapu talas are **not** built from the jati system. They are uneven clap patterns, felt
in groups of unequal length, and they are extremely common in kritis and folk-derived
forms. They get their own group in the app.

The key point — and the one it is easy to get wrong — is that a chapu **group behaves
exactly like an anga of that fixed length**. The clap starts the group; what follows
depends on how long the group is:

| Group length | Gestures | Equivalent anga |
|---|---|---|
| 1 | beat | anudrutam |
| 2 | beat, **wave** | drutam |
| 3 or more | beat, then finger counts | laghu of that length |

So the aksharas between the claps are *not* a flat run of ticks. A group of two ends in a
**wave**, exactly as a drutam does.

| Chapu | Aksharas | Grouping | Claps on | The full gesture cycle |
|---|---|---|---|---|
| **Tisra Chapu** | 3 | 1 + 2 | 1, 2 | beat \| beat, wave |
| **Khanda Chapu** | 5 | 2 + 3 | 1, 3 | beat, wave \| beat, 1, 2 |
| **Misra Chapu** | 7 | 3 + 2 + 2 | 1, 4, 6 | beat, 1, 2 \| beat, wave \| beat, wave |
| **Sankeerna Chapu** | 9 | 4 + 5 | 1, 5 | beat, 1, 2, 3 \| beat, 1, 2, 3, 4 |

**Tisra Chapu is also called Rupaka Chapu**, and in concert practice it stands in for
Rupaka far more often than the 6-akshara chatusra Rupaka does.

**On Misra Chapu's grouping.** It is often quoted as **3 + 4**. That is true at the level
of the felt phrase, but the 4 subdivides into 2 + 2, and the hand claps at counts 1, 4 and
6 — so the gesture structure is 3 + 2 + 2. Note that this makes Misra Chapu's gesture
sequence identical to Tisra jati Triputa (laghu 3 + drutam + drutam, also 7 aksharas);
the two differ in feel and in the tempo at which they are used, not in the hand pattern.

Because the longest chapu group is five, the finger count never runs past the fourth
finger — so the convention question of §3 cannot arise here.

## 6. Gati (nadai) — subdividing the akshara

**Gati** is how many sub-pulses fill one akshara. It is independent of the tala.

| Gati | Sub-pulses per akshara | Common solkattu |
|---|---|---|
| Tisra | 3 | *ta ki ta* |
| Chatusra | 4 | *ta ka dhi mi* |
| Khanda | 5 | *ta ka ta ki ta* |
| Misra | 7 | *ta ki ta ta ka dhi mi* |
| Sankeerna | 9 | *ta ka dhi mi ta ka ta ki ta* |

In the app, gati pulses are rendered as **quiet ghost ticks** between the kriya tones, so
the gesture layer stays clearly audible above them. The pulse coinciding with the akshara
itself is left to the kriya voice rather than doubled.

## 7. Kalai — stretching the cycle

**Kalai** multiplies the duration of each akshara without changing the gesture pattern.
2-kalai means each akshara lasts twice as long; the hand moves at half the rate relative
to the pulse. Concert Adi tala in *rendu kalai* (2-kalai) is standard for many kritis.
In the app this is a simple multiplier on the akshara duration.

---

## 8. The 108 talas

Beyond the 35 there is a documented set of **108 talas** (the Ashtottara-shata talas),
which introduce further anga types such as *guru* (8), *plutam* (12), *kakapadam* (16).
These are largely theoretical / demonstrative rather than concert repertoire. They are
explicitly a **later phase** for the app, gated behind an "advanced" toggle, because the
data model above (three angas) needs extending to support them.

---

## 9. Summary of the mapping to code

```
Tala (anga list) + Jati  ──expand──▶  Beat[]

Beat = { index, angaIndex, kriya: 'beat'|'finger'|'wave', isSam }
                                        │
                                        ▼
                              Kriya ──▶ Sample / synth voice
```

Everything the audio engine needs is derivable from `(angas, jati, gati, kalai, bpm)`.
