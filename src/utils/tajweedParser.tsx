import React from 'react';
import { TajweedRuleType, TajweedRuleInfo } from '../types';

export const TAJWEED_RULES_INFO: TajweedRuleInfo[] = [
  {
    id: 'ghunnah',
    name: 'Ghunnah (Nasalization)',
    arabicName: 'غُنَّة (النون والميم المشددتان)',
    colorClass: 'text-emerald-600 dark:text-emerald-300 font-bold bg-emerald-500/20 px-0.5 rounded',
    borderClass: 'border-emerald-500 text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40',
    bgClass: 'bg-emerald-500',
    description: 'Nasal resonance held for 2 vowel counts on Noon or Meem with Shaddah (نّ / مّ).',
    example: 'إِنَّ ٱلَّذِينَ / عَمَّ يَتَسَآءَلُونَ',
    count: '2 counts'
  },
  {
    id: 'qalqalah',
    name: 'Qalqalah (Echoing Resonance)',
    arabicName: 'قَلْقَلَة (ق، ط، ب، ج، د)',
    colorClass: 'text-sky-600 dark:text-sky-300 font-bold bg-sky-500/20 px-0.5 rounded',
    borderClass: 'border-sky-500 text-sky-600 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40',
    bgClass: 'bg-sky-500',
    description: 'Vibrant bouncing echo when reciting Sakin consonants from the set (ق، ط، ب، ج، د).',
    example: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ / ٱلْفَلَقِ / حَبْلٌ',
    count: 'Bounce on Sukoon'
  },
  {
    id: 'iqlab',
    name: 'Iqlab (Conversion to Meem)',
    arabicName: 'إِقْلَاب (قلب النون ميماً عند الباء)',
    colorClass: 'text-indigo-600 dark:text-indigo-300 font-bold bg-indigo-500/20 px-0.5 rounded',
    borderClass: 'border-indigo-500 text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40',
    bgClass: 'bg-indigo-500',
    description: 'Transforming Noon Sakinah or Tanween into a concealed Meem with Ghunnah when followed by Baa (ۢ).',
    example: 'مِنۢ بَعْدِ / أَنۢبِئْهُم / سَمِيعٌۢ بَصِيرٌ',
    count: '2 counts Ghunnah'
  },
  {
    id: 'madd',
    name: 'Madd (Vowel Elongation)',
    arabicName: 'مَدّ (إطالة الصوت ٤ - ٦ حركات)',
    colorClass: 'text-rose-600 dark:text-rose-300 font-bold bg-rose-500/20 px-0.5 rounded',
    borderClass: 'border-rose-500 text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40',
    bgClass: 'bg-rose-500',
    description: 'Elongation of vowel sound for 4 to 6 counts indicated by Maddah wavy sign (ٓ).',
    example: 'جَآءَ / ٱلسَّمَآءِ / وَلَا ٱلضَّآلِّينَ',
    count: '4 - 6 counts'
  },
  {
    id: 'ikhfa',
    name: 'Ikhfa & Idgham (Hiding & Merging)',
    arabicName: 'إِخْفَاء وإِدْغَام',
    colorClass: 'text-amber-600 dark:text-amber-300 font-bold bg-amber-500/20 px-0.5 rounded',
    borderClass: 'border-amber-500 text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40',
    bgClass: 'bg-amber-500',
    description: 'Concealing or smoothly assimilating the sound of Noon Sakinah or Tanween into adjacent letters.',
    example: 'مَن يَقُولُ / مِن قَبْلِ / كِتَٰبٌ مُّبِينٌ',
    count: '2 counts'
  }
];

/**
 * Tokenizes Arabic Quranic text and wraps tajweed-governed letter sequences in stylized spans with tooltips
 */
export function renderTajweedArabic(text: string, isEnabled = true): React.ReactNode {
  if (!isEnabled || !text) {
    return text;
  }

  // Regex patterns for Quranic Uthmani tajweed rules
  // 1. Madd: Maddah wavy sign \u0653, or Alif Maddah \u0622, or letters combined with Maddah
  const maddRegex = /([\u0621-\u064A\u0671\u0670\u06D6-\u06ED]*[\u0653\u0622][\u0621-\u064A\u0671\u0670\u06D6-\u06ED]*)/g;

  // 2. Iqlab: small meem mark \u06E2 or \u06ED
  const iqlabRegex = /([\u0621-\u064A\u0671\u0670\u06D6-\u06ED]*[\u06E2\u06ED][\u0621-\u064A\u0671\u0670\u06D6-\u06ED]*)/g;

  // 3. Ghunnah: Noon or Meem with Shaddah (\u0651)
  const ghunnahRegex = /([\u0646\u0645]\u0651[\u064B-\u0652\u0670]*|[\u0646\u0645][\u064B-\u0650\u0652\u0670]*\u0651[\u064B-\u0652\u0670]*)/g;

  // 4. Qalqalah: Letters (ق ط ب ج د) followed by Sukoon (\u0652 or \u06E1)
  const qalqalahRegex = /([\u0642\u0637\u0628\u062C\u062F][\u0652\u06E1])/g;

  // We can segment words or phrases
  const words = text.split(' ');

  return (
    <>
      {words.map((word, wordIdx) => {
        // Parse segments inside the word
        const elements: React.ReactNode[] = [];
        let cursor = 0;

        // Comprehensive rule matcher for a word
        // Find all matches of rules
        interface MatchItem {
          start: number;
          end: number;
          text: string;
          rule: TajweedRuleType;
          title: string;
        }

        const matches: MatchItem[] = [];

        // Check Madd
        let m: RegExpExecArray | null;
        const reMadd = new RegExp(/[\u0621-\u064A\u0671\u0670\u064B-\u065F]*[\u0653\u0622][\u0621-\u064A\u0671\u0670\u064B-\u065F]*/g);
        while ((m = reMadd.exec(word)) !== null) {
          if (m[0]) {
            matches.push({
              start: m.index,
              end: m.index + m[0].length,
              text: m[0],
              rule: 'madd',
              title: 'Madd (Elongation 4-6 counts)'
            });
          }
        }

        // Check Iqlab
        const reIqlab = new RegExp(/[\u0621-\u064A\u0671\u0670\u064B-\u065F]*[\u06E2\u06ED][\u0621-\u064A\u0671\u0670\u064B-\u065F]*/g);
        while ((m = reIqlab.exec(word)) !== null) {
          if (m[0]) {
            matches.push({
              start: m.index,
              end: m.index + m[0].length,
              text: m[0],
              rule: 'iqlab',
              title: 'Iqlab (Turn into Meem with Ghunnah)'
            });
          }
        }

        // Check Ghunnah (Noon/Meem with Shaddah)
        const reGhunnah = new RegExp(/(?:[\u0646\u0645]\u0651[\u064B-\u0652\u0670]*|[\u0646\u0645][\u064B-\u0650\u0652\u0670]*\u0651[\u064B-\u0652\u0670]*)/g);
        while ((m = reGhunnah.exec(word)) !== null) {
          if (m[0]) {
            matches.push({
              start: m.index,
              end: m.index + m[0].length,
              text: m[0],
              rule: 'ghunnah',
              title: 'Ghunnah (2-count nasal resonance on نّ/مّ)'
            });
          }
        }

        // Check Qalqalah: (ق ط ب ج د with sukoon)
        const reQalqalah = new RegExp(/(?:[\u0642\u0637\u0628\u062C\u062F][\u0652\u06E1])/g);
        while ((m = reQalqalah.exec(word)) !== null) {
          if (m[0]) {
            matches.push({
              start: m.index,
              end: m.index + m[0].length,
              text: m[0],
              rule: 'qalqalah',
              title: 'Qalqalah (Echoing bounce on consonant)'
            });
          }
        }

        // Sort matches by start position
        matches.sort((a, b) => a.start - b.start);

        // Filter overlapping matches
        const filteredMatches: MatchItem[] = [];
        let lastEnd = 0;
        for (const match of matches) {
          if (match.start >= lastEnd) {
            filteredMatches.push(match);
            lastEnd = match.end;
          }
        }

        if (filteredMatches.length === 0) {
          elements.push(word);
        } else {
          cursor = 0;
          filteredMatches.forEach((match, idx) => {
            if (match.start > cursor) {
              elements.push(word.substring(cursor, match.start));
            }

            const ruleInfo = TAJWEED_RULES_INFO.find((r) => r.id === match.rule);
            const colorClass = ruleInfo ? ruleInfo.colorClass : 'text-emerald-600 dark:text-emerald-400 font-bold';

            elements.push(
              <span
                key={`${wordIdx}-${idx}`}
                className={`inline-block transition-colors duration-200 ${colorClass}`}
                title={match.title}
              >
                {match.text}
              </span>
            );

            cursor = match.end;
          });

          if (cursor < word.length) {
            elements.push(word.substring(cursor));
          }
        }

        return (
          <span key={wordIdx} className="inline-block mx-[0.18em]">
            {elements}
          </span>
        );
      })}
    </>
  );
}

export interface TajweedOccurrence {
  ruleId: string;
  ruleName: string;
  arabicName: string;
  surahNumber: number;
  ayahNumber: number;
  word: string;
  matchedSegment: string;
  fullAyahArabic: string;
}

/**
 * Scans an array of verses for all Tajweed rules and returns detailed occurrences
 */
export function scanAyahTajweedOccurrences(
  ayahs: Array<{ numberInSurah: number; text: string }>,
  surahNumber: number
): Record<string, TajweedOccurrence[]> {
  const result: Record<string, TajweedOccurrence[]> = {
    ghunnah: [],
    qalqalah: [],
    iqlab: [],
    madd: []
  };

  const reMadd = /([\u0621-\u064A\u0671\u0670\u064B-\u065F]*[\u0653\u0622][\u0621-\u064A\u0671\u0670\u064B-\u065F]*)/g;
  const reIqlab = /([\u0621-\u064A\u0671\u0670\u064B-\u065F]*[\u06E2\u06ED][\u0621-\u064A\u0671\u0670\u064B-\u065F]*)/g;
  const reGhunnah = /(?:[\u0646\u0645]\u0651[\u064B-\u0652\u0670]*|[\u0646\u0645][\u064B-\u0650\u0652\u0670]*\u0651[\u064B-\u0652\u0670]*)/g;
  const reQalqalah = /(?:[\u0642\u0637\u0628\u062C\u062F][\u0652\u06E1])/g;

  ayahs.forEach((ayah) => {
    const words = ayah.text.split(' ');
    words.forEach((word) => {
      // Ghunnah
      let mG: RegExpExecArray | null;
      const reG = new RegExp(reGhunnah);
      while ((mG = reG.exec(word)) !== null) {
        result.ghunnah.push({
          ruleId: 'ghunnah',
          ruleName: 'Ghunnah (Nasalization)',
          arabicName: 'غُنَّة',
          surahNumber,
          ayahNumber: ayah.numberInSurah,
          word,
          matchedSegment: mG[0],
          fullAyahArabic: ayah.text
        });
      }

      // Qalqalah
      let mQ: RegExpExecArray | null;
      const reQ = new RegExp(reQalqalah);
      while ((mQ = reQ.exec(word)) !== null) {
        result.qalqalah.push({
          ruleId: 'qalqalah',
          ruleName: 'Qalqalah (Echoing Resonance)',
          arabicName: 'قَلْقَلَة',
          surahNumber,
          ayahNumber: ayah.numberInSurah,
          word,
          matchedSegment: mQ[0],
          fullAyahArabic: ayah.text
        });
      }

      // Iqlab
      let mI: RegExpExecArray | null;
      const reI = new RegExp(reIqlab);
      while ((mI = reI.exec(word)) !== null) {
        result.iqlab.push({
          ruleId: 'iqlab',
          ruleName: 'Iqlab (Conversion to Meem)',
          arabicName: 'إِقْلَاب',
          surahNumber,
          ayahNumber: ayah.numberInSurah,
          word,
          matchedSegment: mI[0],
          fullAyahArabic: ayah.text
        });
      }

      // Madd
      let mM: RegExpExecArray | null;
      const reM = new RegExp(reMadd);
      while ((mM = reM.exec(word)) !== null) {
        result.madd.push({
          ruleId: 'madd',
          ruleName: 'Madd (Vowel Elongation 4-6 counts)',
          arabicName: 'مَدّ',
          surahNumber,
          ayahNumber: ayah.numberInSurah,
          word,
          matchedSegment: mM[0],
          fullAyahArabic: ayah.text
        });
      }
    });
  });

  return result;
}

