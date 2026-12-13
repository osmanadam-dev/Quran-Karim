import React, { useState, useMemo } from 'react';
import { Search, X, BookMarked, MapPin, Sparkles, Check, CheckCircle2, Download, HardDriveDownload } from 'lucide-react';
import { SURAH_LIST } from '../data/quranMetadata';
import { SurahMeta } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useReadingHistory } from '../context/ReadingHistoryContext';

interface SurahSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSurah: (surah: SurahMeta) => void;
  currentSurahNumber: number;
  onOpenDownloadModal?: (surah?: SurahMeta) => void;
}

export const SurahSelectorModal: React.FC<SurahSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelectSurah,
  currentSurahNumber,
  onOpenDownloadModal
}) => {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();
  const { getSurahProgress } = useReadingHistory();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Meccan' | 'Medinan'>('all');

  const filteredSurahs = useMemo(() => {
    return SURAH_LIST.filter((surah) => {
      const matchesSearch =
        surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        surah.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        surah.name.includes(searchQuery) ||
        surah.number.toString() === searchQuery.trim();

      const matchesFilter =
        filterType === 'all' || surah.revelationType === filterType;

      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, filterType]);

  if (!isOpen) return null;

  const ringRadius = 11;
  const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`rounded-3xl w-full max-w-3xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Search */}
        <div className={`p-4 sm:p-5 border-b space-y-3.5 ${
          isLight ? 'border-slate-200 bg-slate-50/70' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]/80' : 'border-stone-800 bg-stone-900/90'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${
                isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}>
                <BookMarked className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold">{isArabic ? 'فهرس سور القرآن الكريم' : 'Select a Surah'}</h3>
                <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                  {isArabic ? '١١٤ سورة مباركة من كتاب الله' : '114 Chapters of the Holy Quran'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {onOpenDownloadModal && (
                <button
                  onClick={() => onOpenDownloadModal()}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                      : isSepia
                      ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] border-[#cfb895] text-[#2b1f17]'
                      : 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300'
                  }`}
                  title={isArabic ? 'تحميل السور بدون إنترنت' : 'Download Surahs for Offline Access'}
                >
                  <HardDriveDownload className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isArabic ? 'تحميل بدون إنترنت' : 'Offline Download'}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  isLight ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-200' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]' : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search input & filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className={`absolute ${isArabic ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 w-4 h-4 ${
                isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-400'
              }`} />
              <input
                type="text"
                placeholder={isArabic ? 'ابحث باسم السورة، رقمها (مثال: ١٨ أو الكهف)...' : 'Search by Surah name, number (e.g. 18 or Al-Kahf) or meaning...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className={`w-full ${isArabic ? 'pr-10 pl-12' : 'pl-10 pr-12'} py-2.5 rounded-xl text-sm transition-colors border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600'
                    : isSepia
                    ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] placeholder:text-[#8c7a68] focus:border-amber-700'
                    : 'bg-stone-950 border-stone-700/80 text-white placeholder:text-stone-500 focus:border-emerald-500'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute ${isArabic ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-xs font-semibold px-1.5 py-0.5 rounded cursor-pointer ${
                    isLight ? 'text-slate-500 hover:text-slate-900' : isSepia ? 'text-[#6e5e4e] hover:text-[#2d2319]' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {isArabic ? 'مسح' : 'Clear'}
                </button>
              )}
            </div>

            <div className={`flex gap-1 p-1 rounded-xl border self-start sm:self-auto ${
              isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
            }`}>
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterType === 'all' 
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold' 
                    : isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e] hover:text-[#2d2319]' : 'text-stone-400 hover:text-white'
                }`}
              >
                {isArabic ? 'الكل (١١٤)' : 'All (114)'}
              </button>
              <button
                onClick={() => setFilterType('Meccan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterType === 'Meccan' 
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold' 
                    : isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e] hover:text-[#2d2319]' : 'text-stone-400 hover:text-white'
                }`}
              >
                {isArabic ? 'مكية' : 'Meccan'}
              </button>
              <button
                onClick={() => setFilterType('Medinan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterType === 'Medinan' 
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold' 
                    : isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#4d3d2e] hover:text-[#2d2319]' : 'text-stone-400 hover:text-white'
                }`}
              >
                {isArabic ? 'مدنية' : 'Medinan'}
              </button>
            </div>
          </div>
        </div>

        {/* Surah Grid / List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {filteredSurahs.map((surah) => {
            const isSelected = surah.number === currentSurahNumber;
            const progress = getSurahProgress(surah.number, surah.numberOfAyahs);
            const strokeOffset = ringCircumference - (progress.percent / 100) * ringCircumference;
            const isFullyStudied = progress.percent === 100;

            return (
              <button
                key={surah.number}
                onClick={() => {
                  onSelectSurah(surah);
                  onClose();
                }}
                className={`p-2.5 sm:p-3 rounded-2xl text-start border transition-all flex items-center justify-between group relative overflow-hidden cursor-pointer ${
                  isSelected
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/40 shadow-sm'
                      : isSepia
                      ? 'bg-[#f1e5d2] border-[#9e6f21] ring-2 ring-[#9e6f21]/35 shadow-sm'
                      : 'bg-emerald-950/40 border-emerald-500/80 ring-1 ring-emerald-500/50 shadow-md'
                    : isLight
                    ? 'bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                    : isSepia
                    ? 'bg-[#fdfbf7] hover:bg-[#f1e5d2]/70 border-[#dfd0bc] hover:border-[#cfb895] shadow-sm'
                    : 'bg-stone-950/40 hover:bg-stone-800/80 border-stone-800/80 hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Number diamond badge */}
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                      isSelected
                        ? isSepia ? 'bg-[#14532d] text-white font-bold' : 'bg-emerald-600 text-white font-bold'
                        : isLight
                        ? 'bg-slate-200 text-slate-700 group-hover:bg-emerald-100 group-hover:text-emerald-800'
                        : isSepia
                        ? 'bg-[#f1e5d2] text-[#634f43] group-hover:bg-[#e5d5bc]'
                        : 'bg-stone-800 text-stone-300 group-hover:bg-emerald-600/30 group-hover:text-emerald-300'
                    }`}
                  >
                    {surah.number}
                  </div>

                  <div className="min-w-0">
                    <h4 className={`font-semibold text-sm truncate transition-colors ${
                      isLight ? 'text-slate-900 group-hover:text-emerald-700' : isSepia ? 'text-[#2b1f17] group-hover:text-[#14532d]' : 'text-white group-hover:text-emerald-300'
                    }`}>
                      {isArabic ? `سورة ${surah.name}` : surah.englishName}
                    </h4>
                    <p className={`text-[11px] truncate ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                    }`}>
                      {isArabic ? surah.englishName : surah.englishNameTranslation}
                    </p>
                    <div className={`flex items-center gap-1.5 text-[10px] mt-0.5 ${
                      isLight ? 'text-slate-400' : isSepia ? 'text-[#634f43]/80' : 'text-stone-500'
                    }`}>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5" />
                        {isArabic ? (surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية') : surah.revelationType}
                      </span>
                      <span>•</span>
                      <span>{isArabic ? `${surah.numberOfAyahs} آية` : `${surah.numberOfAyahs} ayahs`}</span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Arabic Name & Circular Progress Indicator */}
                <div className="flex items-center gap-2 ps-2 shrink-0">
                  {/* Circular Study / Memorization Progress */}
                  <div 
                    className="relative w-8 h-8 flex items-center justify-center"
                    title={isArabic 
                      ? `تمت دراسة ${progress.studiedCount} من ${progress.totalAyahs} آية (${progress.percent}%)` 
                      : `Studied ${progress.studiedCount}/${progress.totalAyahs} verses (${progress.percent}%)`}
                  >
                    <svg className="w-7 h-7 -rotate-90" viewBox="0 0 28 28">
                      {/* Background track */}
                      <circle
                        cx="14"
                        cy="14"
                        r={ringRadius}
                        className={`stroke-current fill-none ${
                          isLight ? 'text-slate-200' : isSepia ? 'text-[#dfd3c3]' : 'text-stone-800'
                        }`}
                        strokeWidth="2.5"
                      />
                      {/* Active progress arc */}
                      {progress.percent > 0 && (
                        <circle
                          cx="14"
                          cy="14"
                          r={ringRadius}
                          className={`stroke-current fill-none transition-all duration-500 ${
                            isFullyStudied 
                              ? 'text-emerald-500' 
                              : progress.percent >= 50 
                              ? 'text-teal-500' 
                              : 'text-amber-500'
                          }`}
                          strokeWidth="2.5"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={strokeOffset}
                          strokeLinecap="round"
                        />
                      )}
                    </svg>

                    <div className="absolute inset-0 flex items-center justify-center">
                      {isFullyStudied ? (
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
                      ) : progress.percent > 0 ? (
                        <span className="text-[8px] font-mono font-bold leading-none">
                          {progress.percent}
                        </span>
                      ) : (
                        <span className={`text-[8px] font-mono leading-none ${
                          isLight ? 'text-slate-300' : isSepia ? 'text-[#cfc1b0]' : 'text-stone-700'
                        }`}>
                          0%
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arabic Name & Quick Download Action */}
                  <div className="flex items-center gap-1.5">
                    {onOpenDownloadModal && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDownloadModal(surah);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            onOpenDownloadModal(surah);
                          }
                        }}
                        className={`p-1.5 rounded-lg border transition-colors opacity-60 hover:opacity-100 ${
                          isLight
                            ? 'bg-slate-100 hover:bg-emerald-100 border-slate-200 text-slate-600 hover:text-emerald-800'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#4d3d2e]'
                            : 'bg-stone-800 hover:bg-emerald-950/80 border-stone-700 text-stone-300 hover:text-emerald-300'
                        }`}
                        title={isArabic ? `تحميل سورة ${surah.name} بدون إنترنت` : `Download ${surah.englishName} for offline access`}
                      >
                        <Download className="w-3 h-3" />
                      </span>
                    )}
                    <span className={`font-arabic text-lg transition-colors ${
                      isLight ? 'text-emerald-700' : isSepia ? 'text-[#8c5929]' : 'text-emerald-400 group-hover:text-amber-300'
                    }`}>
                      {surah.name}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {filteredSurahs.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <Sparkles className="w-8 h-8 mx-auto text-emerald-500 mb-2 opacity-50" />
              <p className="font-medium">{isArabic ? 'لم يتم العثور على نتائج' : 'No Surahs found'}</p>
              <p className="text-xs opacity-75 mt-1">{isArabic ? 'جرب البحث بكلمات أخرى أو برقم السورة' : 'Try adjusting your search terms'}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`p-3.5 border-t text-xs flex items-center justify-between ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : isSepia ? 'bg-[#f4ebd9] border-[#dfd0bc] text-[#634f43]' : 'bg-stone-950 border-stone-800 text-stone-500'
        }`}>
          <span>{isArabic ? `عرض ${filteredSurahs.length} من أصل ١١٤ سورة` : `Showing ${filteredSurahs.length} of 114 Surahs`}</span>
          <span className="font-arabic font-semibold">سُوَرُ القُرْآنِ الكَرِيم</span>
        </div>
      </div>
    </div>
  );
};
