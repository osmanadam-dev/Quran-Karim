import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { StreakData, DayActivity, ReadingGoalType } from '../types';

export type { StreakData, DayActivity, ReadingGoalType };

export interface GoalPreset {
  value: number;
  verses?: number;
  minutes?: number;
  label: string;
  description: string;
}

export const GOAL_PRESETS_VERSES: GoalPreset[] = [
  { value: 5, verses: 5, label: '5 Ayahs', description: 'Gentle daily habit (1-2 mins)' },
  { value: 10, verses: 10, label: '10 Ayahs', description: 'Recommended steady pace (3-5 mins)' },
  { value: 20, verses: 20, label: '20 Ayahs', description: '1 Full Ruku / Section (7-10 mins)' },
  { value: 30, verses: 30, label: '30 Ayahs', description: 'Deep reflection pace (15 mins)' },
  { value: 50, verses: 50, label: '50 Ayahs', description: 'Half a Juz daily (25 mins)' },
  { value: 100, verses: 100, label: '100 Ayahs', description: 'Full Juz pace (45-60 mins)' }
];

export const GOAL_PRESETS_MINUTES: GoalPreset[] = [
  { value: 5, minutes: 5, label: '5 Mins', description: 'Quick daily spiritual pause' },
  { value: 10, minutes: 10, label: '10 Mins', description: 'Steady daily recitation & reflection' },
  { value: 15, minutes: 15, label: '15 Mins', description: 'Recommended daily Tadabbur routine' },
  { value: 20, minutes: 20, label: '20 Mins', description: 'Deep immersion and study' },
  { value: 30, minutes: 30, label: '30 Mins', description: 'Half hour Quran immersion' },
  { value: 45, minutes: 45, label: '45 Mins', description: 'Extended memorization & revision' }
];

export const GOAL_PRESETS = GOAL_PRESETS_VERSES;

interface StreakContextType {
  streakData: StreakData;
  recordVerseRead: (count?: number) => void;
  recordUniqueAyah: (surahNumber: number, ayahNumber: number) => void;
  recordReadingTime: (seconds: number) => void;
  setGoalType: (type: ReadingGoalType) => void;
  setDailyGoalVerses: (verses: number) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  setDailyGoal: (goal: number) => void;
  logManualVerses: (count: number) => void;
  logManualMinutes: (minutes: number) => void;
  isReadToday: boolean;
  isTodayGoalCompleted: boolean;
  todayProgressPercent: number;
  remainingVersesToday: number;
  remainingMinutesToday: number;
  goalPresetsVerses: GoalPreset[];
  goalPresetsMinutes: GoalPreset[];
  goalPresets: GoalPreset[];
  recent7Days: Array<{
    date: string;
    dateStr: string;
    dayName: string;
    dayNum: number;
    versesRead: number;
    minutesRead: number;
    isCompleted: boolean;
    isToday: boolean;
  }>;
  recent30DaysActivity: Array<{
    date: string;
    versesRead: number;
    minutesRead: number;
    level: 0 | 1 | 2 | 3;
    isToday: boolean;
  }>;
  streakTitle: string;
  hasJustCompletedGoal: boolean;
  clearGoalCompletedToast: () => void;
  importStreakData: (data: Partial<StreakData>) => void;
}

const STORAGE_KEY = 'ai_quran_streak_v3';
const READ_AYAHS_TODAY_KEY = 'ai_quran_today_read_ayahs';

function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDaysDifference(dateStr1: string, dateStr2: string): number {
  if (!dateStr1 || !dateStr2) return 999;
  const d1 = new Date(dateStr1 + 'T00:00:00');
  const d2 = new Date(dateStr2 + 'T00:00:00');
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

const DEFAULT_INITIAL_STREAK: StreakData = {
  currentStreak: 4,
  longestStreak: 7,
  lastReadDate: '',
  totalDaysRead: 12,
  goalType: 'verses',
  dailyGoalVerses: 10,
  dailyGoalMinutes: 15,
  todayVersesRead: 7,
  todayMinutesRead: 11,
  totalVersesRead: 148,
  totalMinutesRead: 215,
  history: {}
};

const StreakContext = createContext<StreakContextType | undefined>(undefined);

export const StreakProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [streakData, setStreakData] = useState<StreakData>(() => {
    const today = getLocalDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday);
    
    const dayBefore = new Date();
    dayBefore.setDate(dayBefore.getDate() - 2);
    const dayBeforeStr = getLocalDateString(dayBefore);

    const dayBefore3 = new Date();
    dayBefore3.setDate(dayBefore3.getDate() - 3);
    const dayBefore3Str = getLocalDateString(dayBefore3);

    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ai_quran_streak_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const merged: StreakData = {
          ...DEFAULT_INITIAL_STREAK,
          ...parsed,
          goalType: parsed.goalType || 'verses',
          dailyGoalVerses: parsed.dailyGoalVerses || 10,
          dailyGoalMinutes: parsed.dailyGoalMinutes || 15,
          todayMinutesRead: parsed.todayMinutesRead || 0,
          totalMinutesRead: parsed.totalMinutesRead || (parsed.totalVersesRead ? Math.round(parsed.totalVersesRead * 1.5) : 0)
        };

        const lastDate = merged.lastReadDate;
        if (!lastDate) {
          return merged;
        }

        const daysSinceLastRead = getDaysDifference(lastDate, today);

        if (lastDate === today) {
          return merged;
        } else if (daysSinceLastRead === 1) {
          return {
            ...merged,
            todayVersesRead: 0,
            todayMinutesRead: 0
          };
        } else if (daysSinceLastRead > 1) {
          return {
            ...merged,
            currentStreak: 0,
            todayVersesRead: 0,
            todayMinutesRead: 0
          };
        }
        return merged;
      } catch (e) {
        console.error('Error reading streak storage', e);
      }
    }

    // Default seeded initial state for warm start
    const initialHistory: Record<string, DayActivity> = {
      [dayBefore3Str]: { versesRead: 15, timeSpentMinutes: 20, completedGoal: true },
      [dayBeforeStr]: { versesRead: 12, timeSpentMinutes: 18, completedGoal: true },
      [yesterdayStr]: { versesRead: 10, timeSpentMinutes: 15, completedGoal: true },
      [today]: { versesRead: 7, timeSpentMinutes: 11, completedGoal: false }
    };

    return {
      ...DEFAULT_INITIAL_STREAK,
      lastReadDate: today,
      history: initialHistory
    };
  });

  const [hasJustCompletedGoal, setHasJustCompletedGoal] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(streakData));
  }, [streakData]);

  // Record verses read
  const recordVerseRead = useCallback((count = 1) => {
    const today = getLocalDateString();
    setStreakData((prev) => {
      const isFirstToday = prev.lastReadDate !== today;
      const daysDiff = prev.lastReadDate ? getDaysDifference(prev.lastReadDate, today) : 999;
      
      let newCurrentStreak = prev.currentStreak;
      if (isFirstToday) {
        if (daysDiff === 1 || prev.currentStreak === 0) {
          newCurrentStreak = prev.currentStreak + 1;
        } else if (daysDiff > 1) {
          newCurrentStreak = 1;
        }
      }

      const newTodayVerses = (isFirstToday ? 0 : prev.todayVersesRead) + count;
      const newTotalVerses = prev.totalVersesRead + count;
      const newTotalDays = isFirstToday ? prev.totalDaysRead + 1 : prev.totalDaysRead;
      const newLongestStreak = Math.max(prev.longestStreak, newCurrentStreak);

      const isCompleted = prev.goalType === 'verses'
        ? newTodayVerses >= prev.dailyGoalVerses
        : (isFirstToday ? 0 : prev.todayMinutesRead) >= prev.dailyGoalMinutes;

      if (!prev.history[today]?.completedGoal && isCompleted) {
        setHasJustCompletedGoal(true);
      }

      const updatedHistory: Record<string, DayActivity> = {
        ...prev.history,
        [today]: {
          versesRead: newTodayVerses,
          timeSpentMinutes: (isFirstToday ? 0 : prev.todayMinutesRead),
          completedGoal: isCompleted,
          goalType: prev.goalType
        }
      };

      return {
        ...prev,
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastReadDate: today,
        totalDaysRead: newTotalDays,
        todayVersesRead: newTodayVerses,
        totalVersesRead: newTotalVerses,
        history: updatedHistory
      };
    });
  }, []);

  // Record reading time in seconds (increments todayMinutesRead)
  const recordReadingTime = useCallback((seconds: number) => {
    if (seconds <= 0) return;
    const addedMinutes = Number((seconds / 60).toFixed(2));
    const today = getLocalDateString();

    setStreakData((prev) => {
      const isFirstToday = prev.lastReadDate !== today;
      const daysDiff = prev.lastReadDate ? getDaysDifference(prev.lastReadDate, today) : 999;

      let newCurrentStreak = prev.currentStreak;
      if (isFirstToday) {
        if (daysDiff === 1 || prev.currentStreak === 0) {
          newCurrentStreak = prev.currentStreak + 1;
        } else if (daysDiff > 1) {
          newCurrentStreak = 1;
        }
      }

      const prevTodayMinutes = isFirstToday ? 0 : (prev.todayMinutesRead || 0);
      const newTodayMinutes = Number((prevTodayMinutes + addedMinutes).toFixed(1));
      const newTotalMinutes = Number(((prev.totalMinutesRead || 0) + addedMinutes).toFixed(1));
      const newTotalDays = isFirstToday ? prev.totalDaysRead + 1 : prev.totalDaysRead;
      const newLongestStreak = Math.max(prev.longestStreak, newCurrentStreak);

      const isCompleted = prev.goalType === 'minutes'
        ? newTodayMinutes >= prev.dailyGoalMinutes
        : (isFirstToday ? 0 : prev.todayVersesRead) >= prev.dailyGoalVerses;

      if (!prev.history[today]?.completedGoal && isCompleted) {
        setHasJustCompletedGoal(true);
      }

      const updatedHistory: Record<string, DayActivity> = {
        ...prev.history,
        [today]: {
          versesRead: isFirstToday ? 0 : prev.todayVersesRead,
          timeSpentMinutes: Math.round(newTodayMinutes),
          completedGoal: isCompleted,
          goalType: prev.goalType
        }
      };

      return {
        ...prev,
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastReadDate: today,
        totalDaysRead: newTotalDays,
        todayMinutesRead: newTodayMinutes,
        totalMinutesRead: newTotalMinutes,
        history: updatedHistory
      };
    });
  }, []);

  const recordUniqueAyah = useCallback((surahNumber: number, ayahNumber: number) => {
    const today = getLocalDateString();
    const ayahKey = `${today}_${surahNumber}_${ayahNumber}`;
    
    let readAyahsSet: Set<string>;
    try {
      const stored = sessionStorage.getItem(READ_AYAHS_TODAY_KEY);
      readAyahsSet = stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      readAyahsSet = new Set();
    }

    if (!readAyahsSet.has(ayahKey)) {
      readAyahsSet.add(ayahKey);
      sessionStorage.setItem(READ_AYAHS_TODAY_KEY, JSON.stringify(Array.from(readAyahsSet)));
      recordVerseRead(1);
    }
  }, [recordVerseRead]);

  const logManualVerses = useCallback((count: number) => {
    if (count > 0) {
      recordVerseRead(count);
    }
  }, [recordVerseRead]);

  const logManualMinutes = useCallback((minutes: number) => {
    if (minutes > 0) {
      recordReadingTime(minutes * 60);
    }
  }, [recordReadingTime]);

  const setGoalType = useCallback((type: ReadingGoalType) => {
    setStreakData((prev) => ({
      ...prev,
      goalType: type
    }));
  }, []);

  const setDailyGoalVerses = useCallback((verses: number) => {
    const safeGoal = Math.max(1, Math.min(500, Math.round(verses)));
    setStreakData((prev) => ({
      ...prev,
      dailyGoalVerses: safeGoal
    }));
  }, []);

  const setDailyGoalMinutes = useCallback((minutes: number) => {
    const safeGoal = Math.max(1, Math.min(300, Math.round(minutes)));
    setStreakData((prev) => ({
      ...prev,
      dailyGoalMinutes: safeGoal
    }));
  }, []);

  const setDailyGoal = useCallback((goal: number) => {
    setStreakData((prev) => {
      if (prev.goalType === 'minutes') {
        return {
          ...prev,
          dailyGoalMinutes: Math.max(1, Math.min(300, Math.round(goal)))
        };
      }
      return {
        ...prev,
        dailyGoalVerses: Math.max(1, Math.min(500, Math.round(goal)))
      };
    });
  }, []);

  const clearGoalCompletedToast = useCallback(() => {
    setHasJustCompletedGoal(false);
  }, []);

  const isReadToday = useMemo(() => {
    const today = getLocalDateString();
    return streakData.lastReadDate === today && (streakData.todayVersesRead > 0 || streakData.todayMinutesRead > 0);
  }, [streakData.lastReadDate, streakData.todayVersesRead, streakData.todayMinutesRead]);

  const isTodayGoalCompleted = useMemo(() => {
    if (streakData.goalType === 'minutes') {
      return streakData.todayMinutesRead >= streakData.dailyGoalMinutes;
    }
    return streakData.todayVersesRead >= streakData.dailyGoalVerses;
  }, [streakData.goalType, streakData.todayMinutesRead, streakData.dailyGoalMinutes, streakData.todayVersesRead, streakData.dailyGoalVerses]);

  const remainingVersesToday = useMemo(() => {
    return Math.max(0, streakData.dailyGoalVerses - streakData.todayVersesRead);
  }, [streakData.todayVersesRead, streakData.dailyGoalVerses]);

  const remainingMinutesToday = useMemo(() => {
    return Math.max(0, Math.ceil(streakData.dailyGoalMinutes - streakData.todayMinutesRead));
  }, [streakData.todayMinutesRead, streakData.dailyGoalMinutes]);

  const todayProgressPercent = useMemo(() => {
    if (streakData.goalType === 'minutes') {
      if (streakData.dailyGoalMinutes <= 0) return 100;
      return Math.min(100, Math.round((streakData.todayMinutesRead / streakData.dailyGoalMinutes) * 100));
    }
    if (streakData.dailyGoalVerses <= 0) return 100;
    return Math.min(100, Math.round((streakData.todayVersesRead / streakData.dailyGoalVerses) * 100));
  }, [streakData.goalType, streakData.todayMinutesRead, streakData.dailyGoalMinutes, streakData.todayVersesRead, streakData.dailyGoalVerses]);

  // Recent 7 Days consistency list
  const recent7Days = useMemo(() => {
    const days: Array<{
      date: string;
      dateStr: string;
      dayName: string;
      dayNum: number;
      versesRead: number;
      minutesRead: number;
      isCompleted: boolean;
      isToday: boolean;
    }> = [];

    const todayStr = getLocalDateString();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateString(d);
      const activity = streakData.history[dateStr];
      const isToday = dateStr === todayStr;

      const verses = isToday ? streakData.todayVersesRead : (activity?.versesRead || 0);
      const mins = isToday ? Math.round(streakData.todayMinutesRead) : (activity?.timeSpentMinutes || 0);
      
      const isCompleted = streakData.goalType === 'minutes'
        ? mins >= streakData.dailyGoalMinutes
        : verses >= streakData.dailyGoalVerses;

      days.push({
        date: dateStr,
        dateStr: dateStr,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        versesRead: verses,
        minutesRead: mins,
        isCompleted,
        isToday
      });
    }

    return days;
  }, [streakData.history, streakData.todayVersesRead, streakData.todayMinutesRead, streakData.dailyGoalVerses, streakData.dailyGoalMinutes, streakData.goalType]);

  // Recent 30 Days activity matrix
  const recent30DaysActivity = useMemo(() => {
    const list: Array<{
      date: string;
      versesRead: number;
      minutesRead: number;
      level: 0 | 1 | 2 | 3;
      isToday: boolean;
    }> = [];

    const todayStr = getLocalDateString();

    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateString(d);
      const activity = streakData.history[dateStr];
      const isToday = dateStr === todayStr;
      const verses = isToday ? streakData.todayVersesRead : (activity?.versesRead || 0);
      const mins = isToday ? Math.round(streakData.todayMinutesRead) : (activity?.timeSpentMinutes || 0);

      let level: 0 | 1 | 2 | 3 = 0;
      if (streakData.goalType === 'minutes') {
        if (mins > 0) {
          if (mins < 5) level = 1;
          else if (mins < streakData.dailyGoalMinutes) level = 2;
          else level = 3;
        }
      } else {
        if (verses > 0) {
          if (verses < 5) level = 1;
          else if (verses < streakData.dailyGoalVerses) level = 2;
          else level = 3;
        }
      }

      list.push({
        date: dateStr,
        versesRead: verses,
        minutesRead: mins,
        level,
        isToday
      });
    }

    return list;
  }, [streakData.history, streakData.todayVersesRead, streakData.todayMinutesRead, streakData.dailyGoalVerses, streakData.dailyGoalMinutes, streakData.goalType]);

  const streakTitle = useMemo(() => {
    const count = streakData.currentStreak;
    if (count >= 100) return 'Quranic Illuminator (نور القرآن)';
    if (count >= 40) return 'Steadfast Reciter (المداوم)';
    if (count >= 21) return 'Devoted Seeker (المثابر)';
    if (count >= 7) return 'Consistent Reader (المستمر)';
    if (count >= 3) return 'Rising Hafiz (الساعي)';
    return 'Quran Beginner (البادئ)';
  }, [streakData.currentStreak]);

  const importStreakData = useCallback((data: Partial<StreakData>) => {
    if (!data || typeof data !== 'object') return;
    setStreakData(prev => {
      const merged: StreakData = {
        ...prev,
        ...data,
        history: {
          ...(prev.history || {}),
          ...(data.history || {})
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return merged;
    });
  }, []);

  return (
    <StreakContext.Provider
      value={{
        streakData,
        recordVerseRead,
        recordUniqueAyah,
        recordReadingTime,
        setGoalType,
        setDailyGoalVerses,
        setDailyGoalMinutes,
        setDailyGoal,
        logManualVerses,
        logManualMinutes,
        isReadToday,
        isTodayGoalCompleted,
        todayProgressPercent,
        remainingVersesToday,
        remainingMinutesToday,
        goalPresetsVerses: GOAL_PRESETS_VERSES,
        goalPresetsMinutes: GOAL_PRESETS_MINUTES,
        goalPresets: GOAL_PRESETS_VERSES,
        recent7Days,
        recent30DaysActivity,
        streakTitle,
        hasJustCompletedGoal,
        clearGoalCompletedToast,
        importStreakData
      }}
    >
      {children}
    </StreakContext.Provider>
  );
};

export function useStreak(): StreakContextType {
  const context = useContext(StreakContext);
  if (!context) {
    throw new Error('useStreak must be used within a StreakProvider');
  }
  return context;
}
