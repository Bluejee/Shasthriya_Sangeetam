/**
 * The 72 melakarta names, with the katapayadi syllables each one encodes.
 *
 * The syllables are stored in IAST because the cipher depends on distinctions
 * that plain Roman spelling destroys — mela 10 takes ṭa (1) and mela 20 takes
 * ṭha (2), and both are usually written \"ta\". See RAGAS.md §5.
 *
 * `onset` is the consonant each syllable *begins* with. That is the whole rule,
 * and under it all 72 decode to their own number with no exceptions — which is
 * asserted in melakarta.test.ts, so a mistyped name fails the build.
 */
export interface MelaName {
  n: number;
  name: string;
  syllables: readonly [string, string];
  onsets: readonly [string, string];
  note?: string;
}

export const MELA_NAMES: readonly MelaName[] = [
  { n: 1, name: 'Kanakangi', syllables: ['ka', 'na'], onsets: ['ka', 'na'] },
  { n: 2, name: 'Ratnangi', syllables: ['ra', 'tnā'], onsets: ['ra', 'na'] },
  { n: 3, name: 'Ganamurti', syllables: ['ga', 'nā'], onsets: ['ga', 'na'] },
  { n: 4, name: 'Vanaspati', syllables: ['va', 'na'], onsets: ['va', 'na'] },
  { n: 5, name: 'Manavati', syllables: ['ma', 'na'], onsets: ['ma', 'na'] },
  { n: 6, name: 'Tanarupi', syllables: ['tā', 'na'], onsets: ['ta', 'na'] },
  { n: 7, name: 'Senavati', syllables: ['se', 'nā'], onsets: ['sa', 'na'] },
  { n: 8, name: 'Hanumatodi', syllables: ['ha', 'nu'], onsets: ['ha', 'na'] },
  { n: 9, name: 'Dhenuka', syllables: ['dhe', 'nu'], onsets: ['dha', 'na'] },
  { n: 10, name: 'Natakapriya', syllables: ['nā', 'ṭa'], onsets: ['na', 'ṭa'] },
  { n: 11, name: 'Kokilapriya', syllables: ['ko', 'ki'], onsets: ['ka', 'ka'] },
  { n: 12, name: 'Rupavati', syllables: ['rū', 'pa'], onsets: ['ra', 'pa'] },
  { n: 13, name: 'Gayakapriya', syllables: ['gā', 'ya'], onsets: ['ga', 'ya'] },
  { n: 14, name: 'Vakulabharanam', syllables: ['va', 'ku'], onsets: ['va', 'ka'] },
  { n: 15, name: 'Mayamalavagowla', syllables: ['mā', 'ya'], onsets: ['ma', 'ya'] },
  { n: 16, name: 'Chakravakam', syllables: ['ca', 'kra'], onsets: ['ca', 'ka'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 17, name: 'Suryakantam', syllables: ['sū', 'rya'], onsets: ['sa', 'ya'] },
  { n: 18, name: 'Hatakambari', syllables: ['hā', 'ṭa'], onsets: ['ha', 'ṭa'] },
  { n: 19, name: 'Jhankaradhwani', syllables: ['jhaṅ', 'kā'], onsets: ['jha', 'ka'] },
  { n: 20, name: 'Natabhairavi', syllables: ['na', 'ṭha'], onsets: ['na', 'ṭha'], note: 'commonly written Natabhairavi, but the name is നഠഭൈരവി — ṭha (2), not ṭa (1). Compare mela 10, which really does take ṭa' },
  { n: 21, name: 'Keeravani', syllables: ['kī', 'ra'], onsets: ['ka', 'ra'] },
  { n: 22, name: 'Kharaharapriya', syllables: ['kha', 'ra'], onsets: ['kha', 'ra'] },
  { n: 23, name: 'Gourimanohari', syllables: ['gau', 'ri'], onsets: ['ga', 'ra'] },
  { n: 24, name: 'Varunapriya', syllables: ['va', 'ru'], onsets: ['va', 'ra'] },
  { n: 25, name: 'Mararanjani', syllables: ['mā', 'ra'], onsets: ['ma', 'ra'] },
  { n: 26, name: 'Charukesi', syllables: ['cā', 'ru'], onsets: ['ca', 'ra'] },
  { n: 27, name: 'Sarasangi', syllables: ['sa', 'ra'], onsets: ['sa', 'ra'] },
  { n: 28, name: 'Harikambhoji', syllables: ['ha', 'ri'], onsets: ['ha', 'ra'] },
  { n: 29, name: 'Dheerasankarabharanam', syllables: ['dhī', 'ra'], onsets: ['dha', 'ra'] },
  { n: 30, name: 'Naganandini', syllables: ['nā', 'ga'], onsets: ['na', 'ga'] },
  { n: 31, name: 'Yagapriya', syllables: ['yā', 'ga'], onsets: ['ya', 'ga'] },
  { n: 32, name: 'Ragavardhani', syllables: ['rā', 'ga'], onsets: ['ra', 'ga'] },
  { n: 33, name: 'Gangeyabhushani', syllables: ['gāṅ', 'ge'], onsets: ['ga', 'ga'] },
  { n: 34, name: 'Vagadheeswari', syllables: ['vā', 'ga'], onsets: ['va', 'ga'] },
  { n: 35, name: 'Shulini', syllables: ['śū', 'li'], onsets: ['śa', 'la'] },
  { n: 36, name: 'Chalanata', syllables: ['ca', 'la'], onsets: ['ca', 'la'] },
  { n: 37, name: 'Salagam', syllables: ['sā', 'la'], onsets: ['sa', 'la'] },
  { n: 38, name: 'Jalarnavam', syllables: ['ja', 'la'], onsets: ['ja', 'la'] },
  { n: 39, name: 'Jhalavarali', syllables: ['jhā', 'la'], onsets: ['jha', 'la'] },
  { n: 40, name: 'Navaneetam', syllables: ['na', 'va'], onsets: ['na', 'va'] },
  { n: 41, name: 'Pavani', syllables: ['pā', 'va'], onsets: ['pa', 'va'] },
  { n: 42, name: 'Raghupriya', syllables: ['ra', 'ghu'], onsets: ['ra', 'gha'] },
  { n: 43, name: 'Gavambodhi', syllables: ['ga', 'vā'], onsets: ['ga', 'va'] },
  { n: 44, name: 'Bhavapriya', syllables: ['bhā', 'va'], onsets: ['bha', 'va'] },
  { n: 45, name: 'Shubhapantuvarali', syllables: ['śu', 'bha'], onsets: ['śa', 'bha'] },
  { n: 46, name: 'Shadvidamargini', syllables: ['ṣaḍ', 'vi'], onsets: ['ṣa', 'va'] },
  { n: 47, name: 'Suvarnangi', syllables: ['su', 'va'], onsets: ['sa', 'va'] },
  { n: 48, name: 'Divyamani', syllables: ['di', 'vya'], onsets: ['da', 'va'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 49, name: 'Dhavalambari', syllables: ['dha', 'va'], onsets: ['dha', 'va'] },
  { n: 50, name: 'Namanarayani', syllables: ['nā', 'ma'], onsets: ['na', 'ma'] },
  { n: 51, name: 'Kamavardhani', syllables: ['kā', 'ma'], onsets: ['ka', 'ma'] },
  { n: 52, name: 'Ramapriya', syllables: ['rā', 'ma'], onsets: ['ra', 'ma'] },
  { n: 53, name: 'Gamanashrama', syllables: ['ga', 'ma'], onsets: ['ga', 'ma'] },
  { n: 54, name: 'Vishwambhari', syllables: ['vi', 'śva'], onsets: ['va', 'śa'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 55, name: 'Shyamalangi', syllables: ['śyā', 'ma'], onsets: ['śa', 'ma'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 56, name: 'Shanmukhapriya', syllables: ['ṣaṇ', 'mu'], onsets: ['ṣa', 'ma'] },
  { n: 57, name: 'Simhendramadhyamam', syllables: ['si', 'mhe'], onsets: ['sa', 'ma'], note: 'siṃha divides si·mhe, putting the nasal at the head of the second syllable. Divided siṃ·he it would give ha = 8; the decode is certain, the syllabification is the part worth a second opinion' },
  { n: 58, name: 'Hemavati', syllables: ['he', 'ma'], onsets: ['ha', 'ma'] },
  { n: 59, name: 'Dharmavati', syllables: ['dhar', 'ma'], onsets: ['dha', 'ma'] },
  { n: 60, name: 'Neetimati', syllables: ['nī', 'ti'], onsets: ['na', 'ta'] },
  { n: 61, name: 'Kantamani', syllables: ['kān', 'tā'], onsets: ['ka', 'ta'] },
  { n: 62, name: 'Rishabhapriya', syllables: ['ri', 'ṣa'], onsets: ['ra', 'ṣa'], note: 'the Sanskrit ऋ (vocalic r) is read as ri, giving ra = 2; a bare vowel would be 0' },
  { n: 63, name: 'Latangi', syllables: ['la', 'tā'], onsets: ['la', 'ta'] },
  { n: 64, name: 'Vachaspati', syllables: ['vā', 'ca'], onsets: ['va', 'ca'] },
  { n: 65, name: 'Mechakalyani', syllables: ['me', 'ca'], onsets: ['ma', 'ca'] },
  { n: 66, name: 'Chitrambari', syllables: ['ci', 'trā'], onsets: ['ca', 'ta'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 67, name: 'Sucharitra', syllables: ['su', 'ca'], onsets: ['sa', 'ca'] },
  { n: 68, name: 'Jyotiswarupini', syllables: ['jyo', 'ti'], onsets: ['ja', 'ta'], note: 'the syllable opens with a cluster, so the digit comes from its first member — the common \"last consonant of a conjunct\" gloss gives the wrong answer here' },
  { n: 69, name: 'Dhatuvardhani', syllables: ['dhā', 'tu'], onsets: ['dha', 'ta'] },
  { n: 70, name: 'Nasikabhushani', syllables: ['nā', 'si'], onsets: ['na', 'sa'] },
  { n: 71, name: 'Kosalam', syllables: ['ko', 'sa'], onsets: ['ka', 'sa'] },
  { n: 72, name: 'Rasikapriya', syllables: ['rā', 'si'], onsets: ['ra', 'sa'] },
];
