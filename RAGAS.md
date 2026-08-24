# The Raga System — An Explainer

Companion to [TALAS.md](TALAS.md). That document covers *kala* — time, and how the hand
keeps it. This one covers *swara* — pitch, and how 16 note-positions are combined into 72
parent scales, how those scales got their names from a number-cipher, and what the tens of
thousands of derived ragas actually are.

A warning up front, because it shapes everything below: **a raga is not a scale.** The 72
melakartas *are* scales, and they are completely enumerable — the app can generate all 72
from first principles with no lookup table, and does. Everything past that point is
repertoire, not arithmetic. Where this document states a scale it is derivable; where it
states a raga's character it is editorial, and §11 says plainly which is which.

---

## 1. What a raga actually is

The word comes from the Sanskrit root *rañj* — to colour, to tinge, to please. Matanga's
*Brihaddeshi* (c. 8th century), the first text to use the term as we now do, defines it as
that which colours the mind.

Operationally, a raga is the conjunction of at least five things:

| Component | Sanskrit | What it fixes |
|---|---|---|
| Ascending line | *arohana* | which swaras rise, and in what order |
| Descending line | *avarohana* | which swaras fall — often **not** the reverse of the ascent |
| Ornaments | *gamaka* | how each swara is approached, shaken, slid into |
| Life-notes | *jiva / nyasa swara* | which notes the phrase rests on and returns to |
| Characteristic phrases | *prayoga / sanchara* | the melodic cells that identify it |

Two ragas can share every note and remain entirely distinct. Darbar and Nayaki draw on the
same swaras; a listener tells them apart by the shake on the gandhara and by which phrases
are idiomatic. Sriranjani and Jayamanohari differ by a single note in one direction. This
is why "raga = scale" is a useful lie for a selection UI and a damaging lie for a
performer.

What *is* mechanical is the substrate: which of the twelve pitches are available, and in
what order. That substrate is the melakarta system, and it is one of the more elegant
pieces of applied combinatorics in any musical tradition.

---

## 2. The seven swaras, and why seven

The octave is divided by seven named degrees, the *sapta swara*:

| # | Full name | Short | Solfa |
|---|---|---|---|
| 1 | **Sha**dja | Sa | the "sixth-born" — said to be born of six other notes |
| 2 | **Ri**shabha | Ri | the bull |
| 3 | **Ga**ndhara | Ga | the fragrant one |
| 4 | **Ma**dhyama | Ma | the middle one |
| 5 | **Pa**nchama | Pa | the fifth |
| 6 | **Dha**ivata | Dha | the sixth |
| 7 | **Ni**shada | Ni | the "sitting-down" — the note that ends the ascent |

The abbreviations are the first syllable of each name, which is why the solfa runs Sa Ri Ga
Ma Pa Dha Ni and not do-re-mi. The *Natya Shastra* and later texts associate each with an
animal cry — the peacock for Shadja, the bull's bellow for Rishabha, the goat for Gandhara,
the heron for Madhyama, the cuckoo for Panchama, the horse for Dhaivata, the elephant for
Nishada. Treat that as mnemonic and mythology rather than acoustics.

Three structural facts matter for the combinatorics:

**Sa and Pa are *achala* — immovable.** They have exactly one position each. Sa is the
tonic and the drone; Pa is its fifth, and the drone's second string. Neither is ever
altered in the melakarta scheme. This is not arbitrary: they are the two intervals the
tanpura reinforces, so moving them would fight the drone.

**Sa is moveable-do.** There is no fixed concert pitch. Sa is wherever the performer sets
it — commonly C, C♯, D or G depending on voice and instrument — and every other swara is
defined as an interval from it. A raga is a shape, not a location.

**The remaining five are *chala* — moveable.** Ma has two positions, and Ri, Ga, Dha, Ni
have three each. That is where the 16 comes from.

---

## 3. The 16 swarasthanas over 12 pitches

*Swarasthana* = "note-position". There are **16 named positions** occupying **12 distinct
pitches** in the octave. The mismatch is the single most confusing thing in the system, and
also the key to why the answer is 72.

| Semitone | Name | Short | Notes |
|---|---|---|---|
| 0 | Shadja | **S** | fixed |
| 1 | Shuddha Rishabha | **R1** | |
| 2 | Chatushruti Rishabha | **R2** | same pitch as G1 |
| 2 | Shuddha Gandhara | **G1** | same pitch as R2 |
| 3 | Shatshruti Rishabha | **R3** | same pitch as G2 |
| 3 | Sadharana Gandhara | **G2** | same pitch as R3 |
| 4 | Antara Gandhara | **G3** | |
| 5 | Shuddha Madhyama | **M1** | |
| 6 | Prati Madhyama | **M2** | |
| 7 | Panchama | **P** | fixed |
| 8 | Shuddha Dhaivata | **D1** | |
| 9 | Chatushruti Dhaivata | **D2** | same pitch as N1 |
| 9 | Shuddha Nishada | **N1** | same pitch as D2 |
| 10 | Shatshruti Dhaivata | **D3** | same pitch as N2 |
| 10 | Kaisiki Nishada | **N2** | same pitch as D3 |
| 11 | Kakali Nishada | **N3** | |

Count them: 16 names, 12 pitches, four pitches carrying two names each (2, 3, 9, 10).

**Why would a system name the same pitch twice?** Because a swara is a *function*, not a
frequency. Semitone 2 is Chatushruti Rishabha when it behaves as the second degree — when
it is approached from Sa and resolves as the note above the tonic — and it is Shuddha
Gandhara when it behaves as the third. The name records the role the note plays in the
scale, and the role determines its gamaka, its resting behaviour, and its spelling. Two
scales can contain identical pitches and still be different melakartas because the notes
are doing different jobs.

*Shruti* in these names refers to the older microtonal division of the octave into 22
shrutis. *Chatushruti* = "of four shrutis" (from Sa), *Shatshruti* = "of six", *Sadharana*
= "common/intermediate", *Kaisiki* = "of the hair", *Kakali* = "delicate", *Antara* =
"inner", *Prati* = "opposite/counter". The 22-shruti system is real and audible in
practice — a Ri in Todi is not the same Ri as in Mayamalavagaula — but the melakarta scheme
itself is built on the 12-position abstraction.

---

## 4. How the 72 are generated

### The constraints

A melakarta — also *mela*, *janaka* ("parent"), *sampurna* ("complete") raga — must satisfy
all of these:

1. **Sampurna** — all seven swaras present, in both ascent and descent.
2. **Krama sampurna** — strictly ascending order, no zig-zag (*vakra*) in either direction.
3. **Avarohana is the exact reverse of arohana.**
4. **Sa and Pa are always present and unaltered.**
5. **Exactly one variety of each swara name** — one Ri, one Ga, one Ma, one Dha, one Ni.

Rule 5 is the one that does the work.

### The naive count, and why it is wrong

If you simply chose freely you would get 3 (Ri) × 3 (Ga) × 2 (Ma) × 3 (Dha) × 3 (Ni) = 162.
But rule 2 forbids Ri from sitting at or above Ga, and Dha from sitting at or above Ni. Of
the nine Ri–Ga pairings, only six ascend:

| # | Ri–Ga | Semitones | Interval |
|---|---|---|---|
| 1 | R1 G1 | 1, 2 | |
| 2 | R1 G2 | 1, 3 | |
| 3 | R1 G3 | 1, 4 | |
| 4 | R2 G2 | 2, 3 | |
| 5 | R2 G3 | 2, 4 | |
| 6 | R3 G3 | 3, 4 | |

The excluded three are R2 G1 (both semitone 2 — same pitch, and it would need two names for
one note), R3 G1 (3 then 2 — descending) and R3 G2 (both semitone 3). Note that pairs 4 and
6 use the *homophone* positions legitimately: R2 G2 is semitones 2 and 3, two distinct
pitches, and R3 G3 is 3 and 4.

The Dha–Ni half is structurally identical, one fourth higher:

| # | Dha–Ni | Semitones |
|---|---|---|
| 1 | D1 N1 | 8, 9 |
| 2 | D1 N2 | 8, 10 |
| 3 | D1 N3 | 8, 11 |
| 4 | D2 N2 | 9, 10 |
| 5 | D2 N3 | 9, 11 |
| 6 | D3 N3 | 10, 11 |

And Ma is a free binary choice: M1 or M2.

### The result

```
    6  Ri–Ga pairs
  × 6  Dha–Ni pairs
  × 2  madhyamas
  ─────
   72  melakartas
```

The lower half (**1–36**) all take **Shuddha Madhyama**; the upper half (**37–72**) are the
same 36 scales with **Prati Madhyama** substituted. Mela *n* and mela *n* + 36 are the same
scale bar one note. Shankarabharanam (29) and Mechakalyani (65) are the clearest example —
the major scale and the Lydian, differing only in the fourth.

### Reading a mela number

The numbering is not a list you memorise; it is an address you decode.

```
 mela  n  ∈ 1..72
   chakra c = ⌈n / 6⌉          →  1..12
 position p = ((n − 1) mod 6) + 1 →  1..6

   Ri–Ga  = pair number ((c − 1) mod 6) + 1
  Dha–Ni  = pair number p
      Ma  = M1 if n ≤ 36 else M2
```

Worked, for **mela 29**: c = ⌈29/6⌉ = 5, p = 29 − 24 = 5. Ri–Ga pair ((5−1) mod 6)+1 = 5 →
R2 G3. Dha–Ni pair 5 → D2 N3. n ≤ 36 → M1. Scale: **S R2 G3 M1 P D2 N3** — the major scale,
Dheerasankarabharanam. The app implements exactly this; no table of 72 scales is stored.

### The chakras — 12 wheels of 6

The 72 are grouped into twelve *chakras* of six. A chakra holds one fixed Ri–Ga pair and
one fixed madhyama, and steps through all six Dha–Ni pairs. Each chakra is named for a
thing that comes in that quantity — so the name *is* the number:

| # | Chakra | Means | Ri–Ga | Ma | Melas |
|---|---|---|---|---|---|
| 1 | **Indu** | the moon (one) | R1 G1 | M1 | 1–6 |
| 2 | **Netra** | eyes (two) | R1 G2 | M1 | 7–12 |
| 3 | **Agni** | ritual fires (three) | R1 G3 | M1 | 13–18 |
| 4 | **Veda** | the Vedas (four) | R2 G2 | M1 | 19–24 |
| 5 | **Bana** | arrows of Kama (five) | R2 G3 | M1 | 25–30 |
| 6 | **Rutu** | seasons (six) | R3 G3 | M1 | 31–36 |
| 7 | **Rishi** | the sages (seven) | R1 G1 | M2 | 37–42 |
| 8 | **Vasu** | the Vasu deities (eight) | R1 G2 | M2 | 43–48 |
| 9 | **Brahma** | Brahmas (nine) | R1 G3 | M2 | 49–54 |
| 10 | **Disi** | directions (ten) | R2 G2 | M2 | 55–60 |
| 11 | **Rudra** | the Rudras (eleven) | R2 G3 | M2 | 61–66 |
| 12 | **Aditya** | the Adityas (twelve) | R3 G3 | M2 | 67–72 |

This is why the wheel is the right visual: the structure genuinely is 12 spokes of 6, with
the outer half a mirror of the inner half at the tritone.

---

## 5. Katapayadi — the name encodes the number

Every melakarta name carries its own index. *Katapayadi sankhya* is a general Sanskrit
number-cipher, far older than this use of it — it appears in astronomical and mathematical
texts to encode numbers metrically — and the mela names were constructed to exploit it.

### The cipher

Consonants map to digits in four series, named for their first letters — **ka**, **ṭa**,
**pa**, **ya**:

| Digit | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|---|---|---|---|---|---|---|---|---|---|---|
| **ka** series | ka | kha | ga | gha | ṅa | cha | chha | ja | jha | ña |
| **ṭa** series | ṭa | ṭha | ḍa | ḍha | ṇa | ta | tha | da | dha | na |
| **pa** series | pa | pha | ba | bha | ma | — | — | — | — | — |
| **ya** series | ya | ra | la | va | śa | ṣa | sa | ha | — | — |

### The rules

1. Take the **first two syllables** of the name.
2. From each syllable, take the consonant that **begins** it — the first consonant of its
   onset. Where two consonants meet, this is what decides between them; see below.
3. A vowel standing alone with no consonant is **zero**.
4. **Read the digits right to left** — *aṅkānāṃ vāmato gatiḥ*, "numbers go leftward".

### Rule 2, stated carefully

Rule 2 is usually given as "in a conjunct, only the **last** consonant counts" — *ratna* →
**na** = 0. That works for most names and fails for six of the 72, which is how I first got
this wrong. The rule that holds for all 72 is the syllable-onset one, and the difference
only shows up when you ask *why* two consonants are adjacent:

| Situation | Example | Counts | Why |
|---|---|---|---|
| Two syllables meet — one closes, the next opens | *rat·na* | **na** = 0 | `t` closes the previous syllable; it begins nothing |
| | *ṣaḍ·vi* (Ṣaḍvidamargini) | **va** = 4 | compound seam — `ḍ` is a coda |
| | *dhar·ma*, *kān·ta*, *jhaṅ·kā*, *ṣaṇ·mu*, *sūr·ya* | onset | same |
| A single syllable opens with a cluster | *di·**vya*** (Divyamani) | **va** = 4 | the whole cluster is the onset; take its first member |
| | *vi·**śva***, ***śyā**·ma*, *chi·**trā***, ***jyo**·ti* | first member | same |
| | *si·**mhe*** (Simhendramadhyamam) | **ma** = 5 | see caveat below |

In four of those five onset clusters the second member is a semivowel — *ya*, *va*, *ra* —
behaving as a glide onto the vowel rather than as the syllable's consonant. Simhendra-
madhyamam is the one I am least sure of: *siṃha* can equally be divided *siṃ·he*, which
would make the nasal a coda and hand the digit to *ha* = 8, giving 87. The cipher only comes
out at 57 if the nasal begins the second syllable. The decode is not in doubt — 57 is 57 —
but the syllabification that justifies it is the weakest link in this section, and someone
with the Sanskrit should check it.

Both statements agree wherever the conjunct spans a syllable boundary, which is the common
case, and Devanagari orthography writes both situations with the same ligature — so the
"last consonant" gloss survives because it is usually right. It is not the operative rule.

### Worked examples

| Name | Syllables | Digits | Reversed | Mela |
|---|---|---|---|---|
| **Ka-na**-kangi | ka, na | 1, 0 | 01 | **1** |
| **Ha-nu**-matodi | ha, na | 8, 0 | 08 | **8** |
| **Ma-ya**-malavagowla | ma, ya | 5, 1 | 15 | **15** |
| **Kha-ra**-harapriya | kha, ra | 2, 2 | 22 | **22** |
| **Dhee-ra**-sankarabharanam | dha, ra | 9, 2 | 29 | **29** |
| **Me-cha**-kalyani | ma, cha | 5, 6 | 65 | **65** |
| **Ra-si**-kapriya | ra, sa | 2, 7 | 72 | **72** |

The last three explain a persistent oddity: several ragas carry a prefix in their mela name
that performers drop in conversation. Nobody says "Mechakalyani" or "Dheerasankarabharanam"
or "Hanumatodi" at a concert — they say Kalyani, Shankarabharanam, Todi. The prefix exists
solely to make the cipher come out right. *Kalyani* alone would decode as ka=1, la=3 → 31.

### Verification

I decoded all 72 names programmatically rather than trusting my own list. Under the
syllable-onset rule, **all 72 decode to their own number — no exceptions.**

That result is the reason §5 states rule 2 the way it does. My first pass used the "last
consonant of a conjunct" gloss, and produced seven apparent anomalies. Every one of them was
mine, not the tradition's:

- **Mela 20** — I transliterated നഠഭൈരവി with **ṭa** (ട) instead of **ṭha** (ഠ). It is
  *Naṭhabhairavi*: na = 0, **ṭha = 2** → 02 → **20**. Compare mela 10, നാടകപ്രിയ, which
  really does take **ṭa**: na = 0, ṭa = 1 → 01 → 10. The aspirate is the whole difference,
  and Roman spellings that write both as "ta" destroy it. This is a good argument for
  carrying the Devanagari or Malayalam spelling in the data rather than a Roman
  approximation.
- **Melas 48, 54, 55, 66, 68** — all five are syllable-initial clusters, and all five fall
  out of the corrected rule 2 above. There was nothing irregular about them.
- **Mela 57** — also regular, but on a syllabification (*si·mhe*) that is worth a second
  opinion; see the caveat above.

So the honest statement is the strong one: **the katapayadi naming of the 72 melakartas is
completely regular.** Every name encodes its own index, with no special cases. That is a
considerably more impressive piece of construction than "71 of 72 plus some liberties", and
the app should present it as the invariant it is.

The decoder and this check live in the test suite, so a mistyped name fails the build.

---

## 6. The 72 melakartas

Generated from the rules in §4 — not transcribed. The scale column is computed, so it
cannot disagree with the combinatorics.

| # | Melakarta | Chakra | Pos | Scale |
|---|---|---|---|---|
| 1 | Kanakangi | 1. Indu | 1 | S R1 G1 M1 P D1 N1 |
| 2 | Ratnangi | 1. Indu | 2 | S R1 G1 M1 P D1 N2 |
| 3 | Ganamurti | 1. Indu | 3 | S R1 G1 M1 P D1 N3 |
| 4 | Vanaspati | 1. Indu | 4 | S R1 G1 M1 P D2 N2 |
| 5 | Manavati | 1. Indu | 5 | S R1 G1 M1 P D2 N3 |
| 6 | Tanarupi | 1. Indu | 6 | S R1 G1 M1 P D3 N3 |
| 7 | Senavati | 2. Netra | 1 | S R1 G2 M1 P D1 N1 |
| 8 | Hanumatodi | 2. Netra | 2 | S R1 G2 M1 P D1 N2 |
| 9 | Dhenuka | 2. Netra | 3 | S R1 G2 M1 P D1 N3 |
| 10 | Natakapriya | 2. Netra | 4 | S R1 G2 M1 P D2 N2 |
| 11 | Kokilapriya | 2. Netra | 5 | S R1 G2 M1 P D2 N3 |
| 12 | Rupavati | 2. Netra | 6 | S R1 G2 M1 P D3 N3 |
| 13 | Gayakapriya | 3. Agni | 1 | S R1 G3 M1 P D1 N1 |
| 14 | Vakulabharanam | 3. Agni | 2 | S R1 G3 M1 P D1 N2 |
| 15 | Mayamalavagowla | 3. Agni | 3 | S R1 G3 M1 P D1 N3 |
| 16 | Chakravakam | 3. Agni | 4 | S R1 G3 M1 P D2 N2 |
| 17 | Suryakantam | 3. Agni | 5 | S R1 G3 M1 P D2 N3 |
| 18 | Hatakambari | 3. Agni | 6 | S R1 G3 M1 P D3 N3 |
| 19 | Jhankaradhwani | 4. Veda | 1 | S R2 G2 M1 P D1 N1 |
| 20 | Natabhairavi (Naṭhabhairavi) | 4. Veda | 2 | S R2 G2 M1 P D1 N2 |
| 21 | Keeravani | 4. Veda | 3 | S R2 G2 M1 P D1 N3 |
| 22 | Kharaharapriya | 4. Veda | 4 | S R2 G2 M1 P D2 N2 |
| 23 | Gourimanohari | 4. Veda | 5 | S R2 G2 M1 P D2 N3 |
| 24 | Varunapriya | 4. Veda | 6 | S R2 G2 M1 P D3 N3 |
| 25 | Mararanjani | 5. Bana | 1 | S R2 G3 M1 P D1 N1 |
| 26 | Charukesi | 5. Bana | 2 | S R2 G3 M1 P D1 N2 |
| 27 | Sarasangi | 5. Bana | 3 | S R2 G3 M1 P D1 N3 |
| 28 | Harikambhoji | 5. Bana | 4 | S R2 G3 M1 P D2 N2 |
| 29 | Dheerasankarabharanam | 5. Bana | 5 | S R2 G3 M1 P D2 N3 |
| 30 | Naganandini | 5. Bana | 6 | S R2 G3 M1 P D3 N3 |
| 31 | Yagapriya | 6. Rutu | 1 | S R3 G3 M1 P D1 N1 |
| 32 | Ragavardhani | 6. Rutu | 2 | S R3 G3 M1 P D1 N2 |
| 33 | Gangeyabhushani | 6. Rutu | 3 | S R3 G3 M1 P D1 N3 |
| 34 | Vagadheeswari | 6. Rutu | 4 | S R3 G3 M1 P D2 N2 |
| 35 | Shulini | 6. Rutu | 5 | S R3 G3 M1 P D2 N3 |
| 36 | Chalanata | 6. Rutu | 6 | S R3 G3 M1 P D3 N3 |
| 37 | Salagam | 7. Rishi | 1 | S R1 G1 M2 P D1 N1 |
| 38 | Jalarnavam | 7. Rishi | 2 | S R1 G1 M2 P D1 N2 |
| 39 | Jhalavarali | 7. Rishi | 3 | S R1 G1 M2 P D1 N3 |
| 40 | Navaneetam | 7. Rishi | 4 | S R1 G1 M2 P D2 N2 |
| 41 | Pavani | 7. Rishi | 5 | S R1 G1 M2 P D2 N3 |
| 42 | Raghupriya | 7. Rishi | 6 | S R1 G1 M2 P D3 N3 |
| 43 | Gavambodhi | 8. Vasu | 1 | S R1 G2 M2 P D1 N1 |
| 44 | Bhavapriya | 8. Vasu | 2 | S R1 G2 M2 P D1 N2 |
| 45 | Shubhapantuvarali | 8. Vasu | 3 | S R1 G2 M2 P D1 N3 |
| 46 | Shadvidamargini | 8. Vasu | 4 | S R1 G2 M2 P D2 N2 |
| 47 | Suvarnangi | 8. Vasu | 5 | S R1 G2 M2 P D2 N3 |
| 48 | Divyamani | 8. Vasu | 6 | S R1 G2 M2 P D3 N3 |
| 49 | Dhavalambari | 9. Brahma | 1 | S R1 G3 M2 P D1 N1 |
| 50 | Namanarayani | 9. Brahma | 2 | S R1 G3 M2 P D1 N2 |
| 51 | Kamavardhani | 9. Brahma | 3 | S R1 G3 M2 P D1 N3 |
| 52 | Ramapriya | 9. Brahma | 4 | S R1 G3 M2 P D2 N2 |
| 53 | Gamanashrama | 9. Brahma | 5 | S R1 G3 M2 P D2 N3 |
| 54 | Vishwambhari | 9. Brahma | 6 | S R1 G3 M2 P D3 N3 |
| 55 | Shyamalangi | 10. Disi | 1 | S R2 G2 M2 P D1 N1 |
| 56 | Shanmukhapriya | 10. Disi | 2 | S R2 G2 M2 P D1 N2 |
| 57 | Simhendramadhyamam | 10. Disi | 3 | S R2 G2 M2 P D1 N3 |
| 58 | Hemavati | 10. Disi | 4 | S R2 G2 M2 P D2 N2 |
| 59 | Dharmavati | 10. Disi | 5 | S R2 G2 M2 P D2 N3 |
| 60 | Neetimati | 10. Disi | 6 | S R2 G2 M2 P D3 N3 |
| 61 | Kantamani | 11. Rudra | 1 | S R2 G3 M2 P D1 N1 |
| 62 | Rishabhapriya | 11. Rudra | 2 | S R2 G3 M2 P D1 N2 |
| 63 | Latangi | 11. Rudra | 3 | S R2 G3 M2 P D1 N3 |
| 64 | Vachaspati | 11. Rudra | 4 | S R2 G3 M2 P D2 N2 |
| 65 | Mechakalyani | 11. Rudra | 5 | S R2 G3 M2 P D2 N3 |
| 66 | Chitrambari | 11. Rudra | 6 | S R2 G3 M2 P D3 N3 |
| 67 | Sucharitra | 12. Aditya | 1 | S R3 G3 M2 P D1 N1 |
| 68 | Jyotiswarupini | 12. Aditya | 2 | S R3 G3 M2 P D1 N2 |
| 69 | Dhatuvardhani | 12. Aditya | 3 | S R3 G3 M2 P D1 N3 |
| 70 | Nasikabhushani | 12. Aditya | 4 | S R3 G3 M2 P D2 N2 |
| 71 | Kosalam | 12. Aditya | 5 | S R3 G3 M2 P D2 N3 |
| 72 | Rasikapriya | 12. Aditya | 6 | S R3 G3 M2 P D3 N3 |

---

## 7. Who built this — the texts and their authors

The 72 did not arrive at once. The lineage matters because the app will display attributions,
and because two of these authors disagree about the names.

| Approx. date | Author | Text | Contribution |
|---|---|---|---|
| c. 200 BCE – 200 CE | **Bharata** | *Natya Shastra* | 22 shrutis; *grama*, *murchana*, *jati* — the pre-raga machinery |
| c. 6th–8th c. | **Matanga** | *Brihaddeshi* | first definition of **raga** as a distinct concept |
| 13th c. | **Sarngadeva** | *Sangita Ratnakara* | catalogues 264 ragas; the last text common to both North and South |
| 14th c. | **Vidyaranya** | *Sangitasara* | earliest known grouping of ragas under parent *melas* (~15) |
| 1550 | **Ramamatya** | *Svaramelakalanidhi* | 20 melas, systematically derived; the mela idea made rigorous |
| 1609 | **Somanatha** | *Raga Vibodha* | mela theory extended |
| 16th c. | **Pundarika Vittala** | *Sadraga-chandrodaya* | carried mela theory north — ancestor of the Hindustani *thaat* |
| **c. 1620** | **Venkatamakhin** | ***Chaturdandi Prakashika*** | **derives all 72 mathematically** at the Thanjavur court |
| early 18th c. | **Muddu Venkatamakhin** | *Ragalakshanam* | supplies mela names — the **asampurna** set |
| 18th c. | **Tulaja** | *Sangita Saramrita* | raga lakshanas |
| 18th c. | **Govindacharya** | ***Sangraha Chudamani*** | the **sampurna** scheme and the katapayadi names in use today |
| 1762–1847 | **The Trinity** — Syama Sastri, Tyagaraja, Muthuswami Dikshitar | — | the repertoire; many janya ragas created or fixed in compositions |
| 1904 | **Subbarama Dikshitar** | *Sangita Sampradaya Pradarshini* | monumental notated documentation of the asampurna tradition |

Venkatamakhin's achievement is worth stating precisely: he demonstrated that **exactly 72**
sampurna scales are possible under the rules, at a time when perhaps nineteen were in use.
Fifty-three of his melakartas were, at the moment he derived them, empty boxes. Composers
then went and filled them. The system predicted its own repertoire — which is why melas
like Latangi, Charukesi and Simhendramadhyamam sound modern: they largely *are*.

---

## 8. Two schools, two sets of names

This is the single most common source of confusion when reading older sources, and the app
must not paper over it.

**Sampurna paddhati** (Govindacharya, *Sangraha Chudamani*) — the **Kanakangi–Ratnangi**
scheme. Every mela is a strictly ascending sampurna scale. This is what §6 lists, what is
taught today, and what nearly every modern reference means by "mela 29".

**Asampurna paddhati** (Venkatamakhin / Muddu Venkatamakhin, transmitted by Subbarama
Dikshitar) — the **Kanakambari–Phenadyuti** scheme. Here the parent raga need *not* be
sampurna or strictly ascending; a mela could carry vakra or varja phrases and still head its
family, because the parent was chosen as the *representative raga in practice* rather than
as the abstract scale. Muthuswami Dikshitar's compositions follow this school, which is why
his raga names sometimes differ.

Well-attested name differences:

| Mela | Sampurna (today) | Asampurna (Dikshitar school) |
|---|---|---|
| 1 | Kanakangi | Kanakambari |
| 2 | Ratnangi | Phenadyuti |
| 8 | Hanumatodi | Janatodi |
| 15 | Mayamalavagowla | Malavagaula |
| 22 | Kharaharapriya | Shri |
| 28 | Harikambhoji | Harikedaragaula |
| 29 | Dheerasankarabharanam | Shankarabharanam |
| 39 | Jhalavarali | Dhalivarali |
| 51 | Kamavardhani | Kasiramakriya |
| 53 | Gamanashrama | Gamakakriya |
| 65 | Mechakalyani | Shantakalyani |

> **Deliberately incomplete.** I can reconstruct roughly two-thirds of the asampurna names
> from memory, and that is exactly the situation in which a plausible-looking list is worse
> than no list. The remaining names must be transcribed from *Sangita Sampradaya
> Pradarshini* before they ship. The app should show this column only where a source-checked
> value exists, and show nothing — not a guess — elsewhere.

---

## 9. Janya ragas — the derived ones

*Janya* = "born of". Every raga that is not one of the 72 is a janya of one of them: it
draws its notes from a parent mela and then does something less than, or other than, the
full ascending scale. This is where the actual repertoire lives. Kambhoji, Todi as sung,
Bhairavi, Mohanam, Kalyani's cousins — these are the ragas of concerts.

### How janyas are classified

| Type | Sanskrit | Definition | Example |
|---|---|---|---|
| Complete | *sampurna* | 7 notes | (the mela itself) |
| Hexatonic | *shadava* | 6 notes | Sriranjani (no Pa) |
| Pentatonic | *audava* | 5 notes | Mohanam, Hindolam |
| Note-omitting | *varja* | drops one or more swaras | Malahari (*ga-varja* in ascent) |
| Zig-zag | *vakra* | non-monotonic order | Sahana, Begada, Atana |
| Parent-only notes | *upanga* | uses no note outside the mela | Mohanam |
| Foreign note | *bhashanga* | borrows an *anya swara* from outside | Bhairavi, Anandabhairavi, Kambhoji |
| Ending ragas | *nishadantya*, *dhaivatantya*, *panchamantya* | range ends on Ni / Dha / Pa rather than Sa | Kurinji, Navaroj |

Arohana and avarohana are described independently, so a raga is named by the pair —
*audava-sampurna* means five notes up, seven down. Mohanam is *audava-audava*.

### How many janyas are possible

The commonly cited figure is **34,776**, and the derivation is simple enough to check:

```
An arohana keeps Sa, and may drop 0, 1 or 2 of the other six swaras:
    drop 0 →   1 way
    drop 1 →   6 ways
    drop 2 →  15 ways
              ──
              22 possible ascending lines

  arohana × avarohana = 22 × 22 = 484
  minus the one case where both are complete (that is the mela itself)
                              = 483 janyas per mela
                     × 72     = 34,776
```

Treat this as a curiosity, not a census. It **over**-counts wildly — most of the 483 are
unsingable, and dropping Sa or Pa is often disallowed — and simultaneously **under**-counts,
because it excludes every vakra and bhashanga raga, which is most of the interesting
repertoire. The number of janyas with a name, a lakshana and at least one composition is
perhaps **several hundred**; the number in regular concert circulation is closer to **150**.

### Catalogue by parent

Below is what I can enumerate with reasonable confidence, grouped by parent mela. **Read
§11 before treating any of this as data.** Parentage marked ⚠ is genuinely disputed between
schools or between musicians.

**Mela 8 — Hanumatodi**
Dhanyasi · Punnagavarali · Bhupalam · Asaveri · Sindhubhairavi ⚠ · Salagabhairavi ·
Nadanamakriya · Shuddha Seemantini

**Mela 15 — Mayamalavagowla**
Malahari · Bauli · Saveri · Gowla · Lalita · Ardradesi · Bhupalam ⚠ · Revagupti ·
Gummakambhoji · Paras ⚠

**Mela 16 — Chakravakam**
Malayamarutam · Bindumalini · Vegavahini · Ahir Bhairav ⚠ · Kalagada

**Mela 17 — Suryakantam**
Vasanta ⚠ · Supradeepam · Bhairav ⚠

**Mela 20 — Natabhairavi**
Bhairavi (bhashanga, takes D2 in ascent) · Hindolam · Jonpuri · Anandabhairavi ⚠ ·
Saramati · Dhanyasi ⚠ · Shuddha Dhanyasi ⚠ · Darbari Kanada ⚠

**Mela 21 — Keeravani**
Kalyanavasantam · Kiranavali

**Mela 22 — Kharaharapriya**
Abhogi · Sriranjani · Madhyamavati · Shuddha Dhanyasi (Udayaravichandrika) · Sivaranjani ·
Reetigowla · Mukhari · Manirangu · Huseni · Nayaki · Darbar · Devamanohari ·
Brindavana Saranga · Kanada · Abheri ⚠ · Jayamanohari · Bageshri ⚠ · Poorvi ⚠ ·
Salagabhairavi ⚠

**Mela 26 — Charukesi** — performed as the mela itself.

**Mela 27 — Sarasangi**
Nalinakanti · Swarabhushani

**Mela 28 — Harikambhoji**
Kambhoji · Yadukulakambhoji · Mohanam · Kedaragaula · Surutti · Natakuranji · Sahana ·
Balahamsa · Valaji · Kuntalavarali · Navarasakannada · Jayantasena · Sindhu Kannada

**Mela 29 — Dheerasankarabharanam**
Bilahari · Hamsadhwani · Arabhi · Devagandhari · Atana · Begada · Kedaram ·
Poornachandrika · Janaranjani · Kurinji · Navaroj · Garudadhwani · Nagaswaravali ·
Shuddha Saveri · Neelambari · Kadanakutuhalam · Sarasvati Manohari

**Mela 36 — Chalanata**
Nata · Gambhiranata

**Mela 39 — Jhalavarali**
Varali

**Mela 45 — Shubhapantuvarali** — performed as the mela; *Todi* in Hindustani usage.

**Mela 51 — Kamavardhani (Pantuvarali)**
Purvi ⚠ · performed largely as the mela itself.

**Mela 53 — Gamanashrama**
Purvikalyani · Hamsanandi · Chandrajyoti

**Mela 56 — Shanmukhapriya**, **57 — Simhendramadhyamam**, **58 — Hemavati**,
**62 — Rishabhapriya**, **63 — Latangi**, **64 — Vachaspati**, **68 — Jyotiswarupini**,
**72 — Rasikapriya** — all performed as melas; janyas exist but are sparse.

**Mela 59 — Dharmavati**
Madhuvanti ⚠ · Ranjani

**Mela 65 — Mechakalyani**
Hamir Kalyani · Yamunakalyani · Mohanakalyani · Saranga · Sunadavinodini ⚠ · Kalyani
itself

**Mela 66 — Chitrambari**
Amritavarshini

That is roughly **110 named janyas**. It is not exhaustive and does not pretend to be —
*Sangraha Chudamani* alone gives lakshanas for several hundred, and regional and
composer-specific ragas extend well past that.

---

## 10. Gamaka — the part a scale player cannot play

Every serious source says the same thing in different words: the raga lives in the
movement between notes, not in the notes. The *dasavidha gamaka* (ten-fold ornament)
classification varies by text, but the commonly listed set includes *kampita* (shake),
*jaru* (slide), *sphurita*, *ahata*, *pratyahata*, *tripuchcha*, *andolita* (swing),
*murchana*, *nokku* and *odukkal*.

Practical consequences the app must be honest about:

- A **plain scale playback of a melakarta is not a rendering of a raga.** It is a rendering
  of the raga's *substrate*. For melas that are also performed ragas (29, 65, 8, 22, 28) the
  gap is enormous.
- Some ragas are **defined by their gamaka**, not their notes. Varali's gandhara and
  Bhairavi's dhaivata carry oscillations without which the raga is unrecognisable.
- Two ragas with identical arohana/avarohana are **routinely different ragas** — the pair
  Devagandhari/Arabhi is the standard teaching example, and Sriranjani/Jayamanohari
  differ in one direction only.

The right posture for a learning tool is to render the scale accurately, name it correctly,
and say clearly that it is a scale.

---

## 11. What is data and what is editorial

The line matters because the app will make audible claims.

**Derivable — zero-risk, generated, testable:**

- all 72 melakarta scales, from the §4 rules
- chakra membership, position, madhyama half
- the mirror relation between mela *n* and *n* + 36
- katapayadi decoding of any name — all 72 decode with no exceptions (§5)
- semitone values, and therefore playback frequencies

Everything in that list is generated by code in this project and asserted by tests, exactly
as the 35 talas are. A generated table cannot silently drift from the document.

**Editorial — requires a cited source before shipping:**

- the 72 melakarta **names** (the katapayadi self-check passes 72/72, which is strong
  evidence of a correctly transcribed list but is still not a citation — and note it is
  only as good as the *transliteration*, which is precisely where mela 20 caught me out)
- every **asampurna** name
- every **janya**: its parent, arohana, avarohana, and classification
- anything about gamaka, jiva swaras, or characteristic phrases
- time-of-day and rasa associations, which vary by tradition and are frequently invented

**Deliberately out of scope:** the 22-shruti system as sounding pitch. The app tempers to 12
positions. That is a real simplification and should be stated in the UI, not buried here.

---

## 12. Mapping to code

| Concept | Representation |
|---|---|
| Swara position | `'S' \| 'R1' \| … \| 'N3'` — 16 names |
| Pitch | `semitone: 0..11`, resolved against a moveable `saPitch` |
| Melakarta | derived from `n: 1..72` — never stored as a scale |
| Chakra | `Math.ceil(n / 6)`, named from a 12-element list |
| Ri–Ga / Dha–Ni pair | index into two 6-element tables |
| Katapayadi | decoder + per-name expected value, asserted in tests |
| Janya | `{ parent: n, arohana: Swara[], avarohana: Swara[], type, source }` — **data, with a source field** |

The `source` field on janyas is not bureaucracy. It is the mechanism that keeps §11's line
visible in the codebase: a janya without a source does not render.

---

*Sources: Venkatamakhin, Chaturdandi Prakashika (c. 1620); Govindacharya, Sangraha Chudamani
(18th c.); Subbarama Dikshitar, Sangita Sampradaya Pradarshini (1904); Sarngadeva, Sangita
Ratnakara (13th c.). Scale data generated; names and janya assignments to be verified against
these before release.*
