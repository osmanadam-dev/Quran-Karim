import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  Target, 
  CheckCircle2, 
  CheckCircle, 
  Sparkles, 
  BookOpen, 
  Award, 
  RotateCcw, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  Flame, 
  TrendingUp, 
  ArrowRight, 
  Play, 
  Sunrise, 
  Sun, 
  Sunset, 
  Moon, 
  Check, 
  Sliders, 
  Plus, 
  HeartHandshake, 
  HelpCircle,
  AlertCircle,
  Bell,
  BellRing,
  CircleDot
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useKhatam } from '../context/KhatamContext';
import { KhatamProgressRing } from './KhatamProgressRing';

import { 
  KHATAM_PRESETS, 
  JUZ_LIST, 
  TOTAL_QURAN_AYAHS, 
  TOTAL_QURAN_PAGES, 
  TOTAL_QURAN_JUZ, 
  KHATAM_DUA,
  getTodayDateString,
  addDaysToDate,
  getDaysDiff
} from '../data/khatamData';
import { KhatamPacePreset, KhatamDayMilestone, JuzMetadataItem } from '../types';

interface KhatamPlannerViewProps {
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
}

export const KhatamPlannerView: React.FC<KhatamPlannerViewProps> = ({ onJumpToAyah }) => {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();
  const {
    activePlan,
    milestones,
    todayMilestone,
    progressPercent,
    completedAyahs,
    totalAyahs,
    completedJuzCount,
    daysRemaining,
    daysElapsed,
    targetDailyVerses,
    targetDailyPages,
    paceStatus,
    paceDifferenceDays,
    completedArchives,
    reminderSettings,
    updateReminderSettings,
    requestBrowserNotificationPermission,
    createPlan,
    updateCompletedAyahs,
    toggleJuzCompleted,
    markMilestoneCompleted,
    markTodayCompleted,
    resetPlan,
    openCelebrationModal
  } = useKhatam();

  // Wizard / Configurator State
  const [isConfiguring, setIsConfiguring] = useState(!activePlan);
  const [selectedPresetId, setSelectedPresetId] = useState<KhatamPacePreset>('30-days');
  const [customDays, setCustomDays] = useState<number>(30);
  const [customTargetDate, setCustomTargetDate] = useState<string>(() => addDaysToDate(getTodayDateString(), 30));
  const [startPointOption, setStartPointOption] = useState<'beginning' | 'juz'>('beginning');
  const [selectedStartJuz, setSelectedStartJuz] = useState<number>(1);

  // Filter & Search for Milestones Table
  const [milestoneFilter, setMilestoneFilter] = useState<'all' | 'remaining' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'today' | 'd3-ring' | 'juz-grid' | 'schedule' | 'dua' | 'history'>('today');

  // Handle Preset change
  const handleSelectPreset = (preset: typeof KHATAM_PRESETS[0]) => {
    setSelectedPresetId(preset.id);
    setCustomDays(preset.days);
    setCustomTargetDate(addDaysToDate(getTodayDateString(), preset.days));
  };

  // Handle Target Date change
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setCustomTargetDate(newDate);
    const today = getTodayDateString();
    const diff = getDaysDiff(today, newDate);
    if (diff > 0) {
      setCustomDays(diff);
      setSelectedPresetId('custom');
    }
  };

  // Handle Custom Days change
  const handleCustomDaysChange = (daysVal: number) => {
    const validDays = Math.max(1, Math.min(730, daysVal));
    setCustomDays(validDays);
    setSelectedPresetId('custom');
    setCustomTargetDate(addDaysToDate(getTodayDateString(), validDays));
  };

  // Save new plan
  const handleSavePlan = () => {
    const startSurah = startPointOption === 'beginning' ? 1 : JUZ_LIST[selectedStartJuz - 1].startSurahNumber;
    const startAyah = startPointOption === 'beginning' ? 1 : JUZ_LIST[selectedStartJuz - 1].startAyahNumber;

    createPlan(customDays, selectedPresetId, customTargetDate, startSurah, startAyah);
    setIsConfiguring(false);
    setActiveSubTab('today');
  };

  // Filtered milestones
  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      if (milestoneFilter === 'completed' && !m.isCompleted) return false;
      if (milestoneFilter === 'remaining' && m.isCompleted) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSurah = m.startSurahName.toLowerCase().includes(q) || m.endSurahName.toLowerCase().includes(q);
        const matchesDay = `day ${m.dayNumber}`.includes(q) || `يوم ${m.dayNumber}`.includes(q);
        const matchesDate = m.dateStr.includes(q);
        return matchesSurah || matchesDay || matchesDate;
      }
      return true;
    });
  }, [milestones, milestoneFilter, searchQuery]);

  // Prayer portions calculations for today
  const prayerPortions = useMemo(() => {
    const pages = todayMilestone ? todayMilestone.estimatedPages : targetDailyPages;
    const ayahs = todayMilestone ? todayMilestone.versesCount : targetDailyVerses;

    const pagesEach = Math.max(0.5, Math.round((pages / 5) * 10) / 10);
    const ayahsEach = Math.max(1, Math.round(ayahs / 5));

    return [
      { name: isArabic ? 'الفجر' : 'Fajr', icon: Sunrise, pages: pagesEach, ayahs: ayahsEach, time: isArabic ? 'بعد صلاة الفجر' : 'After Fajr' },
      { name: isArabic ? 'الظهر' : 'Dhuhr', icon: Sun, pages: pagesEach, ayahs: ayahsEach, time: isArabic ? 'بعد صلاة الظهر' : 'After Dhuhr' },
      { name: isArabic ? 'العصر' : 'Asr', icon: Sun, pages: pagesEach, ayahs: ayahsEach, time: isArabic ? 'بعد صلاة العصر' : 'After Asr' },
      { name: isArabic ? 'المغرب' : 'Maghrib', icon: Sunset, pages: pagesEach, ayahs: ayahsEach, time: isArabic ? 'بعد صلاة المغرب' : 'After Maghrib' },
      { name: isArabic ? 'العشاء' : 'Isha', icon: Moon, pages: pagesEach, ayahs: ayahsEach, time: isArabic ? 'بعد صلاة العشاء' : 'After Isha' },
    ];
  }, [todayMilestone, targetDailyPages, targetDailyVerses, isArabic]);

  return (
    <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-6 animate-fade-in">
      
      {/* Header Banner with Islamic Calligraphy & Khatam Motivation */}
      <div className={`relative rounded-[28px] p-4 sm:p-8 overflow-hidden border shadow-md ${
        isLight
          ? 'bg-gradient-to-br from-[#14532d] via-emerald-800 to-teal-900 text-white border-[#14532d] shadow-emerald-950/20'
          : isSepia
          ? 'bg-gradient-to-br from-[#14532d] via-[#175f34] to-[#0f3f22] text-[#fbf7ee] border-[#9e6f21] shadow-[0_12px_32px_rgba(99,79,67,0.14)]'
          : 'bg-gradient-to-br from-stone-900 via-stone-850 to-emerald-950 text-stone-100 border-stone-800 shadow-black/80'
      }`}>
        {/* Background Islamic Geometric Pattern Watermark */}
        <div className="absolute -right-12 -bottom-12 opacity-10 text-white pointer-events-none select-none">
          <BookOpen className="w-80 h-80" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>{isArabic ? 'مخطط ختم القرآن الكريم' : 'Khatam Al-Quran Planner'}</span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold font-arabic tracking-tight">
              {isArabic ? 'خطة وجدول ختم القرآن الكريم' : 'Khatam Al-Quran Planner & Recitation Schedule'}
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 dark:text-stone-300 leading-relaxed font-arabic">
              {isArabic 
                ? '«اقْرَؤُوا القُرْآنَ فإنَّه يَأْتي يَومَ القِيامَةِ شَفِيعًا لأَصْحابِهِ» — خطط لختمك القادم بدقة مع توزيع مريح على الصلوات الخمس.'
                : '"Recite the Quran, for it will come as an intercessor for its companions on the Day of Resurrection." (Muslim) — Calculate your personalized recitation schedule and stay on target.'}
            </p>
          </div>

          {/* Quick Plan Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {activePlan && !isConfiguring && (
              <button
                onClick={() => setIsConfiguring(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs sm:text-sm font-semibold transition-all backdrop-blur-xs cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>{isArabic ? 'تعديل الخطة' : 'Adjust Plan'}</span>
              </button>
            )}

            <button
              onClick={openCelebrationModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs sm:text-sm font-bold shadow-md transition-transform hover:scale-105 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 text-emerald-900" />
              <span>{isArabic ? 'دعاء الختم' : 'Khatam Du\'a'}</span>
            </button>
          </div>
        </div>

        {/* Live Active Plan Stats Bar (When plan is active) */}
        {activePlan && !isConfiguring && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/15 text-center">
            <div className="bg-black/20 rounded-2xl p-3 backdrop-blur-xs border border-white/10">
              <span className="text-[11px] opacity-80 block uppercase tracking-wider font-semibold">
                {isArabic ? 'نسبة الإنجاز' : 'Total Progress'}
              </span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-amber-300">
                {progressPercent}%
              </span>
              <span className="text-[10px] opacity-75 block">
                {completedAyahs} / {TOTAL_QURAN_AYAHS} {isArabic ? 'آية' : 'Ayahs'}
              </span>
            </div>

            <div className="bg-black/20 rounded-2xl p-3 backdrop-blur-xs border border-white/10">
              <span className="text-[11px] opacity-80 block uppercase tracking-wider font-semibold">
                {isArabic ? 'الأجزاء المكتملة' : 'Juz Completed'}
              </span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-300">
                {completedJuzCount} / {TOTAL_QURAN_JUZ}
              </span>
              <span className="text-[10px] opacity-75 block">
                {TOTAL_QURAN_JUZ - completedJuzCount} {isArabic ? 'أجزاء متبقية' : 'Juz Remaining'}
              </span>
            </div>

            <div className="bg-black/20 rounded-2xl p-3 backdrop-blur-xs border border-white/10">
              <span className="text-[11px] opacity-80 block uppercase tracking-wider font-semibold">
                {isArabic ? 'الورد اليومي المطلوب' : 'Daily Required'}
              </span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-amber-300">
                {targetDailyPages} {isArabic ? 'صفحة' : 'Pages'}
              </span>
              <span className="text-[10px] opacity-75 block">
                ~{targetDailyVerses} {isArabic ? 'آية يومياً' : 'ayahs / day'}
              </span>
            </div>

            <div className="bg-black/20 rounded-2xl p-3 backdrop-blur-xs border border-white/10">
              <span className="text-[11px] opacity-80 block uppercase tracking-wider font-semibold">
                {isArabic ? 'حالة الوتيرة' : 'Pace Health'}
              </span>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <span className={`text-base sm:text-lg font-bold ${
                  paceStatus === 'ahead'
                    ? 'text-emerald-300'
                    : paceStatus === 'behind'
                    ? 'text-amber-300'
                    : 'text-sky-300'
                }`}>
                  {paceStatus === 'ahead'
                    ? (isArabic ? `متقدم (+${paceDifferenceDays} يوم)` : `Ahead (+${paceDifferenceDays}d)`)
                    : paceStatus === 'behind'
                    ? (isArabic ? `متأخر (-${paceDifferenceDays} يوم)` : `Behind (-${paceDifferenceDays}d)`)
                    : (isArabic ? 'على المسار تماماً' : 'On Track')}
                </span>
              </div>
              <span className="text-[10px] opacity-75 block">
                {daysRemaining} {isArabic ? 'أيام متبقية للهدف' : 'days left to target'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Configuration Wizard Modal/Card (When creating or editing plan) */}
      {isConfiguring && (
        <div className={`rounded-[28px] border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4 border-inherit">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${isSepia ? 'font-arabic text-[#14532d]' : ''}`}>
                {activePlan ? (isArabic ? 'تخصيص خطة الختم' : 'Customize Khatam Plan') : (isArabic ? 'إنشاء خطة ختم جديدة' : 'Create Your Khatam Plan')}
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                {isArabic ? 'حدد المدة المستهدفة وسنقوم بحساب الورد اليومي وجدول التلاوة مع التوزيع على الصلوات' : 'Select your desired duration or completion date, and we will calculate your daily schedule.'}
              </p>
            </div>

            {activePlan && (
              <button
                onClick={() => setIsConfiguring(false)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                }`}
              >
                {isArabic ? 'إلغاء' : 'Cancel'}
              </button>
            )}
          </div>

          {/* Preset Duration Cards Grid */}
          <div className="space-y-3">
            <label className={`block text-xs font-bold uppercase tracking-wider ${
              isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
            }`}>
              {isArabic ? 'اختر وتيرة الختم المستهدفة' : 'Select Target Pace & Duration'}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {KHATAM_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? isLight
                          ? 'bg-emerald-50/90 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md text-emerald-950'
                          : isSepia
                          ? 'bg-[#eedfc9] border-amber-600 ring-2 ring-amber-600/20 shadow-md text-[#2d2319]'
                          : 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-100 shadow-md'
                        : isLight
                        ? 'bg-slate-50 hover:bg-slate-100/90 border-slate-200 text-slate-800'
                        : isSepia
                        ? 'bg-[#eae0d0]/60 hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-800/60 hover:bg-stone-800 border-stone-700 text-stone-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-bold text-sm sm:text-base">
                          {isArabic ? preset.labelArabic : preset.label}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isLight ? 'bg-slate-200 text-slate-700 border-slate-300' : 'bg-stone-700 text-stone-300 border-stone-600'
                        }`}>
                          {isArabic ? preset.tagArabic : preset.tag}
                        </span>
                      </div>

                      <p className={`text-xs line-clamp-2 mb-3 ${
                        isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {isArabic ? preset.descriptionArabic : preset.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between text-xs font-mono font-bold">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {preset.dailyPages} {isArabic ? 'صفحة/يوم' : 'pages/day'}
                      </span>
                      <span className={`text-[11px] font-normal ${
                        isLight ? 'text-slate-500' : 'text-stone-400'
                      }`}>
                        ~{preset.pagesPerPrayer} {isArabic ? 'صفحة/صلاة' : 'pg/prayer'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Days or Calendar Date Picker */}
          <div className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-4 ${
            isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eae0d0]/50 border-[#dfd3c3]' : 'bg-stone-800/40 border-stone-700'
          }`}>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                {isArabic ? 'أو حدد عدد الأيام المخصصة' : 'Or Enter Custom Number of Days'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="730"
                  value={customDays}
                  onChange={(e) => handleCustomDaysChange(parseInt(e.target.value) || 1)}
                  className={`w-24 sm:w-32 px-3 py-2 rounded-xl border text-sm font-bold font-mono ${
                    isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-stone-900 border-stone-700 text-stone-100'
                  }`}
                />
                <span className="text-xs font-semibold">
                  {isArabic ? 'يوماً' : 'days'} ({Math.round((customDays / 30) * 10) / 10} {isArabic ? 'شهراً' : 'months'})
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                {isArabic ? 'تاريخ الختم المستهدف' : 'Target Completion Date'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={customTargetDate}
                  min={addDaysToDate(getTodayDateString(), 1)}
                  onChange={handleDateChange}
                  className={`w-full sm:w-auto px-3 py-2 rounded-xl border text-sm font-medium ${
                    isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-stone-900 border-stone-700 text-stone-100'
                  }`}
                />
                <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                  ({customDays} {isArabic ? 'يوماً من اليوم' : 'days from today'})
                </span>
              </div>
            </div>
          </div>

          {/* Schedule Calculation Summary Box */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : isSepia ? 'bg-[#eedfc9] border-[#dfd3c3] text-[#2d2319]' : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
          }`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="font-bold text-sm">
                  {isArabic ? `الجدول المحسوب لختم خلال ${customDays} يوماً:` : `Calculated Schedule for ${customDays}-Day Khatam:`}
                </h4>
              </div>
              <p className="text-xs opacity-90">
                {isArabic 
                  ? `وردك اليومي سيكون حوالي ${Math.round((TOTAL_QURAN_PAGES / customDays) * 10) / 10} صفحة (~${Math.ceil(TOTAL_QURAN_AYAHS / customDays)} آية) — ما يعادل ${Math.round((TOTAL_QURAN_PAGES / customDays / 5) * 10) / 10} صفحة بعد كل صلاة.`
                  : `Your daily portion will be ~${Math.round((TOTAL_QURAN_PAGES / customDays) * 10) / 10} pages (~${Math.ceil(TOTAL_QURAN_AYAHS / customDays)} ayahs) — around ${Math.round((TOTAL_QURAN_PAGES / customDays / 5) * 10) / 10} pages after each of the 5 prayers.`}
              </p>
            </div>

            <button
              onClick={handleSavePlan}
              className="px-6 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#15803d] text-white font-bold text-sm shadow-md shadow-emerald-950/20 transition-all hover:scale-105 shrink-0 cursor-pointer"
            >
              {isArabic ? 'بدء وتثبيت الخطة الآن' : 'Save & Start Khatam'}
            </button>
          </div>
        </div>
      )}

      {/* Main Active Plan Dashboard */}
      {activePlan && !isConfiguring && (
        <div className="space-y-6">
          
          {/* Sub Navigation Bar */}
          <div className={`flex items-center gap-1 p-1.5 rounded-2xl border overflow-x-auto no-scrollbar ${
            isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#f1e5d2] border-[#cfb895]' : 'bg-stone-900 border-stone-800'
          }`}>
            <button
              onClick={() => setActiveSubTab('today')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === 'today'
                  ? isDark ? 'bg-emerald-600 text-white shadow-xs' : 'bg-[#14532d] text-white shadow-xs'
                  : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17]' : 'text-stone-300 hover:text-white'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>{isArabic ? 'ورد اليوم والصلوات' : 'Today\'s Portion'}</span>
            </button>

            <button
              onClick={() => setActiveSubTab('d3-ring')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === 'd3-ring'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300 hover:text-white'
              }`}
            >
              <CircleDot className="w-4 h-4" />
              <span>{isArabic ? 'حلقة التقدم (D3 Ring)' : 'Progress Ring'}</span>
            </button>

            <button
              onClick={() => setActiveSubTab('juz-grid')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === 'juz-grid'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{isArabic ? 'شبكة الأجزاء الثلاثين (30)' : '30-Juz Tracker Grid'}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeSubTab === 'juz-grid' ? 'bg-white/20 text-white' : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
              }`}>
                {completedJuzCount}/30
              </span>
            </button>

            <button
              onClick={() => setActiveSubTab('schedule')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === 'schedule'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{isArabic ? 'الجدول الكامل والمحطات' : 'Full Milestone Schedule'}</span>
            </button>

            <button
              onClick={() => setActiveSubTab('dua')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === 'dua'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>{isArabic ? 'دعاء الختم المبارك' : 'Khatam Du\'a'}</span>
            </button>

            {completedArchives.length > 0 && (
              <button
                onClick={() => setActiveSubTab('history')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeSubTab === 'history'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300 hover:text-white'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>{isArabic ? 'سجل الختمات السابقة' : 'Past Khatams'}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  activeSubTab === 'history' ? 'bg-white/20 text-white' : 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                }`}>
                  {completedArchives.length}
                </span>
              </button>
            )}
          </div>

          {/* TAB 0: Interactive D3 Khatam Progress Ring */}
          {activeSubTab === 'd3-ring' && (
            <div className="space-y-6">
              <KhatamProgressRing
                onJumpToAyah={onJumpToAyah}
              />
            </div>
          )}

          {/* TAB 1: Today's Assigned Portion & 5-Prayer Breakdown */}
          {activeSubTab === 'today' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Cols: Today's Reading Card */}
              <div className={`lg:col-span-2 rounded-3xl border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-900'
                  : isSepia
                  ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                  : 'bg-stone-900 border-stone-800 text-stone-100'
              }`}>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {todayMilestone 
                          ? `${isArabic ? 'اليوم' : 'Day'} ${todayMilestone.dayNumber} ${isArabic ? 'من' : 'of'} ${activePlan.totalDays}`
                          : (isArabic ? 'ورد اليوم' : 'Today\'s Portion')}
                      </span>
                      <span>• {todayMilestone?.dateStr}</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold font-arabic">
                      {todayMilestone 
                        ? `${todayMilestone.startSurahName} (${todayMilestone.startSurah}:${todayMilestone.startAyah}) ➔ ${todayMilestone.endSurahName} (${todayMilestone.endSurah}:${todayMilestone.endAyah})`
                        : (isArabic ? 'ورد اليوم المبارك' : 'Today\'s Quran Recitation')}
                    </h3>
                  </div>

                  {/* Completion Status Badge & Button */}
                  {todayMilestone && (
                    <button
                      onClick={markTodayCompleted}
                      className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                        todayMilestone.isCompleted
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : isLight
                          ? 'bg-slate-100 hover:bg-emerald-50 hover:border-emerald-300 text-slate-800'
                          : isSepia
                          ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319] border-[#cfc1b0]'
                          : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
                      }`}
                    >
                      {todayMilestone.isCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-white" />
                          <span>{isArabic ? 'تمت قراءة ورد اليوم ✓' : 'Today\'s Portion Completed ✓'}</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>{isArabic ? 'تحديد ورد اليوم كمكتمل' : 'Mark Today as Done'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Milestone Detail Card */}
                {todayMilestone && (
                  <div className={`p-5 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-4 text-center ${
                    isLight ? 'bg-emerald-50/50 border-emerald-200/80' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-800/50 border-stone-700'
                  }`}>
                    <div>
                      <span className={`text-[11px] uppercase tracking-wider block font-semibold ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {isArabic ? 'سورة البداية' : 'Start Surah'}
                      </span>
                      <span className="text-sm sm:text-base font-bold font-arabic text-emerald-700 dark:text-emerald-300">
                        {todayMilestone.startSurahName}
                      </span>
                      <span className="text-xs font-mono block opacity-75">
                        {isArabic ? 'آية' : 'Ayah'} {todayMilestone.startAyah}
                      </span>
                    </div>

                    <div>
                      <span className={`text-[11px] uppercase tracking-wider block font-semibold ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {isArabic ? 'سورة النهاية' : 'End Surah'}
                      </span>
                      <span className="text-sm sm:text-base font-bold font-arabic text-emerald-700 dark:text-emerald-300">
                        {todayMilestone.endSurahName}
                      </span>
                      <span className="text-xs font-mono block opacity-75">
                        {isArabic ? 'آية' : 'Ayah'} {todayMilestone.endAyah}
                      </span>
                    </div>

                    <div>
                      <span className={`text-[11px] uppercase tracking-wider block font-semibold ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {isArabic ? 'الصفحات المقدرة' : 'Estimated Pages'}
                      </span>
                      <span className="text-sm sm:text-base font-bold font-mono text-amber-600 dark:text-amber-400">
                        ~{todayMilestone.estimatedPages} {isArabic ? 'صفحة' : 'Pages'}
                      </span>
                      <span className="text-xs opacity-75 block">
                        (~{todayMilestone.versesCount} {isArabic ? 'آية' : 'ayahs'})
                      </span>
                    </div>

                    <div>
                      <span className={`text-[11px] uppercase tracking-wider block font-semibold ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {isArabic ? 'الجزء' : 'Juz Range'}
                      </span>
                      <span className="text-sm sm:text-base font-bold font-arabic">
                        {todayMilestone.juzStart === todayMilestone.juzEnd
                          ? `${isArabic ? 'الجزء' : 'Juz'} ${todayMilestone.juzStart}`
                          : `${isArabic ? 'جزء' : 'Juz'} ${todayMilestone.juzStart} - ${todayMilestone.juzEnd}`}
                      </span>
                    </div>
                  </div>
                )}

                {/* Direct Action: Jump to Reader */}
                {todayMilestone && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      onClick={() => onJumpToAyah(todayMilestone.startSurah, todayMilestone.startAyah)}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md shadow-emerald-950/20 transition-transform hover:scale-[1.01] cursor-pointer"
                    >
                      <BookOpen className="w-5 h-5" />
                      <span>
                        {isArabic 
                          ? `ابدأ تلاوة ورد اليوم في المصحف (${todayMilestone.startSurahName} ${todayMilestone.startAyah})` 
                          : `Recite in Reader: Start at ${todayMilestone.startSurahName} ${todayMilestone.startSurah}:${todayMilestone.startAyah}`}
                      </span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                )}

                {/* 5-Prayer Daily Distribution */}
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider">
                        {isArabic ? 'التوزيع المقترح على الصلوات الخمس' : 'Recommended 5-Prayer Schedule'}
                      </h4>
                    </div>
                    <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                      {isArabic ? 'تلاوة يسيرة بعد كل فريضة' : 'Read comfortably after each obligatory prayer'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {prayerPortions.map((p, idx) => {
                      const Icon = p.icon;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-2xl border flex flex-col items-center text-center transition-all ${
                            isLight
                              ? 'bg-slate-50 hover:bg-emerald-50/50 border-slate-200'
                              : isSepia
                              ? 'bg-[#eae0d0]/50 hover:bg-[#eae0d0] border-[#dfd3c3]'
                              : 'bg-stone-800/40 hover:bg-stone-800 border-stone-700'
                          }`}
                        >
                          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-1.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-xs sm:text-sm font-arabic">{p.name}</span>
                          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {p.pages} {isArabic ? 'صفحة' : 'Pages'}
                          </span>
                          <span className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                            ~{p.ayahs} {isArabic ? 'آية' : 'ayahs'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right 1 Col: Overall Journey Progress & Motivational Card */}
              <div className="space-y-6">
                
                {/* Progress Card */}
                <div className={`rounded-3xl border p-6 space-y-4 shadow-sm ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-900'
                    : isSepia
                    ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                    : 'bg-stone-900 border-stone-800 text-stone-100'
                }`}>
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{isArabic ? 'تقدم الختمة الحالية' : 'Khatam Progress'}</span>
                    </h3>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                      {progressPercent}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className={`w-full h-3 rounded-full overflow-hidden border ${
                      isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                    }`}>
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span>{completedAyahs} {isArabic ? 'آية مقروءة' : 'Ayahs Read'}</span>
                      <span>{TOTAL_QURAN_AYAHS - completedAyahs} {isArabic ? 'متبقية' : 'Remaining'}</span>
                    </div>
                  </div>

                  {/* Timeline info */}
                  <div className={`p-4 rounded-2xl border space-y-2 text-xs ${
                    isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eae0d0]/50 border-[#dfd3c3]' : 'bg-stone-800/40 border-stone-700'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={isLight ? 'text-slate-500' : 'text-stone-400'}>
                        {isArabic ? 'تاريخ البدء:' : 'Start Date:'}
                      </span>
                      <span className="font-mono font-semibold">{activePlan.startDate}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={isLight ? 'text-slate-500' : 'text-stone-400'}>
                        {isArabic ? 'الهدف المخطط:' : 'Target Date:'}
                      </span>
                      <span className="font-mono font-semibold">{activePlan.targetCompletionDate}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={isLight ? 'text-slate-500' : 'text-stone-400'}>
                        {isArabic ? 'الأيام المتبقية:' : 'Days Left:'}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        {daysRemaining} {isArabic ? 'يوماً' : 'days'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t">
                      <span className={isLight ? 'text-slate-500' : 'text-stone-400'}>
                        {isArabic ? 'الأجزاء المتبقية:' : 'Juz Remaining:'}
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {30 - completedJuzCount} / 30
                      </span>
                    </div>
                  </div>

                  {/* Quick Ayah Counter Slider for direct adjustment */}
                  <div className="pt-2">
                    <label className={`block text-[11px] font-bold uppercase tracking-wider mb-2 ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                    }`}>
                      {isArabic ? 'تعديل سريع للآيات المقروءة' : 'Quick Progress Sync'}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max={TOTAL_QURAN_AYAHS}
                      step="50"
                      value={completedAyahs}
                      onChange={(e) => updateCompletedAyahs(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Daily Goal Reminder Settings Card */}
                <div className={`rounded-3xl border p-5 space-y-3.5 shadow-xs ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-900'
                    : isSepia
                    ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                    : 'bg-stone-900 border-stone-800 text-stone-100'
                }`}>
                  <div className="flex items-center justify-between border-b pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <BellRing className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm">
                        {isArabic ? 'تنبيهات ورد اليوم' : 'Daily Goal Reminders'}
                      </h4>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reminderSettings.enabled}
                        onChange={(e) => updateReminderSettings({ enabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-stone-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {reminderSettings.enabled && (
                    <div className="space-y-3 pt-1 animate-fade-in">
                      <div>
                        <label className={`block text-[11px] font-semibold mb-1 ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                          {isArabic ? 'وقت التذكير اليومي المفضل:' : 'Preferred Daily Reminder Time:'}
                        </label>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <input
                            type="time"
                            value={reminderSettings.preferredTime}
                            onChange={(e) => updateReminderSettings({ preferredTime: e.target.value })}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                              isLight
                                ? 'bg-slate-50 border-slate-300 text-slate-900'
                                : isSepia
                                ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                                : 'bg-stone-950 border-stone-700 text-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t flex flex-col gap-2">
                        <label className="flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={reminderSettings.notifyBrowser}
                            onChange={async (e) => {
                              if (e.target.checked) {
                                await requestBrowserNotificationPermission();
                              } else {
                                updateReminderSettings({ notifyBrowser: false });
                              }
                            }}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className={`${isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'}`}>
                            {isArabic ? 'إرسال إشعار للمتصفح إذا لم يُكتمل الورد' : 'Notify browser if daily goal is unread'}
                          </span>
                        </label>
                        <p className={`text-[10px] leading-tight ${isLight ? 'text-slate-400' : 'text-stone-500'}`}>
                          {isArabic ? 'تذكير لطيف وغير مزعج يساعدك على الاستمرار في ختمتك المباركة.' : 'Gentle, respectful in-app reminders keep your spiritual streak continuous.'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Spiritual Motivation & Hadith Card */}
                <div className={`rounded-3xl border p-5 space-y-2 ${
                  isLight
                    ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                    : isSepia
                    ? 'bg-[#eedfc9] border-[#dfd3c3] text-[#2d2319]'
                    : 'bg-stone-900 border-stone-800 text-amber-200'
                }`}>
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'فضل ختم القرآن' : 'Virtue of Khatam'}</span>
                  </div>

                  <p className="text-xs font-arabic leading-relaxed">
                    {isArabic 
                      ? '«مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا» — عند ختم القرآن تستجاب الدعوات وتنزل الرحمات والسكينة.'
                      : '"Whoever recites a letter from the Book of Allah will be credited with a good deed, and each good deed gets a tenfold reward." (Tirmidhi)'}
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: 30-Juz Tracker Grid */}
          {activeSubTab === 'juz-grid' && (
            <div className={`rounded-3xl border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-900 border-stone-800 text-stone-100'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-arabic">
                    {isArabic ? 'شبكة الأجزاء الثلاثين (30)' : '30-Juz Progress Tracker'}
                  </h3>
                  <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {isArabic ? 'انقر على أي جزء لتحديده كمكتمل أو للقراءة المباشرة منه في المصحف' : 'Click on any Juz to toggle its completion or open directly in the reader.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                    {completedJuzCount} / 30 {isArabic ? 'أجزاء مكتملة' : 'Completed'}
                  </span>
                </div>
              </div>

              {/* 30 Juz Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {JUZ_LIST.map((juz) => {
                  const isDone = activePlan.completedJuzList.includes(juz.juzNumber);
                  return (
                    <div
                      key={juz.juzNumber}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative group ${
                        isDone
                          ? isLight
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-xs'
                            : isSepia
                            ? 'bg-[#e5edd8] border-emerald-400 text-[#2d2319]'
                            : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                          : isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                          : isSepia
                          ? 'bg-[#eae0d0]/50 hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]'
                          : 'bg-stone-800/40 hover:bg-stone-800 border-stone-700 text-stone-300'
                      }`}
                    >
                      {/* Top bar with Juz Number & Checkbox */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10">
                          {isArabic ? `جزء ${juz.juzNumber}` : `Juz ${juz.juzNumber}`}
                        </span>

                        <button
                          onClick={() => toggleJuzCompleted(juz.juzNumber)}
                          className={`p-1 rounded-lg border transition-all cursor-pointer ${
                            isDone
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : isLight
                              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-400'
                              : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-500'
                          }`}
                          title={isDone ? 'Mark uncompleted' : 'Mark completed'}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Arabic Title */}
                      <h4 className="text-base font-bold font-arabic mb-1 text-right">
                        {juz.arabicName}
                      </h4>

                      <p className={`text-[11px] mb-3 line-clamp-1 ${
                        isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {juz.startSurahName} ({juz.startAyahNumber}) ➔ {juz.endSurahName} ({juz.endAyahNumber})
                      </p>

                      {/* Footer Actions */}
                      <div className="pt-2 border-t flex items-center justify-between text-xs">
                        <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {juz.totalAyahs} {isArabic ? 'آية' : 'v'} • pp {juz.startPage}-{juz.endPage}
                        </span>

                        <button
                          onClick={() => onJumpToAyah(juz.startSurahNumber, juz.startAyahNumber)}
                          className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>{isArabic ? 'اقرأ' : 'Read'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Full Milestone Schedule Table */}
          {activeSubTab === 'schedule' && (
            <div className={`rounded-3xl border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-900 border-stone-800 text-stone-100'
            }`}>
              {/* Header & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">
                    {isArabic ? 'جدول المحطات اليومية الكامل' : 'Full Day-by-Day Milestone Schedule'}
                  </h3>
                  <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {isArabic ? `خطة متكاملة لـ ${activePlan.totalDays} يوماً مقسمة بالتساوي` : `Complete ${activePlan.totalDays}-day recitation roadmap`}
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`flex rounded-xl p-1 border text-xs font-semibold ${
                    isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-800 border-stone-700'
                  }`}>
                    <button
                      onClick={() => setMilestoneFilter('all')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        milestoneFilter === 'all'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isLight ? 'text-slate-700' : 'text-stone-300'
                      }`}
                    >
                      {isArabic ? 'الكل' : 'All'} ({milestones.length})
                    </button>
                    <button
                      onClick={() => setMilestoneFilter('remaining')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        milestoneFilter === 'remaining'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isLight ? 'text-slate-700' : 'text-stone-300'
                      }`}
                    >
                      {isArabic ? 'المتبقي' : 'Remaining'} ({milestones.filter(m => !m.isCompleted).length})
                    </button>
                    <button
                      onClick={() => setMilestoneFilter('completed')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        milestoneFilter === 'completed'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isLight ? 'text-slate-700' : 'text-stone-300'
                      }`}
                    >
                      {isArabic ? 'المكتمل' : 'Completed'} ({milestones.filter(m => m.isCompleted).length})
                    </button>
                  </div>
                </div>
              </div>

              {/* Milestones List */}
              <div className="divide-y max-h-[600px] overflow-y-auto custom-scrollbar border rounded-2xl">
                {filteredMilestones.map((m) => {
                  const isToday = m.dateStr === getTodayDateString();
                  return (
                    <div
                      key={m.dayNumber}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                        m.isCompleted
                          ? isLight
                            ? 'bg-emerald-50/40 hover:bg-emerald-50/70'
                            : isSepia
                            ? 'bg-[#e5edd8]/40 hover:bg-[#e5edd8]/70'
                            : 'bg-emerald-950/20 hover:bg-emerald-950/40'
                          : isToday
                          ? isLight
                            ? 'bg-amber-50/60 hover:bg-amber-50'
                            : isSepia
                            ? 'bg-[#eedfc9]/60 hover:bg-[#eedfc9]'
                            : 'bg-amber-950/20 hover:bg-amber-950/40'
                          : isLight
                          ? 'hover:bg-slate-50'
                          : 'hover:bg-stone-800/50'
                      }`}
                    >
                      {/* Left: Day info & Range */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => markMilestoneCompleted(m.dayNumber, !m.isCompleted)}
                          className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 ${
                            m.isCompleted
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : isLight
                              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-400'
                              : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-500'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm">
                              {isArabic ? `اليوم ${m.dayNumber}` : `Day ${m.dayNumber}`}
                            </span>
                            <span className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                              • {m.dateStr}
                            </span>
                            {isToday && (
                              <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-amber-500 text-white">
                                {isArabic ? 'اليوم' : 'Today'}
                              </span>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm font-arabic font-semibold mt-0.5">
                            {m.startSurahName} ({m.startSurah}:{m.startAyah}) ➔ {m.endSurahName} ({m.endSurah}:{m.endAyah})
                          </p>
                        </div>
                      </div>

                      {/* Right: Metrics & Jump Button */}
                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <div className="text-right text-xs">
                          <span className="font-mono font-bold block text-emerald-600 dark:text-emerald-400">
                            ~{m.estimatedPages} {isArabic ? 'صفحة' : 'Pages'}
                          </span>
                          <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                            {m.versesCount} {isArabic ? 'آية' : 'ayahs'}
                          </span>
                        </div>

                        <button
                          onClick={() => onJumpToAyah(m.startSurah, m.startAyah)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-transform hover:scale-105 cursor-pointer shrink-0"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>{isArabic ? 'تلاوة' : 'Recite'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: Khatam Du'a Supplication */}
          {activeSubTab === 'dua' && (
            <div className={`rounded-3xl border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-900 border-stone-800 text-stone-100'
            }`}>
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-arabic">
                    {isArabic ? KHATAM_DUA.titleArabic : KHATAM_DUA.titleEnglish}
                  </h3>
                  <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {isArabic ? 'الدعاء المأثور المستجاب بإذن الله عند إتمام الختمة' : 'The blessed supplication traditionally recited upon completing Quran recitation.'}
                  </p>
                </div>
              </div>

              {/* Arabic Text Card */}
              <div className={`p-4 sm:p-6 rounded-2xl border text-right font-arabic text-lg sm:text-2xl leading-[2.4] selection:bg-emerald-500/30 ${
                isLight
                  ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                  : isSepia
                  ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                  : 'bg-stone-800/80 border-stone-700 text-emerald-100'
              }`}>
                <p className="whitespace-pre-line font-medium">
                  {KHATAM_DUA.arabic}
                </p>
              </div>

              {/* Transliteration & Translation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 sm:p-5 rounded-2xl border space-y-2 ${
                  isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eae0d0]/50 border-[#dfd3c3]' : 'bg-stone-800/40 border-stone-700'
                }`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {isArabic ? 'النطق بالحروف اللاتينية' : 'Transliteration'}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-sans">
                    {KHATAM_DUA.transliteration}
                  </p>
                </div>

                <div className={`p-4 sm:p-5 rounded-2xl border space-y-2 ${
                  isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eae0d0]/50 border-[#dfd3c3]' : 'bg-stone-800/40 border-stone-700'
                }`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {isArabic ? 'الترجمة والمعنى الإنجليزي' : 'English Translation'}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                    {KHATAM_DUA.translation}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Past Completed Khatams Archive */}
          {activeSubTab === 'history' && completedArchives.length > 0 && (
            <div className={`rounded-3xl border p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-900 border-stone-800 text-stone-100'
            }`}>
              <div className="border-b pb-4">
                <h3 className="text-xl sm:text-2xl font-bold">
                  {isArabic ? 'سجل الختمات السابقة' : 'Past Completed Khatams Archive'}
                </h3>
                <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                  {isArabic ? 'سجل مبارك لكل ختمة أتممتها بفضل الله وتوفيقه' : 'Your completed Quran journeys and milestones.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {completedArchives.map((arch) => (
                  <div
                    key={arch.id}
                    className={`p-5 rounded-2xl border space-y-3 ${
                      isLight
                        ? 'bg-amber-50/50 border-amber-200 text-amber-950'
                        : isSepia
                        ? 'bg-[#eedfc9]/50 border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-800/60 border-stone-700 text-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-500" />
                        <h4 className="font-bold text-base">{arch.title}</h4>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                        {arch.totalDaysTaken} {isArabic ? 'يوماً' : 'Days'}
                      </span>
                    </div>

                    <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-stone-400'}`}>
                      {arch.notes || (isArabic ? 'تمت بتوفيق الله تعالى' : 'Completed by Allah\'s grace.')}
                    </p>

                    <div className="pt-2 border-t flex items-center justify-between text-xs font-mono opacity-80">
                      <span>{isArabic ? 'البداية:' : 'Start:'} {arch.startDate}</span>
                      <span>{isArabic ? 'الإتمام:' : 'Done:'} {arch.completedDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
