import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ThemeMode, ThemeSetting, ThemeScheduleConfig, ThemeScheduleMode } from '../types';

export const DEFAULT_SCHEDULE_CONFIG: ThemeScheduleConfig = {
  mode: 'solar_auto',
  dayTheme: 'light',
  nightTheme: 'dark',
  twilightTheme: 'sepia',
  dayStartTime: '06:00',
  nightStartTime: '18:30',
  fajrTime: '05:00',
  maghribTime: '18:30',
  fajrToMaghribTheme: 'light',
  maghribToFajrTheme: 'dark',
};

export interface AutoScheduleInfo {
  periodName: string;
  arPeriodName: string;
  description: string;
  currentLocalTime: string;
  nextTransition?: string;
  mode: ThemeScheduleMode;
}

interface ThemeContextType {
  theme: ThemeMode;
  themeSetting: ThemeSetting;
  setTheme: (theme: ThemeMode) => void;
  setThemeSetting: (setting: ThemeSetting) => void;
  scheduleConfig: ThemeScheduleConfig;
  setScheduleConfig: (config: Partial<ThemeScheduleConfig>) => void;
  toggleTheme: () => void;
  isDark: boolean;
  isLight: boolean;
  isSepia: boolean;
  isAuto: boolean;
  autoScheduleInfo: AutoScheduleInfo;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Helper to convert "HH:MM" string to decimal hours
function parseTimeToDecimal(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h + m / 60;
}

// Calculate current theme based on user's selected schedule configuration
export const calculateScheduledTheme = (
  config: ThemeScheduleConfig
): { mode: ThemeMode; periodName: string; arPeriodName: string; description: string; nextTransition?: string } => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const decimalHour = hours + minutes / 60;

  if (config.mode === 'system') {
    const isSystemDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return {
      mode: isSystemDark ? 'dark' : 'light',
      periodName: isSystemDark ? 'System (Dark Appearance)' : 'System (Light Appearance)',
      arPeriodName: isSystemDark ? 'مظهر النظام (داكن)' : 'مظهر النظام (فاتح)',
      description: 'Synchronized with your device operating system theme setting.',
      nextTransition: 'Syncs live with OS changes'
    };
  }

  if (config.mode === 'maghrib_to_fajr') {
    const fajrDec = parseTimeToDecimal(config.fajrTime || '05:00');
    const maghribDec = parseTimeToDecimal(config.maghribTime || '18:30');

    // Daytime: Between Fajr and Maghrib
    const isDaytime = decimalHour >= fajrDec && decimalHour < maghribDec;

    if (isDaytime) {
      return {
        mode: config.fajrToMaghribTheme || 'light',
        periodName: 'Fajr to Maghrib (Daytime)',
        arPeriodName: 'من الفجر إلى المغرب (نهاري)',
        description: `Active daytime prayer window until Maghrib (${config.maghribTime || '18:30'}).`,
        nextTransition: `Maghrib (${config.maghribTime || '18:30'}) -> ${config.maghribToFajrTheme || 'dark'}`
      };
    }

    // Nighttime: Between Maghrib and Fajr
    return {
      mode: config.maghribToFajrTheme || 'dark',
      periodName: 'Maghrib to Fajr (Night / Tahajjud)',
      arPeriodName: 'من المغرب إلى الفجر (ليلي / تهجد)',
      description: `Active Islamic night window until Fajr dawn (${config.fajrTime || '05:00'}).`,
      nextTransition: `Fajr (${config.fajrTime || '05:00'}) -> ${config.fajrToMaghribTheme || 'light'}`
    };
  }

  if (config.mode === 'custom') {
    const dayStartDec = parseTimeToDecimal(config.dayStartTime || '06:00');
    const nightStartDec = parseTimeToDecimal(config.nightStartTime || '18:30');

    const isDay = decimalHour >= dayStartDec && decimalHour < nightStartDec;

    if (isDay) {
      return {
        mode: config.dayTheme || 'light',
        periodName: `Custom Daytime (${config.dayStartTime})`,
        arPeriodName: `النهاري المخصص (${config.dayStartTime})`,
        description: `Custom daylight window until ${config.nightStartTime}.`,
        nextTransition: `${config.nightStartTime} -> ${config.nightTheme || 'dark'}`
      };
    }

    return {
      mode: config.nightTheme || 'dark',
      periodName: `Custom Nighttime (${config.nightStartTime})`,
      arPeriodName: `الليلي المخصص (${config.nightStartTime})`,
      description: `Custom nighttime window until ${config.dayStartTime}.`,
      nextTransition: `${config.dayStartTime} -> ${config.dayTheme || 'light'}`
    };
  }

  // Default: 'solar_auto' (3-phase Circadian schedule)
  // Phase 1: Daylight (06:00 to 17:00) -> Light
  if (decimalHour >= 6.0 && decimalHour < 17.0) {
    return {
      mode: 'light',
      periodName: 'Daylight / Morning',
      arPeriodName: 'نهاري / صباحي ناصع',
      description: 'High contrast clean daylight theme for morning & afternoon focus.',
      nextTransition: '17:00 (Sunset) -> Sepia'
    };
  }

  // Phase 2: Sunset / Twilight (17:00 to 20:30) -> Warm Sepia (Mushaf parchment)
  if (decimalHour >= 17.0 && decimalHour < 20.5) {
    return {
      mode: 'sepia',
      periodName: 'Sunset / Evening Twilight',
      arPeriodName: 'غروب / شفق مسائي دافئ',
      description: 'Warm antique parchment tones for dusk and twilight recitation.',
      nextTransition: '20:30 (Isha) -> Dark'
    };
  }

  // Phase 3: Night (20:30 to 06:00) -> Obsidian Dark
  return {
    mode: 'dark',
    periodName: 'Night / Tahajjud',
    arPeriodName: 'ليلي / تهجد وسكون',
    description: 'Deep eye-safe obsidian tones for evening, Isha, and night prayers.',
    nextTransition: '06:00 (Sunrise) -> Light'
  };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeSetting, setThemeSettingState] = useState<ThemeSetting>(() => {
    const saved = localStorage.getItem('ai_quran_theme_setting');
    if (saved === 'auto' || saved === 'light' || saved === 'dark' || saved === 'sepia') {
      return saved;
    }
    const legacy = localStorage.getItem('ai_quran_theme');
    if (legacy === 'light' || legacy === 'dark' || legacy === 'sepia') {
      return legacy;
    }
    return 'sepia';
  });

  const [scheduleConfig, setScheduleConfigState] = useState<ThemeScheduleConfig>(() => {
    const saved = localStorage.getItem('ai_quran_theme_schedule_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SCHEDULE_CONFIG, ...parsed };
      } catch {
        return DEFAULT_SCHEDULE_CONFIG;
      }
    }
    return DEFAULT_SCHEDULE_CONFIG;
  });

  const [scheduledInfo, setScheduledInfo] = useState(() => calculateScheduledTheme(scheduleConfig));
  const [currentTimeStr, setCurrentTimeStr] = useState(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });

  // Periodically evaluate scheduled theme every 15 seconds
  useEffect(() => {
    const checkSchedule = () => {
      setScheduledInfo(calculateScheduledTheme(scheduleConfig));
      setCurrentTimeStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };

    checkSchedule();
    const timer = setInterval(checkSchedule, 15000);
    return () => clearInterval(timer);
  }, [scheduleConfig]);

  // System prefers-color-scheme listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (themeSetting === 'auto' && scheduleConfig.mode === 'system') {
        setScheduledInfo(calculateScheduledTheme(scheduleConfig));
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [themeSetting, scheduleConfig]);

  // Determine effective theme
  const effectiveTheme: ThemeMode = themeSetting === 'auto' ? scheduledInfo.mode : themeSetting;

  const setTheme = (newTheme: ThemeMode) => {
    setThemeSettingState(newTheme);
    localStorage.setItem('ai_quran_theme_setting', newTheme);
    localStorage.setItem('ai_quran_theme', newTheme);
  };

  const setThemeSetting = (setting: ThemeSetting) => {
    setThemeSettingState(setting);
    localStorage.setItem('ai_quran_theme_setting', setting);
    if (setting !== 'auto') {
      localStorage.setItem('ai_quran_theme', setting);
    }
  };

  const setScheduleConfig = (partial: Partial<ThemeScheduleConfig>) => {
    setScheduleConfigState((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem('ai_quran_theme_schedule_config', JSON.stringify(next));
      setScheduledInfo(calculateScheduledTheme(next));
      return next;
    });
  };

  const toggleTheme = () => {
    setThemeSettingState((prev) => {
      let next: ThemeSetting;
      if (prev === 'auto') next = 'light';
      else if (prev === 'light') next = 'sepia';
      else if (prev === 'sepia') next = 'dark';
      else next = 'auto';

      localStorage.setItem('ai_quran_theme_setting', next);
      if (next !== 'auto') {
        localStorage.setItem('ai_quran_theme', next);
      }
      return next;
    });
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'sepia');
    root.classList.add(effectiveTheme);
    root.setAttribute('data-theme', effectiveTheme);

    // Update theme-color meta tag for mobile status bar
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    
    if (effectiveTheme === 'dark') {
      metaThemeColor.setAttribute('content', '#0c0a09');
    } else if (effectiveTheme === 'light') {
      metaThemeColor.setAttribute('content', '#fafaf9');
    } else {
      metaThemeColor.setAttribute('content', '#f5ede0');
    }
  }, [effectiveTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme: effectiveTheme,
        themeSetting,
        setTheme,
        setThemeSetting,
        scheduleConfig,
        setScheduleConfig,
        toggleTheme,
        isDark: effectiveTheme === 'dark',
        isLight: effectiveTheme === 'light',
        isSepia: effectiveTheme === 'sepia',
        isAuto: themeSetting === 'auto',
        autoScheduleInfo: {
          periodName: scheduledInfo.periodName,
          arPeriodName: scheduledInfo.arPeriodName,
          description: scheduledInfo.description,
          currentLocalTime: currentTimeStr,
          nextTransition: scheduledInfo.nextTransition,
          mode: scheduleConfig.mode
        }
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
