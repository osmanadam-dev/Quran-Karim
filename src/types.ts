export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  revelationOrder?: number;
  description?: string;
  themes?: string[];
}

export interface AyahWord {
  id: number;
  position: number;
  audioUrl?: string | null;
  charTypeName: 'word' | 'end';
  textUthmani: string;
  textImlaei?: string;
  translation?: {
    text: string;
    languageName?: string;
  };
  transliteration?: {
    text: string;
    languageName?: string;
  };
  startTimeMs?: number;
  endTimeMs?: number;
}

export interface AyahData {
  number: number; // Global verse number (1-6236)
  numberInSurah: number;
  text: string; // Arabic text
  translation?: string; // Selected English/other translation
  transliteration?: string;
  juz: number;
  page?: number;
  manzil?: number;
  sajda?: boolean | object;
  audioUrl?: string;
  words?: AyahWord[];
  segments?: number[][];
}

export interface Reciter {
  id: string;
  name: string;
  subfolder: string;
  arabicName: string;
  bitrate?: string;
  quranComId?: number;
  type?: 'verse' | 'surah' | 'islamic_network';
  surahAudioServer?: string;
  language?: string;
  style?: string; // e.g., 'Murattal', 'Mujawwad', 'Warsh', 'Al-Duri', 'Translation Audio'
  country?: string;
  description?: string;
}

export interface TranslationEdition {
  id: string;
  name: string;
  author: string;
  language: string;
}

export interface InstantTafsirData {
  surahNumber: number;
  ayahNumber: number;
  summary: string;
  keyTakeaway: string;
  theme: string;
  classicalSource: string;
}

export interface AiTafsirResponse {
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  tafsirSummary: string;
  historicalContext: string; // Asbab al-Nuzul
  linguisticGems: Array<{
    arabicWord: string;
    root: string;
    meaning: string;
    nuance: string;
  }>;
  scholarlyPerspectives: {
    ibnKathir?: string;
    asSadi?: string;
    jalalayn?: string;
  };
  modernReflections: string[];
  reflectionQuestions: string[];
}


export interface AiAskResponse {
  query: string;
  answer: string;
  relevantAyahs: Array<{
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    arabicText: string;
    translation: string;
    context: string;
  }>;
  themes: string[];
  actionableTakeaways: string[];
  suggestedFollowUps: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  arabicSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  surahRef?: string;
}

export interface AudioBookmarkItem {
  id: string;
  surahNumber: number;
  surahName: string;
  surahArabicName: string;
  ayahNumber: number;
  reciterId: string;
  reciterName: string;
  timestampSec: number;
  formattedTime: string;
  durationSec: number;
  formattedDuration: string;
  createdAt: number;
  title?: string;
  note?: string;
  tag?: string;
}

export type ThemeScheduleMode = 'manual' | 'solar_auto' | 'maghrib_to_fajr' | 'system' | 'custom';

export interface ThemeScheduleConfig {
  mode: ThemeScheduleMode;
  // Circadian/Solar default options
  dayTheme: ThemeMode; // 'light' or 'sepia'
  nightTheme: ThemeMode; // 'dark' or 'sepia'
  twilightTheme?: ThemeMode; // 'sepia'
  // Custom user-defined hours (24h format "HH:MM")
  dayStartTime: string; // e.g. "06:00"
  nightStartTime: string; // e.g. "18:30"
  // Islamic Prayer cycle (Fajr to Maghrib)
  fajrTime: string; // e.g. "05:00"
  maghribTime: string; // e.g. "18:30"
  fajrToMaghribTheme: ThemeMode; // 'light' or 'sepia'
  maghribToFajrTheme: ThemeMode; // 'dark'
}

export interface BookmarkItem {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  note?: string;
  tag?: string;
  savedAt: number | string;
}

export interface RecentVerseItem {
  id: string; // e.g. "18:10"
  surahNumber: number;
  surahName: string; // English Name
  surahArabicName: string; // Arabic Name
  surahTranslationName?: string;
  ayahNumber: number;
  totalAyahsInSurah: number;
  arabicText: string;
  translation: string;
  juz?: number;
  readAt: number; // timestamp ms
}

export interface RabbanaDua {
  id: number;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  transliteration: string;
  translation: string;
  benefit: string;
  audioUrl?: string;
}

export type ViewTab = 'reader' | 'ai-ask' | 'rabbana' | 'bookmarks' | 'khatam';

export type Language = 'en' | 'ar' | 'ur' | 'fr' | 'tr' | 'id';

export interface SurahProgressItem {
  surahNumber: number;
  studiedAyahs: number[]; // Unique list of ayah numbers read or studied
  lastStudiedAyah: number;
  lastStudiedAt: number;
  isCompleted: boolean;
}

export type ThemeMode = 'dark' | 'light' | 'sepia';
export type ThemeSetting = 'auto' | 'light' | 'sepia' | 'dark';

export interface DayActivity {
  versesRead: number;
  timeSpentMinutes: number;
  completedGoal: boolean;
  goalType?: 'verses' | 'minutes';
}

export interface StreakBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
  requirement: number;
}

export type ReadingGoalType = 'verses' | 'minutes';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string; // YYYY-MM-DD
  totalDaysRead: number;
  goalType: ReadingGoalType;
  dailyGoalVerses: number;
  dailyGoalMinutes: number;
  todayVersesRead: number;
  todayMinutesRead: number;
  totalVersesRead: number;
  totalMinutesRead: number;
  history: Record<string, DayActivity>;
}

export type TajweedRuleType = 'ghunnah' | 'qalqalah' | 'iqlab' | 'madd' | 'ikhfa';

export interface TajweedRuleInfo {
  id: TajweedRuleType;
  name: string;
  arabicName: string;
  colorClass: string;
  borderClass: string;
  bgClass: string;
  description: string;
  example: string;
  count: string;
}

export type KhatamPacePreset = '10-days' | '15-days' | '30-days' | '60-days' | '90-days' | '120-days' | '180-days' | '365-days' | 'custom';

export interface KhatamDayMilestone {
  dayNumber: number;
  dateStr: string; // YYYY-MM-DD
  startSurah: number;
  startAyah: number;
  endSurah: number;
  endAyah: number;
  startSurahName: string;
  endSurahName: string;
  juzStart?: number;
  juzEnd?: number;
  estimatedPages: number;
  versesCount: number;
  isCompleted: boolean;
  completedAt?: string;
}

export interface KhatamPlan {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  targetCompletionDate: string; // YYYY-MM-DD
  totalDays: number;
  targetPace: KhatamPacePreset;
  startSurah: number;
  startAyah: number;
  completedAyahsCount: number; // 0 - 6236
  completedJuzList: number[]; // e.g. [1, 2, 3]
  completedDaysList: number[]; // [1, 2]
  currentSurahNumber: number;
  currentAyahNumber: number;
  status: 'active' | 'completed' | 'paused';
  completedAt?: string;
  notes?: string;
}

export interface CompletedKhatamArchive {
  id: string;
  title: string;
  startDate: string;
  completedDate: string;
  totalDaysTaken: number;
  plannedDays: number;
  targetPace: string;
  notes?: string;
}

export interface JuzMetadataItem {
  juzNumber: number;
  arabicName: string;
  englishName: string;
  startSurahNumber: number;
  startSurahName: string;
  startAyahNumber: number;
  endSurahNumber: number;
  endSurahName: string;
  endAyahNumber: number;
  totalAyahs: number;
  startPage: number;
  endPage: number;
  totalPages: number;
}

export interface UserReflectionNote {
  id: string; // e.g. "2:255"
  surahNumber: number;
  surahName: string;
  surahArabicName: string;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  noteText: string;
  category: 'reflection' | 'action_item' | 'dua' | 'gratitude' | 'question' | 'ai_tadabbur';
  tags?: string[];
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
  source?: 'user' | 'ai_tadabbur' | 'hybrid';
  aiSummary?: string;
  modernReflections?: string[];
  reflectionQuestions?: string[];
  historicalContext?: string;
}

export interface TadabburWordCloudItem {
  text: string;
  textAr: string;
  weight: number; // 15 - 100
  category: 'spiritual' | 'action' | 'character' | 'dua' | 'theological' | 'hope' | string;
  count?: number;
  reflectionIds?: string[];
}

export interface TadabburThemePillar {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr?: string;
  frequency: number; // e.g. 45 (%)
  dominantCategory?: string;
  relatedKeywords: string[];
}

export interface TadabburThematicAnalysis {
  totalNotesAnalyzed: number;
  spiritualInsight: string;
  spiritualInsightAr?: string;
  topThemes: TadabburThemePillar[];
  wordCloud: TadabburWordCloudItem[];
  lastAnalyzedAt?: string;
}

export interface KhatamReminderSettings {
  enabled: boolean;
  preferredTime: string; // "HH:MM" e.g. "20:00"
  notifyBrowser: boolean;
  lastNotifiedDate?: string;
  snoozedUntil?: number; // timestamp
}

export interface RootWordOccurrence {
  surahNumber: number;
  surahName: string;
  surahArabicName?: string;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  matchedWord: string;
  derivedForm?: string; // e.g. "فعل ماض", "اسم فاعل", "مصدر", "صفة مشبهة"
  transliteration?: string;
}

export interface RootSearchResult {
  rootArabic: string;
  rootTransliteration: string;
  coreMeaning: string;
  frequencyInQuran: number;
  surahsCount: number;
  derivativesCount: number;
  breakdownByGrammar?: {
    verbs?: number;
    nouns?: number;
    properNames?: number;
    participles?: number;
  };
  occurrences: RootWordOccurrence[];
  thematicSummary?: string;
}

export interface TajweedErrorDetail {
  wordOrPhrase: string;
  ruleType: 'madd' | 'ghunnah' | 'qalqalah' | 'ikhfa' | 'idgham' | 'makharij' | 'harakah' | 'waqf' | 'omission' | 'other';
  ruleName: string;
  severity: 'minor' | 'moderate' | 'major';
  expectedPractice: string;
  observedIssue?: string;
  correctionTip: string;
}

export interface RecitationFeedbackResult {
  overallScore: number;
  grade: string;
  fluencyScore: number;
  pronunciationScore: number;
  tajweedScore: number;
  detectedWordsAnalysis?: Array<{
    wordArabic: string;
    status: 'correct' | 'minor_issue' | 'error';
    tajweedNote?: string;
  }>;
  tajweedErrors: TajweedErrorDetail[];
  positiveHighlights: string[];
  summaryFeedback: string;
  actionablePracticeAdvice: string;
  transcribedText?: string;
}

export interface MonthlyStudyReportData {
  reportMonth: string;
  generatedDate: string;
  userStreak: {
    currentStreak: number;
    longestStreak: number;
    totalDaysRead: number;
    activeDaysThisMonth: number;
    daysInMonth: number;
    adherenceRate: number;
    totalVersesReadThisMonth: number;
    totalMinutesReadThisMonth: number;
    dailyAverageVerses: number;
  };
  readingActivity: Array<{
    date: string;
    dayNum: number;
    versesRead: number;
    minutesRead: number;
    goalCompleted: boolean;
  }>;
  bookmarksSummary: {
    totalBookmarks: number;
    newBookmarksThisMonth: number;
    tagsBreakdown: Record<string, number>;
    recentHighlights: Array<{
      surahName: string;
      surahNumber: number;
      ayahNumber: number;
      arabicText: string;
      translation: string;
      tag?: string;
      note?: string;
      savedAt: string | number;
    }>;
  };
  reflectionsSummary: {
    totalNotes: number;
    categoriesBreakdown: Record<string, number>;
    recentNotes: Array<{
      surahName: string;
      surahNumber: number;
      ayahNumber: number;
      category: string;
      noteText: string;
      arabicText?: string;
      createdAt: string;
    }>;
  };
  khatamSummary?: {
    planTitle?: string;
    completionPercentage?: number;
    currentJuz?: number;
    targetDays?: number;
  };
}


// Multi-Tafsir Comparative Data
export interface TafsirEditionInfo {
  id: string;
  name: string;
  author: string;
  arabicName: string;
  era: string;
  language: string;
  description: string;
  methodology: string; // e.g. "Tafsir bi'l-Ma'thur", "Linguistic & Thematic", "Fiqh rulings"
}

export interface MultiTafsirAyahEntry {
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  translation: string;
  tafsirs: Record<string, {
    editionId: string;
    text: string;
    keyThemes?: string[];
  }>;
}


// Mushaf Layout Modes
export type MushafEdition = 'madinah-15' | 'indopak-16' | 'tajweed-color' | 'warsh';

// Visual Tafsir & Keyword Map Data (Gemini powered)
export interface VisualTafsirKeywordItem {
  termArabic: string;
  transliteration: string;
  root: string;
  meaning: string;
  theologicalSignificance: string;
  category: 'creed' | 'action' | 'divine_name' | 'parable' | 'cosmology' | 'warning_promise';
  colorAccent?: string;
}

export interface VisualTafsirFlowStep {
  stepNumber: number;
  title: string;
  explanation: string;
  arrowText?: string;
}

export interface VisualTafsirPillar {
  title: string;
  description: string;
  iconType?: string;
}

export interface VisualTafsirMapData {
  surahNumber: number;
  ayahNumber: number;
  surahName?: string;
  verseTheme: string;
  verseComplexity: 'Moderate' | 'High' | 'Foundational';
  conciseSummary: string;
  centralPillars: VisualTafsirPillar[];
  keywordMap: VisualTafsirKeywordItem[];
  conceptualFlow: VisualTafsirFlowStep[];
  practicalReflection: string;
  scholarlyReference?: string;
}

// Hifz Retention & Spaced Repetition Calendar Types
export type RetentionUrgencyLevel = 'critical_review' | 'due_soon' | 'strong';

export interface HifzQuizHistoryEntry {
  id: string;
  surahNumber: number;
  surahName: string;
  arabicName: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracyPercentage: number;
  difficulty: 'easy' | 'medium' | 'hard';
  timestamp: string; // ISO string
}

export interface HifzSurahRetention {
  surahNumber: number;
  surahName: string;
  arabicName: string;
  totalVerses: number;
  retentionScore: number; // 0 - 100%
  urgency: RetentionUrgencyLevel;
  lastQuizDate?: string;
  lastQuizScore?: number;
  totalQuizzesTaken: number;
  consecutiveHighScores: number;
  estimatedDaysToDecay: number;
  nextRecommendedReviewDate: string; // YYYY-MM-DD
  statusNotes?: string;
}

// AI Tajweed Drill Types
export type TajweedDrillRuleType = 'ghunnah' | 'qalqalah' | 'madd' | 'ikhfa' | 'idgham' | 'iqlab' | 'makharij';

export interface TajweedDrillTarget {
  id: string;
  ruleType: TajweedDrillRuleType;
  title: string;
  arabicTitle: string;
  description: string;
  durationOrCount: string;
  letters: string[];
  sampleAyahs: Array<{
    surahNumber: number;
    ayahNumber: number;
    surahName: string;
    arabicText: string;
    translation: string;
    focusWords: string[];
    targetRuleName: string;
  }>;
}

export interface TajweedRuleOccurrence {
  segmentArabic: string;
  ruleType: TajweedDrillRuleType;
  ruleName: string;
  status: 'perfect' | 'minor_issue' | 'needs_work';
  measuredDuration?: string; // e.g. "2.2 harakat"
  expectedDuration?: string; // e.g. "2 harakat"
  feedbackMessage: string;
  correctionTip: string;
  phoneticDetail?: string;
}

export interface TajweedDrillFeedbackResult {
  ruleType: TajweedDrillRuleType;
  drillScore: number; // 0 - 100
  accuracyGrade: 'Mumtaz (Exceptional)' | 'Jayyid Jiddan (Very Good)' | 'Jayyid (Good)' | 'Needs Practice';
  occurrences: TajweedRuleOccurrence[];
  positiveHighlights: string[];
  primaryCorrection: string;
  recommendedDrillStep: string;
  audioDurationSeconds?: number;
}




