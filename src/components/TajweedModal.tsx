import React from 'react';
import { X, Sparkles, BookOpen, Volume2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { TAJWEED_RULES_INFO } from '../utils/tajweedParser';

interface TajweedModalProps {
  isOpen: boolean;
  onClose: () => void;
  showTajweed?: boolean;
  setShowTajweed?: (enabled: boolean) => void;
  currentSurahNumber?: number;
  onNavigateToAyah?: (surahNumber: number, ayahNumber: number) => void;
}

export const TajweedModal: React.FC<TajweedModalProps> = ({
  isOpen,
  onClose,
  showTajweed = true,
  setShowTajweed
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div
        className={`rounded-3xl w-full max-w-2xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className={`p-4 sm:p-5 border-b flex items-center justify-between ${
            isLight
              ? 'border-slate-200 bg-slate-50/70'
              : isSepia
              ? 'border-[#dfd0bc] bg-[#f4ebd9]/80'
              : 'border-stone-800 bg-stone-950/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${
              isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">{t.tajweedRules}</h3>
              <p
                className={`text-xs ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                }`}
              >
                {isArabic ? 'دليل الألوان وأحكام التجويد ومخارج الحروف' : 'Visual color legend and phonetic rules guide'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
                : isSepia
                ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
                : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Quick Toggle Banner */}
          {setShowTajweed && (
            <div
              className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                showTajweed
                  ? isSepia ? 'bg-[#e7efe6] border-[#14532d]/30' : 'bg-emerald-500/10 border-emerald-500/30'
                  : isLight
                  ? 'bg-slate-50 border-slate-200'
                  : isSepia
                  ? 'bg-[#fdfbf7] border-[#dfd0bc]'
                  : 'bg-stone-950 border-stone-800'
              }`}
            >
              <div>
                <h4 className="font-bold text-xs sm:text-sm flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      showTajweed ? (isSepia ? 'bg-[#14532d]' : 'bg-emerald-500') : 'bg-stone-400'
                    }`}
                  />
                  {t.tajweedToggle}
                </h4>
                <p
                  className={`text-[11px] mt-0.5 ${
                    isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                  }`}
                >
                  {showTajweed
                    ? isArabic
                      ? 'الألوان مفعلة الآن على جميع الآيات الكريمة في المصحف'
                      : 'Color highlights are active across all verses in the Quran reader'
                    : isArabic
                    ? 'تم إيقاف تلوين التجويد (عرض النص الأصلي)'
                    : 'Tajweed color overlays are currently disabled'}
                </p>
              </div>

              <button
                onClick={() => setShowTajweed(!showTajweed)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0 ${
                  showTajweed
                    ? isSepia ? 'bg-[#14532d] hover:bg-[#15803d] text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : isLight
                    ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    : isSepia
                    ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] text-[#2b1f17]'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                }`}
              >
                {showTajweed ? (isArabic ? 'مفعل ✓' : 'Enabled ✓') : (isArabic ? 'تفعيل' : 'Enable')}
              </button>
            </div>
          )}

          {/* RULES BREAKDOWN & EXAMPLES */}
          <div className="space-y-3">
            <h4
              className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t.tajweedLegend}
            </h4>

            <div className="space-y-2.5">
              {TAJWEED_RULES_INFO.map((rule) => (
                <div
                  key={rule.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                    isLight
                      ? 'bg-slate-50/70 border-slate-200'
                      : isSepia
                      ? 'bg-[#fdfbf7] border-[#dfd0bc]'
                      : 'bg-stone-950/70 border-stone-800/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-3.5 h-3.5 rounded-md ${rule.bgClass}`} />
                      <span className="font-bold text-sm">
                        {isArabic ? rule.arabicName : rule.name}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${rule.borderClass}`}
                    >
                      {rule.count}
                    </span>
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
                    }`}
                  >
                    {rule.description}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-dashed border-stone-700/20 dark:border-stone-700/40 flex items-center justify-between text-xs">
                    <span className={`text-[11px] ${isSepia ? 'text-[#634f43]' : 'text-stone-500 dark:text-stone-400'}`}>
                      {isArabic ? 'مثال قرآني:' : 'Quranic Example:'}
                    </span>
                    <span className={`font-arabic font-bold text-sm ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {rule.example}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className={`p-4 border-t flex items-center justify-end ${
            isLight
              ? 'border-slate-200 bg-slate-50'
              : isSepia
              ? 'border-[#dfd0bc] bg-[#f4ebd9]'
              : 'border-stone-800 bg-stone-950'
          }`}
        >
          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isLight
                ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                : isSepia
                ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] text-[#2b1f17] border border-[#cfb895]'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
            }`}
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
