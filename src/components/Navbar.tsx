import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  HeartHandshake, 
  Bookmark, 
  Sliders, 
  Search, 
  Sun, 
  Moon, 
  Flame,
  Target,
  ChevronDown,
  TrendingUp,
  Check,
  Languages,
  RotateCcw,
  Calendar
} from 'lucide-react';
import { ViewTab, SurahMeta } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useStreak } from '../context/StreakContext';
import { useLanguage } from '../context/LanguageContext';
import { useReadingHistory } from '../context/ReadingHistoryContext';
import { OfflineStatusBadge } from './OfflineStatusBadge';

interface NavbarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  currentSurah: SurahMeta;
  onOpenSurahSelector?: () => void;
  onOpenSurahModal?: () => void;
  onOpenQuickJump?: () => void;
  onOpenSettings: () => void;
  onOpenStreakModal: () => void;
  bookmarksCount?: number;
  onJumpToAyah?: (surahNumber: number, ayahNumber: number) => void;
  onOpenDownloadModal?: () => void;
  selectedReciterSubfolder?: string;
  selectedEdition?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentSurah,
  onOpenSurahSelector,
  onOpenSurahModal,
  onOpenQuickJump,
  onOpenSettings,
  onOpenStreakModal,
  bookmarksCount = 0,
  onJumpToAyah,
  onOpenDownloadModal,
  selectedReciterSubfolder,
  selectedEdition
}) => {
  const { theme, toggleTheme, isLight, isSepia, isDark, isAuto, autoScheduleInfo } = useTheme();
  const { 
    streakData, 
    isReadToday, 
    isTodayGoalCompleted, 
    todayProgressPercent, 
    remainingVersesToday,
    remainingMinutesToday,
    goalPresetsVerses,
    goalPresetsMinutes,
    setGoalType,
    setDailyGoalVerses,
    setDailyGoalMinutes
  } = useStreak();
  const { language, setLanguage, isArabic, t, supportedLanguages } = useLanguage();
  const { lastReadVerse } = useReadingHistory();

  const handleOpenSelector = onOpenSurahModal || onOpenSurahSelector || (() => {});

  const [showGoalDropdown, setShowGoalDropdown] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowGoalDropdown(false);
      }
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setShowLanguageDropdown(false);
      }
    };
    if (showGoalDropdown || showLanguageDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showGoalDropdown, showLanguageDropdown]);

  const getThemeIcon = () => {
    if (isLight) return <Moon className="w-4 h-4 text-slate-700" />;
    if (isSepia) return <Sun className="w-4 h-4 text-amber-700" />;
    return <Sun className="w-4 h-4 text-amber-300" />;
  };

  const getThemeTitle = () => {
    if (isAuto) {
      return isArabic 
        ? `جدولة تلقائية نشطة: ${autoScheduleInfo?.arPeriodName || ''} (انقر للتغيير اليدوي)` 
        : `Auto-scheduled: ${autoScheduleInfo?.periodName || ''} (Click to switch manually)`;
    }
    if (isDark) return isArabic ? 'التبديل إلى الوضع الفاتح' : 'Switch to Light mode';
    if (isLight) return isArabic ? 'التبديل إلى الوضع الورقي (سيبيا)' : 'Switch to Sepia / Warm mode';
    return isArabic ? 'التبديل إلى الوضع الداكن' : 'Switch to Dark mode';
  };

  // Circular progress math
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (todayProgressPercent / 100) * circumference;

  return (
    <>
    <header 
      className={`sticky top-0 z-40 backdrop-blur-md transition-colors border-b-2 ${
        isLight 
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-sm'
          : isSepia
          ? 'bg-[#fbf7ee]/95 border-[#cfb895] text-[#2b1f17] shadow-[0_4px_16px_rgba(99,79,67,0.06)]'
          : 'bg-stone-900/95 border-stone-800 text-stone-100'
      }`}
    >
      <div className="max-w-[1480px] mx-auto px-2 sm:px-4 xl:px-6">
        <div className="flex items-center justify-between h-16 lg:h-[72px] gap-1.5 sm:gap-2 xl:gap-3">
          
          {/* Zone 1: Brand Crest & Quick Surah Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 xl:gap-3 shrink-0 min-w-0">
            <button 
              onClick={() => setActiveTab('reader')}
              className="flex items-center gap-2 text-start group focus:outline-none min-h-[40px] shrink-0 cursor-pointer"
              title={isArabic ? 'العودة للمصحف الشريف' : 'Return to Quran Reader'}
            >
              <div className={`w-9 h-9 xl:w-11 xl:h-11 rounded-full border-2 flex items-center justify-center font-arabic font-bold transition-transform group-hover:scale-105 shrink-0 ${
                isLight
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-800 shadow-xs'
                  : isSepia
                  ? 'border-[#9e6f21] bg-[#faf3e6] text-[#9e6f21] shadow-[inset_0_0_8px_rgba(158,111,33,0.2)]'
                  : 'border-amber-400/70 bg-stone-800 text-amber-300'
              }`}>
                <span className="text-xs xl:text-base leading-none">{isArabic ? 'قرآن' : 'ق'}</span>
              </div>
              <div className="hidden sm:block min-w-0">
                <span className={`font-arabic font-bold text-[15px] xl:text-[1.35rem] block leading-none whitespace-nowrap ${
                  isLight ? 'text-emerald-900' : isSepia ? 'text-[#14532d]' : 'text-emerald-300'
                }`}>
                  {isArabic ? 'مصحف المدينة الرقمي' : 'Medina Mushaf'}
                </span>
                <p className={`text-[11px] mt-1 hidden 2xl:block whitespace-nowrap ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                }`}>
                  {isArabic ? 'النسخة الفاخرة للتلاوة والتدبر والحفظ' : 'Classical Edition for Recitation & Reflection'}
                </p>
              </div>
            </button>

            {/* Quick Surah Selector Pill (hidden at 1024px–1099px so 5-tab pill rail + controls never clip) */}
            <button
              onClick={handleOpenSelector}
              className={`hidden md:flex lg:hidden min-[1100px]:flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 py-1.5 min-h-[36px] xl:min-h-[38px] rounded-xl text-xs transition-all group border whitespace-nowrap shrink-0 cursor-pointer ${
                isLight 
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : isSepia
                  ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] border-[#cfb895] text-[#2b1f17]'
                  : 'bg-stone-800/80 hover:bg-stone-750 border-stone-700 text-stone-200'
              }`}
              title={t.selectSurah}
            >
              <BookOpen className={`w-3.5 h-3.5 shrink-0 ${
                isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'
              }`} />
              <span className="font-arabic font-bold text-xs xl:text-sm max-w-[90px] xl:max-w-[120px] truncate">
                {isArabic ? `سورة ${currentSurah.name}` : `${currentSurah.number}. ${currentSurah.englishName}`}
              </span>
              <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
            </button>
          </div>

          {/* Zone 2: Desktop Navigation Tabs Pill Rail */}
          <nav className={`hidden lg:flex items-center gap-0.5 xl:gap-1 p-1 rounded-full border shrink-0 ${
            isLight
              ? 'bg-slate-100 border-slate-200'
              : isSepia
              ? 'bg-[#f1e5d2] border-[#dfd0bc]'
              : 'bg-stone-950/70 border-stone-800'
          }`}>
            {/* 1. Quran Reader */}
            <button
              onClick={() => setActiveTab('reader')}
              className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'reader'
                  ? isDark ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[#14532d] text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  : isSepia
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#e5d5bc]/70'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
              title={isArabic ? 'المصحف الشريف – قراءة الآيات والترجمة والتجويد والتدبر' : 'Quran Reader – Read verses with translation, tajweed, and commentary'}
              aria-label={isArabic ? 'المصحف الشريف' : 'Quran Reader'}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{t.tabReader}</span>
            </button>

            {/* 2. Ask AI Scholar & Search */}
            <button
              onClick={() => setActiveTab('ai-ask')}
              className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'ai-ask'
                  ? isDark ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[#14532d] text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  : isSepia
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#e5d5bc]/70'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
              title={isArabic ? 'اسأل الباحث – استفسر وتدبر في معاني القرآن الكريم والتفسير' : 'Ask Scholar – Ask questions and get answers grounded in authentic Tafsir'}
              aria-label={isArabic ? 'اسأل الباحث' : 'Ask Scholar'}
            >
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'ai-ask' ? 'text-[#dfc187]' : isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-300'}`} />
              <span>{t.tabAsk}</span>
            </button>

            {/* 3. 40 Rabbana Duas */}
            <button
              onClick={() => setActiveTab('rabbana')}
              className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'rabbana'
                  ? isDark ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[#14532d] text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  : isSepia
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#e5d5bc]/70'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
              title={isArabic ? 'أدعية ربنا – أربعون دعاءً مباركاً من آيات القرآن الكريم مع الترجمة' : 'Rabbana Duas – 40 blessed Quranic supplications with audio and translation'}
              aria-label={isArabic ? 'أدعية ربنا' : 'Rabbana Duas'}
            >
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
              <span>{t.tabDuas}</span>
            </button>

            {/* 4. Bookmarks & Notes */}
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold transition-all relative whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bookmarks'
                  ? isDark ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[#14532d] text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  : isSepia
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#e5d5bc]/70'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
              title={isArabic ? `العلامات والملاحظات (${bookmarksCount} محفوظة)` : `Bookmarks & Notes (${bookmarksCount} saved)`}
              aria-label={isArabic ? 'العلامات والملاحظات' : 'Bookmarks and Notes'}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>{t.tabBookmarks}</span>
              {bookmarksCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold tabular-nums ${
                  activeTab === 'bookmarks'
                    ? 'bg-white/20 text-white'
                    : isLight
                    ? 'bg-emerald-100 text-emerald-800'
                    : isSepia
                    ? 'bg-[#dfd0bc] text-[#2b1f17]'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {bookmarksCount}
                </span>
              )}
            </button>

            {/* 5. Khatam Al-Quran Planner */}
            <button
              onClick={() => setActiveTab('khatam')}
              className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'khatam'
                  ? isDark ? 'bg-emerald-600 text-white shadow-sm' : 'bg-[#14532d] text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  : isSepia
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#e5d5bc]/70'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
              title={isArabic ? 'مخطط الختم – جدولة ومتابعة ختم القرآن الكريم وتوزيع الأوراد' : 'Khatam Planner – Schedule and track Quran completion goals and milestones'}
              aria-label={isArabic ? 'مخطط الختم' : 'Khatam Planner'}
            >
              <Calendar className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'khatam' ? 'text-[#dfc187]' : isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-400'}`} />
              <span>{t.tabKhatam}</span>
            </button>
          </nav>

          {/* Zone 3: User Stats & Compact Action Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Mobile Surah Selector trigger */}
            <button
              onClick={handleOpenSelector}
              className={`md:hidden flex items-center gap-1 px-2 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-800'
                  : isSepia
                  ? 'bg-[#f1e7d8] border-[#cfb895] text-[#2b1f17]'
                  : 'bg-stone-800 border-stone-700 text-stone-200'
              }`}
              title={t.selectSurah}
            >
              <BookOpen className={`w-3.5 h-3.5 shrink-0 ${isSepia ? 'text-[#14532d]' : 'text-emerald-500'}`} />
              <span className="font-arabic truncate max-w-[60px]">{currentSurah.name}</span>
            </button>

            {/* Quick Jump Search */}
            {onOpenQuickJump && (
              <button
                onClick={onOpenQuickJump}
                className={`flex items-center justify-center p-1.5 sm:p-2 min-h-[34px] sm:min-h-[38px] min-w-[34px] sm:min-w-[38px] rounded-xl text-xs font-medium border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                    : isSepia
                    ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-800/80 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
                title={isArabic ? 'انتقال سريع لآية أو سورة (Ctrl+K)' : 'Quick Jump to Verse or Surah (Ctrl+K)'}
                aria-label={isArabic ? 'انتقال سريع' : 'Quick Jump'}
              >
                <Search className={`w-4 h-4 ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`} />
              </button>
            )}

            {/* Quick Resume Button (Ultra-wide only) */}
            {lastReadVerse && onJumpToAyah && (
              <button
                onClick={() => {
                  setActiveTab('reader');
                  onJumpToAyah(lastReadVerse.surahNumber, lastReadVerse.ayahNumber);
                }}
                className={`hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                  isLight
                    ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900'
                    : isSepia
                    ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] border-[#cfb895] text-[#9e6f21]'
                    : 'bg-amber-950/30 hover:bg-amber-950/60 border-amber-500/30 text-amber-300'
                }`}
                title={isArabic ? `متابعة القراءة: سورة ${lastReadVerse.surahName} آية ${lastReadVerse.ayahNumber}` : `Resume reading: Surah ${lastReadVerse.surahName} ${lastReadVerse.surahNumber}:${lastReadVerse.ayahNumber}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="font-semibold tabular-nums">{lastReadVerse.surahNumber}:{lastReadVerse.ayahNumber}</span>
              </button>
            )}

            {/* Global Language Switcher Menu */}
            <div className="relative" ref={languageDropdownRef}>
              <button
                onClick={() => setShowLanguageDropdown((prev) => !prev)}
                className={`px-1.5 sm:px-2.5 py-1.5 min-h-[34px] sm:min-h-[38px] rounded-xl border transition-all flex items-center gap-1 font-semibold text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : isSepia
                    ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] text-[#2b1f17] border-[#cfb895]'
                    : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
                }`}
                title={t.interfaceLanguage || 'Change Interface Language'}
                aria-label="Change Global Language"
              >
                <Languages className={`w-3.5 h-3.5 ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`} />
                <span>
                  {supportedLanguages.find((l) => l.code === language)?.flag || (isArabic ? 'ع' : 'EN')}
                </span>
              </button>

              {/* Language Dropdown Menu */}
              {showLanguageDropdown && (
                <div 
                  className={`fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:mt-2 sm:w-56 p-1.5 rounded-2xl border shadow-2xl z-50 animate-fade-in ${
                    isArabic ? 'sm:left-0' : 'sm:right-0'
                  } ${
                    isLight 
                      ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60' 
                      : isSepia 
                      ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-stone-400/40' 
                      : 'bg-stone-900 border-stone-700 text-stone-100 shadow-black/80'
                  }`}
                >
                  <div className={`px-3 py-2 border-b mb-1 flex items-center justify-between ${
                    isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
                  }`}>
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                    }`}>
                      {t.interfaceLanguage || 'Select Language'}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                      isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {supportedLanguages.length} {isArabic ? 'لغة' : 'Languages'}
                    </span>
                  </div>

                  <div className="space-y-0.5 max-h-60 overflow-y-auto">
                    {supportedLanguages.map((langOption) => {
                      const isSelected = language === langOption.code;
                      return (
                        <button
                          key={langOption.code}
                          onClick={() => {
                            setLanguage(langOption.code);
                            setShowLanguageDropdown(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-start cursor-pointer ${
                            isSelected
                              ? isSepia ? 'bg-[#14532d] text-white font-bold shadow-xs' : 'bg-emerald-600 text-white font-bold shadow-xs'
                              : isLight
                              ? 'hover:bg-slate-100 text-slate-700'
                              : isSepia
                              ? 'hover:bg-[#f1e5d2] text-[#2b1f17]'
                              : 'hover:bg-stone-800 text-stone-300 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-base">{langOption.flag}</span>
                            <div className="flex flex-col">
                              <span className="font-semibold">{langOption.nativeName}</span>
                              <span className={`text-[10px] ${isSelected ? 'text-emerald-100' : 'text-slate-400 dark:text-stone-500'}`}>
                                {langOption.name}
                              </span>
                            </div>
                          </div>

                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Daily Reading Goal & Streak Tracker Pill */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowGoalDropdown((prev) => !prev)}
                className={`px-1.5 sm:px-2.5 py-1.5 min-h-[34px] sm:min-h-[38px] rounded-xl border transition-all flex items-center gap-1 sm:gap-1.5 group cursor-pointer select-none whitespace-nowrap shrink-0 ${
                  isTodayGoalCompleted
                    ? isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                      : isSepia
                      ? 'bg-[#e7efe6] hover:bg-[#dbe6d9] border-[#14532d]/40 text-[#14532d]'
                      : 'bg-emerald-950/50 hover:bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-300 text-slate-700'
                    : isSepia
                    ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] border-[#cfb895] text-[#9e6f21]'
                    : 'bg-stone-800/80 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
                title={`${t.dailyGoal}: ${streakData.goalType === 'verses' ? `${streakData.todayVersesRead}/${streakData.dailyGoalVerses} ${t.ayahs}` : `${streakData.todayMinutesRead}/${streakData.dailyGoalMinutes} ${isArabic ? 'دقيقة' : 'mins'}`} (${todayProgressPercent}%). ${t.dayStreak}: ${streakData.currentStreak} ${t.days}.`}
                aria-label="Daily Reading Goal and Streak Progress"
              >
                <Flame className={`w-4 h-4 shrink-0 ${
                  isTodayGoalCompleted
                    ? isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'
                    : isSepia
                    ? 'text-[#9e6f21]'
                    : 'text-amber-500'
                }`} />

                <span className="font-bold text-xs tabular-nums">
                  {streakData.currentStreak} {isArabic ? 'ي' : 'd'}
                </span>

                <div className={`hidden sm:block lg:hidden xl:block h-3.5 w-px ${
                  isLight ? 'bg-slate-300' : isSepia ? 'bg-[#cfb895]' : 'bg-stone-700'
                }`} />

                <div className="hidden sm:flex lg:hidden xl:flex items-center gap-1.5">
                  <div className="relative w-5 h-5 flex items-center justify-center">
                    <svg className="w-5 h-5 -rotate-90" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r={radius}
                        className={`stroke-current fill-none ${
                          isLight ? 'text-slate-200' : isSepia ? 'text-[#dfd0bc]' : 'text-stone-700'
                        }`}
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r={radius}
                        className={`stroke-current fill-none transition-all duration-500 ${
                          isTodayGoalCompleted
                            ? isSepia ? 'text-[#14532d]' : 'text-emerald-500'
                            : isSepia ? 'text-[#9e6f21]' : 'text-amber-500'
                        }`}
                        strokeWidth="2.5"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    {isTodayGoalCompleted ? (
                      <Check className={`w-2.5 h-2.5 absolute ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`} />
                    ) : (
                      <Target className={`w-2.5 h-2.5 absolute ${isSepia ? 'text-[#9e6f21]' : 'text-amber-600 dark:text-amber-400'}`} />
                    )}
                  </div>

                  <span className="text-xs font-bold font-mono tabular-nums">
                    {streakData.goalType === 'verses' 
                      ? `${streakData.todayVersesRead}/${streakData.dailyGoalVerses}` 
                      : `${streakData.todayMinutesRead}/${streakData.dailyGoalMinutes}`}
                  </span>
                </div>
              </button>

              {/* Quick Goal Popover / Progress Card */}
              {showGoalDropdown && (
                <div 
                  className={`fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:mt-2 sm:w-80 rounded-2xl border shadow-2xl p-4 z-50 animate-fade-in max-h-[82dvh] overflow-y-auto ${
                    isArabic ? 'sm:left-0' : 'sm:right-0'
                  } ${
                    isLight 
                      ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60' 
                      : isSepia 
                      ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-stone-300/50' 
                      : 'bg-stone-900 border-stone-800 text-stone-100 shadow-black/80'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className={`flex items-center justify-between border-b pb-3 mb-3 ${
                    isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
                  }`}>
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${
                        isTodayGoalCompleted
                          ? isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : isSepia ? 'bg-[#9e6f21]/10 text-[#9e6f21]' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider">
                          {t.dailyGoal}
                        </h4>
                        <p className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                          {t.dailyGoal}: {streakData.goalType === 'verses' ? `${streakData.dailyGoalVerses} ${t.ayahs}` : `${streakData.dailyGoalMinutes} ${isArabic ? 'دقيقة' : 'minutes'}`}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isTodayGoalCompleted
                        ? isSepia
                          ? 'bg-[#e7efe6] text-[#14532d] border-[#14532d]/30'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                        : isSepia
                        ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
                        : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30'
                    }`}>
                      {todayProgressPercent}% {t.reachedPercent}
                    </span>
                  </div>

                  {/* Mode switcher tabs */}
                  <div className={`flex rounded-xl p-1 mb-3 border ${
                    isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#f1e5d2] border-[#dfd0bc]' : 'bg-stone-800 border-stone-700'
                  }`}>
                    <button
                      type="button"
                      onClick={() => setGoalType('verses')}
                      className={`flex-1 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                        streakData.goalType === 'verses'
                          ? isSepia ? 'bg-[#14532d] text-white shadow-xs' : 'bg-emerald-600 text-white shadow-xs'
                          : isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
                      }`}
                    >
                      {isArabic ? 'حسب الآيات' : 'By Verses'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGoalType('minutes')}
                      className={`flex-1 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                        streakData.goalType === 'minutes'
                          ? isSepia ? 'bg-[#14532d] text-white shadow-xs' : 'bg-emerald-600 text-white shadow-xs'
                          : isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
                      }`}
                    >
                      {isArabic ? 'حسب الدقائق' : 'By Minutes'}
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{t.todaysProgress}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">
                        {streakData.goalType === 'verses'
                          ? `${streakData.todayVersesRead} / ${streakData.dailyGoalVerses} ${t.ayahs}`
                          : `${streakData.todayMinutesRead} / ${streakData.dailyGoalMinutes} ${isArabic ? 'دقيقة' : 'mins'}`}
                      </span>
                    </div>

                    <div className={`w-full h-2.5 rounded-full overflow-hidden border ${
                      isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                    }`}>
                      <div 
                        className={`h-full transition-all duration-500 rounded-full ${
                          isTodayGoalCompleted
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : 'bg-gradient-to-r from-amber-500 to-emerald-500'
                        }`}
                        style={{ width: `${todayProgressPercent}%` }}
                      />
                    </div>

                    <p className={`text-[11px] pt-1 ${
                      isTodayGoalCompleted
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        : isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                    }`}>
                      {isTodayGoalCompleted
                        ? t.goalCompleted
                        : streakData.goalType === 'verses'
                        ? `${remainingVersesToday} ${t.goalRemaining}`
                        : `${remainingMinutesToday} ${isArabic ? 'دقيقة متبقية لتحقيق هدف اليوم' : 'minutes remaining today'}`}
                    </p>
                  </div>

                  {/* Quick Change Daily Goal Target */}
                  <div className="border-t pt-3 mb-3">
                    <label className={`block text-[11px] font-bold uppercase tracking-wider mb-2 ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                    }`}>
                      {t.adjustTarget}
                    </label>

                    <div className="grid grid-cols-4 gap-1.5 mb-2">
                      {(streakData.goalType === 'verses' ? goalPresetsVerses : goalPresetsMinutes).slice(0, 4).map((preset) => {
                        const currentTarget = streakData.goalType === 'verses' ? streakData.dailyGoalVerses : streakData.dailyGoalMinutes;
                        const isSelected = currentTarget === preset.value;
                        return (
                          <button
                            key={preset.value}
                            onClick={() => {
                              if (streakData.goalType === 'verses') {
                                setDailyGoalVerses(preset.value);
                              } else {
                                setDailyGoalMinutes(preset.value);
                              }
                            }}
                            className={`py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : isLight
                                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                                : isSepia
                                ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#dfd3c3] text-[#2d2319]'
                                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
                            }`}
                          >
                            {preset.value} {streakData.goalType === 'verses' ? (isArabic ? 'آية' : 'v') : (isArabic ? 'د' : 'm')}
                          </button>
                        );
                      })}
                    </div>

                    {/* Stepper for custom values */}
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                        {t.fineTune}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            if (streakData.goalType === 'verses') {
                              setDailyGoalVerses(Math.max(1, streakData.dailyGoalVerses - 1));
                            } else {
                              setDailyGoalMinutes(Math.max(1, streakData.dailyGoalMinutes - 1));
                            }
                          }}
                          className={`px-2 py-0.5 rounded border text-xs font-bold cursor-pointer ${
                            isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                          }`}
                          title="Decrease by 1"
                        >
                          -1
                        </button>
                        <span className="px-2 py-0.5 text-xs font-mono font-bold">
                          {streakData.goalType === 'verses' ? streakData.dailyGoalVerses : streakData.dailyGoalMinutes}
                        </span>
                        <button
                          onClick={() => {
                            if (streakData.goalType === 'verses') {
                              setDailyGoalVerses(Math.min(500, streakData.dailyGoalVerses + 1));
                            } else {
                              setDailyGoalMinutes(Math.min(300, streakData.dailyGoalMinutes + 1));
                            }
                          }}
                          className={`px-2 py-0.5 rounded border text-xs font-bold cursor-pointer ${
                            isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                          }`}
                          title="Increase by 1"
                        >
                          +1
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="border-t pt-2.5 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setShowGoalDropdown(false);
                        onOpenStreakModal();
                      }}
                      className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{t.fullStats}</span>
                    </button>

                    <button
                      onClick={() => setShowGoalDropdown(false)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium ${
                        isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      {t.close}
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Quick Display Theme Switcher (Dark / Light / Sepia / Auto) */}
            <button
              onClick={toggleTheme}
              className={`p-1.5 sm:p-2 min-h-[34px] sm:min-h-[38px] min-w-[34px] sm:min-w-[38px] rounded-xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : isSepia
                  ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] text-[#9e6f21] border-[#cfb895]'
                  : 'bg-stone-800 text-amber-300 border-stone-700 hover:bg-stone-700'
              }`}
              title={getThemeTitle()}
              aria-label={getThemeTitle()}
            >
              {getThemeIcon()}
            </button>

            {/* Offline Mode & Network Status Indicator Badge (hidden on narrow mobile to keep top header unclipped) */}
            <div className="hidden sm:block shrink-0">
              <OfflineStatusBadge
                currentSurah={currentSurah}
                onOpenSettings={onOpenSettings}
                onOpenDownloadModal={onOpenDownloadModal}
                selectedReciterSubfolder={selectedReciterSubfolder}
                selectedEdition={selectedEdition}
              />
            </div>

            {/* Settings Dialog Button */}
            <button
              onClick={onOpenSettings}
              className={`p-1.5 sm:p-2 min-h-[34px] sm:min-h-[38px] min-w-[34px] sm:min-w-[38px] rounded-xl border transition-all flex items-center justify-center cursor-pointer shrink-0 ${
                isLight
                  ? 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200 hover:text-slate-900'
                  : isSepia
                  ? 'bg-[#f1e7d8] text-[#2b1f17] border-[#cfb895] hover:bg-[#e8dcc8]'
                  : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
              }`}
              title={isArabic ? 'الإعدادات والتخصيص – الخطوط، الترجمة، التجويد، والحفظ' : 'Preferences & Settings – Customize fonts, translations, tajweed, and hifz mode'}
              aria-label={t.settings}
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </header>

    {/* Mobile Fixed Bottom Navigation Bar - Core 5 Pillars in Thumb Zone */}
    <nav
      aria-label={isArabic ? 'التنقل الرئيسي' : 'Primary Mobile Navigation'}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 py-1 px-1.5 gap-1 border-t-2 backdrop-blur-xl transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]'
          : isSepia
          ? 'bg-[#fbf7ee]/95 border-[#cfb895] shadow-[0_-4px_20px_rgba(99,79,67,0.08)]'
          : 'bg-stone-950/95 border-stone-800 shadow-[0_-4px_20px_rgba(0,0,0,0.45)]'
      }`}
      style={{ paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))' }}
    >
      {/* 1. Reader */}
      <button
        onClick={() => setActiveTab('reader')}
        className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[46px] ${
          activeTab === 'reader' 
            ? isDark ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'bg-[#14532d] text-white shadow-xs font-semibold'
            : isLight
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            : isSepia
            ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
            : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
        }`}
        title={isArabic ? 'المصحف الشريف – قراءة الآيات' : 'Quran Reader – Read verses'}
        aria-label={isArabic ? 'المصحف الشريف' : 'Quran Reader'}
      >
        <BookOpen className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] leading-tight truncate max-w-full">{t.tabReader}</span>
      </button>
      
      {/* 2. Ask AI Scholar & Search */}
      <button
        onClick={() => setActiveTab('ai-ask')}
        className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[46px] ${
          activeTab === 'ai-ask'
            ? isDark ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'bg-[#14532d] text-white shadow-xs font-semibold'
            : isLight
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            : isSepia
            ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
            : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
        }`}
        title={isArabic ? 'اسأل الباحث' : 'Ask Scholar'}
        aria-label={isArabic ? 'اسأل الباحث' : 'Ask Scholar'}
      >
        <Sparkles className={`w-4 h-4 mb-0.5 ${activeTab === 'ai-ask' ? 'text-[#dfc187]' : isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-300'}`} />
        <span className="text-[10px] leading-tight truncate max-w-full">{t.tabAsk}</span>
      </button>
      
      {/* 3. 40 Rabbana Duas */}
      <button
        onClick={() => setActiveTab('rabbana')}
        className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[46px] ${
          activeTab === 'rabbana'
            ? isDark ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'bg-[#14532d] text-white shadow-xs font-semibold'
            : isLight
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            : isSepia
            ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
            : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
        }`}
        title={isArabic ? 'أدعية ربنا (٤٠ دعاء)' : '40 Rabbana Duas'}
        aria-label={isArabic ? 'أدعية ربنا' : 'Rabbana Duas'}
      >
        <HeartHandshake className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] leading-tight truncate max-w-full">{t.tabDuas}</span>
      </button>
      
      {/* 4. Bookmarks & Notes */}
      <button
        onClick={() => setActiveTab('bookmarks')}
        className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[46px] relative ${
          activeTab === 'bookmarks' 
            ? isDark ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'bg-[#14532d] text-white shadow-xs font-semibold'
            : isLight
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            : isSepia
            ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
            : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
        }`}
        title={isArabic ? `العلامات والملاحظات (${bookmarksCount})` : `Bookmarks (${bookmarksCount})`}
        aria-label={isArabic ? 'العلامات والملاحظات' : 'Bookmarks'}
      >
        <div className="relative">
          <Bookmark className="w-4 h-4 mb-0.5" />
          {bookmarksCount > 0 && (
            <span className="absolute -top-1 -right-2 w-3.5 h-3.5 rounded-full bg-[#9e6f21] text-white text-[9px] font-bold flex items-center justify-center">
              {bookmarksCount > 9 ? '9+' : bookmarksCount}
            </span>
          )}
        </div>
        <span className="text-[10px] leading-tight truncate max-w-full">{t.tabBookmarks}</span>
      </button>

      {/* 5. Khatam Planner */}
      <button
        onClick={() => setActiveTab('khatam')}
        className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[46px] ${
          activeTab === 'khatam' 
            ? isDark ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'bg-[#14532d] text-white shadow-xs font-semibold'
            : isLight
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            : isSepia
            ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
            : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
        }`}
        title={isArabic ? 'مخطط الختم والمتابعة' : 'Khatam Planner'}
        aria-label={isArabic ? 'مخطط الختم' : 'Khatam Planner'}
      >
        <Calendar className={`w-4 h-4 mb-0.5 ${activeTab === 'khatam' ? 'text-[#dfc187]' : isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-400'}`} />
        <span className="text-[10px] leading-tight truncate max-w-full">{t.tabKhatam}</span>
      </button>
    </nav>
    </>
  );
};
