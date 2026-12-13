import React, { useState } from 'react';
import { 
  Type, 
  Check, 
  Sparkles, 
  Globe, 
  X, 
  Sliders, 
  ChevronRight,
  Info,
  Layers
} from 'lucide-react';
import { QURAN_SCRIPT_PRESETS, QuranScriptPreset, getScriptFontClass } from '../data/scriptPresets';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface QuickScriptSwitcherProps {
  currentScriptId: string;
  onSelectScript: (scriptId: string) => void;
  arabicFontSize?: number;
  onUpdateArabicFontSize?: (size: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const QuickScriptSwitcher: React.FC<QuickScriptSwitcherProps> = ({
  currentScriptId,
  onSelectScript,
  arabicFontSize = 1.75,
  onUpdateArabicFontSize,
  isOpen,
  onClose
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'presets' | 'info'>('presets');

  if (!isOpen) return null;

  const currentPreset = QURAN_SCRIPT_PRESETS.find(p => p.id === currentScriptId) || QURAN_SCRIPT_PRESETS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`w-full max-w-2xl max-h-[85dvh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-all ${
          isLight 
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/15' 
            : isSepia 
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-amber-950/20' 
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-black/80'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className={`p-4 sm:p-6 border-b flex items-center justify-between gap-3 ${
          isLight ? 'border-slate-100 bg-slate-50/70' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]/80' : 'border-stone-800/80 bg-stone-950/50'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs ${
              isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}>
              <Type className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <span>{isArabic ? 'التبديل السريع لرسم وخطوط المصحف' : 'Quick Quran Script & Tradition Switcher'}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                  isSepia ? 'bg-[#14532d]/15 text-[#14532d]' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}>
                  Global
                </span>
              </h3>
              <p className={`text-xs ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
              }`}>
                {isArabic 
                  ? 'اختر الرواية والرسم المعتمد المناسب لتلاوتك (الرسم العثماني، الباكستاني نستعليق، ورش المغاربي، النسخ)' 
                  : 'Switch instantly between global recitation traditions (Uthmani, Indo-Pak Nastaliq, Warsh, Naskh)'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight 
                ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200' 
                : isSepia
                ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
                : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Font Size Quick Slider Strip */}
        {onUpdateArabicFontSize && (
          <div className={`px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 text-xs ${
            isLight ? 'border-slate-100 bg-slate-50/40' : isSepia ? 'border-[#dfd0bc] bg-[#fdfbf7]' : 'border-stone-800/60 bg-stone-950/30'
          }`}>
            <span className="font-semibold flex items-center gap-1.5 shrink-0">
              <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{isArabic ? 'حجم الخط العربي:' : 'Arabic Scale:'}</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{arabicFontSize.toFixed(2)}rem</span>
            </span>

            <div className="flex items-center gap-2 max-w-xs w-full">
              <span className="text-[10px] text-stone-400">A</span>
              <input
                type="range"
                min="1.3"
                max="2.8"
                step="0.05"
                value={arabicFontSize}
                onChange={(e) => onUpdateArabicFontSize(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">A</span>
            </div>
          </div>
        )}

        {/* Script Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
          {QURAN_SCRIPT_PRESETS.map((preset) => {
            const isSelected = preset.id === currentScriptId || 
              (preset.id === 'uthmani' && currentScriptId === 'amiri') ||
              (preset.id === 'naskh' && currentScriptId === 'scheherazade');

            return (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectScript(preset.id);
                }}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? isLight
                      ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500 shadow-md shadow-emerald-600/10'
                      : isSepia
                      ? 'bg-[#f1e5d2] border-[#9e6f21] ring-2 ring-[#9e6f21] shadow-md'
                      : 'bg-emerald-950/30 border-emerald-500 ring-2 ring-emerald-500 shadow-lg shadow-emerald-950/40'
                    : isLight
                    ? 'bg-slate-50/80 hover:bg-slate-100/90 border-slate-200 hover:border-slate-300'
                    : isSepia
                    ? 'bg-[#fdfbf7] hover:bg-[#f1e5d2]/80 border-[#dfd0bc] hover:border-[#cfb895]'
                    : 'bg-stone-950/60 hover:bg-stone-950 border-stone-800 hover:border-stone-700'
                }`}
              >
                {/* Header with Name & Tradition Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl select-none">{preset.iconTag}</span>
                    <div>
                      <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
                        <span>{isArabic ? preset.arabicName : preset.name}</span>
                        {isSelected && (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full text-white font-semibold ${
                            isSepia ? 'bg-[#14532d]' : 'bg-emerald-600'
                          }`}>
                            {isArabic ? 'المحدد حالياً' : 'Active'}
                          </span>
                        )}
                      </h4>
                      <p className={`text-[11px] ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                      }`}>
                        {isArabic ? preset.arabicTradition : preset.tradition}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${
                      isSelected
                        ? isSepia ? 'bg-[#14532d]/15 text-[#14532d] border-[#14532d]/30' : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                        : isLight
                        ? 'bg-slate-200/60 text-slate-700 border-slate-300'
                        : isSepia
                        ? 'bg-[#f1e5d2] text-[#634f43] border-[#dfd0bc]'
                        : 'bg-stone-800 text-stone-300 border-stone-700'
                    }`}>
                      {preset.badge}
                    </span>
                    
                    {isSelected && (
                      <div className={`w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0 ${
                        isSepia ? 'bg-[#14532d]' : 'bg-emerald-600'
                      }`}>
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Calligraphic Live Ayah Typography Preview */}
                <div 
                  className={`my-3 p-3.5 sm:p-4 rounded-xl border text-center transition-all ${preset.fontClass} ${
                    isSelected
                      ? isLight
                        ? 'bg-white border-emerald-200 text-emerald-950 shadow-inner'
                        : isSepia
                        ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
                        : 'bg-stone-900 border-emerald-500/30 text-amber-200 shadow-inner'
                      : isLight
                      ? 'bg-white border-slate-200 text-slate-900'
                      : isSepia
                      ? 'bg-[#fbf7ee] border-[#dfd0bc] text-[#2b1f17]'
                      : 'bg-stone-900/80 border-stone-800 text-stone-200'
                  }`}
                  dir="rtl"
                  style={{ fontSize: `${arabicFontSize}rem` }}
                >
                  {preset.sampleAyah}
                </div>

                {/* Script Description */}
                <p className={`text-xs ${
                  isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                }`}>
                  {preset.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className={`p-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          isLight ? 'border-slate-100 bg-slate-50' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]' : 'border-stone-800 bg-stone-950'
        }`}>
          <div className={`flex items-center gap-1.5 ${isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
            <Globe className={`w-4 h-4 ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`} />
            <span>{isArabic ? 'يتم حفظ اختيار الرسم تلقائياً لجميع التلاوات' : 'Script preference is saved automatically across all Surahs'}</span>
          </div>

          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-xl text-white font-bold transition-all shadow-md cursor-pointer ${
              isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isArabic ? 'تم وتطبيق' : 'Done & Apply'}
          </button>
        </div>
      </div>
    </div>
  );
};
