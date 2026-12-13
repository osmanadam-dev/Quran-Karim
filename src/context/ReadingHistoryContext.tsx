import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { RecentVerseItem } from '../types';

interface SurahProgressStats {
  studiedCount: number;
  totalAyahs: number;
  percent: number;
  isCompleted: boolean;
}

interface ReadingHistoryContextType {
  recentVerses: RecentVerseItem[];
  recordRecentVerse: (item: Omit<RecentVerseItem, 'id' | 'readAt'> & { id?: string; readAt?: number }) => void;
  removeRecentVerse: (id: string) => void;
  clearRecentHistory: () => void;
  lastReadVerse: RecentVerseItem | null;
  isContinueSectionVisible: boolean;
  setIsContinueSectionVisible: (visible: boolean) => void;
  toggleContinueSection: () => void;
  surahProgressMap: Record<number, number[]>;
  recordSurahVerseStudied: (surahNumber: number, ayahNumber: number) => void;
  getSurahProgress: (surahNumber: number, totalAyahs: number) => SurahProgressStats;
  markSurahComplete: (surahNumber: number, totalAyahs: number) => void;
  importReadingHistory: (recent?: RecentVerseItem[], progress?: Record<number, number[]>, merge?: boolean) => void;
}

const STORAGE_KEY = 'ai_quran_recent_verses_v2';
const PROGRESS_STORAGE_KEY = 'ai_quran_surah_progress_v2';
const VISIBILITY_STORAGE_KEY = 'ai_quran_continue_section_visible';

// Initial seed progress for meaningful immediate experience
const INITIAL_SURAH_PROGRESS: Record<number, number[]> = {
  1: [1, 2, 3, 4, 5, 6, 7], // Al-Fatihah 100%
  2: Array.from({ length: 45 }, (_, i) => i + 1), // Al-Baqarah (45 ayahs)
  18: Array.from({ length: 30 }, (_, i) => i + 1), // Al-Kahf (30 ayahs)
  36: Array.from({ length: 40 }, (_, i) => i + 1), // Ya-Sin (40 ayahs)
  67: Array.from({ length: 30 }, (_, i) => i + 1), // Al-Mulk 100%
  112: [1, 2, 3, 4], // Al-Ikhlas 100%
  113: [1, 2, 3, 4, 5], // Al-Falaq 100%
  114: [1, 2, 3, 4, 5, 6] // An-Nas 100%
};

const INITIAL_SEED_VERSES: RecentVerseItem[] = [
  {
    id: '18:10',
    surahNumber: 18,
    surahName: 'Al-Kahf',
    surahArabicName: 'الكهف',
    surahTranslationName: 'The Cave',
    ayahNumber: 10,
    totalAyahsInSurah: 110,
    arabicText: 'إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    translation: 'When the young men took refuge in the cave and said: Our Lord! Bestow on us mercy from Yourself, and facilitate for us our affair in the right way.',
    juz: 15,
    readAt: Date.now() - 1000 * 60 * 12 // 12 mins ago
  },
  {
    id: '2:255',
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    surahArabicName: 'البقرة',
    surahTranslationName: 'The Cow',
    ayahNumber: 255,
    totalAyahsInSurah: 286,
    arabicText: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ',
    translation: 'Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep.',
    juz: 3,
    readAt: Date.now() - 1000 * 60 * 45 // 45 mins ago
  },
  {
    id: '36:1',
    surahNumber: 36,
    surahName: 'Yaseen',
    surahArabicName: 'يس',
    surahTranslationName: 'Ya-Sin',
    ayahNumber: 1,
    totalAyahsInSurah: 83,
    arabicText: 'يسٓ',
    translation: 'Ya-Seen.',
    juz: 22,
    readAt: Date.now() - 1000 * 60 * 180 // 3 hours ago
  },
  {
    id: '67:1',
    surahNumber: 67,
    surahName: 'Al-Mulk',
    surahArabicName: 'الملك',
    surahTranslationName: 'The Sovereignty',
    ayahNumber: 1,
    totalAyahsInSurah: 30,
    arabicText: 'تَبَٰرَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ',
    translation: 'Blessed is He in whose hand is dominion, and He is over all things competent.',
    juz: 29,
    readAt: Date.now() - 1000 * 60 * 60 * 24 // Yesterday
  },
  {
    id: '1:1',
    surahNumber: 1,
    surahName: 'Al-Fatihah',
    surahArabicName: 'الفاتحة',
    surahTranslationName: 'The Opening',
    ayahNumber: 1,
    totalAyahsInSurah: 7,
    arabicText: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    translation: 'In the Name of Allah—the Most Compassionate, Most Merciful.',
    juz: 1,
    readAt: Date.now() - 1000 * 60 * 60 * 36 // 1.5 days ago
  }
];

const ReadingHistoryContext = createContext<ReadingHistoryContextType | undefined>(undefined);

export const ReadingHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [recentVerses, setRecentVerses] = useState<RecentVerseItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 5);
        }
      }
    } catch (e) {
      console.warn('Failed to parse recent verses from localStorage', e);
    }
    return INITIAL_SEED_VERSES;
  });

  const [isContinueSectionVisible, setIsContinueSectionVisibleState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(VISIBILITY_STORAGE_KEY);
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const setIsContinueSectionVisible = useCallback((visible: boolean) => {
    setIsContinueSectionVisibleState(visible);
    localStorage.setItem(VISIBILITY_STORAGE_KEY, String(visible));
  }, []);

  const toggleContinueSection = useCallback(() => {
    setIsContinueSectionVisibleState((prev) => {
      const next = !prev;
      localStorage.setItem(VISIBILITY_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  // Save to localStorage whenever recentVerses updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentVerses));
    } catch (e) {
      console.warn('Failed to save recent verses to localStorage', e);
    }
  }, [recentVerses]);

  const recordRecentVerse = useCallback(
    (item: Omit<RecentVerseItem, 'id' | 'readAt'> & { id?: string; readAt?: number }) => {
      const id = item.id || `${item.surahNumber}:${item.ayahNumber}`;
      const now = item.readAt || Date.now();

      setRecentVerses((prev) => {
        // Filter out any existing entry with the same id
        const filtered = prev.filter((v) => v.id !== id);

        const newItem: RecentVerseItem = {
          id,
          surahNumber: item.surahNumber,
          surahName: item.surahName,
          surahArabicName: item.surahArabicName,
          surahTranslationName: item.surahTranslationName,
          ayahNumber: item.ayahNumber,
          totalAyahsInSurah: item.totalAyahsInSurah,
          arabicText: item.arabicText,
          translation: item.translation,
          juz: item.juz,
          readAt: now
        };

        // Put new item at index 0 and keep strictly at most 5 items
        return [newItem, ...filtered].slice(0, 5);
      });
    },
    []
  );

  const removeRecentVerse = useCallback((id: string) => {
    setRecentVerses((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const clearRecentHistory = useCallback(() => {
    setRecentVerses([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const lastReadVerse = useMemo(() => {
    return recentVerses.length > 0 ? recentVerses[0] : null;
  }, [recentVerses]);

  // Surah Studied / Memorized Ayahs Map: surahNumber -> number[]
  const [surahProgressMap, setSurahProgressMap] = useState<Record<number, number[]>>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse surah progress from localStorage', e);
    }
    return INITIAL_SURAH_PROGRESS;
  });

  // Save surahProgressMap whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(surahProgressMap));
    } catch (e) {
      console.warn('Failed to save surah progress to localStorage', e);
    }
  }, [surahProgressMap]);

  const recordSurahVerseStudied = useCallback((surahNumber: number, ayahNumber: number) => {
    setSurahProgressMap((prev) => {
      const currentList = prev[surahNumber] || [];
      if (currentList.includes(ayahNumber)) {
        return prev;
      }
      return {
        ...prev,
        [surahNumber]: [...currentList, ayahNumber]
      };
    });
  }, []);

  const markSurahComplete = useCallback((surahNumber: number, totalAyahs: number) => {
    setSurahProgressMap((prev) => ({
      ...prev,
      [surahNumber]: Array.from({ length: totalAyahs }, (_, i) => i + 1)
    }));
  }, []);

  const getSurahProgress = useCallback((surahNumber: number, totalAyahs: number): SurahProgressStats => {
    const list = surahProgressMap[surahNumber] || [];
    const studiedCount = Math.min(list.length, totalAyahs);
    const percent = totalAyahs > 0 ? Math.round((studiedCount / totalAyahs) * 100) : 0;
    const isCompleted = percent >= 100 || studiedCount >= totalAyahs;

    return {
      studiedCount,
      totalAyahs,
      percent: Math.min(100, percent),
      isCompleted
    };
  }, [surahProgressMap]);

  const importReadingHistory = useCallback((recent?: RecentVerseItem[], progress?: Record<number, number[]>, merge: boolean = false) => {
    if (recent && Array.isArray(recent)) {
      setRecentVerses(prev => {
        let combined = recent;
        if (merge) {
          const map = new Map<string, RecentVerseItem>();
          prev.forEach(item => map.set(item.id, item));
          recent.forEach(item => map.set(item.id, item));
          combined = Array.from(map.values()).sort((a, b) => b.readAt - a.readAt);
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(combined));
        return combined;
      });
    }

    if (progress && typeof progress === 'object') {
      setSurahProgressMap(prev => {
        let combined = progress;
        if (merge) {
          combined = { ...prev };
          for (const [surahKey, ayahs] of Object.entries(progress)) {
            const sNum = Number(surahKey);
            const existing = prev[sNum] || [];
            const mergedAyahs = Array.from(new Set([...existing, ...(Array.isArray(ayahs) ? ayahs : [])])).sort((a, b) => a - b);
            combined[sNum] = mergedAyahs;
          }
        }
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(combined));
        return combined;
      });
    }
  }, []);

  return (
    <ReadingHistoryContext.Provider
      value={{
        recentVerses,
        recordRecentVerse,
        removeRecentVerse,
        clearRecentHistory,
        lastReadVerse,
        isContinueSectionVisible,
        setIsContinueSectionVisible,
        toggleContinueSection,
        surahProgressMap,
        recordSurahVerseStudied,
        getSurahProgress,
        markSurahComplete,
        importReadingHistory
      }}
    >
      {children}
    </ReadingHistoryContext.Provider>
  );
};

export const useReadingHistory = () => {
  const context = useContext(ReadingHistoryContext);
  if (!context) {
    throw new Error('useReadingHistory must be used within a ReadingHistoryProvider');
  }
  return context;
};
