export interface QuranScriptPreset {
  id: string;
  name: string;
  arabicName: string;
  tradition: string;
  arabicTradition: string;
  fontClass: string;
  sampleAyah: string;
  badge: string;
  description: string;
  iconTag: string;
}

export const QURAN_SCRIPT_PRESETS: QuranScriptPreset[] = [
  {
    id: 'uthmani',
    name: 'Uthmani (Medina / Hafs)',
    arabicName: 'مصحف المدينة (الرسم العثماني)',
    tradition: 'Hafs ‘an ‘Asim (Global Standard)',
    arabicTradition: 'رواية حفص عن عاصم - مجمع الملك فهد',
    fontClass: 'font-uthmani',
    sampleAyah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    badge: 'Standard',
    description: 'The standard Medina Mushaf calligraphy with complete Uthmani orthography and diacritical marks.',
    iconTag: '📜'
  },
  {
    id: 'indopak',
    name: 'Indo-Pak (Nastaliq / Subcontinent)',
    arabicName: 'الرسم الباكستاني / الهندي (نستعليق)',
    tradition: 'South Asian Subcontinent (13/15/16 Lines)',
    arabicTradition: 'شبه القارة الهندية والباكستانية',
    fontClass: 'font-indopak',
    sampleAyah: 'بِسۡمِ اللّٰهِ الرَّحۡمٰنِ الرَّحِیۡمِ',
    badge: 'Subcontinent',
    description: 'Distinctive Nastaliq calligraphic style cherished across India, Pakistan, and Bangladesh with bold harakat.',
    iconTag: '🕌'
  },
  {
    id: 'warsh',
    name: 'Warsh / Maghribi (North Africa)',
    arabicName: 'رواية ورش عن نافع (الخط المغربي)',
    tradition: 'Warsh ‘an Nafi‘ (Maghreb & West Africa)',
    arabicTradition: 'شمال وغرب أفريقيا والبلدان المغاربية',
    fontClass: 'font-warsh',
    sampleAyah: 'بِسۡمِ اللَّهِ الرَّحۡمَٰنِ الرَّحِيمِ',
    badge: 'Maghribi',
    description: 'Traditional North and West African recitation style with authentic dotting and recitation characteristics.',
    iconTag: '🌍'
  },
  {
    id: 'naskh',
    name: 'Classical Clear Naskh',
    arabicName: 'خط النسخ الواضح الشريف',
    tradition: 'Classical Scholarly Naskh Typography',
    arabicTradition: 'خط النسخ الميسر والمقروء',
    fontClass: 'font-naskh',
    sampleAyah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    badge: 'Naskh',
    description: 'Ultra-legible, balanced classical Naskh optimized for long continuous reading sessions.',
    iconTag: '🖋️'
  },
  {
    id: 'digital',
    name: 'Modern Digital Clean',
    arabicName: 'الخط الرقمي المعاصر',
    tradition: 'High-DPI Screen Geometric Typography',
    arabicTradition: 'تصميم شاشات عالي الدقة والوضوح',
    fontClass: 'font-digital',
    sampleAyah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    badge: 'Digital',
    description: 'Clean modern sans-serif Arabic typography engineered for maximum screen clarity.',
    iconTag: '💻'
  }
];

export function getScriptFontClass(scriptId: string): string {
  switch (scriptId) {
    case 'indopak':
      return 'font-indopak';
    case 'warsh':
      return 'font-warsh';
    case 'naskh':
    case 'scheherazade':
      return 'font-naskh';
    case 'digital':
      return 'font-digital';
    case 'uthmani':
    case 'amiri':
    default:
      return 'font-uthmani';
  }
}
