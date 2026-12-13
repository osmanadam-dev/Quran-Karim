// Arabic Root & Lexical Dictionary Helper for Quick Tafsir
export interface WordLexicon {
  rootArabic: string;
  rootTransliteration: string;
  lemma: string;
  pos: string; // Part of Speech (Noun, Verb, Particle, Proper Noun, Adjective)
  partOfSpeech?: string;
  briefTafsir: string;
  explanationEn?: string;
  explanationAr?: string;
  frequencyInQuran?: number;
}

// Map of common Quranic root patterns and words to quick lexical definitions
export const KNOWN_ROOTS_MAP: Record<string, WordLexicon> = {
  'الله': {
    rootArabic: 'أ ل ه',
    rootTransliteration: 'A-L-H',
    lemma: 'اللّٰه',
    pos: 'Proper Noun (اسم الجلالة)',
    briefTafsir: 'The Supreme Deity, Creator and Sustainer of the universe, possessing all perfection.',
    frequencyInQuran: 2699
  },
  'الرحمن': {
    rootArabic: 'ر ح م',
    rootTransliteration: 'R-H-M',
    lemma: 'رَحْمٰن',
    pos: 'Divine Attribute (صفة مشبهة)',
    briefTafsir: 'The Entirely Merciful; whose expansive grace and love encompass all creation.',
    frequencyInQuran: 57
  },
  'الرحيم': {
    rootArabic: 'ر ح م',
    rootTransliteration: 'R-H-M',
    lemma: 'رَحِيم',
    pos: 'Divine Attribute (فعيل)',
    briefTafsir: 'The Especially Merciful; bestowing specific, continuous mercy upon the faithful.',
    frequencyInQuran: 114
  },
  'رب': {
    rootArabic: 'ر ب ب',
    rootTransliteration: 'R-B-B',
    lemma: 'رَبّ',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Lord, Master, Nurturer, and Sustainer who develops all creation stage by stage.',
    frequencyInQuran: 975
  },
  'العالمين': {
    rootArabic: 'ع ل م',
    rootTransliteration: '‘-L-M',
    lemma: 'عَالَم',
    pos: 'Noun (اسم جمع)',
    briefTafsir: 'The Worlds; all domains of created beings—humanity, angels, jinn, galaxies, and realms.',
    frequencyInQuran: 73
  },
  'مالك': {
    rootArabic: 'م ل ك',
    rootTransliteration: 'M-L-K',
    lemma: 'مَالِك',
    pos: 'Active Participle (اسم فاعل)',
    briefTafsir: 'Owner, Sovereign, and absolute King possessing ultimate authority.',
    frequencyInQuran: 206
  },
  'يوم': {
    rootArabic: 'ي و م',
    rootTransliteration: 'Y-W-M',
    lemma: 'يَوْم',
    pos: 'Noun (ظرف زمان)',
    briefTafsir: 'Day, epoch, or specific momentous period.',
    frequencyInQuran: 393
  },
  'الدين': {
    rootArabic: 'د ي ن',
    rootTransliteration: 'D-Y-N',
    lemma: 'دِين',
    pos: 'Noun (مصدر)',
    briefTafsir: 'Judgment, Reckoning, recompense, or complete way of life.',
    frequencyInQuran: 101
  },
  'إياك': {
    rootArabic: 'إ ي ي',
    rootTransliteration: 'I-Y-Y',
    lemma: 'إِيَّاك',
    pos: 'Pronoun (ضمير منفصل)',
    briefTafsir: 'You alone; expressing exclusivity and singular devotion in worship and supplication.',
    frequencyInQuran: 24
  },
  'نعبد': {
    rootArabic: 'ع ب د',
    rootTransliteration: '‘-B-D',
    lemma: 'عَبَدَ',
    pos: 'Verb (فعل مضارع)',
    briefTafsir: 'We worship, submit, and serve with love, humility, and obedience.',
    frequencyInQuran: 275
  },
  'نستعين': {
    rootArabic: 'ع و ن',
    rootTransliteration: '‘-W-N',
    lemma: 'اِسْتَعَانَ',
    pos: 'Verb (فعل استعانة)',
    briefTafsir: 'We seek help, strength, and divine support.',
    frequencyInQuran: 11
  },
  'اهدنا': {
    rootArabic: 'ه د ي',
    rootTransliteration: 'H-D-Y',
    lemma: 'هَدَى',
    pos: 'Imperative Verb (فعل دعاء)',
    briefTafsir: 'Guide us, keep us firm upon, and direct us to the destination of truth.',
    frequencyInQuran: 316
  },
  'الصراط': {
    rootArabic: 'ص ر ط',
    rootTransliteration: 'S-R-T',
    lemma: 'صِرَاط',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Straight Highway; the clear, unobstructed path of divine truth.',
    frequencyInQuran: 45
  },
  'المستقيم': {
    rootArabic: 'ق و م',
    rootTransliteration: 'Q-W-M',
    lemma: 'مُسْتَقِيم',
    pos: 'Active Participle (اسم فاعل)',
    briefTafsir: 'Straight, upright, without deviation, leading directly to safety.',
    frequencyInQuran: 37
  },
  'صراط': {
    rootArabic: 'ص ر ط',
    rootTransliteration: 'S-R-T',
    lemma: 'صِرَاط',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Path and way of conduct.',
    frequencyInQuran: 45
  },
  'الذين': {
    rootArabic: 'ل ذ ي',
    rootTransliteration: 'L-DH-Y',
    lemma: 'اَلَّذِي',
    pos: 'Relative Pronoun (اسم موصول)',
    briefTafsir: 'Those who; the people or souls who.',
    frequencyInQuran: 1080
  },
  'أنعمت': {
    rootArabic: 'ن ع م',
    rootTransliteration: 'N-`-M',
    lemma: 'أَنْعَمَ',
    pos: 'Verb (فعل ماض)',
    briefTafsir: 'You have bestowed grace, blessings, and spiritual favors upon.',
    frequencyInQuran: 140
  },
  'عليهم': {
    rootArabic: 'ع ل ي',
    rootTransliteration: '`-L-Y',
    lemma: 'عَلَى',
    pos: 'Preposition + Pronoun (جار ومجرور)',
    briefTafsir: 'Upon them; resting on their souls.',
    frequencyInQuran: 580
  },
  'غير': {
    rootArabic: 'غ ي ر',
    rootTransliteration: 'GH-Y-R',
    lemma: 'غَيْر',
    pos: 'Noun of Exception (اسم استثناء)',
    briefTafsir: 'Not; different from; other than.',
    frequencyInQuran: 144
  },
  'المغضوب': {
    rootArabic: 'غ ض ب',
    rootTransliteration: 'GH-D-B',
    lemma: 'مَغْضُوب',
    pos: 'Passive Participle (اسم مفعول)',
    briefTafsir: 'Those who have incurred wrath through willful rejection of truth after knowing it.',
    frequencyInQuran: 24
  },
  'الضالين': {
    rootArabic: 'ض ل ل',
    rootTransliteration: 'D-L-L',
    lemma: 'ضَالّ',
    pos: 'Active Participle (اسم فاعل)',
    briefTafsir: 'Those who went astray out of ignorance, neglect, or following false inclinations.',
    frequencyInQuran: 191
  },
  'قل': {
    rootArabic: 'ق و ل',
    rootTransliteration: 'Q-W-L',
    lemma: 'قَالَ',
    pos: 'Imperative Verb (فعل أمر)',
    briefTafsir: 'Say, proclaim, and communicate definitively.',
    frequencyInQuran: 1722
  },
  'هو': {
    rootArabic: 'ه و',
    rootTransliteration: 'H-W',
    lemma: 'هُوَ',
    pos: 'Pronoun (ضمير غائب)',
    briefTafsir: 'He; the unique, singular Sovereign.',
    frequencyInQuran: 481
  },
  'أحد': {
    rootArabic: 'و ح د',
    rootTransliteration: 'W-H-D',
    lemma: 'أَحَد',
    pos: 'Noun / Attribute (اسم تفضيل/صفة)',
    briefTafsir: 'The Absolute One; unique, indivisible, with none comparable to Him.',
    frequencyInQuran: 85
  },
  'الصمد': {
    rootArabic: 'ص م د',
    rootTransliteration: 'S-M-D',
    lemma: 'صَمَد',
    pos: 'Divine Attribute (صفة مشبهة)',
    briefTafsir: 'The Eternal, Self-Sufficient Refuge upon whom all creation depends while He depends on none.',
    frequencyInQuran: 1
  },
  'يولد': {
    rootArabic: 'و ل د',
    rootTransliteration: 'W-L-D',
    lemma: 'وَلَدَ',
    pos: 'Passive Verb (فعل مبني للمجهول)',
    briefTafsir: 'Was begotten; having an origin or parentage (negated for Allah).',
    frequencyInQuran: 102
  },
  'كفوا': {
    rootArabic: 'ك ف أ',
    rootTransliteration: 'K-F-A',
    lemma: 'كُفُؤ',
    pos: 'Noun (اسم)',
    briefTafsir: 'Equal, equivalent, peer, or co-equal in status or attributes.',
    frequencyInQuran: 1
  },
  'الفلق': {
    rootArabic: 'ف ل ق',
    rootTransliteration: 'F-L-Q',
    lemma: 'فَلَق',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Daybreak; splitting of darkness by morning light; all splitting creation.',
    frequencyInQuran: 2
  },
  'الناس': {
    rootArabic: 'أ ن س',
    rootTransliteration: 'A-N-S',
    lemma: 'إِنْسَان / نَاس',
    pos: 'Noun (اسم جمع)',
    briefTafsir: 'Mankind, humanity, the collective human family.',
    frequencyInQuran: 241
  },
  'الوسواس': {
    rootArabic: 'و س و س',
    rootTransliteration: 'W-S-W-S',
    lemma: 'وَسْوَاس',
    pos: 'Noun (اسم مبالغة)',
    briefTafsir: 'The Whisperer who repeatedly injects insidious doubts and temptations.',
    frequencyInQuran: 5
  },
  'الخناس': {
    rootArabic: 'خ ن س',
    rootTransliteration: 'KH-N-S',
    lemma: 'خَنَّاس',
    pos: 'Active Attribute (صيغة مبالغة)',
    briefTafsir: 'The one who retreats, slinks away, and cowers when Allah is remembered.',
    frequencyInQuran: 1
  },
  'صدور': {
    rootArabic: 'ص د ر',
    rootTransliteration: 'S-D-R',
    lemma: 'صَدْر',
    pos: 'Plural Noun (جمع تكسير)',
    briefTafsir: 'Chests, spiritual hearts, innermost seats of thoughts and emotions.',
    frequencyInQuran: 44
  },
  'الجنة': {
    rootArabic: 'ج ن ن',
    rootTransliteration: 'J-N-N',
    lemma: 'جِنّ / جَنَّة',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Jinn (unseen spiritual beings) or Paradise (lush, concealed gardens).',
    frequencyInQuran: 140
  },
  'الكتاب': {
    rootArabic: 'ك ت ب',
    rootTransliteration: 'K-T-B',
    lemma: 'كِتَاب',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Book, Divine Scripture, or decreed decree written in truth.',
    frequencyInQuran: 261
  },
  'لا': {
    rootArabic: 'ل ا',
    rootTransliteration: 'L-A',
    lemma: 'لَا',
    pos: 'Negative Particle (حرف نفي)',
    briefTafsir: 'No, not, absolute negation of existence or reality.',
    frequencyInQuran: 1726
  },
  'ريب': {
    rootArabic: 'ر ي ب',
    rootTransliteration: 'R-Y-B',
    lemma: 'رَيْب',
    pos: 'Noun (مصدر)',
    briefTafsir: 'Doubt, suspicion, unease, or anxiety of certainty.',
    frequencyInQuran: 36
  },
  'فيه': {
    rootArabic: 'ف ي',
    rootTransliteration: 'F-Y',
    lemma: 'فِي',
    pos: 'Preposition (حرف جر)',
    briefTafsir: 'In it, within its verses and declarations.',
    frequencyInQuran: 1701
  },
  'هدى': {
    rootArabic: 'ه د ي',
    rootTransliteration: 'H-D-Y',
    lemma: 'هُدًى',
    pos: 'Noun / Verbal Noun (مصدر)',
    briefTafsir: 'Guidance, illuminating direction, and spiritual enlightenment.',
    frequencyInQuran: 85
  },
  'للمتقين': {
    rootArabic: 'و ق ي',
    rootTransliteration: 'W-Q-Y',
    lemma: 'مُتَّقِي',
    pos: 'Active Participle (اسم فاعل)',
    briefTafsir: 'Those mindful of God; protecting their souls from harm through reverent obedience.',
    frequencyInQuran: 49
  },
  'يؤمنون': {
    rootArabic: 'أ م ن',
    rootTransliteration: 'A-M-N',
    lemma: 'آمَنَ',
    pos: 'Verb (فعل مضارع)',
    briefTafsir: 'They believe with firm internal conviction, trust, and commitment.',
    frequencyInQuran: 537
  },
  'بالغيب': {
    rootArabic: 'غ ي ب',
    rootTransliteration: 'GH-Y-B',
    lemma: 'غَيْب',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Unseen; realities beyond human physical perception (Allah, Angels, Hereafter).',
    frequencyInQuran: 60
  },
  'يقيمون': {
    rootArabic: 'ق و م',
    rootTransliteration: 'Q-W-M',
    lemma: 'أَقَامَ',
    pos: 'Verb (فعل مضارع)',
    briefTafsir: 'They establish properly, maintain consistently, and perform with devotion.',
    frequencyInQuran: 67
  },
  'الصلاة': {
    rootArabic: 'ص ل و',
    rootTransliteration: 'S-L-W',
    lemma: 'صَلَاة',
    pos: 'Noun (اسم)',
    briefTafsir: 'The Ritual Prayer; profound spiritual connection and supplication to Allah.',
    frequencyInQuran: 83
  },
  'رزقناهم': {
    rootArabic: 'ر ز ق',
    rootTransliteration: 'R-Z-Q',
    lemma: 'رَزَقَ',
    pos: 'Verb (فعل ماض)',
    briefTafsir: 'We provided them with sustenance, knowledge, health, and wealth.',
    frequencyInQuran: 123
  },
  'ينفقون': {
    rootArabic: 'ن ف ق',
    rootTransliteration: 'N-F-Q',
    lemma: 'أَنْفَقَ',
    pos: 'Verb (فعل مضارع)',
    briefTafsir: 'They spend charitably for good causes seeking divine pleasure.',
    frequencyInQuran: 73
  },
  'نور': {
    rootArabic: 'ن و ر',
    rootTransliteration: 'N-W-R',
    lemma: 'نُور',
    pos: 'Noun (اسم)',
    briefTafsir: 'Illuminating Light; divine guidance that clarifies darkness and elevates wisdom.',
    frequencyInQuran: 49
  },
  'سلام': {
    rootArabic: 'س ل م',
    rootTransliteration: 'S-L-M',
    lemma: 'سَلَام',
    pos: 'Noun (مصدر)',
    briefTafsir: 'Peace, tranquility, complete safety, and pristine well-being.',
    frequencyInQuran: 42
  },
  'حكيم': {
    rootArabic: 'ح ك م',
    rootTransliteration: 'H-K-M',
    lemma: 'حَكِيم',
    pos: 'Divine Attribute (فعيل)',
    briefTafsir: 'The All-Wise, whose decrees and actions are governed by perfect wisdom.',
    frequencyInQuran: 97
  },
  'عليم': {
    rootArabic: 'ع ل م',
    rootTransliteration: '`-L-M',
    lemma: 'عَلِيم',
    pos: 'Divine Attribute (فعيل)',
    briefTafsir: 'The All-Knowing; possessing complete awareness of all open and hidden matters.',
    frequencyInQuran: 162
  },
  'قدير': {
    rootArabic: 'ق د ر',
    rootTransliteration: 'Q-D-R',
    lemma: 'قَدِير',
    pos: 'Divine Attribute (فعيل)',
    briefTafsir: 'The All-Capable, holding supreme power and control over every circumstance.',
    frequencyInQuran: 45
  },
  'عزيز': {
    rootArabic: 'ع ز ز',
    rootTransliteration: '`-Z-Z',
    lemma: 'عَزِيز',
    pos: 'Divine Attribute (فعيل)',
    briefTafsir: 'The Almighty, Invincible, and Exalted in dignity.',
    frequencyInQuran: 92
  },
  'غفور': {
    rootArabic: 'غ ف ر',
    rootTransliteration: 'GH-F-R',
    lemma: 'غَفُور',
    pos: 'Divine Attribute (فعول)',
    briefTafsir: 'The Oft-Forgiving, veiling shortcomings and pardoning sins.',
    frequencyInQuran: 91
  },
  'تواب': {
    rootArabic: 'ت و ب',
    rootTransliteration: 'T-W-B',
    lemma: 'تَوَّاب',
    pos: 'Divine Attribute (فعال)',
    briefTafsir: 'The Relenting, who constantly accepts sincere repentance and turns with grace.',
    frequencyInQuran: 11
  },
  'حق': {
    rootArabic: 'ح ق ق',
    rootTransliteration: 'H-Q-Q',
    lemma: 'حَقّ',
    pos: 'Noun / Attribute (مصدر)',
    briefTafsir: 'The Absolute Truth, Reality, Justice, and Obligation that never perishes.',
    frequencyInQuran: 287
  }
};

// Strips Arabic diacritics / tashkeel for robust dictionary lookup
export function cleanArabicText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // remove harakat / tanween / sukoon
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ـ\s]/g, '')
    .trim();
}

// Looks up quick lexical details & root for any Quranic word
export function getQuickWordTafsir(rawArabicWord: string, englishFallback?: string): WordLexicon {
  const cleaned = cleanArabicText(rawArabicWord);
  
  // 1. Direct match
  if (KNOWN_ROOTS_MAP[rawArabicWord]) {
    const val = KNOWN_ROOTS_MAP[rawArabicWord];
    return { ...val, partOfSpeech: val.pos, explanationEn: val.briefTafsir, explanationAr: val.briefTafsir };
  }

  // 2. Cleaned match
  for (const [key, val] of Object.entries(KNOWN_ROOTS_MAP)) {
    if (cleanArabicText(key) === cleaned) {
      return { ...val, partOfSpeech: val.pos, explanationEn: val.briefTafsir, explanationAr: val.briefTafsir };
    }
  }

  // 3. Partial root derivation fallback
  const fallbackRoot = deriveRoughRoot(cleaned);
  const fallbackBrief = englishFallback || 'A blessed word from the Divine revelation carrying profound linguistic and spiritual context.';
  return {
    rootArabic: fallbackRoot.arabic,
    rootTransliteration: fallbackRoot.trans,
    lemma: rawArabicWord,
    pos: 'Quranic Vocabulary (مفردة قرآنية)',
    partOfSpeech: 'Quranic Vocabulary (مفردة قرآنية)',
    briefTafsir: fallbackBrief,
    explanationEn: fallbackBrief,
    explanationAr: fallbackBrief,
  };
}

function deriveRoughRoot(cleaned: string): { arabic: string; trans: string } {
  // Strip common prefixes: ال (al), و (wa), ف (fa), ب (bi), ل (li), ي/ت/ن/أ (prefixes)
  let core = cleaned;
  if (core.startsWith('ال')) core = core.slice(2);
  if (core.startsWith('و') || core.startsWith('ف') || core.startsWith('ب') || core.startsWith('ل')) {
    if (core.length > 3) core = core.slice(1);
  }
  if (core.endsWith('ون') || core.endsWith('ين') || core.endsWith('ات') || core.endsWith('ها') || core.endsWith('هم') || core.endsWith('كم')) {
    if (core.length > 4) core = core.slice(0, -2);
  }

  const letters = core.split('').slice(0, 3);
  if (letters.length >= 3) {
    return {
      arabic: letters.join(' '),
      trans: letters.join('-').toUpperCase()
    };
  }
  return {
    arabic: '—',
    trans: 'N/A'
  };
}
