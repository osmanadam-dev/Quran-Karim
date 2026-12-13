import { JuzMetadataItem, KhatamDayMilestone, KhatamPacePreset, KhatamPlan } from '../types';
import { SURAH_LIST } from './quranMetadata';

export const TOTAL_QURAN_AYAHS = 6236;
export const TOTAL_QURAN_PAGES = 604;
export const TOTAL_QURAN_JUZ = 30;

export const JUZ_LIST: JuzMetadataItem[] = [
  { juzNumber: 1, arabicName: "الم", englishName: "Alif Lam Meem", startSurahNumber: 1, startSurahName: "Al-Fatihah", startAyahNumber: 1, endSurahNumber: 2, endSurahName: "Al-Baqarah", endAyahNumber: 141, totalAyahs: 148, startPage: 1, endPage: 21, totalPages: 21 },
  { juzNumber: 2, arabicName: "سيقول", englishName: "Sayaqool", startSurahNumber: 2, startSurahName: "Al-Baqarah", startAyahNumber: 142, endSurahNumber: 2, endSurahName: "Al-Baqarah", endAyahNumber: 252, totalAyahs: 111, startPage: 22, endPage: 41, totalPages: 20 },
  { juzNumber: 3, arabicName: "تلك الرسل", englishName: "Tilkal Rusul", startSurahNumber: 2, startSurahName: "Al-Baqarah", startAyahNumber: 253, endSurahNumber: 3, endSurahName: "Ali 'Imran", endAyahNumber: 92, totalAyahs: 126, startPage: 42, endPage: 61, totalPages: 20 },
  { juzNumber: 4, arabicName: "لن تنالوا", englishName: "Lan Tanaaloo", startSurahNumber: 3, startSurahName: "Ali 'Imran", startAyahNumber: 93, endSurahNumber: 4, endSurahName: "An-Nisa", endAyahNumber: 23, totalAyahs: 131, startPage: 62, endPage: 81, totalPages: 20 },
  { juzNumber: 5, arabicName: "والمحصنات", englishName: "Wal Muhsanat", startSurahNumber: 4, startSurahName: "An-Nisa", startAyahNumber: 24, endSurahNumber: 4, endSurahName: "An-Nisa", endAyahNumber: 147, totalAyahs: 124, startPage: 82, endPage: 101, totalPages: 20 },
  { juzNumber: 6, arabicName: "لا يحب الله", englishName: "La Yuhibbullah", startSurahNumber: 4, startSurahName: "An-Nisa", startAyahNumber: 148, endSurahNumber: 5, endSurahName: "Al-Ma'idah", endAyahNumber: 81, totalAyahs: 110, startPage: 102, endPage: 121, totalPages: 20 },
  { juzNumber: 7, arabicName: "وإذا سمعوا", englishName: "Wa Iza Sami'oo", startSurahNumber: 5, startSurahName: "Al-Ma'idah", startAyahNumber: 82, endSurahNumber: 6, endSurahName: "Al-An'am", endAyahNumber: 110, totalAyahs: 149, startPage: 122, endPage: 141, totalPages: 20 },
  { juzNumber: 8, arabicName: "ولو أننا", englishName: "Wa Law Annana", startSurahNumber: 6, startSurahName: "Al-An'am", startAyahNumber: 111, endSurahNumber: 7, endSurahName: "Al-A'raf", endAyahNumber: 87, totalAyahs: 142, startPage: 142, endPage: 161, totalPages: 20 },
  { juzNumber: 9, arabicName: "قال الملأ", englishName: "Qalal Malao", startSurahNumber: 7, startSurahName: "Al-A'raf", startAyahNumber: 88, endSurahNumber: 8, endSurahName: "Al-Anfal", endAyahNumber: 40, totalAyahs: 159, startPage: 162, endPage: 181, totalPages: 20 },
  { juzNumber: 10, arabicName: "واعلموا", englishName: "Wa'lamoo", startSurahNumber: 8, startSurahName: "Al-Anfal", startAyahNumber: 41, endSurahNumber: 9, endSurahName: "At-Tawbah", endAyahNumber: 92, totalAyahs: 127, startPage: 182, endPage: 201, totalPages: 20 },
  { juzNumber: 11, arabicName: "يعتذرون", englishName: "Ya'taziroona", startSurahNumber: 9, startSurahName: "At-Tawbah", startAyahNumber: 93, endSurahNumber: 11, endSurahName: "Hud", endAyahNumber: 5, totalAyahs: 151, startPage: 202, endPage: 221, totalPages: 20 },
  { juzNumber: 12, arabicName: "وما من دابة", englishName: "Wa Mamin Da'abbah", startSurahNumber: 11, startSurahName: "Hud", startAyahNumber: 6, endSurahNumber: 12, endSurahName: "Yusuf", endAyahNumber: 52, totalAyahs: 170, startPage: 222, endPage: 241, totalPages: 20 },
  { juzNumber: 13, arabicName: "وما أبرئ", englishName: "Wa Ma Obarri'o", startSurahNumber: 12, startSurahName: "Yusuf", startAyahNumber: 53, endSurahNumber: 14, endSurahName: "Ibrahim", endAyahNumber: 52, totalAyahs: 154, startPage: 242, endPage: 261, totalPages: 20 },
  { juzNumber: 14, arabicName: "ربما", englishName: "Rubama", startSurahNumber: 15, startSurahName: "Al-Hijr", startAyahNumber: 1, endSurahNumber: 16, endSurahName: "An-Nahl", endAyahNumber: 128, totalAyahs: 227, startPage: 262, endPage: 281, totalPages: 20 },
  { juzNumber: 15, arabicName: "سبحان الذي", englishName: "Subhanal Lazi", startSurahNumber: 17, startSurahName: "Al-Isra", startAyahNumber: 1, endSurahNumber: 18, endSurahName: "Al-Kahf", endAyahNumber: 74, totalAyahs: 185, startPage: 282, endPage: 301, totalPages: 20 },
  { juzNumber: 16, arabicName: "قال ألم", englishName: "Qala Alam", startSurahNumber: 18, startSurahName: "Al-Kahf", startAyahNumber: 75, endSurahNumber: 20, endSurahName: "Ta-Ha", endAyahNumber: 135, totalAyahs: 269, startPage: 302, endPage: 321, totalPages: 20 },
  { juzNumber: 17, arabicName: "اقترب للناس", englishName: "Iqtaraba Lin Nasi", startSurahNumber: 21, startSurahName: "Al-Anbiya", startAyahNumber: 1, endSurahNumber: 22, endSurahName: "Al-Hajj", endAyahNumber: 78, totalAyahs: 190, startPage: 322, endPage: 341, totalPages: 20 },
  { juzNumber: 18, arabicName: "قد أفلح", englishName: "Qad Aflaha", startSurahNumber: 23, startSurahName: "Al-Mu'minun", startAyahNumber: 1, endSurahNumber: 25, endSurahName: "Al-Furqan", endAyahNumber: 20, totalAyahs: 202, startPage: 342, endPage: 361, totalPages: 20 },
  { juzNumber: 19, arabicName: "وقال الذين", englishName: "Wa Qalal Lazina", startSurahNumber: 25, startSurahName: "Al-Furqan", startAyahNumber: 21, endSurahNumber: 27, endSurahName: "An-Naml", endAyahNumber: 55, totalAyahs: 339, startPage: 362, endPage: 381, totalPages: 20 },
  { juzNumber: 20, arabicName: "أمن خلق", englishName: "Amman Khalaqa", startSurahNumber: 27, startSurahName: "An-Naml", startAyahNumber: 56, endSurahNumber: 29, endSurahName: "Al-'Ankabut", endAyahNumber: 45, totalAyahs: 171, startPage: 382, endPage: 401, totalPages: 20 },
  { juzNumber: 21, arabicName: "اتل ما أوحي", englishName: "Utlu Ma Oohiya", startSurahNumber: 29, startSurahName: "Al-'Ankabut", startAyahNumber: 46, endSurahNumber: 33, endSurahName: "Al-Ahzab", endAyahNumber: 30, totalAyahs: 178, startPage: 402, endPage: 421, totalPages: 20 },
  { juzNumber: 22, arabicName: "ومن يقنت", englishName: "Wa Man Yaqnut", startSurahNumber: 33, startSurahName: "Al-Ahzab", startAyahNumber: 31, endSurahNumber: 36, endSurahName: "Ya-Sin", endAyahNumber: 27, totalAyahs: 169, startPage: 422, endPage: 441, totalPages: 20 },
  { juzNumber: 23, arabicName: "وما لي", englishName: "Wa Maliya", startSurahNumber: 36, startSurahName: "Ya-Sin", startAyahNumber: 28, endSurahNumber: 39, endSurahName: "Az-Zumar", endAyahNumber: 31, totalAyahs: 357, startPage: 442, endPage: 461, totalPages: 20 },
  { juzNumber: 24, arabicName: "فمن أظلم", englishName: "Faman Azlamu", startSurahNumber: 39, startSurahName: "Az-Zumar", startAyahNumber: 32, endSurahNumber: 41, endSurahName: "Fussilat", endAyahNumber: 46, totalAyahs: 175, startPage: 462, endPage: 481, totalPages: 20 },
  { juzNumber: 25, arabicName: "إليه يرد", englishName: "Ilayhi Yuraddu", startSurahNumber: 41, startSurahName: "Fussilat", startAyahNumber: 47, endSurahNumber: 45, endSurahName: "Al-Jathiyah", endAyahNumber: 37, totalAyahs: 246, startPage: 482, endPage: 501, totalPages: 20 },
  { juzNumber: 26, arabicName: "حم", englishName: "Ha'a Meem", startSurahNumber: 46, startSurahName: "Al-Ahqaf", startAyahNumber: 1, endSurahNumber: 51, endSurahName: "Adh-Dhariyat", endAyahNumber: 30, totalAyahs: 195, startPage: 502, endPage: 521, totalPages: 20 },
  { juzNumber: 27, arabicName: "قال فما خطبكم", englishName: "Qala Fama Khatbukum", startSurahNumber: 51, startSurahName: "Adh-Dhariyat", startAyahNumber: 31, endSurahNumber: 57, endSurahName: "Al-Hadid", endAyahNumber: 29, totalAyahs: 399, startPage: 522, endPage: 541, totalPages: 20 },
  { juzNumber: 28, arabicName: "قد سمع الله", englishName: "Qad Sami'a Allah", startSurahNumber: 58, startSurahName: "Al-Mujadila", startAyahNumber: 1, endSurahNumber: 66, endSurahName: "At-Tahrim", endAyahNumber: 12, totalAyahs: 137, startPage: 542, endPage: 561, totalPages: 20 },
  { juzNumber: 29, arabicName: "تبارك الذي", englishName: "Tabarakal Lazi", startSurahNumber: 67, startSurahName: "Al-Mulk", startAyahNumber: 1, endSurahNumber: 77, endSurahName: "Al-Mursalat", endAyahNumber: 50, totalAyahs: 431, startPage: 562, endPage: 581, totalPages: 20 },
  { juzNumber: 30, arabicName: "عم يتساءلون", englishName: "Amma Yatasa'aloon", startSurahNumber: 78, startSurahName: "An-Naba", startAyahNumber: 1, endSurahNumber: 114, endSurahName: "An-Nas", endAyahNumber: 6, totalAyahs: 564, startPage: 582, endPage: 604, totalPages: 23 }
];

export interface PresetPaceInfo {
  id: KhatamPacePreset;
  days: number;
  label: string;
  labelArabic: string;
  tag: string;
  tagArabic: string;
  dailyJuz: number | string;
  dailyPages: number;
  dailyAyahs: number;
  pagesPerPrayer: number;
  description: string;
  descriptionArabic: string;
  intensity: 'gentle' | 'moderate' | 'steady' | 'intensive';
}

export const KHATAM_PRESETS: PresetPaceInfo[] = [
  {
    id: '30-days',
    days: 30,
    label: '30 Days (1 Month / Ramadan)',
    labelArabic: '٣٠ يوماً (شهر كامل / وتيرة رمضان)',
    tag: 'Most Popular',
    tagArabic: 'الأكثر اختياراً',
    dailyJuz: '1 Juz / day',
    dailyPages: 20,
    dailyAyahs: 208,
    pagesPerPrayer: 4,
    description: '1 full Juz daily. Read 4 pages (~2 leaves) after each of the 5 prayers.',
    descriptionArabic: 'جزء كامل يومياً (٤ صفحات بعد كل صلاة مفروضة)',
    intensity: 'steady'
  },
  {
    id: '15-days',
    days: 15,
    label: '15 Days (Bi-weekly)',
    labelArabic: '١٥ يوماً (نصف شهر)',
    tag: 'Fast Pace',
    tagArabic: 'وتيرة سريعة',
    dailyJuz: '2 Juz / day',
    dailyPages: 40,
    dailyAyahs: 416,
    pagesPerPrayer: 8,
    description: '2 Juz daily. Ideal for holidays, retreats, or intensive revision.',
    descriptionArabic: 'جزآن يومياً (٨ صفحات بعد كل صلاة مفروضة)',
    intensity: 'intensive'
  },
  {
    id: '10-days',
    days: 10,
    label: '10 Days (Last 10 Nights)',
    labelArabic: '١٠ أيام (العشر الأواخر)',
    tag: 'Intensive',
    tagArabic: 'مكثف جداً',
    dailyJuz: '3 Juz / day',
    dailyPages: 60,
    dailyAyahs: 624,
    pagesPerPrayer: 12,
    description: '3 Juz daily. Perfect for Laylat al-Qadr and blessed seasons.',
    descriptionArabic: '٣ أجزاء يومياً (١٢ صفحة بعد كل صلاة)',
    intensity: 'intensive'
  },
  {
    id: '60-days',
    days: 60,
    label: '60 Days (2 Months)',
    labelArabic: '٦٠ يوماً (شهران)',
    tag: 'Balanced',
    tagArabic: 'متوازن ومريح',
    dailyJuz: '1/2 Juz / day',
    dailyPages: 10,
    dailyAyahs: 104,
    pagesPerPrayer: 2,
    description: 'Half a Juz (1 Hizb) daily. Read just 2 pages after each prayer.',
    descriptionArabic: 'نصف جزء (حزب كامل) يومياً (صفحتان بعد كل صلاة)',
    intensity: 'steady'
  },
  {
    id: '90-days',
    days: 90,
    label: '90 Days (3 Months / Seasonal)',
    labelArabic: '٩٠ يوماً (٣ أشهر / ربع سنوي)',
    tag: 'Reflective',
    tagArabic: 'تأمل وتدبر',
    dailyJuz: '1/3 Juz / day',
    dailyPages: 7,
    dailyAyahs: 69,
    pagesPerPrayer: 1.4,
    description: 'One third of a Juz daily with generous time for Tafsir and reflection.',
    descriptionArabic: 'ثلث جزء يومياً مع وقت واسع للتدبر والتفسير',
    intensity: 'moderate'
  },
  {
    id: '120-days',
    days: 120,
    label: '120 Days (4 Months)',
    labelArabic: '١٢٠ يوماً (٤ أشهر)',
    tag: 'Consistent',
    tagArabic: 'استمرارية هادئة',
    dailyJuz: '1/4 Juz / day',
    dailyPages: 5,
    dailyAyahs: 52,
    pagesPerPrayer: 1,
    description: '1 Quarter of a Juz (1 Rub) daily. Read exactly 1 page after each prayer.',
    descriptionArabic: 'ربع جزء (صفحة واحدة بعد كل صلاة)',
    intensity: 'gentle'
  },
  {
    id: '180-days',
    days: 180,
    label: '180 Days (6 Months / Half Year)',
    labelArabic: '١٨٠ يوماً (٦ أشهر / نصف سنة)',
    tag: 'Gentle Habit',
    tagArabic: 'عادة يومية يسيرة',
    dailyJuz: '1/6 Juz / day',
    dailyPages: 3.3,
    dailyAyahs: 35,
    pagesPerPrayer: 0.7,
    description: 'Around 3 pages daily (~35 verses). Sustainable alongside work and school.',
    descriptionArabic: 'حوالي ٣ صفحات يومياً (٣٥ آية)',
    intensity: 'gentle'
  },
  {
    id: '365-days',
    days: 365,
    label: '365 Days (1 Year Routine)',
    labelArabic: '٣٦٥ يوماً (سنة كاملة)',
    tag: 'Yearly Habit',
    tagArabic: 'ورد يومي سنوي',
    dailyJuz: '1/12 Juz / day',
    dailyPages: 1.6,
    dailyAyahs: 17,
    pagesPerPrayer: 0.3,
    description: 'Less than 2 pages daily (~17 verses). Ideal for beginners and deep study.',
    descriptionArabic: 'أقل من صفحتين يومياً (~١٧ آية) مناسب للبدايات والتدبر العميق',
    intensity: 'gentle'
  }
];

// Calculation helper: Given a target day count, generate the complete day-by-day milestone schedule
export function generateKhatamMilestones(
  totalDays: number,
  startDateStr: string
): KhatamDayMilestone[] {
  const milestones: KhatamDayMilestone[] = [];
  const days = Math.max(1, Math.min(730, totalDays));
  const startDate = new Date(startDateStr + 'T00:00:00');

  // We have 6236 total ayahs. Let's map global ayahs to surah and ayah numbers
  // Precompute cumulative verse count table for all 114 surahs
  const surahAccum: { surahNum: number; name: string; startGlobal: number; endGlobal: number; ayahs: number }[] = [];
  let currentAccum = 0;
  for (const s of SURAH_LIST) {
    surahAccum.push({
      surahNum: s.number,
      name: s.englishName,
      startGlobal: currentAccum + 1,
      endGlobal: currentAccum + s.numberOfAyahs,
      ayahs: s.numberOfAyahs
    });
    currentAccum += s.numberOfAyahs;
  }

  function getSurahAyahFromGlobal(globalAyah: number): { surahNum: number; ayahNum: number; surahName: string } {
    const clamped = Math.max(1, Math.min(TOTAL_QURAN_AYAHS, globalAyah));
    for (const item of surahAccum) {
      if (clamped >= item.startGlobal && clamped <= item.endGlobal) {
        return {
          surahNum: item.surahNum,
          ayahNum: clamped - item.startGlobal + 1,
          surahName: item.name
        };
      }
    }
    return { surahNum: 114, ayahNum: 6, surahName: "An-Nas" };
  }

  function getJuzFromGlobal(globalAyah: number): number {
    let accum = 0;
    for (const j of JUZ_LIST) {
      accum += j.totalAyahs;
      if (globalAyah <= accum) {
        return j.juzNumber;
      }
    }
    return 30;
  }

  const ayahsPerDay = TOTAL_QURAN_AYAHS / days;

  for (let i = 0; i < days; i++) {
    const dayNum = i + 1;
    const currentDayDate = new Date(startDate);
    currentDayDate.setDate(startDate.getDate() + i);
    const dateStr = currentDayDate.toISOString().split('T')[0];

    const startGlobal = Math.floor(i * ayahsPerDay) + 1;
    const endGlobal = i === days - 1 ? TOTAL_QURAN_AYAHS : Math.floor((i + 1) * ayahsPerDay);
    const versesInDay = Math.max(1, endGlobal - startGlobal + 1);

    const startLoc = getSurahAyahFromGlobal(startGlobal);
    const endLoc = getSurahAyahFromGlobal(endGlobal);

    const startJuz = getJuzFromGlobal(startGlobal);
    const endJuz = getJuzFromGlobal(endGlobal);

    const pagesEst = Math.max(1, Math.round((versesInDay / TOTAL_QURAN_AYAHS) * TOTAL_QURAN_PAGES * 10) / 10);

    milestones.push({
      dayNumber: dayNum,
      dateStr,
      startSurah: startLoc.surahNum,
      startAyah: startLoc.ayahNum,
      endSurah: endLoc.surahNum,
      endAyah: endLoc.ayahNum,
      startSurahName: startLoc.surahName,
      endSurahName: endLoc.surahName,
      juzStart: startJuz,
      juzEnd: endJuz,
      estimatedPages: pagesEst,
      versesCount: versesInDay,
      isCompleted: false
    });
  }

  return milestones;
}

// Convert completed Juz list or completed Ayahs to percentage
export function calculateKhatamProgress(completedAyahs: number): number {
  return Math.min(100, Math.round((completedAyahs / TOTAL_QURAN_AYAHS) * 1000) / 10);
}

// Calculate days difference
export function getDaysDiff(date1Str: string, date2Str: string): number {
  const d1 = new Date(date1Str + 'T00:00:00');
  const d2 = new Date(date2Str + 'T00:00:00');
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

// Format local date
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Add days to date
export function addDaysToDate(dateStr: string, daysToAdd: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + daysToAdd);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Authentic Khatam Al-Quran Supplication
export const KHATAM_DUA = {
  titleArabic: "دعاء ختم القرآن الكريم المبارك",
  titleEnglish: "Supplication of Completing the Holy Quran",
  arabic: `اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً،\n\nاللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ، وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.\n\nاللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ.\n\nاللَّهُمَّ اجْعَلْ خَيْرَ عُمْرِي آخِرَهُ وَخَيْرَ عَمَلِي خَوَاتِمَهُ وَخَيْرَ أَيَّامِي يَوْمَ أَلْقَاكَ فِيهِ.`,
  transliteration: `Allahumma irhamni bil-Qur'an, waj'alhu li imaman wa nooran wa hudan wa rahmah.

Allahumma zakkirni minhu ma naseetu, wa 'allimni minhu ma jahiltu, warzuqni tilawatahu aana'al-layli wa atraafan-nahar, waj'alhu li hujjatan ya Rabbal 'Alameen.

Allahumma aslih li deeni allathee huwa 'ismatu amri, wa aslih li dunya-ya allatee feeha ma'ashi, wa aslih li aakhiratee allatee feeha ma'adi, waj'alil-hayata ziyadatan li fee kulli khayr, waj'alil-mawta rahatan li min kulli sharr.

Allahumma ij'al khayra 'umree aakhirahu, wa khayra 'amalee khawatimahu, wa khayra ayyamee yawma alqaka feeh.`,
  translation: `O Allah! Have mercy upon me through the Quran, and make it for me a guide, a light, a guidance, and a mercy.

O Allah! Remind me of what I have forgotten of it, and teach me of it what I do not know, and grant me its recitation during the watches of the night and the edges of the day, and make it a proof for me, O Lord of the Worlds!

O Allah! Rectify for me my religion which is the safeguard of my affairs, rectify for me my worldly life wherein is my sustenance, rectify for me my Hereafter wherein is my final return, make life an increase for me in every good, and make death a relief for me from every evil.

O Allah! Make the best of my life its end, the best of my deeds its conclusions, and the best of my days the Day I meet You.`
};
