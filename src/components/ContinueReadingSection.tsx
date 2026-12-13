import React, { useState } from 'react';
import { 
  Bookmark, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  Play, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  RotateCcw,
  CheckCircle,
  X,
  Compass
} from 'lucide-react';
import { useReadingHistory } from '../context/ReadingHistoryContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { RecentVerseItem } from '../types';
import { AyahEndMarker } from './AyahEndMarker';

interface ContinueReadingSectionProps {
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
  onPlayAyah?: (surahNumber: number, ayahNumber: number) => void;
  currentSurahNumber?: number;
  currentAyahNumber?: number;
}

export const ContinueReadingSection: React.FC<ContinueReadingSectionProps> = ({
  onJumpToAyah,
  onPlayAyah,
  currentSurahNumber,
  currentAyahNumber
}) => {
  const { recentVerses, removeRecentVerse, clearRecentHistory, isContinueSectionVisible, toggleContinueSection } = useReadingHistory();
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic, t, language } = useLanguage();
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isContinueSectionVisible && recentVerses.length > 0) {
    return (
      <div className="max-w-4xl mx-auto px-0 sm:px-2 mb-3">
        <button
          onClick={toggleContinueSection}
          className={`w-full py-2 px-4 rounded-2xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer shadow-xs ${
            isLight
              ? 'bg-emerald-50/80 hover:bg-emerald-100/80 border-emerald-200 text-emerald-900'
              : isSepia
              ? 'bg-[#eedfc9]/80 hover:bg-[#e4d4bd] border-[#dfd3c3] text-[#2d2319]'
              : 'bg-emerald-950/40 hover:bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isArabic ? `استكمال القراءة (${recentVerses.length} آيات)` : `Continue Reading (${recentVerses.length} recent verses)`}</span>
          </div>
          <span className="text-[11px] underline opacity-80">{isArabic ? 'إظهار ←' : 'Show Section →'}</span>
        </button>
      </div>
    );
  }

  if (recentVerses.length === 0) {
    return null;
  }

  // Format relative timestamp
  const formatTimeAgo = (timestamp: number) => {
    const diffSeconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSeconds < 60) {
      return isArabic ? 'الآن' : 'Just now';
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
      return isArabic ? `${diffMinutes} دقيقة مضت` : `${diffMinutes}m ago`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return isArabic ? `${diffHours} ساعة مضت` : `${diffHours}h ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) {
      return isArabic ? 'أمس' : 'Yesterday';
    }
    return isArabic ? `${diffDays} أيام مضت` : `${diffDays}d ago`;
  };

  return (
    <section 
      aria-label="Continue Reading Section"
      className={`max-w-4xl mx-auto px-0 sm:px-2 mb-5 sm:mb-6 transition-all ${
        isArabic ? 'rtl' : 'ltr'
      }`}
    >
      <div 
        className={`rounded-3xl border p-3.5 sm:p-5 shadow-lg relative overflow-hidden transition-colors ${
          isLight
            ? 'bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40 border-emerald-200/80 shadow-slate-200/50'
            : isSepia
            ? 'bg-gradient-to-br from-[#eedfc9]/70 via-[#fbf7ee] to-[#f4ece1] border-[#dfd3c3] shadow-stone-200/50'
            : 'bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950/40 border-emerald-500/25 shadow-xl'
        }`}
      >
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 mb-4 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-xs ${
              isLight
                ? 'bg-emerald-600 text-white shadow-emerald-200'
                : isSepia
                ? 'bg-[#6b4724] text-amber-100'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}>
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-bold text-sm sm:text-base tracking-tight ${
                  isLight ? 'text-slate-900' : isSepia ? 'text-[#2d2319]' : 'text-stone-100'
                }`}>
                  {isArabic ? t.continueReading : 'Continue Reading'}
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                  isLight
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : isSepia
                    ? 'bg-[#dfd3c3] text-[#4d3d2e] border-[#cfc1b0]'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}>
                  {recentVerses.length} {isArabic ? 'آيات' : 'recent'}
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
              }`}>
                {isArabic ? 'آخر ٥ آيات تمت قراءتها عبر السور المختلفة للعودة السريعة' : 'Jump back to your last 5 read verses across different surahs'}
              </p>
            </div>
          </div>

          {/* Header Controls: Clear & Collapse */}
          <div className="flex items-center gap-1.5">
            {confirmClear ? (
              <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/30 rounded-xl p-1 animate-fade-in">
                <span className="text-[10px] text-red-600 dark:text-red-400 font-semibold px-1">
                  {isArabic ? 'مسح الكل؟' : 'Clear all?'}
                </span>
                <button
                  onClick={() => {
                    clearRecentHistory();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer transition-colors"
                >
                  {isArabic ? 'نعم' : 'Yes'}
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-1.5 py-0.5 rounded-lg text-slate-500 hover:text-slate-800 text-[10px] font-medium cursor-pointer"
                >
                  {isArabic ? 'إلغاء' : 'No'}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className={`p-1.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-1 ${
                  isLight
                    ? 'text-slate-400 hover:text-red-600 hover:bg-slate-100'
                    : isSepia
                    ? 'text-[#8c7a68] hover:text-red-700 hover:bg-[#eae0d0]'
                    : 'text-stone-400 hover:text-red-400 hover:bg-stone-800'
                }`}
                title={isArabic ? 'مسح سجل القراءة الأخير' : 'Clear reading history'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">{isArabic ? 'مسح السجل' : 'Clear'}</span>
              </button>
            )}

            <button
              onClick={toggleContinueSection}
              className={`p-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                  : isSepia
                  ? 'text-[#8c7a68] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
              title={isArabic ? 'إخفاء قسم المتابعة' : 'Hide continue reading section'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Verses Scrollable Cards Grid / Horizontal Carousel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 relative z-10">
          {recentVerses.map((item, index) => {
            const isCurrentlyActive = currentSurahNumber === item.surahNumber && currentAyahNumber === item.ayahNumber;
            const progressPercent = Math.round((item.ayahNumber / item.totalAyahsInSurah) * 100);

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-3.5 transition-all flex flex-col justify-between group relative overflow-hidden shadow-xs hover:shadow-md ${
                  isCurrentlyActive
                    ? isLight
                      ? 'bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-500/30'
                      : isSepia
                      ? 'bg-[#eae0d0] border-amber-600/60 ring-2 ring-amber-600/30'
                      : 'bg-emerald-950/60 border-emerald-500/60 ring-2 ring-emerald-500/30'
                    : isLight
                    ? 'bg-white hover:bg-slate-50/90 border-slate-200/90 hover:border-emerald-300'
                    : isSepia
                    ? 'bg-[#fbf7ee] hover:bg-[#f4ece1] border-[#dfd3c3] hover:border-amber-400'
                    : 'bg-stone-900/90 hover:bg-stone-850 border-stone-800 hover:border-stone-700'
                }`}
              >
                {/* Top Row: Surah & Ayah Badge + Timestamp + Remove */}
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`font-bold text-xs px-2 py-0.5 rounded-lg border ${
                        isCurrentlyActive
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isLight
                          ? 'bg-slate-100 text-slate-800 border-slate-200'
                          : isSepia
                          ? 'bg-[#eedfc9] text-[#2d2319] border-[#dfd3c3]'
                          : 'bg-stone-800 text-stone-200 border-stone-700'
                      }`}>
                        {item.surahNumber}. {isArabic ? item.surahArabicName : item.surahName} ({item.surahNumber}:{item.ayahNumber})
                      </span>

                      {index === 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                          {isArabic ? 'الأحدث' : 'Latest'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] flex items-center gap-1 ${
                        isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-400'
                      }`}>
                        <Clock className="w-2.5 h-2.5" />
                        {formatTimeAgo(item.readAt)}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeRecentVerse(item.id);
                        }}
                        className={`p-1 rounded-md transition-colors opacity-60 hover:opacity-100 cursor-pointer ${
                          isLight ? 'hover:bg-slate-200 text-slate-400 hover:text-red-600' : isSepia ? 'hover:bg-[#eae0d0] text-[#8c7a68] hover:text-red-700' : 'hover:bg-stone-800 text-stone-400 hover:text-red-400'
                        }`}
                        title={isArabic ? 'إزالة من السجل' : 'Remove from list'}
                        aria-label="Remove verse from recent list"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text Snippet */}
                  <p 
                    className={`font-quran text-sm sm:text-base leading-relaxed line-clamp-2 mb-1.5 text-right ${
                      isLight ? 'text-emerald-950 font-medium' : isSepia ? 'text-[#2d2319] font-medium' : 'text-emerald-100'
                    }`}
                    dir="rtl"
                  >
                    {item.arabicText.replace(/\s*۝\s*/g, ' ').trim()}
                    <AyahEndMarker
                      number={item.ayahNumber}
                      sizeRem={0.95}
                      className={isLight ? 'text-emerald-700' : isSepia ? 'text-[#8c5929]' : 'text-emerald-400'}
                    />
                  </p>

                  {/* Translation Snippet */}
                  {item.translation && (
                    <p className={`text-[11px] line-clamp-2 italic mb-2.5 leading-normal ${
                      isLight ? 'text-slate-600' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-400'
                    }`}>
                      "{item.translation}"
                    </p>
                  )}
                </div>

                {/* Bottom Row: Progress in Surah + Quick Jump Button */}
                <div className="pt-2 border-t border-dashed mt-auto flex items-center justify-between gap-2 border-slate-200 dark:border-stone-800">
                  {/* Progress info */}
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-12 sm:w-16 h-1.5 rounded-full bg-slate-200 dark:bg-stone-800 overflow-hidden shrink-0">
                      <div 
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className={`text-[10px] truncate ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                    }`}>
                      {isArabic ? `الآية ${item.ayahNumber} من ${item.totalAyahsInSurah}` : `Ayah ${item.ayahNumber}/${item.totalAyahsInSurah}`}
                    </span>
                  </div>

                  {/* Jump Action Button */}
                  <div className="flex items-center gap-1 shrink-0">
                    {onPlayAyah && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayAyah(item.surahNumber, item.ayahNumber);
                        }}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          isLight
                            ? 'bg-slate-100 hover:bg-emerald-50 border-slate-300 text-slate-700 hover:text-emerald-700'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                            : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200 hover:text-emerald-400'
                        }`}
                        title={isArabic ? 'استماع للآية' : 'Play Ayah Recitation'}
                      >
                        <Play className="w-3 h-3 fill-current" />
                      </button>
                    )}

                    <button
                      onClick={() => onJumpToAyah(item.surahNumber, item.ayahNumber)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-xs ${
                        isCurrentlyActive
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : isLight
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : isSepia
                          ? 'bg-[#6b4724] hover:bg-[#57391c] text-white'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      <span>{isCurrentlyActive ? (isArabic ? 'تقرأها الآن' : 'Reading Now') : (isArabic ? 'متابعة' : 'Resume')}</span>
                      <ArrowRight className={`w-3 h-3 ${isArabic ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
