import React, { useState } from 'react';
import { 
  Award, 
  X, 
  Sparkles, 
  BookOpen, 
  Share2, 
  Copy, 
  Check, 
  Calendar, 
  Heart,
  HeartHandshake
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { KHATAM_DUA } from '../data/khatamData';

interface KhatamCelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalDaysTaken?: number;
  startDate?: string;
  completionDate?: string;
  onStartNewKhatam?: () => void;
}

export const KhatamCelebrationModal: React.FC<KhatamCelebrationModalProps> = ({
  isOpen,
  onClose,
  totalDaysTaken = 30,
  startDate,
  completionDate,
  onStartNewKhatam
}) => {
  const { isDark, isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyDua = () => {
    const text = `${KHATAM_DUA.titleArabic}\n\n${KHATAM_DUA.arabic}\n\n${KHATAM_DUA.translation}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`relative w-full max-w-2xl max-h-[85dvh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-emerald-950/20'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-amber-950/20'
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-black/80'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div className="relative p-6 text-center overflow-hidden bg-gradient-to-br from-[#14532d] via-emerald-800 to-teal-800 text-white shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 end-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Golden Badge Icon */}
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-400/20 border-2 border-amber-300/40 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-black/20 animate-bounce">
            <Award className="w-9 h-9 text-amber-300" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 text-xs font-bold uppercase tracking-wider mb-2 border border-amber-300/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isArabic ? 'مبارك ختم كتاب الله' : 'Mubarak! Quran Completed'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-arabic mb-1">
            {isArabic ? 'هنيئاً لك ختم القرآن الكريم' : 'Alhamdulillah! Khatam Al-Quran Completed'}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-lg mx-auto">
            {isArabic 
              ? 'تقبل الله منك التلاوة والتدبر وجعل القرآن العظيم ربيع قلبك ونور صدرك وجلاء حزنك.'
              : 'May Allah accept your recitation, contemplation, and make the Holy Quran the spring of your heart and light of your chest.'}
          </p>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 max-w-md mx-auto mt-4 pt-4 border-t border-emerald-600/50 text-center">
            <div className="bg-emerald-900/40 rounded-xl p-2 border border-emerald-500/20">
              <span className="block text-base sm:text-lg font-bold font-mono text-amber-300">6,236</span>
              <span className="text-[11px] text-emerald-200">{isArabic ? 'آية كاملة' : 'Total Ayahs'}</span>
            </div>
            <div className="bg-emerald-900/40 rounded-xl p-2 border border-emerald-500/20">
              <span className="block text-base sm:text-lg font-bold font-mono text-amber-300">30</span>
              <span className="text-[11px] text-emerald-200">{isArabic ? 'جزءاً مباركاً' : 'Total Juz'}</span>
            </div>
            <div className="bg-emerald-900/40 rounded-xl p-2 border border-emerald-500/20">
              <span className="block text-base sm:text-lg font-bold font-mono text-amber-300">{totalDaysTaken}</span>
              <span className="text-[11px] text-emerald-200">{isArabic ? 'يوماً مستمراً' : 'Days Journey'}</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body: Khatam Du'a */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          
          {/* Dua Section Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-xl ${
                isLight ? 'bg-emerald-100 text-emerald-800' : isSepia ? 'bg-[#eae0d0] text-[#6b4724]' : 'bg-emerald-900/40 text-emerald-300'
              }`}>
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg">
                  {isArabic ? KHATAM_DUA.titleArabic : KHATAM_DUA.titleEnglish}
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                  {isArabic ? 'مأثور عن السلف الصالح عند إتمام التلاوة' : 'Traditional supplication recited upon concluding Quran recitation'}
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyDua}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : isSepia
                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                  : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-200'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ الدعاء' : 'Copy Du\'a')}</span>
            </button>
          </div>

          {/* Arabic Supplication Box */}
          <div className={`p-5 rounded-2xl border text-right leading-loose font-arabic text-lg sm:text-xl selection:bg-emerald-500/30 ${
            isLight
              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
              : isSepia
              ? 'bg-[#fdfbf7] border-[#dfd0bc] text-[#2b1f17]'
              : 'bg-stone-800/80 border-stone-700 text-emerald-100'
          }`}>
            <p className="whitespace-pre-line font-medium leading-[2.2]">
              {KHATAM_DUA.arabic}
            </p>
          </div>

          {/* English Translation */}
          <div className={`p-4 rounded-2xl border text-sm leading-relaxed ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-700'
              : isSepia
              ? 'bg-[#fdfbf7] border-[#dfd0bc] text-[#634f43]'
              : 'bg-stone-800/40 border-stone-700 text-stone-300'
          }`}>
            <h4 className={`font-bold text-xs uppercase tracking-wider mb-2 ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {isArabic ? 'الترجمة الإنجليزية' : 'English Translation'}
            </h4>
            <p className="whitespace-pre-line text-xs sm:text-sm">
              {KHATAM_DUA.translation}
            </p>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className={`p-4 border-t flex flex-wrap items-center justify-between gap-3 shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ebd9] border-[#dfd0bc]' : 'bg-stone-900/90 border-stone-800'
        }`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                : isSepia
                ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] border-[#cfb895] text-[#2b1f17]'
                : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-200'
            }`}
          >
            {isArabic ? 'إغلاق' : 'Close'}
          </button>

          <button
            onClick={() => {
              onClose();
              if (onStartNewKhatam) onStartNewKhatam();
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-950/20 transition-transform hover:scale-[1.02] cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{isArabic ? 'بدء خطة ختم جديدة' : 'Start Next Khatam Plan'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
