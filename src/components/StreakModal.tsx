import React, { useState } from 'react';
import { 
  X, 
  Flame, 
  Trophy, 
  Calendar, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  Plus, 
  Minus,
  Target, 
  Award,
  ChevronRight,
  TrendingUp,
  Clock,
  Heart,
  Check,
  BarChart3,
  Activity,
  Printer
} from 'lucide-react';
import { useStreak, GOAL_PRESETS } from '../context/StreakContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface StreakModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueReading: () => void;
}

const HADITHS = [
  {
    arabic: "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ",
    translation: "The deeds most loved by Allah are those that are most consistent, even if they are small.",
    source: "Sahih al-Bukhari 6464"
  },
  {
    arabic: "اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ",
    translation: "Recite the Quran, for verily it will come as an intercessor for its companions on the Day of Resurrection.",
    source: "Sahih Muslim 804"
  },
  {
    arabic: "مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ",
    translation: "Whoever recites a letter from the Book of Allah will have a reward, and that reward will be multiplied tenfold.",
    source: "Jami` at-Tirmidhi 2910"
  }
];

export const StreakModal: React.FC<StreakModalProps> = ({
  isOpen,
  onClose,
  onContinueReading
}) => {
  const { isLight, isSepia, isDark } = useTheme();
  const { isArabic, t } = useLanguage();
  const {
    streakData,
    isReadToday,
    isTodayGoalCompleted,
    todayProgressPercent,
    recent7Days,
    recent30DaysActivity,
    streakTitle,
    setGoalType,
    setDailyGoalVerses,
    setDailyGoalMinutes,
    setDailyGoal,
    goalPresetsVerses,
    goalPresetsMinutes,
    logManualVerses,
    logManualMinutes
  } = useStreak();

  const [manualCount, setManualCount] = useState<number>(5);
  const [showLogSuccess, setShowLogSuccess] = useState<boolean>(false);
  const [hadithIndex, setHadithIndex] = useState<number>(0);

  // 7-Day Reading Summary Calculations
  const totalVerses7Days = recent7Days.reduce((acc, d) => acc + (d.versesRead || 0), 0);
  const totalMinutes7Days = recent7Days.reduce((acc, d) => acc + (d.minutesRead || 0), 0);
  const dailyAverageVerses = Math.round(totalVerses7Days / 7);
  const daysAchieved7Days = recent7Days.filter((d) => d.isCompleted || d.versesRead >= streakData.dailyGoalVerses).length;
  const maxDayVerses = Math.max(...recent7Days.map((d) => d.versesRead || 0), streakData.dailyGoalVerses, 10);

  if (!isOpen) return null;

  const currentHadith = HADITHS[hadithIndex % HADITHS.length];

  const handleSelectGoal = (val: number) => {
    if (streakData.goalType === 'minutes') {
      setDailyGoalMinutes(val);
    } else {
      setDailyGoalVerses(val);
    }
  };

  const handleManualAdd = (count: number) => {
    if (streakData.goalType === 'minutes') {
      logManualMinutes(count);
    } else {
      logManualVerses(count);
    }
    setShowLogSuccess(true);
    setTimeout(() => setShowLogSuccess(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in overflow-y-auto" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`border rounded-3xl w-full max-w-2xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden my-auto transition-colors ${
          isLight 
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50' 
            : isSepia 
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-stone-300/50' 
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${
          isLight
            ? 'bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50/40 border-slate-200'
            : isSepia
            ? 'bg-gradient-to-r from-[#f1e5d2] via-[#f4ebd9] to-[#f1e7d8] border-[#dfd0bc]'
            : 'bg-gradient-to-r from-orange-950/40 via-stone-900 to-emerald-950/40 border-stone-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md border shrink-0 ${
              isLight
                ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white border-amber-400'
                : isSepia
                ? 'bg-gradient-to-tr from-[#9e6f21] to-amber-700 text-[#fbf7ee] border-[#cfb895]'
                : 'bg-gradient-to-tr from-orange-600 to-amber-500 text-white border-orange-400/40'
            }`}>
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold">Daily Reading Streak</h3>
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : isSepia
                    ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                }`}>
                  {streakTitle}
                </span>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                Consistency & Spiritual Growth with the Noble Quran
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isLight 
                  ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-200' 
                  : isSepia 
                  ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]' 
                  : 'text-stone-400 hover:text-white hover:bg-stone-800'
              }`}
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Main Streak & Metrics Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Current Streak */}
            <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center relative overflow-hidden transition-all shadow-sm ${
              isLight
                ? 'bg-gradient-to-b from-orange-50/80 to-amber-50/50 border-orange-200'
                : isSepia
                ? 'bg-gradient-to-b from-[#f4ece1] to-[#eedfc9]/70 border-amber-300/60'
                : 'bg-gradient-to-b from-stone-900 to-orange-950/20 border-orange-500/30'
            }`}>
              <div className="flex items-center gap-1.5 text-orange-500 mb-1">
                <Flame className="w-5 h-5" />
                <span className="text-xs uppercase font-bold tracking-wider">Current Streak</span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-orange-600 dark:text-orange-400">
                {streakData.currentStreak} <span className="text-base font-medium">Days</span>
              </div>
              <span className={`text-[11px] mt-1 font-medium ${
                isReadToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400 font-semibold'
              }`}>
                {isReadToday ? '✓ Active for today' : '⚡ Read today to keep streak!'}
              </span>
            </div>

            {/* Longest Streak Record */}
            <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center shadow-sm ${
              isLight
                ? 'bg-slate-50 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                : 'bg-stone-950 border-stone-800'
            }`}>
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1">
                <Trophy className="w-4 h-4" />
                <span className="text-xs uppercase font-bold tracking-wider">Personal Best</span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {streakData.longestStreak} <span className="text-base font-medium">Days</span>
              </div>
              <span className={`text-[11px] mt-1 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                {streakData.totalDaysRead} Total Days Read
              </span>
            </div>

            {/* Total Verses Recited */}
            <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center shadow-sm ${
              isLight
                ? 'bg-slate-50 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                : 'bg-stone-950 border-stone-800'
            }`}>
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1">
                <BookOpen className="w-4 h-4" />
                <span className="text-xs uppercase font-bold tracking-wider">Total Verses</span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
                {streakData.totalVersesRead}
              </div>
              <span className={`text-[11px] mt-1 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                Ayahs Recited in Total
              </span>
            </div>

          </div>

          {/* Today's Goal Progress Section */}
          <div className={`p-5 rounded-3xl border transition-all space-y-4 ${
            isTodayGoalCompleted
              ? isLight
                ? 'bg-emerald-50/90 border-emerald-300 shadow-sm'
                : isSepia
                ? 'bg-[#e5edd8] border-emerald-400/60 shadow-sm'
                : 'bg-emerald-950/30 border-emerald-500/40'
              : isLight
              ? 'bg-slate-50 border-slate-200'
              : isSepia
              ? 'bg-[#f4ece1] border-[#dfd3c3]'
              : 'bg-stone-950/60 border-stone-800'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider">
                    Today's Reading Target
                  </h4>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {streakData.goalType === 'minutes' ? 'Tracked by time spent in recitation & listening' : 'Tracked by total number of ayahs completed'}
                  </p>
                </div>
              </div>

              {/* Goal Type Switcher */}
              <div className={`p-1 rounded-xl flex items-center gap-1 border self-start sm:self-auto ${
                isLight ? 'bg-slate-200/70 border-slate-300' : isSepia ? 'bg-[#dfd3c3] border-[#cfc1b0]' : 'bg-stone-900 border-stone-800'
              }`}>
                <button
                  onClick={() => setGoalType('verses')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    streakData.goalType === 'verses'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  Verses
                </button>
                <button
                  onClick={() => setGoalType('minutes')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    streakData.goalType === 'minutes'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isLight ? 'text-slate-700 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  Minutes
                </button>
              </div>
            </div>

            {/* Metric Display */}
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-600' : isSepia ? 'text-[#5d4f40]' : 'text-stone-300'}`}>
                {streakData.goalType === 'minutes' ? 'Recitation Time Today:' : 'Ayahs Recited Today:'}
              </span>
              <div>
                <span className="text-base sm:text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  {streakData.goalType === 'minutes' ? `${streakData.todayMinutesRead}m` : streakData.todayVersesRead}
                </span>
                <span className={`text-xs font-semibold ${isLight ? 'text-slate-400' : 'text-stone-500'}`}>
                  {' '}/ {streakData.goalType === 'minutes' ? `${streakData.dailyGoalMinutes} mins` : `${streakData.dailyGoalVerses} verses`}
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className={`w-full h-3 rounded-full overflow-hidden border ${
                isLight ? 'bg-slate-200 border-slate-300' : isSepia ? 'bg-[#dfd3c3] border-[#cfc1b0]' : 'bg-stone-800 border-stone-700'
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

              <div className="flex items-center justify-between text-xs">
                <span className={isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}>
                  {isTodayGoalCompleted ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Alhamdulillah! Today's goal achieved!
                    </span>
                  ) : (
                    <span>
                      {streakData.goalType === 'minutes'
                        ? `${Math.max(0, streakData.dailyGoalMinutes - streakData.todayMinutesRead)} more minutes to reach today's target`
                        : `${Math.max(0, streakData.dailyGoalVerses - streakData.todayVersesRead)} more verses to reach today's target`}
                    </span>
                  )}
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {todayProgressPercent}%
                </span>
              </div>
            </div>

            {/* Set Daily Goal Preset Cards */}
            <div className="pt-3 border-t border-dashed space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  isLight ? 'text-slate-600' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                }`}>
                  Select Preset Target ({streakData.goalType === 'minutes' ? 'Minutes/Day' : 'Verses/Day'}):
                </span>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                  Click to set
                </span>
              </div>

              {streakData.goalType === 'verses' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {goalPresetsVerses.map((preset) => {
                    const isSelected = streakData.dailyGoalVerses === preset.value;
                    return (
                      <button
                        key={preset.value}
                        onClick={() => setDailyGoalVerses(preset.value)}
                        className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/40'
                            : isLight
                            ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                            : 'bg-stone-900 hover:bg-stone-850 border-stone-800 text-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-xs sm:text-sm font-mono">
                            {preset.label}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <span className={`text-[10px] leading-tight ${
                          isSelected ? 'text-emerald-100' : isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                        }`}>
                          {preset.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {goalPresetsMinutes.map((preset) => {
                    const isSelected = streakData.dailyGoalMinutes === preset.value;
                    return (
                      <button
                        key={preset.value}
                        onClick={() => setDailyGoalMinutes(preset.value)}
                        className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/40'
                            : isLight
                            ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                            : 'bg-stone-900 hover:bg-stone-850 border-stone-800 text-stone-200'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-xs sm:text-sm font-mono">
                            {preset.label}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <span className={`text-[10px] leading-tight ${
                          isSelected ? 'text-emerald-100' : isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                        }`}>
                          {preset.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Custom Target Stepper Controller */}
              <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#eae0d0]/60 border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
              }`}>
                <div>
                  <span className="text-xs font-bold block">
                    Custom {streakData.goalType === 'minutes' ? 'Daily Reading Minutes' : 'Daily Ayah Target'}
                  </span>
                  <span className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {streakData.goalType === 'minutes' ? 'Enter target from 1 to 180 minutes' : 'Enter target from 1 to 500 verses'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => {
                      if (streakData.goalType === 'minutes') {
                        setDailyGoalMinutes(Math.max(1, streakData.dailyGoalMinutes - 5));
                      } else {
                        setDailyGoalVerses(Math.max(1, streakData.dailyGoalVerses - 5));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#dfd3c3] hover:bg-[#cfc1b0] border-[#cfc1b0]' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                    }`}
                    title="Decrease by 5"
                  >
                    -5
                  </button>

                  <button
                    onClick={() => {
                      if (streakData.goalType === 'minutes') {
                        setDailyGoalMinutes(Math.max(1, streakData.dailyGoalMinutes - 1));
                      } else {
                        setDailyGoalVerses(Math.max(1, streakData.dailyGoalVerses - 1));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#dfd3c3] hover:bg-[#cfc1b0] border-[#cfc1b0]' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                    }`}
                    title="Decrease by 1"
                  >
                    -1
                  </button>

                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={streakData.goalType === 'minutes' ? 180 : 500}
                      value={streakData.goalType === 'minutes' ? streakData.dailyGoalMinutes : streakData.dailyGoalVerses}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val) && val >= 1) {
                          if (streakData.goalType === 'minutes') {
                            setDailyGoalMinutes(Math.min(180, val));
                          } else {
                            setDailyGoalVerses(Math.min(500, val));
                          }
                        }
                      }}
                      className={`w-16 px-2 py-1 text-center font-mono font-bold text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                        isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : isSepia ? 'bg-[#f4ece1] border-[#cfc1b0] text-[#2d2319]' : 'bg-stone-950 border-stone-700 text-stone-100'
                      }`}
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (streakData.goalType === 'minutes') {
                        setDailyGoalMinutes(Math.min(180, streakData.dailyGoalMinutes + 1));
                      } else {
                        setDailyGoalVerses(Math.min(500, streakData.dailyGoalVerses + 1));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#dfd3c3] hover:bg-[#cfc1b0] border-[#cfc1b0]' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                    }`}
                    title="Increase by 1"
                  >
                    +1
                  </button>

                  <button
                    onClick={() => {
                      if (streakData.goalType === 'minutes') {
                        setDailyGoalMinutes(Math.min(180, streakData.dailyGoalMinutes + 5));
                      } else {
                        setDailyGoalVerses(Math.min(500, streakData.dailyGoalVerses + 5));
                      }
                    }}
                    className={`px-2 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : isSepia ? 'bg-[#dfd3c3] hover:bg-[#cfc1b0] border-[#cfc1b0]' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                    }`}
                    title="Increase by 5"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Reading Summary Dashboard & Bar Chart */}
          <div className={`p-4 rounded-2xl border space-y-4 ${
            isLight 
              ? 'bg-slate-50/80 border-slate-200 shadow-xs' 
              : isSepia 
              ? 'bg-[#f4ece1] border-[#dfd3c3]' 
              : 'bg-stone-950/70 border-stone-800'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {t.summary7Days || '7-Day Reading Summary'}
                  </h4>
                  <p className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    {t.versesRead7Days || 'Verses read over the last 7 days'}
                  </p>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border self-start sm:self-auto ${
                isLight 
                  ? 'bg-emerald-100/70 text-emerald-800 border-emerald-200' 
                  : isSepia 
                  ? 'bg-[#e5edd8] text-[#2d2319] border-emerald-300' 
                  : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50'
              }`}>
                {totalVerses7Days} {t.ayahs || 'Ayahs Total'}
              </span>
            </div>

            {/* 3 Metric Cards */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              <div className={`p-2.5 rounded-xl border text-center ${
                isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
              }`}>
                <span className={`block text-[10px] uppercase font-bold tracking-wider mb-0.5 ${
                  isLight ? 'text-slate-400' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'
                }`}>
                  {t.versesRead7Days || '7-Day Verses'}
                </span>
                <span className="text-base sm:text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  {totalVerses7Days}
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border text-center ${
                isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
              }`}>
                <span className={`block text-[10px] uppercase font-bold tracking-wider mb-0.5 ${
                  isLight ? 'text-slate-400' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'
                }`}>
                  {t.dailyAverage || 'Daily Average'}
                </span>
                <span className="text-base sm:text-lg font-extrabold font-mono text-amber-600 dark:text-amber-400">
                  {dailyAverageVerses} <span className="text-[10px] font-normal text-slate-400">/day</span>
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border text-center ${
                isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
              }`}>
                <span className={`block text-[10px] uppercase font-bold tracking-wider mb-0.5 ${
                  isLight ? 'text-slate-400' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'
                }`}>
                  {t.daysAchieved || 'Goals Met'}
                </span>
                <span className="text-base sm:text-lg font-extrabold font-mono text-teal-600 dark:text-teal-400">
                  {daysAchieved7Days} <span className="text-[10px] font-normal text-slate-400">/ 7 d</span>
                </span>
              </div>
            </div>

            {/* Visual 7-Day Bar Chart */}
            <div className={`p-3 rounded-xl border ${
              isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900/90 border-stone-800'
            }`}>
              <div className="h-32 flex items-end justify-between gap-1.5 sm:gap-3 pt-4 pb-1 px-1">
                {recent7Days.map((d, idx) => {
                  const heightPercent = maxDayVerses > 0 
                    ? Math.max(8, Math.round(((d.versesRead || 0) / maxDayVerses) * 100))
                    : 8;
                  const isMet = d.isCompleted || (d.versesRead >= streakData.dailyGoalVerses && d.versesRead > 0);

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                      {/* Hover / Exact count tooltip */}
                      <span className={`text-[10px] font-mono font-bold mb-1 transition-opacity ${
                        d.versesRead > 0 
                          ? isMet 
                            ? 'text-emerald-600 dark:text-emerald-400' 
                            : 'text-amber-600 dark:text-amber-400' 
                          : 'text-slate-400 dark:text-stone-600'
                      }`}>
                        {d.versesRead}
                      </span>

                      {/* Bar Container */}
                      <div className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 relative ${
                        d.isToday 
                          ? 'ring-2 ring-amber-400/80' 
                          : ''
                      }`}
                      style={{ height: `${heightPercent}%` }}
                      >
                        <div 
                          className={`w-full h-full rounded-t-lg shadow-xs transition-colors ${
                            isMet
                              ? 'bg-gradient-to-t from-emerald-600 to-teal-400'
                              : d.versesRead > 0
                              ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                              : isLight
                              ? 'bg-slate-200'
                              : isSepia
                              ? 'bg-[#dfd3c3]'
                              : 'bg-stone-800'
                          }`}
                        />
                      </div>

                      {/* Day Label */}
                      <div className="mt-2 text-center">
                        <span className={`block text-[10px] font-bold uppercase tracking-wider ${
                          d.isToday 
                            ? 'text-amber-600 dark:text-amber-400 font-extrabold' 
                            : isLight 
                            ? 'text-slate-500' 
                            : isSepia 
                            ? 'text-[#6e5e4e]' 
                            : 'text-stone-400'
                        }`}>
                          {d.dayName}
                        </span>
                        {d.isToday && (
                          <span className="block text-[8px] uppercase tracking-tighter font-extrabold text-amber-500 -mt-0.5">
                            Today
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Activity Summary Footer */}
            <div className="flex items-center justify-between pt-1">
              <span className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                {isArabic ? 'سجل نشاط القراءة والاستمرار' : 'Daily reading consistency log'}
              </span>
            </div>
          </div>

          {/* Quick Manual Log Bar (For physical Mushaf recitation) */}
          <div className={`p-4 rounded-2xl border ${
            isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-emerald-500" />
                <span>Log Recitation from Physical Mushaf</span>
              </span>
              {showLogSuccess && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Added to streak!
                </span>
              )}
            </div>
            
            <p className={`text-xs mb-3 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
              {streakData.goalType === 'minutes'
                ? 'Did you recite from a printed Mushaf or listen offline today? Tap to record reading time:'
                : 'Did you recite from a printed Mushaf or memorize verses today? Tap to record ayahs:'}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {streakData.goalType === 'minutes'
                ? [5, 10, 15, 30].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleManualAdd(num)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        isLight
                          ? 'bg-white hover:bg-emerald-50 border-slate-300 text-slate-800 hover:border-emerald-500'
                          : isSepia
                          ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                          : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-200 hover:border-emerald-500/50'
                      }`}
                    >
                      <span>+{num} Minutes</span>
                    </button>
                  ))
                : [5, 10, 20, 50].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleManualAdd(num)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        isLight
                          ? 'bg-white hover:bg-emerald-50 border-slate-300 text-slate-800 hover:border-emerald-500'
                          : isSepia
                          ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                          : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-200 hover:border-emerald-500/50'
                      }`}
                    >
                      <span>+{num} Verses</span>
                    </button>
                  ))}
            </div>
          </div>

          {/* Spiritual Reflection / Hadith of the Day */}
          <div className={`p-4 rounded-2xl border relative transition-colors ${
            isLight
              ? 'bg-gradient-to-r from-amber-50/70 to-emerald-50/70 border-amber-200'
              : isSepia
              ? 'bg-gradient-to-r from-[#eedfc9] to-[#f4ece1] border-[#dfd3c3]'
              : 'bg-gradient-to-r from-amber-950/30 to-stone-900 border-amber-500/20'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Prophetic Wisdom on Consistency (الاستقامة)</span>
              </span>
              <button
                onClick={() => setHadithIndex((prev) => prev + 1)}
                className={`text-[10px] font-semibold underline ${
                  isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                }`}
              >
                Next Hadith
              </button>
            </div>

            <p className="font-arabic text-base sm:text-lg text-right font-medium text-amber-900 dark:text-amber-200 leading-relaxed mb-1.5" dir="rtl">
              {currentHadith.arabic}
            </p>

            <p className={`text-xs italic leading-relaxed ${
              isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
            }`}>
              "{currentHadith.translation}"
            </p>

            <p className={`text-[10px] mt-1 text-right font-medium ${
              isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
            }`}>
              — {currentHadith.source}
            </p>
          </div>

        </div>

        {/* Modal Footer CTA */}
        <div className={`p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 ${
          isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ebd9] border-[#dfd0bc]' : 'bg-stone-950 border-stone-800'
        }`}>
          <div className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
            {isReadToday 
              ? 'Great work maintaining your streak today!'
              : 'Recite at least one verse today to preserve your streak!'}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isLight ? 'border-slate-300 hover:bg-slate-200 text-slate-700' : isSepia ? 'border-[#cfb895] bg-[#f1e5d2] hover:bg-[#e5d5bc] text-[#2b1f17]' : 'border-stone-700 hover:bg-stone-800 text-stone-300'
              }`}
            >
              Done
            </button>
            <button
              onClick={() => {
                onClose();
                onContinueReading();
              }}
              className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-white text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer ${
                isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              <span>Continue Reading</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
