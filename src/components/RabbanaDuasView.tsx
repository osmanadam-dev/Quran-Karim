import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Play, 
  Copy, 
  Check, 
  ArrowRight, 
  Sparkles,
  Volume2
} from 'lucide-react';
import { RABBANA_DUAS } from '../data/quranMetadata';
import { RabbanaDua } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface RabbanaDuasViewProps {
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
  onPlayDuaAudio: (surahNumber: number, ayahNumber: number) => void;
}

export const RabbanaDuasView: React.FC<RabbanaDuasViewProps> = ({
  onJumpToAyah,
  onPlayDuaAudio
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  const filteredDuas = RABBANA_DUAS.filter((dua) => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      dua.arabic.includes(filterQuery.trim()) ||
      dua.translation.toLowerCase().includes(q) ||
      dua.surahName.toLowerCase().includes(q) ||
      dua.benefit.toLowerCase().includes(q)
    );
  });

  const handleCopy = (dua: RabbanaDua) => {
    const text = `Rabbana Dua #${dua.id} (Surah ${dua.surahName} ${dua.surahNumber}:${dua.ayahNumber})\n${dua.arabic}\n\n"${dua.translation}"\n\nBenefit: ${dua.benefit}`;
    navigator.clipboard.writeText(text);
    setCopiedId(dua.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-0 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-8">
      
      {/* Hero Banner */}
      <div className={`rounded-[24px] border p-5 sm:p-7 text-center space-y-2.5 shadow-sm ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900'
          : isSepia
          ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#2b1f17]'
          : 'bg-stone-900/90 border-stone-800 text-stone-100'
      }`}>
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${
          isLight
            ? 'bg-emerald-50 text-[#14532d] border-emerald-200'
            : isSepia
            ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>{isArabic ? 'أدعية الأنبياء والصالحين من القرآن' : 'Prophetic & Righteous Duas'}</span>
        </div>
        <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${isArabic ? 'font-arabic text-[#14532d] dark:text-emerald-300' : ''}`}>
          {isArabic ? 'أدعية ربنا الأربعون في القرآن الكريم' : '40 Rabbana Supplications'}
        </h1>
        <p className={`text-xs sm:text-sm max-w-2xl mx-auto ${isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
          {isArabic
            ? 'مجموعة مباركة من الأدعية القرآنية الجامعة التي استفتحها الأنبياء والصالحون بلفظ «ربنا»، مع الاستماع والتدبر والانتقال المباشر للسورة.'
            : 'Timeless prayers from the Holy Quran starting with \'Rabbana\' (Our Lord), uttered by the Prophets and righteous believers.'}
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="max-w-md mx-auto">
        <input
          type="text"
          placeholder={isArabic ? 'ابحث في الأدعية أو السورة أو الموضوع (مثل: المغفرة، الصبر)...' : 'Filter by keyword (e.g. forgiveness, patience, family, faith)...'}
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border focus:outline-none focus:ring-1 shadow-sm transition-colors ${
            isLight
              ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-[#14532d] focus:ring-[#14532d]'
              : isSepia
              ? 'bg-[#fdfbf7] border-[#cfb895] text-[#2b1f17] placeholder:text-[#634f43]/70 focus:border-[#14532d] focus:ring-[#14532d]'
              : 'bg-stone-900 border-stone-800 text-white placeholder:text-stone-500 focus:border-emerald-500 focus:ring-emerald-500'
          }`}
        />
      </div>

      {/* Duas List */}
      <div className="space-y-4">
        {filteredDuas.map((dua) => (
          <div
            key={dua.id}
            className={`p-4 sm:p-6 rounded-2xl border transition-all space-y-3.5 sm:space-y-4 shadow-sm ${
              isLight
                ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-500/40'
                : isSepia
                ? 'bg-[#fdfbf7] hover:bg-[#fbf7ee] border-[#dfd0bc] hover:border-[#cfb895]'
                : 'bg-stone-900/90 border-stone-800 hover:border-emerald-500/40'
            }`}
          >
            {/* Top row */}
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs ${
              isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800/60'
            }`}>
              <div className="flex items-center gap-2">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs tabular-nums border ${
                  isLight
                    ? 'bg-emerald-50 text-[#14532d] border-emerald-200'
                    : isSepia
                    ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  {dua.id}
                </span>
                <span className={`font-bold ${isSepia ? 'text-[#14532d]' : ''}`}>
                  {isArabic ? `سورة ${dua.surahName} (${dua.surahNumber}:${dua.ayahNumber})` : `Surah ${dua.surahName} (${dua.surahNumber}:${dua.ayahNumber})`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => onPlayDuaAudio(dua.surahNumber, dua.ayahNumber)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                    isLight
                      ? 'bg-[#14532d] hover:bg-[#15803d] border-[#14532d] text-white'
                      : isSepia
                      ? 'bg-[#14532d] hover:bg-[#15803d] border-[#14532d] text-white'
                      : 'bg-emerald-950/60 hover:bg-emerald-900 border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isArabic ? 'استماع' : 'Listen'}</span>
                </button>

                <button
                  onClick={() => handleCopy(dua)}
                  className={`p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl transition-colors border cursor-pointer ${
                    isLight ? 'text-slate-500 hover:text-slate-800 border-slate-200 hover:bg-slate-100' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17] border-[#dfd0bc] bg-[#fbf7ee] hover:bg-[#f1e7d8]' : 'text-stone-400 hover:text-white border-stone-800 hover:bg-stone-800'
                  }`}
                  title={isArabic ? 'نسخ الدعاء' : 'Copy Dua'}
                  aria-label={isArabic ? `نسخ الدعاء ${dua.id}` : `Copy Dua ${dua.id}`}
                >
                  {copiedId === dua.id ? <Check className="w-3.5 h-3.5 text-[#14532d] dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => onJumpToAyah(dua.surahNumber, dua.ayahNumber)}
                  className={`p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border font-semibold transition-colors cursor-pointer ${
                    isLight ? 'text-slate-500 hover:text-[#14532d] border-slate-200 hover:bg-slate-100' : isSepia ? 'text-[#634f43] hover:text-[#14532d] border-[#dfd0bc] bg-[#fbf7ee] hover:bg-[#f1e7d8]' : 'text-stone-400 hover:text-emerald-400 border-stone-800 hover:bg-stone-800'
                  }`}
                  title={isArabic ? 'القراءة في السورة' : 'Read in Surah'}
                  aria-label={isArabic ? `القراءة في سورة ${dua.surahName}` : `Read in Surah ${dua.surahName}`}
                >
                  <ArrowRight className={`w-4 h-4 ${isArabic ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {/* Arabic */}
            <p className={`font-quran text-2xl sm:text-3xl text-right leading-loose ${
              isLight ? 'text-[#14532d]' : isSepia ? 'text-[#2b1f17]' : 'text-amber-200'
            }`} dir="rtl">
              {dua.arabic}
            </p>

            {/* Transliteration */}
            <p className={`text-xs font-mono italic ${
              isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
            }`} dir="ltr">
              {dua.transliteration}
            </p>

            {/* Translation */}
            <p className={`text-xs sm:text-sm leading-relaxed font-medium ${
              isLight ? 'text-slate-800' : isSepia ? 'text-[#2b1f17]' : 'text-stone-200'
            }`} dir="ltr">
              "{dua.translation}"
            </p>

            {/* Benefit Box */}
            <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              isLight
                ? 'bg-slate-50 border-slate-200 text-slate-700'
                : isSepia
                ? 'bg-[#f1e7d8]/75 border-[#cfb895] text-[#634f43]'
                : 'bg-stone-950/70 border-stone-800/80 text-stone-300'
            }`} dir="ltr">
              <Sparkles className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-300'}`} />
              <div>
                <span className={`font-bold ${isSepia ? 'text-[#9e6f21]' : 'text-amber-700 dark:text-amber-200'}`}>Spiritual Virtue: </span>
                {dua.benefit}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
