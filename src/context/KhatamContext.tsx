import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  KhatamPlan, 
  KhatamDayMilestone, 
  KhatamPacePreset, 
  CompletedKhatamArchive,
  KhatamReminderSettings
} from '../types';
import { 
  TOTAL_QURAN_AYAHS, 
  TOTAL_QURAN_PAGES, 
  TOTAL_QURAN_JUZ, 
  JUZ_LIST, 
  KHATAM_PRESETS, 
  generateKhatamMilestones, 
  calculateKhatamProgress, 
  getTodayDateString, 
  addDaysToDate, 
  getDaysDiff 
} from '../data/khatamData';

interface KhatamContextType {
  activePlan: KhatamPlan | null;
  milestones: KhatamDayMilestone[];
  todayMilestone: KhatamDayMilestone | null;
  progressPercent: number;
  completedAyahs: number;
  totalAyahs: number;
  completedJuzCount: number;
  daysRemaining: number;
  daysElapsed: number;
  targetDailyVerses: number;
  targetDailyPages: number;
  paceStatus: 'ahead' | 'on_track' | 'behind';
  paceDifferenceDays: number;
  completedArchives: CompletedKhatamArchive[];
  isCompletedCelebrationOpen: boolean;
  reminderSettings: KhatamReminderSettings;
  updateReminderSettings: (settings: Partial<KhatamReminderSettings>) => void;
  requestBrowserNotificationPermission: () => Promise<boolean>;
  createPlan: (totalDays: number, targetPace: KhatamPacePreset, targetDate?: string, startSurah?: number, startAyah?: number) => void;
  updateCompletedAyahs: (count: number) => void;
  toggleJuzCompleted: (juzNumber: number) => void;
  markMilestoneCompleted: (dayNumber: number, isDone?: boolean) => void;
  markTodayCompleted: () => void;
  resetPlan: () => void;
  finishKhatam: () => void;
  closeCelebrationModal: () => void;
  openCelebrationModal: () => void;
  importKhatamData: (plan: KhatamPlan | null, archives?: CompletedKhatamArchive[], reminder?: KhatamReminderSettings) => void;
}

const STORAGE_PLAN_KEY = 'ai_quran_khatam_plan_v2';
const STORAGE_ARCHIVE_KEY = 'ai_quran_khatam_archives_v2';
const STORAGE_REMINDER_KEY = 'ai_quran_khatam_reminder_v1';

const DEFAULT_REMINDER_SETTINGS: KhatamReminderSettings = {
  enabled: true,
  preferredTime: '20:00', // 8:00 PM default gentle reminder
  notifyBrowser: false
};


const DEFAULT_INITIAL_PLAN: KhatamPlan = {
  id: 'plan_default',
  title: '30-Day Ramadan / Monthly Khatam',
  startDate: getTodayDateString(),
  targetCompletionDate: addDaysToDate(getTodayDateString(), 30),
  totalDays: 30,
  targetPace: '30-days',
  startSurah: 1,
  startAyah: 1,
  completedAyahsCount: 624, // ~3 Juz in demo initial state
  completedJuzList: [1, 2, 3],
  completedDaysList: [1, 2, 3],
  currentSurahNumber: 3,
  currentAyahNumber: 93,
  status: 'active'
};

const KhatamContext = createContext<KhatamContextType | undefined>(undefined);

export const KhatamProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePlan, setActivePlan] = useState<KhatamPlan | null>(() => {
    const saved = localStorage.getItem(STORAGE_PLAN_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_INITIAL_PLAN;
      }
    }
    return DEFAULT_INITIAL_PLAN;
  });

  const [completedArchives, setCompletedArchives] = useState<CompletedKhatamArchive[]>(() => {
    const saved = localStorage.getItem(STORAGE_ARCHIVE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'arch_1',
        title: 'Ramadan 1445 Khatam',
        startDate: '2025-03-10',
        completedDate: '2025-04-08',
        totalDaysTaken: 29,
        plannedDays: 30,
        targetPace: '30-days',
        notes: 'Completed before Laylat al-Qadr 27th night.'
      }
    ];
  });

  const [isCompletedCelebrationOpen, setIsCompletedCelebrationOpen] = useState(false);

  // Persist plan
  useEffect(() => {
    if (activePlan) {
      localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(activePlan));
    } else {
      localStorage.removeItem(STORAGE_PLAN_KEY);
    }
  }, [activePlan]);

  // Persist archives
  useEffect(() => {
    localStorage.setItem(STORAGE_ARCHIVE_KEY, JSON.stringify(completedArchives));
  }, [completedArchives]);

  // Generate day-by-day milestones
  const milestones = useMemo<KhatamDayMilestone[]>(() => {
    if (!activePlan) return [];
    const list = generateKhatamMilestones(activePlan.totalDays, activePlan.startDate);
    const completedDaysSet = new Set<number>(activePlan.completedDaysList || []);

    return list.map((m) => ({
      ...m,
      isCompleted: completedDaysSet.has(m.dayNumber)
    }));
  }, [activePlan]);

  // Today's milestone
  const todayMilestone = useMemo<KhatamDayMilestone | null>(() => {
    if (!milestones.length) return null;
    const todayStr = getTodayDateString();
    const found = milestones.find((m) => m.dateStr === todayStr);
    if (found) return found;

    // If today is past the end date, return the last milestone
    // If today is before the start date, return the first
    if (todayStr < milestones[0].dateStr) return milestones[0];
    return milestones[milestones.length - 1];
  }, [milestones]);

  // Progress metrics
  const completedAyahs = activePlan ? activePlan.completedAyahsCount : 0;
  const progressPercent = calculateKhatamProgress(completedAyahs);
  const completedJuzCount = activePlan ? activePlan.completedJuzList.length : 0;

  // Days calculations
  const todayStr = getTodayDateString();
  const daysElapsed = activePlan ? Math.max(0, getDaysDiff(activePlan.startDate, todayStr)) : 0;
  const daysRemaining = activePlan ? Math.max(0, getDaysDiff(todayStr, activePlan.targetCompletionDate)) : 0;

  const targetDailyVerses = activePlan ? Math.ceil(TOTAL_QURAN_AYAHS / activePlan.totalDays) : 208;
  const targetDailyPages = activePlan ? Math.round((TOTAL_QURAN_PAGES / activePlan.totalDays) * 10) / 10 : 20;

  // Pace status calculations
  const { paceStatus, paceDifferenceDays } = useMemo(() => {
    if (!activePlan) return { paceStatus: 'on_track' as const, paceDifferenceDays: 0 };
    
    // Expected ayahs read by today
    const expectedAyahs = Math.min(TOTAL_QURAN_AYAHS, (daysElapsed + 1) * targetDailyVerses);
    const diff = completedAyahs - expectedAyahs;
    const diffDays = Math.round(diff / targetDailyVerses);

    if (diffDays >= 1) {
      return { paceStatus: 'ahead' as const, paceDifferenceDays: diffDays };
    } else if (diffDays <= -1) {
      return { paceStatus: 'behind' as const, paceDifferenceDays: Math.abs(diffDays) };
    }
    return { paceStatus: 'on_track' as const, paceDifferenceDays: 0 };
  }, [activePlan, daysElapsed, targetDailyVerses, completedAyahs]);

  // Create new plan
  const createPlan = useCallback((
    totalDays: number, 
    targetPace: KhatamPacePreset, 
    targetDate?: string, 
    startSurah = 1, 
    startAyah = 1
  ) => {
    const today = getTodayDateString();
    const resolvedTotalDays = Math.max(1, Math.min(730, totalDays));
    const resolvedTargetDate = targetDate || addDaysToDate(today, resolvedTotalDays);

    const newPlan: KhatamPlan = {
      id: `plan_${Date.now()}`,
      title: `${resolvedTotalDays}-Day Khatam Journey`,
      startDate: today,
      targetCompletionDate: resolvedTargetDate,
      totalDays: resolvedTotalDays,
      targetPace,
      startSurah,
      startAyah,
      completedAyahsCount: 0,
      completedJuzList: [],
      completedDaysList: [],
      currentSurahNumber: startSurah,
      currentAyahNumber: startAyah,
      status: 'active'
    };

    setActivePlan(newPlan);
  }, []);

  // Update completed ayahs directly
  const updateCompletedAyahs = useCallback((count: number) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(TOTAL_QURAN_AYAHS, count));

      // Calculate which Juz are fully covered
      let accum = 0;
      const newJuzList: number[] = [];
      for (const j of JUZ_LIST) {
        accum += j.totalAyahs;
        if (clamped >= accum) {
          newJuzList.push(j.juzNumber);
        }
      }

      // Check if finished
      const isDone = clamped >= TOTAL_QURAN_AYAHS;
      if (isDone) {
        setIsCompletedCelebrationOpen(true);
      }

      return {
        ...prev,
        completedAyahsCount: clamped,
        completedJuzList: newJuzList,
        status: isDone ? 'completed' : prev.status,
        completedAt: isDone ? getTodayDateString() : prev.completedAt
      };
    });
  }, []);

  // Toggle Juz completed
  const toggleJuzCompleted = useCallback((juzNumber: number) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const currentList = new Set<number>(prev.completedJuzList || []);
      const isCurrentlyDone = currentList.has(juzNumber);

      if (isCurrentlyDone) {
        currentList.delete(juzNumber);
      } else {
        currentList.add(juzNumber);
      }

      // Recompute completed ayahs based on Juz list
      let sumAyahs = 0;
      for (const j of JUZ_LIST) {
        if (currentList.has(j.juzNumber)) {
          sumAyahs += j.totalAyahs;
        }
      }

      const isFinished = currentList.size === 30 || sumAyahs >= TOTAL_QURAN_AYAHS;
      if (isFinished) {
        setIsCompletedCelebrationOpen(true);
      }

      return {
        ...prev,
        completedJuzList: Array.from(currentList).sort((a: number, b: number) => a - b),
        completedAyahsCount: sumAyahs,
        status: isFinished ? 'completed' : prev.status,
        completedAt: isFinished ? getTodayDateString() : prev.completedAt
      };
    });
  }, []);

  // Mark milestone completed
  const markMilestoneCompleted = useCallback((dayNumber: number, isDone = true) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const completedSet = new Set<number>(prev.completedDaysList || []);

      if (isDone) {
        completedSet.add(dayNumber);
      } else {
        completedSet.delete(dayNumber);
      }

      const totalMilestonesCount = prev.totalDays;
      const ayahsPerPortion = TOTAL_QURAN_AYAHS / totalMilestonesCount;
      const calculatedAyahs = Math.min(TOTAL_QURAN_AYAHS, Math.round(completedSet.size * ayahsPerPortion));

      // Calculate which Juz are covered
      let accum = 0;
      const newJuzList: number[] = [];
      for (const j of JUZ_LIST) {
        accum += j.totalAyahs;
        if (calculatedAyahs >= accum) {
          newJuzList.push(j.juzNumber);
        }
      }

      const isFinished = completedSet.size === totalMilestonesCount || calculatedAyahs >= TOTAL_QURAN_AYAHS;
      if (isFinished) {
        setIsCompletedCelebrationOpen(true);
      }

      return {
        ...prev,
        completedDaysList: Array.from(completedSet).sort((a: number, b: number) => a - b),
        completedAyahsCount: calculatedAyahs,
        completedJuzList: newJuzList,
        status: isFinished ? 'completed' : prev.status,
        completedAt: isFinished ? getTodayDateString() : prev.completedAt
      };
    });
  }, []);

  // Mark today completed
  const markTodayCompleted = useCallback(() => {
    if (!todayMilestone) return;
    markMilestoneCompleted(todayMilestone.dayNumber, true);
  }, [todayMilestone, markMilestoneCompleted]);

  // Reset plan
  const resetPlan = useCallback(() => {
    setActivePlan(null);
  }, []);

  // Archive and finish Khatam
  const finishKhatam = useCallback(() => {
    if (!activePlan) return;
    const today = getTodayDateString();
    const totalDaysTaken = Math.max(1, getDaysDiff(activePlan.startDate, today));

    const archiveItem: CompletedKhatamArchive = {
      id: `khatam_${Date.now()}`,
      title: activePlan.title,
      startDate: activePlan.startDate,
      completedDate: today,
      totalDaysTaken,
      plannedDays: activePlan.totalDays,
      targetPace: activePlan.targetPace,
      notes: `Alhamdulillah! Completed in ${totalDaysTaken} days.`
    };

    setCompletedArchives((prev) => [archiveItem, ...prev]);
    setIsCompletedCelebrationOpen(true);
  }, [activePlan]);

  // Reminder Settings State
  const [reminderSettings, setReminderSettings] = useState<KhatamReminderSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REMINDER_KEY);
      if (saved) {
        return { ...DEFAULT_REMINDER_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to parse reminder settings', e);
    }
    return DEFAULT_REMINDER_SETTINGS;
  });

  const updateReminderSettings = useCallback((newSettings: Partial<KhatamReminderSettings>) => {
    setReminderSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem(STORAGE_REMINDER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const requestBrowserNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      return false;
    }
    if (Notification.permission === 'granted') {
      updateReminderSettings({ notifyBrowser: true });
      return true;
    }
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      updateReminderSettings({ notifyBrowser: granted });
      return granted;
    }
    return false;
  }, [updateReminderSettings]);

  const closeCelebrationModal = useCallback(() => {
    setIsCompletedCelebrationOpen(false);
  }, []);

  const openCelebrationModal = useCallback(() => {
    setIsCompletedCelebrationOpen(true);
  }, []);

  const importKhatamData = useCallback((plan: KhatamPlan | null, archives?: CompletedKhatamArchive[], reminder?: KhatamReminderSettings) => {
    if (plan !== undefined) {
      setActivePlan(plan);
      if (plan) {
        localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(plan));
      } else {
        localStorage.removeItem(STORAGE_PLAN_KEY);
      }
    }
    if (archives && Array.isArray(archives)) {
      setCompletedArchives(archives);
      localStorage.setItem(STORAGE_ARCHIVE_KEY, JSON.stringify(archives));
    }
    if (reminder) {
      setReminderSettings(reminder);
      localStorage.setItem(STORAGE_REMINDER_KEY, JSON.stringify(reminder));
    }
  }, []);

  return (
    <KhatamContext.Provider
      value={{
        activePlan,
        milestones,
        todayMilestone,
        progressPercent,
        completedAyahs,
        totalAyahs: TOTAL_QURAN_AYAHS,
        completedJuzCount,
        daysRemaining,
        daysElapsed,
        targetDailyVerses,
        targetDailyPages,
        paceStatus,
        paceDifferenceDays,
        completedArchives,
        isCompletedCelebrationOpen,
        reminderSettings,
        updateReminderSettings,
        requestBrowserNotificationPermission,
        createPlan,
        updateCompletedAyahs,
        toggleJuzCompleted,
        markMilestoneCompleted,
        markTodayCompleted,
        resetPlan,
        finishKhatam,
        closeCelebrationModal,
        openCelebrationModal,
        importKhatamData
      }}
    >
      {children}
    </KhatamContext.Provider>
  );
};

export const useKhatam = (): KhatamContextType => {
  const context = useContext(KhatamContext);
  if (!context) {
    throw new Error('useKhatam must be used within a KhatamProvider');
  }
  return context;
};
