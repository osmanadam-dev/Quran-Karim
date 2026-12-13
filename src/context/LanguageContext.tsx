import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';

export interface Translations {
  // Navigation
  appTitle: string;
  appSubtitle: string;
  tabReader: string;
  tabAsk: string;
  tabThemes: string;
  tabDuas: string;
  tabQuiz: string;
  tabBookmarks: string;
  tabKhatam: string;
  tabJournal: string;
  tabAnalytics: string;

  // Streak & Goals
  dailyGoal: string;
  dayStreak: string;
  day: string;
  days: string;
  ayahs: string;
  ayah: string;
  minutes: string;
  minutesShort: string;
  goalType: string;
  goalTypeVerses: string;
  goalTypeMinutes: string;
  targetVerses: string;
  targetMinutes: string;
  timeSpentToday: string;
  goalCompleted: string;
  goalRemaining: string;
  minuteGoalRemaining: string;
  adjustTarget: string;
  presetTarget: string;
  customTarget: string;
  consistencyStats: string;
  todaysProgress: string;
  reachedPercent: string;
  fineTune: string;
  close: string;
  fullStats: string;
  activeReadingTime: string;

  // Tajweed
  tajweedRules: string;
  tajweedRulesDesc: string;
  tajweedLegend: string;
  tajweedToggle: string;
  ghunnah: string;
  qalqalah: string;
  iqlab: string;
  madd: string;
  ikhfa: string;
  ghunnahDesc: string;
  qalqalahDesc: string;
  iqlabDesc: string;
  maddDesc: string;
  ikhfaDesc: string;

  // Reader Controls
  surah: string;
  meccan: string;
  medinan: string;
  revelation: string;
  juz: string;
  page: string;
  selectSurah: string;
  searchSurahPlaceholder: string;
  wordByWord: string;
  wordByWordTooltip: string;
  tadabburAI: string;
  morphologyAI: string;
  bookmarkVerse: string;
  copyVerse: string;
  copied: string;
  playVerse: string;
  listenAyah: string;
  prevSurah: string;
  nextSurah: string;
  overview: string;
  hideOverview: string;
  showOverview: string;
  quickJump: string;
  noVersesFound: string;
  bismillah: string;
  continueReading: string;
  continueReadingSubtitle: string;
  resumeVerse: string;
  jumpToVerse: string;
  lastRead: string;
  recentVerses: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
  clearHistory: string;
  noRecentVerses: string;
  hideContinueReading: string;
  showContinueReading: string;

  // Audio Player
  reciter: string;
  playing: string;
  paused: string;
  repeatOne: string;
  repeatOff: string;
  autoPlayNext: string;
  speed: string;

  // Modals & Tools
  settings: string;
  displayTheme: string;
  dark: string;
  light: string;
  sepia: string;
  arabicFontSize: string;
  translationFontSize: string;
  arabicFontFamily: string;
  quranReciter: string;
  translationEdition: string;
  showTransliteration: string;
  interfaceLanguage: string;
  resetDefaults: string;

  // AI Ask & Scholar
  aiAskTitle: string;
  aiAskSubtitle: string;
  askPlaceholder: string;
  searchingQuran: string;
  voiceSearch: string;
  listeningSpeech: string;
  exploreThemes: string;
  actionableTakeaways: string;
  deepenContemplation: string;
  readInContext: string;
  directEvidence: string;
  scholarlySynthesis: string;

  // Bookmarks & Duas & Themes & Quiz
  savedBookmarks: string;
  notes: string;
  noBookmarks: string;
  rabbanaTitle: string;
  rabbanaSubtitle: string;
  thematicTitle: string;
  thematicSubtitle: string;
  hifzQuizTitle: string;
  hifzQuizSubtitle: string;
  startQuiz: string;
  question: string;
  score: string;
  checkAnswer: string;
  nextQuestion: string;

  // Hifz Mode
  hifzMode: string;
  hifzModeDesc: string;
  hifzTapToReveal: string;
  hifzRevealed: string;
  hifzHideAgain: string;
  hifzRevealAll: string;
  hifzHideAll: string;
  hifzTestingBadge: string;
  hifzTestedCount: string;

  // Verse Share Card
  shareVerse: string;
  shareCard: string;
  downloadCard: string;
  copyCardImage: string;
  cardTheme: string;
  watermark: string;
  verseCardGenerated: string;

  // Tajweed Quiz
  tajweedQuizTitle: string;
  tajweedQuizSubtitle: string;
  testTajweedKnowledge: string;
  identifyRuleQuestion: string;
  ruleStreak: string;
  ruleExplanation: string;

  // Auto-Scroll
  autoScroll: string;
  autoScrollEnabled: string;
  autoScrollDisabled: string;
  autoScrollTooltip: string;

  // Audio Waveform
  audioWaveform: string;

  // Tadabbur Insights Word Cloud
  tadabburInsights: string;
  theologicalThemes: string;

  // Translation Display Mode
  translationLayout: string;
  inlineTranslation: string;
  popoverTranslation: string;
  inlineTranslationDesc: string;
  popoverTranslationDesc: string;
  tapToViewTranslation: string;

  // 7-Day Reading Summary
  summary7Days: string;
  versesRead7Days: string;
  dailyAverage: string;
  daysAchieved: string;
  readingChart: string;
  totalTime7Days: string;

  // Voice Navigation
  voiceNav: string;
  voiceNavDesc: string;
  listening: string;
  speakNow: string;
  trySaying: string;
  voiceRecognized: string;
  voiceJump: string;
  voiceCommands: string;
  voiceListeningActive: string;
  voiceErrorMic: string;

  // Surah Progress
  surahProgress: string;
  studiedVerses: string;
  completedSurah: string;

  // Download Reading History
  downloadHistory: string;
  downloadHistoryDesc: string;
  exportJson: string;
  exportCsv: string;
  exportedSuccess: string;
  readingArchive: string;

  // Translation Comparison Mode
  comparisonMode: string;
  comparisonModeDesc: string;
  primaryEdition: string;
  comparisonEdition: string;
  swapEditions: string;
  sideBySideView: string;
  comparisonPreview: string;

  // Quick Tafsir Hover & Long-Press Tooltip
  quickTafsirTooltip: string;
  quickTafsirHoverTip: string;
  quickTafsirSetting: string;
  quickTafsirSettingDesc: string;
  instantSummary: string;
  spiritualTakeaway: string;
  classicalSource: string;
  generatingQuickTafsir: string;
  openFullTadabbur: string;
  morphologyGrammar: string;
}

const enTranslations: Translations = {
  appTitle: 'AI Holy Quran',
  appSubtitle: 'Interactive Reading & Contemplation Platform',
  tabReader: 'Reader',
  tabAsk: 'Ask AI',
  tabThemes: 'Themes',
  tabDuas: 'Rabbana Duas',
  tabQuiz: 'Hifz Quiz',
  tabBookmarks: 'Bookmarks',
  tabKhatam: 'Khatam Planner',
  tabJournal: 'Journal',
  tabAnalytics: 'Reading Analytics',

  dailyGoal: 'Daily Reading Goal',
  dayStreak: 'Day Streak',
  day: 'day',
  days: 'days',
  ayahs: 'ayahs',
  ayah: 'ayah',
  minutes: 'minutes',
  minutesShort: 'min',
  goalType: 'Goal Measurement',
  goalTypeVerses: 'Target Verses (Ayahs)',
  goalTypeMinutes: 'Reading Time (Minutes)',
  targetVerses: 'Target Verses',
  targetMinutes: 'Target Minutes',
  timeSpentToday: "Today's Reading Time",
  goalCompleted: '✨ Alhamdulillah! Today’s goal completed!',
  goalRemaining: 'more ayahs to reach today’s target.',
  minuteGoalRemaining: 'more minutes to reach today’s target.',
  adjustTarget: 'Adjust Daily Target:',
  presetTarget: 'Select Preset Target:',
  customTarget: 'Custom Daily Target',
  consistencyStats: 'Consistency & Goals',
  todaysProgress: "Today's Progress",
  reachedPercent: 'Reached',
  fineTune: 'Fine-tune:',
  close: 'Close',
  fullStats: 'Full Stats & Consistency →',
  activeReadingTime: 'Reading Time Active',

  tajweedRules: 'Tajweed Rules Guide',
  tajweedRulesDesc: 'Overlay color-coded highlights on Arabic text indicating pronunciation rules (Ghunnah, Qalqalah, Iqlab, Madd, Ikhfa).',
  tajweedLegend: 'Tajweed Color Guide',
  tajweedToggle: 'Tajweed Highlights',
  ghunnah: 'Ghunnah (Nasalization)',
  qalqalah: 'Qalqalah (Echoing)',
  iqlab: 'Iqlab (Conversion)',
  madd: 'Madd (Elongation)',
  ikhfa: 'Ikhfa & Idgham (Hiding / Merging)',
  ghunnahDesc: '2-count nasal resonance on Noon or Meem with Shaddah (نّ / مّ).',
  qalqalahDesc: 'Vibrant bouncing echo on letters (ق، ط، ب، ج، د) when Sakin.',
  iqlabDesc: 'Turning Noon Sakinah or Tanween into Meem before Baa (ۢ).',
  maddDesc: 'Prolongation of sound for 4-6 counts on Madd letters (ٓ).',
  ikhfaDesc: 'Slightly nasalized assimilation or concealing of consonant sounds.',

  surah: 'Surah',
  meccan: 'Meccan',
  medinan: 'Medinan',
  revelation: 'Revelation',
  juz: 'Juz',
  page: 'Page',
  selectSurah: 'Select Surah',
  searchSurahPlaceholder: 'Search Surah by name, number, or meaning...',
  wordByWord: 'Word by Word',
  wordByWordTooltip: 'Interactive word-by-word breakdown with timing & audio',
  tadabburAI: 'AI Tadabbur',
  morphologyAI: 'Morphology',
  bookmarkVerse: 'Bookmark',
  copyVerse: 'Copy',
  copied: 'Copied!',
  playVerse: 'Play',
  listenAyah: 'Listen to recitation',
  prevSurah: 'Previous Surah',
  nextSurah: 'Next Surah',
  overview: 'Surah Overview',
  hideOverview: 'Hide Overview',
  showOverview: 'Surah Overview & Context',
  quickJump: 'Jump to Ayah',
  noVersesFound: 'No verses found',
  bismillah: 'In the Name of Allah—the Most Compassionate, Most Merciful.',
  continueReading: 'Continue Reading',
  continueReadingSubtitle: 'Jump back to your last 5 recently read verses across surahs',
  resumeVerse: 'Resume Reading',
  jumpToVerse: 'Jump to Verse',
  lastRead: 'Last Read',
  recentVerses: 'Recent Verses',
  justNow: 'Just now',
  minutesAgo: 'm ago',
  hoursAgo: 'h ago',
  daysAgo: 'd ago',
  clearHistory: 'Clear History',
  noRecentVerses: 'No recent verses yet. Start reading any Surah to track your reading trail.',
  hideContinueReading: 'Hide',
  showContinueReading: 'Continue Reading',

  reciter: 'Reciter',
  playing: 'Playing',
  paused: 'Paused',
  repeatOne: 'Repeat Ayah',
  repeatOff: 'Repeat Off',
  autoPlayNext: 'Continuous Play',
  speed: 'Speed',

  settings: 'Display & Audio Settings',
  displayTheme: 'Theme Mode',
  dark: 'Dark',
  light: 'Light',
  sepia: 'Sepia',
  arabicFontSize: 'Arabic Script Size',
  translationFontSize: 'Translation Font Size',
  arabicFontFamily: 'Quranic Arabic Calligraphy Font',
  quranReciter: 'Default Quran Reciter',
  translationEdition: 'Translation & Commentary Edition',
  showTransliteration: 'Show Phonetic Transliteration',
  interfaceLanguage: 'Interface Language',
  resetDefaults: 'Reset to Defaults',

  aiAskTitle: 'Ask AI Quranic Scholar',
  aiAskSubtitle: 'Search any life question, theological inquiry, or topic grounded directly in Quranic verses and classical commentary.',
  askPlaceholder: 'Ask anything about the Quran (e.g. "What does the Quran say about anxiety and peace of mind?")...',
  searchingQuran: 'Searching the Quranic Corpus...',
  voiceSearch: 'Arabic & English Voice Search',
  listeningSpeech: 'Listening... speak now in Arabic or English',
  exploreThemes: 'Curated Contemplation Topics',
  actionableTakeaways: 'Actionable Quranic Takeaways',
  deepenContemplation: 'Deepen Your Contemplation',
  readInContext: 'Read in Context',
  directEvidence: 'Direct Quranic Evidence',
  scholarlySynthesis: 'Scholarly Quranic Synthesis',

  savedBookmarks: 'Saved Verses & Reflections',
  notes: 'My Notes',
  noBookmarks: 'No bookmarks yet. Click the bookmark icon on any verse while reading to save it here.',
  rabbanaTitle: '40 Rabbana Supplications',
  rabbanaSubtitle: 'Heartfelt Quranic prayers beginning with "Our Lord" for guidance, forgiveness, patience, and blessings.',
  thematicTitle: 'Thematic Quran Explorer',
  thematicSubtitle: 'Discover verses organized by life themes, spiritual concepts, cosmic signs, and prophetic wisdom.',
  hifzQuizTitle: 'Hifz & Memorization Mastery Quiz',
  hifzQuizSubtitle: 'Strengthen your Quran memorization, verse order, and comprehension through interactive challenges.',
  startQuiz: 'Start Quiz Challenge',
  question: 'Question',
  score: 'Score',
  checkAnswer: 'Check Answer',
  nextQuestion: 'Next Question',

  hifzMode: 'Hifz Mode (Memorization & Recall)',
  hifzModeDesc: 'Hides the Quran text and reveals it only upon user interaction, helping you test your recall verse-by-verse.',
  hifzTapToReveal: 'Tap to reveal verse text',
  hifzRevealed: 'Revealed',
  hifzHideAgain: 'Hide verse',
  hifzRevealAll: 'Reveal All Verses',
  hifzHideAll: 'Hide All Verses',
  hifzTestingBadge: 'Hifz Recall Test',
  hifzTestedCount: 'Verses Tested',

  // Verse Share Card
  shareVerse: 'Share Verse Card',
  shareCard: 'Share Beautiful Card',
  downloadCard: 'Download Image (PNG)',
  copyCardImage: 'Copy Image Card',
  cardTheme: 'Card Theme Style',
  watermark: 'App Brand Watermark',
  verseCardGenerated: 'Card ready to share',

  // Tajweed Quiz
  tajweedQuizTitle: 'Tajweed Rules Mastery Quiz',
  tajweedQuizSubtitle: 'Identify the exact Tajweed ruling applied in short Quranic verses to perfect your recitation',
  testTajweedKnowledge: 'Test Tajweed Mastery',
  identifyRuleQuestion: 'Identify the Tajweed rule applied in the highlighted text:',
  ruleStreak: 'Tajweed Streak',
  ruleExplanation: 'Rule Explanation & Pronunciation Method',

  // Auto-Scroll
  autoScroll: 'Auto-Scroll',
  autoScrollEnabled: 'Auto-Scroll ON',
  autoScrollDisabled: 'Auto-Scroll OFF',
  autoScrollTooltip: 'Automatically scroll and center the active verse during audio recitation',

  // Audio Waveform
  audioWaveform: 'Live Dynamic Waveform',

  // Tadabbur Insights Word Cloud
  tadabburInsights: 'Tadabbur Insights & Word Cloud',
  theologicalThemes: 'Core Theological & Spiritual Themes',

  // Translation Display Mode
  translationLayout: 'Translation Display Mode',
  inlineTranslation: 'Inline (Below Verse)',
  popoverTranslation: 'Popover (On Tap)',
  inlineTranslationDesc: 'Displays translation text directly beneath each verse line-by-line.',
  popoverTranslationDesc: 'Focuses on pure Arabic text; tap any verse or translation icon to open full translation popover.',
  tapToViewTranslation: 'Tap verse to view translation & reflection',

  // 7-Day Reading Summary
  summary7Days: '7-Day Reading Summary',
  versesRead7Days: 'Verses Read in Last 7 Days',
  dailyAverage: 'Daily Average',
  daysAchieved: 'Days Goal Achieved',
  readingChart: '7-Day Reading Activity Chart',
  totalTime7Days: 'Total 7-Day Reading Time',

  // Voice Navigation
  voiceNav: 'Voice Navigation',
  voiceNavDesc: 'Speak Quranic commands to jump directly to any Surah, Verse, or theme',
  listening: 'Listening to your voice...',
  speakNow: 'Speak a Surah name or verse...',
  trySaying: 'Try saying: "Surah Al-Kahf", "Surah 2 Verse 255", or "Ayat Al-Kursi"',
  voiceRecognized: 'Voice Command Detected',
  voiceJump: 'Jump to Verse',
  voiceCommands: 'Supported Voice Commands',
  voiceListeningActive: 'Microphone Active',
  voiceErrorMic: 'Microphone access is unavailable or speech recognition error occurred.',

  // Surah Progress
  surahProgress: 'Surah Study Progress',
  studiedVerses: 'Verses Studied',
  completedSurah: 'Completed Surah',

  // Download Reading History
  downloadHistory: 'Download Reading History & Archive',
  downloadHistoryDesc: 'Export your complete reading logs, streaks, Khatam progress, and bookmarks as JSON or CSV for personal archiving',
  exportJson: 'Download JSON Backup',
  exportCsv: 'Download CSV Spreadsheet',
  exportedSuccess: 'Reading archive exported successfully!',
  readingArchive: 'Reading Logs & Data Export',

  // Translation Comparison Mode
  comparisonMode: 'Translation Comparison Mode (Side-by-Side)',
  comparisonModeDesc: 'Display two translations side-by-side below each verse to examine semantic differences, Tafsir variations, and linguistic subtleties.',
  primaryEdition: 'Primary Translation',
  comparisonEdition: 'Comparison Translation',
  swapEditions: 'Swap Editions',
  sideBySideView: 'Side-by-Side Dual View',
  comparisonPreview: 'Comparison Live Preview',

  // Quick Tafsir Hover & Long-Press Tooltip
  quickTafsirTooltip: 'Quick Tafsir & Reflection',
  quickTafsirHoverTip: 'Hover or long-press any verse to reveal concise AI summary',
  quickTafsirSetting: 'Quick Tafsir on Hover / Long-Press',
  quickTafsirSettingDesc: 'Display a concise AI summary and spiritual takeaway tooltip when hovering with mouse or long-pressing on touch devices.',
  instantSummary: 'Concise Summary',
  spiritualTakeaway: 'Spiritual Takeaway',
  classicalSource: 'Classical Reference',
  generatingQuickTafsir: 'Consulting AI Tafsir...',
  openFullTadabbur: 'Full Tadabbur & Insights',
  morphologyGrammar: 'Morphology & Grammar'
};

const arTranslations: Translations = {
  appTitle: 'القرآن الكريم التفاعلي',
  appSubtitle: 'منصة القراءة والتدبر والبحث الذكي',
  tabReader: 'المصحف الشريف',
  tabAsk: 'اسأل الباحث',
  tabThemes: 'المواضيع القرآنية',
  tabDuas: 'أدعية ربنا',
  tabQuiz: 'اختبار الحفظ',
  tabBookmarks: 'العلامات والملاحظات',
  tabKhatam: 'مخطط الختم',
  tabJournal: 'سجل التدبر',
  tabAnalytics: 'إحصائيات القراءة',

  dailyGoal: 'الهدف اليومي للقراءة',
  dayStreak: 'أيام التتابع',
  day: 'يوم',
  days: 'أيام',
  ayahs: 'آيات',
  ayah: 'آية',
  minutes: 'دقائق',
  minutesShort: 'د',
  goalType: 'معيار الهدف اليومي',
  goalTypeVerses: 'عدد الآيات (الورد اليومي)',
  goalTypeMinutes: 'وقت القراءة (بالدقائق)',
  targetVerses: 'الهدف بالآيات',
  targetMinutes: 'الهدف بالدقائق',
  timeSpentToday: 'وقت القراءة اليوم',
  goalCompleted: '✨ الحمد لله! اكتمل ورد القراءة اليومي بنجاح!',
  goalRemaining: 'آية متبقية لبلوغ ورد اليوم.',
  minuteGoalRemaining: 'دقيقة متبقية لبلوغ ورد اليوم.',
  adjustTarget: 'تعديل ورد التلاوة اليومي:',
  presetTarget: 'اختر الهدف المناسب:',
  customTarget: 'تحديد هدف مخصص',
  consistencyStats: 'سجل الالتزام والإحصائيات',
  todaysProgress: 'إنجاز اليوم',
  reachedPercent: 'مكتمل',
  fineTune: 'ضبط دقيق:',
  close: 'إغلاق',
  fullStats: 'عرض الإحصائيات الكاملة ←',
  activeReadingTime: 'عداد وقت القراءة نشط',

  tajweedRules: 'أحكام التجويد الملونة',
  tajweedRulesDesc: 'إبراز مواضع أحكام التجويد الأساسية على النص القرآني بألوان مميزة وواضحة (الغنة، القلقلة، الإقلاب، المدود، الإخفاء).',
  tajweedLegend: 'دليل ألوان التجويد',
  tajweedToggle: 'تلوين التجويد',
  ghunnah: 'الغنة',
  qalqalah: 'القلقلة',
  iqlab: 'الإقلاب',
  madd: 'المدود',
  ikhfa: 'الإخفاء والإدغام',
  ghunnahDesc: 'صوت رخيم يخرج من الخيشوم بمقدار حركتين في النون والميم المشددتين (نّ / مّ).',
  qalqalahDesc: 'اضطراب ونبرة ارتدادية عند النطق بالحرف الساكن من حروف (ق، ط، ب، ج، د).',
  iqlabDesc: 'قلب النون الساكنة أو التنوين ميماً مخفاة بغنة عند ملاقاة حرف الباء (ۢ).',
  maddDesc: 'إطالة الصوت بأحد حروف المد بمقدار ٤ إلى ٦ حركات (علامة المد ٓ).',
  ikhfaDesc: 'ستر الحرف ونطقه بحالة متوسطة بين الإظهار والإدغام بغنة خفيفة.',

  surah: 'سورة',
  meccan: 'مكية',
  medinan: 'مدنية',
  revelation: 'ترتيب النزول',
  juz: 'الجزء',
  page: 'الصفحة',
  selectSurah: 'اختيار السورة',
  searchSurahPlaceholder: 'ابحث عن السورة بالاسم، الرقم، أو الموضوع...',
  wordByWord: 'كلمة بكلمة',
  wordByWordTooltip: 'عرض تفاعلي لكل كلمة مع المعنى والنطق الصوتي',
  tadabburAI: 'تدبر الآية',
  morphologyAI: 'إعراب وبلاغة',
  bookmarkVerse: 'حفظ العلامة',
  copyVerse: 'نسخ الآية',
  copied: 'تم النسخ!',
  playVerse: 'استماع',
  listenAyah: 'استمع للتلاوة',
  prevSurah: 'السورة السابقة',
  nextSurah: 'السورة التالية',
  overview: 'نبذة عن السورة',
  hideOverview: 'إخفاء النبذة',
  showOverview: 'نبذة ومقاصد السورة',
  quickJump: 'انتقال إلى آية',
  noVersesFound: 'لم يتم العثور على آيات',
  bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  continueReading: 'استكمال القراءة',
  continueReadingSubtitle: 'تابع تلاوتك مباشرة من حيث توقفت في آخر ٥ آيات عبر السور',
  resumeVerse: 'متابعة التلاوة',
  jumpToVerse: 'الانتقال للآية',
  lastRead: 'آخر قراءة',
  recentVerses: 'آخر الآيات المقروءة',
  justNow: 'الآن',
  minutesAgo: 'دقيقة مضت',
  hoursAgo: 'ساعة مضت',
  daysAgo: 'يوم مضى',
  clearHistory: 'مسح السجل',
  noRecentVerses: 'لا توجد آيات في السجل بعد. ابدأ بقراءة أي سورة وسيتم حفظ آخر الآيات تلقائياً.',
  hideContinueReading: 'إخفاء',
  showContinueReading: 'استكمال التلاوة',

  reciter: 'القارئ',
  playing: 'جارٍ التشغيل',
  paused: 'متوقف',
  repeatOne: 'تكرار الآية',
  repeatOff: 'إيقاف التكرار',
  autoPlayNext: 'التشغيل المتواصل',
  speed: 'السرعة',

  settings: 'إعدادات العرض والصوت',
  displayTheme: 'المظهر والسمة',
  dark: 'داكن',
  light: 'فاتح',
  sepia: 'ورقي (سيبيا)',
  arabicFontSize: 'حجم الخط القرآني',
  translationFontSize: 'حجم خط التفسير والترجمة',
  arabicFontFamily: 'نوع الخط والرسم',
  quranReciter: 'القارئ المعتمد',
  translationEdition: 'التفسير المعتمد / الترجمة',
  showTransliteration: 'إظهار اللفظ الصوتي المترجم',
  interfaceLanguage: 'لغة الواجهة',
  resetDefaults: 'استعادة الإعدادات الافتراضية',

  aiAskTitle: 'الباحث القرآني الذكي',
  aiAskSubtitle: 'ابحث في القرآن الكريم واستفسر عن أي مسألة أو موعظة مستندة مباشرة إلى الآيات الشريفة والتفاسير المعتمدة.',
  askPlaceholder: 'اكتب سؤالك أو موضوعك (مثال: "ما الآيات التي تتحدث عن الطمأنينة وعلاج القلق النفسي؟")...',
  searchingQuran: 'جارٍ البحث والتدبر في الآيات الكريمة...',
  voiceSearch: 'البحث الصوتي بالعربية والإنجليزية',
  listeningSpeech: 'جارٍ الاستماع... تحدث الآن باللغة العربية أو الإنجليزية',
  exploreThemes: 'مواضيع وتساؤلات مقترحة',
  actionableTakeaways: 'فوائد ووصايا عملية',
  deepenContemplation: 'تعمّق في التدبر والتفكر',
  readInContext: 'قراءة في سياق السورة',
  directEvidence: 'الشواهد القرآنية المباشرة',
  scholarlySynthesis: 'الخلاصة العلمية والتفسيرية',

  savedBookmarks: 'الآيات المحفوظة والملاحظات',
  notes: 'خواطري وملاحظاتي',
  noBookmarks: 'لا توجد آيات محفوظة بعد. اضغط على أيقونة الإشارة المرجعية بجانب أي آية لحفظها هنا.',
  rabbanaTitle: 'أدعية ربنا الأربعون',
  rabbanaSubtitle: 'أدعية مباركة من القرآن الكريم تبدأ بـ "ربنا" لطلب الهداية والمغفرة والثبات ورضا الله.',
  thematicTitle: 'المستكشف القرآني الموضوعي',
  thematicSubtitle: 'تصفح آيات القرآن الكريم مبوبة بحسب الموضوعات: الصبر، الرحمة، الشكر، بر الوالدين، والإعجاز.',
  hifzQuizTitle: 'اختبار وتثبيت الحفظ',
  hifzQuizSubtitle: 'اختبر قوة حفظك وتسلسل الآيات واستيعاب المعاني من خلال تحديات تفاعلية متنوعة.',
  startQuiz: 'بدء اختبار الحفظ',
  question: 'السؤال',
  score: 'النتيجة',
  checkAnswer: 'تحقق من الإجابة',
  nextQuestion: 'السؤال التالي',

  hifzMode: 'وضع الحفظ والمراجعة (اختبار الاستذكار)',
  hifzModeDesc: 'إخفاء نص الآيات القرآني ولا يظهره إلا بالنقر لاختبار قوة حفظك واستذكارك آية بآية.',
  hifzTapToReveal: 'انقر لإظهار نص الآية والتحقق',
  hifzRevealed: 'تم الكشف',
  hifzHideAgain: 'إخفاء الآية',
  hifzRevealAll: 'إظهار جميع الآيات',
  hifzHideAll: 'إخفاء جميع الآيات',
  hifzTestingBadge: 'اختبار الحفظ',
  hifzTestedCount: 'آيات تم اختبارها',

  // Verse Share Card
  shareVerse: 'مشاركة بطاقة الآية',
  shareCard: 'مشاركة بطاقة مصممة',
  downloadCard: 'تحميل كصورة (PNG)',
  copyCardImage: 'نسخ صورة البطاقة',
  cardTheme: 'نمط تصميم البطاقة',
  watermark: 'العلامة المائية',
  verseCardGenerated: 'البطاقة جاهزة للمشاركة',

  // Tajweed Quiz
  tajweedQuizTitle: 'اختبار وتحدي أحكام التجويد',
  tajweedQuizSubtitle: 'حدد الحكم التجويدي المطبق في مقطع الآية الشريفة لترتقي بتلاوتك وتتقن الترتيل',
  testTajweedKnowledge: 'اختبر إتقان التجويد',
  identifyRuleQuestion: 'ما هو الحكم التجويدي المطبق في النص أو الحروف المحددة؟',
  ruleStreak: 'تتابع الإجابات الصحيحة',
  ruleExplanation: 'شرح الحكم وطريقة النطق ومخارج الحروف',

  // Auto-Scroll
  autoScroll: 'تمرير تلقائي',
  autoScrollEnabled: 'التمرير التلقائي مفعّل',
  autoScrollDisabled: 'التمرير التلقائي معطّل',
  autoScrollTooltip: 'تمرير الشاشة تلقائياً لإبقاء الآية الجاري تلاوتها في المنتصف',

  // Audio Waveform
  audioWaveform: 'الموجة الصوتية التفاعلية',

  // Tadabbur Insights Word Cloud
  tadabburInsights: 'سحابة مفاهيم وخواطر التدبر',
  theologicalThemes: 'المفاهيم العقدية والإيمانية الأساسية',

  // Translation Display Mode
  translationLayout: 'طريقة عرض الترجمة',
  inlineTranslation: 'مباشر (أسفل الآية)',
  popoverTranslation: 'نافذة منبثقة (عند النقر)',
  inlineTranslationDesc: 'عرض نص الترجمة والتفسير مباشرة تحت كل آية سطراً بسطر.',
  popoverTranslationDesc: 'التركيز على جمال النص القرآني فقط، مع إمكانية فتح الترجمة في نافذة منبثقة عند النقر.',
  tapToViewTranslation: 'انقر على الآية لعرض الترجمة والتدبر',

  // 7-Day Reading Summary
  summary7Days: 'ملخص القراءة لآخر ٧ أيام',
  versesRead7Days: 'مجموع الآيات المقروءة خلال ٧ أيام',
  dailyAverage: 'المعدل اليومي للآيات',
  daysAchieved: 'الأيام المحققة للهدف',
  readingChart: 'الرسم البياني لتلاوة ٧ أيام',
  totalTime7Days: 'إجمالي وقت التلاوة (٧ أيام)',

  // Voice Navigation
  voiceNav: 'التنقل الصوتي الذكي',
  voiceNavDesc: 'انطق أسماء السور والآيات بصوتك للتنقل المباشر والسريع داخل المصحف',
  listening: 'جاري الاستماع لصوتك...',
  speakNow: 'تحدث الآن باسم السورة أو رقم الآية...',
  trySaying: 'جرب قول: "سورة الكهف"، "سورة البقرة آية ٢٥٥"، أو "آية الكرسي"',
  voiceRecognized: 'تم التعرف على الأمر الصوتي',
  voiceJump: 'الانتقال للآية',
  voiceCommands: 'الأوامر الصوتية المدعومة',
  voiceListeningActive: 'الميكروفون قيد الاستماع',
  voiceErrorMic: 'تعذر الوصول للميكروفون أو حدث خطأ في التعرف على الصوت.',

  // Surah Progress
  surahProgress: 'نسبة إنجاز ودراسة السورة',
  studiedVerses: 'الآيات المدروسة',
  completedSurah: 'سورة مكتملة التلاوة',

  // Download Reading History
  downloadHistory: 'تنزيل وأرشفة سجل التلاوة',
  downloadHistoryDesc: 'تصدير كافة سجلات قراءتك، أيام التتابع، تقدم الختمة، والعلامات المرجعية كملف JSON أو جدول CSV',
  exportJson: 'تحميل نسخة احتياطية (JSON)',
  exportCsv: 'تحميل جدول بيانات (CSV)',
  exportedSuccess: 'تم تحميل ملف السجل بنجاح!',
  readingArchive: 'أرشيف وتصدير سجل القراءة',

  // Translation Comparison Mode
  comparisonMode: 'وضع مقارنة الترجمات والتفاسير (جنباً إلى جنب)',
  comparisonModeDesc: 'عرض ترجمتين أو تفسيرين جنباً إلى جنب أسفل كل آية لمقارنة الأساليب البيانية وتعميق التدبر اللغوي والفقهي.',
  primaryEdition: 'الترجمة الأولى (الأساسية)',
  comparisonEdition: 'الترجمة الثانية (المقارنة)',
  swapEditions: 'تبديل الموضعين',
  sideBySideView: 'عرض مزدوج جنباً إلى جنب',
  comparisonPreview: 'معاينة حية للمقارنة',

  // Quick Tafsir Hover & Long-Press Tooltip
  quickTafsirTooltip: 'التفسير السريع والتدبر الموجز',
  quickTafsirHoverTip: 'مرر الفأرة أو اضغط مطولاً على أي آية لعرض التفسير السريع',
  quickTafsirSetting: 'التفسير السريع عند التمرير / الضغط المطول',
  quickTafsirSettingDesc: 'إظهار نافذة منبثقة موجزة للتفسير والفوائد الإيمانية فور تمرير المؤشر أو الضغط المطول على الآية.',
  instantSummary: 'الخلاصة التفسيرية',
  spiritualTakeaway: 'الفائدة الإيمانية والعملية',
  classicalSource: 'المصدر التفسيري المعتمد',
  generatingQuickTafsir: 'جارٍ استخراج التفسير والتدبر...',
  openFullTadabbur: 'التدبر الموسع واللطائف',
  morphologyGrammar: 'الإعراب والبلاغة'
};

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', dir: 'rtl' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
];

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isArabic: boolean;
  t: Translations;
  dir: 'rtl' | 'ltr';
  supportedLanguages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('ai_quran_lang') as Language;
    if (saved && ['ar', 'en', 'ur', 'id', 'fr', 'tr'].includes(saved)) {
      return saved;
    }
    return 'ar';
  });

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    localStorage.setItem('ai_quran_lang', newLang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      localStorage.setItem('ai_quran_lang', next);
      return next;
    });
  };

  const isArabic = language === 'ar' || language === 'ur';
  const currentLangConfig = SUPPORTED_LANGUAGES.find(l => l.code === language);
  const dir = currentLangConfig ? currentLangConfig.dir : (isArabic ? 'rtl' : 'ltr');
  const t = (language === 'ar' || language === 'ur') ? arTranslations : enTranslations;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isArabic,
        t,
        dir,
        supportedLanguages: SUPPORTED_LANGUAGES
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
