import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, 
  X, 
  BookOpen, 
  ArrowRight, 
  Sparkles, 
  Command, 
  CornerDownLeft, 
  Hash, 
  Compass, 
  Heart,
  Bookmark,
  Calendar,
  History,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { SURAH_LIST } from '../data/quranMetadata';
import { SurahMeta } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface QuickJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToSurahAyah: (surahNumber: number, ayahNumber?: number) => void;
  onNavigateTab?: (tab: string) => void;
}

interface JumpResultItem {
  id: string;
  type: 'verse' | 'surah' | 'juz' | 'feature' | 'history';
  title: string;
  subtitle: string;
  arabicSnippet?: string;
  surahNumber?: number;
  ayahNumber?: number;
  tabKey?: string;
  icon: any;
  historyId?: string;
}

interface SearchHistoryEntry {
  id: string;
  query: string;
  title: string;
  subtitle: string;
  surahNumber?: number;
  ayahNumber?: number;
  tabKey?: string;
  timestamp: number;
}

const SEARCH_HISTORY_STORAGE_KEY = 'ai_quran_quickjump_history_v2';

export const QuickJumpModal: React.FC<QuickJumpModalProps> = ({
  isOpen,
  onClose,
  onJumpToSurahAyah,
  onNavigateTab
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([]);
  const [showClearConfirmModal, setShowClearConfirmModal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

const VALID_TAB_KEYS = new Set(['reader', 'ai-ask', 'rabbana', 'bookmarks', 'khatam']);

  // Load search history from localStorage
  const loadHistory = () => {
    try {
      const saved = localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSearchHistory(parsed.filter(item => !item.tabKey || VALID_TAB_KEYS.has(item.tabKey)));
          return;
        }
      }
      // Initial seed history for immediate preview if empty
      const initialHistory: SearchHistoryEntry[] = [
        {
          id: 'hist-18-10',
          query: '18:10',
          title: 'Surah Al-Kahf (18:10)',
          subtitle: 'Ayah of Mercy & Youth in the Cave',
          surahNumber: 18,
          ayahNumber: 10,
          timestamp: Date.now() - 1000 * 60 * 25
        },
        {
          id: 'hist-2-255',
          query: '2:255',
          title: 'Ayat al-Kursi (2:255)',
          subtitle: 'The Verse of the Throne',
          surahNumber: 2,
          ayahNumber: 255,
          timestamp: Date.now() - 1000 * 60 * 120
        },
        {
          id: 'hist-khatam',
          query: 'khatam',
          title: 'Khatam Quran Planner',
          subtitle: '30-Day Completion Tracker',
          tabKey: 'khatam',
          timestamp: Date.now() - 1000 * 60 * 360
        }
      ];
      setSearchHistory(initialHistory);
      localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(initialHistory));
    } catch {
      setSearchHistory([]);
    }
  };

  // Auto-focus input when opened & load search history
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setShowClearConfirmModal(false);
      loadHistory();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const saveToHistory = (item: JumpResultItem, rawQuery: string) => {
    try {
      const newEntry: SearchHistoryEntry = {
        id: `hist-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        query: rawQuery || item.title,
        title: item.title,
        subtitle: item.subtitle,
        surahNumber: item.surahNumber,
        ayahNumber: item.ayahNumber,
        tabKey: item.tabKey,
        timestamp: Date.now()
      };

      setSearchHistory(prev => {
        // Remove duplicates by title or surah/ayah combination
        const filtered = prev.filter(p => {
          if (newEntry.surahNumber && newEntry.ayahNumber) {
            return !(p.surahNumber === newEntry.surahNumber && p.ayahNumber === newEntry.ayahNumber);
          }
          if (newEntry.tabKey) {
            return p.tabKey !== newEntry.tabKey;
          }
          return p.title.toLowerCase() !== newEntry.title.toLowerCase();
        });
        const updated = [newEntry, ...filtered].slice(0, 10);
        localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.warn('Failed to save search history item:', err);
    }
  };

  const removeHistoryItem = (historyId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setSearchHistory(prev => {
        const updated = prev.filter(h => h.id !== historyId);
        localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.warn('Failed to remove history item:', err);
    }
  };

  const handleConfirmClearHistory = () => {
    try {
      localStorage.removeItem(SEARCH_HISTORY_STORAGE_KEY);
      setSearchHistory([]);
      setShowClearConfirmModal(false);
    } catch (err) {
      console.warn('Failed to clear search history:', err);
    }
  };

  const results = useMemo<JumpResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const items: JumpResultItem[] = [];

    if (!q) {
      // 1. If recent search history exists, show recent history items at top
      if (searchHistory.length > 0) {
        searchHistory.slice(0, 4).forEach(h => {
          items.push({
            id: `history-${h.id}`,
            type: 'history',
            title: h.title,
            subtitle: `Recent • ${new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            surahNumber: h.surahNumber,
            ayahNumber: h.ayahNumber,
            tabKey: h.tabKey,
            icon: History,
            historyId: h.id
          });
        });
      }

      // 2. Default Suggested Fast Jumps
      items.push(
        {
          id: 's-1-1',
          type: 'verse',
          title: 'Al-Fatihah (1:1)',
          subtitle: 'The Opener • The Greatest Surah',
          arabicSnippet: 'الفاتحة',
          surahNumber: 1,
          ayahNumber: 1,
          icon: BookOpen
        },
        {
          id: 's-2-255',
          type: 'verse',
          title: 'Ayat al-Kursi (2:255)',
          subtitle: 'The Verse of the Throne • Surah Al-Baqarah',
          arabicSnippet: 'آية الكرسي',
          surahNumber: 2,
          ayahNumber: 255,
          icon: Sparkles
        },
        {
          id: 's-18-1',
          type: 'verse',
          title: 'Surah Al-Kahf (18:1)',
          subtitle: 'The Cave • Friday Sunnah',
          arabicSnippet: 'الكهف',
          surahNumber: 18,
          ayahNumber: 1,
          icon: BookOpen
        },
        {
          id: 's-36-1',
          type: 'verse',
          title: 'Surah Ya-Sin (36:1)',
          subtitle: 'The Heart of the Quran',
          arabicSnippet: 'يس',
          surahNumber: 36,
          ayahNumber: 1,
          icon: BookOpen
        },
        {
          id: 's-67-1',
          type: 'verse',
          title: 'Surah Al-Mulk (67:1)',
          subtitle: 'Sovereignty • Nightly Protection',
          arabicSnippet: 'الملك',
          surahNumber: 67,
          ayahNumber: 1,
          icon: BookOpen
        },
        {
          id: 'feat-ask',
          type: 'feature',
          title: 'Ask AI Scholar & Semantic Search',
          subtitle: 'Ask questions, explore meanings and classical Tafsir',
          tabKey: 'ai-ask',
          icon: Sparkles
        },
        {
          id: 'feat-khatam',
          type: 'feature',
          title: 'Khatam Quran Planner',
          subtitle: 'Track daily portion, 30 Juz milestones & daily reminders',
          tabKey: 'khatam',
          icon: Calendar
        },
        {
          id: 'feat-rabbana',
          type: 'feature',
          title: '40 Rabbana Duas',
          subtitle: 'Sacred supplications with audio and virtue notes',
          tabKey: 'rabbana',
          icon: Heart
        },
        {
          id: 'feat-bookmarks',
          type: 'feature',
          title: 'Saved Verses & Study Notes',
          subtitle: 'Review bookmarked ayahs, tags, and personal reflections',
          tabKey: 'bookmarks',
          icon: Bookmark
        }
      );
      return items;
    }

    // 1. Check for Reference Pattern like "18:10" or "2:255" or "18 10" or "18-10"
    const refMatch = q.match(/^(\d{1,3})[\s:\-\.vV]+(\d{1,3})$/);
    if (refMatch) {
      const sNum = parseInt(refMatch[1], 10);
      const aNum = parseInt(refMatch[2], 10);
      const targetSurah = SURAH_LIST.find(s => s.number === sNum);
      if (targetSurah && aNum >= 1 && aNum <= targetSurah.numberOfAyahs) {
        items.push({
          id: `ref-${sNum}-${aNum}`,
          type: 'verse',
          title: `Jump to Surah ${targetSurah.englishName} (${sNum}:${aNum})`,
          subtitle: `Ayah ${aNum} of ${targetSurah.numberOfAyahs} • ${targetSurah.englishNameTranslation}`,
          arabicSnippet: targetSurah.name,
          surahNumber: sNum,
          ayahNumber: aNum,
          icon: CornerDownLeft
        });
      }
    }

    // 2. Check for Single Surah Number "1" to "114"
    const singleNum = parseInt(q, 10);
    if (!isNaN(singleNum) && singleNum >= 1 && singleNum <= 114 && !refMatch) {
      const targetSurah = SURAH_LIST.find(s => s.number === singleNum);
      if (targetSurah) {
        items.push({
          id: `surah-num-${singleNum}`,
          type: 'surah',
          title: `Surah ${targetSurah.number}. ${targetSurah.englishName}`,
          subtitle: `${targetSurah.englishNameTranslation} • ${targetSurah.numberOfAyahs} Ayahs (${targetSurah.revelationType})`,
          arabicSnippet: targetSurah.name,
          surahNumber: singleNum,
          ayahNumber: 1,
          icon: Hash
        });
      }
    }

    // 3. Search Surahs by Name (English, Arabic, Meaning)
    const matchingSurahs = SURAH_LIST.filter(s => 
      s.englishName.toLowerCase().includes(q) ||
      s.englishNameTranslation.toLowerCase().includes(q) ||
      s.name.includes(q)
    );

    matchingSurahs.slice(0, 6).forEach(s => {
      // Check if user also typed an ayah after surah name (e.g. "kahf 10")
      const nameWithAyah = q.match(/([a-z\s]+)\s+(\d+)/i);
      let targetAyah = 1;
      if (nameWithAyah && s.englishName.toLowerCase().includes(nameWithAyah[1].trim())) {
        const potentialAyah = parseInt(nameWithAyah[2], 10);
        if (potentialAyah >= 1 && potentialAyah <= s.numberOfAyahs) {
          targetAyah = potentialAyah;
        }
      }

      items.push({
        id: `surah-match-${s.number}-${targetAyah}`,
        type: targetAyah > 1 ? 'verse' : 'surah',
        title: targetAyah > 1 ? `${s.englishName} (${s.number}:${targetAyah})` : `${s.number}. ${s.englishName}`,
        subtitle: `${s.englishNameTranslation} • ${s.numberOfAyahs} Ayahs • ${s.revelationType}`,
        arabicSnippet: s.name,
        surahNumber: s.number,
        ayahNumber: targetAyah,
        icon: BookOpen
      });
    });

    // 4. Feature Navigation Search (Core 5 Views)
    const features = [
      { key: 'reader', name: 'Quran Mushaf & Reader', desc: 'Read Holy Quran with word-by-word & tafsir', icon: BookOpen },
      { key: 'khatam', name: 'Khatam Quran Planner', desc: 'Plan and track Quran completion with 30-Juz schedule', icon: Calendar },
      { key: 'rabbana', name: '40 Rabbana Duas', desc: 'Sacred supplications from the Quran with audio', icon: Heart },
      { key: 'ai-ask', name: 'AI Tadabbur & Scholar Q&A', desc: 'Ask questions and get guided Quranic reflections', icon: Sparkles },
      { key: 'bookmarks', name: 'Bookmarks & Saved Notes', desc: 'View pinned verses and personal reflection notes', icon: Bookmark }
    ];

    features.forEach(f => {
      if (f.name.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q) || f.key.includes(q)) {
        items.push({
          id: `feat-${f.key}`,
          type: 'feature',
          title: f.name,
          subtitle: f.desc,
          tabKey: f.key,
          icon: f.icon
        });
      }
    });

    return items;
  }, [query, searchHistory]);

  // Adjust selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results.length]);

  const handleSelectItem = (item: JumpResultItem) => {
    saveToHistory(item, query);
    if (item.type === 'feature' && item.tabKey && onNavigateTab) {
      onNavigateTab(item.tabKey);
    } else if (item.surahNumber) {
      onJumpToSurahAyah(item.surahNumber, item.ayahNumber || 1);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showClearConfirmModal) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelectItem(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div 
        className={`w-full max-w-2xl max-h-[85dvh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col transition-all relative ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-amber-950/25'
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-black/70'
        }`}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header Bar */}
        <div className={`p-3.5 sm:p-4.5 border-b flex items-center gap-2.5 sm:gap-3 ${
          isLight ? 'bg-slate-50/80 border-slate-200' : isSepia ? 'bg-[#f4ebd9]/80 border-[#dfd0bc]' : 'bg-stone-950/80 border-stone-800'
        }`}>
          <Search className={`w-5 h-5 shrink-0 ${isLight ? 'text-slate-400' : isSepia ? 'text-[#14532d]' : 'text-stone-400'}`} />
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isArabic ? 'ابحث باسم السورة، الآية (مثال: ١٨:١٠)، أو القسم...' : 'Surah, ayah (e.g. 18:10), or view...'}
            className={`flex-1 min-w-0 bg-transparent text-sm sm:text-lg focus:outline-none placeholder:text-stone-400 dark:placeholder:text-stone-500 font-medium ${
              isLight ? 'text-slate-900' : isSepia ? 'text-[#2b1f17]' : 'text-white'
            }`}
          />

          <div className="flex items-center gap-1.5">
            {query && (
              <button
                onClick={() => setQuery('')}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isLight ? 'hover:bg-slate-200 text-slate-500' : isSepia ? 'hover:bg-[#f1e5d2] text-[#634f43]' : 'hover:bg-stone-800 text-stone-400'
                }`}
                title={isArabic ? 'مسح البحث' : 'Clear query'}
              >
                {isArabic ? 'مسح' : 'Clear'}
              </button>
            )}

            <kbd className={`hidden sm:inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-mono border ${
              isLight ? 'bg-white border-slate-200 text-slate-500' : isSepia ? 'bg-[#f1e5d2] border-[#cfb895] text-[#634f43]' : 'bg-stone-800 border-stone-700 text-stone-400'
            }`}>
              <span>ESC</span>
            </kbd>
            
            <button
              onClick={onClose}
              className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                isLight ? 'hover:bg-slate-200 text-slate-400' : isSepia ? 'hover:bg-[#f1e5d2] text-[#634f43]' : 'hover:bg-stone-800 text-stone-400'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick history actions bar when query is empty and history exists */}
        {!query && searchHistory.length > 0 && (
          <div className={`px-4 py-2 border-b flex items-center justify-between text-xs ${
            isLight ? 'bg-slate-100/60 border-slate-200/80 text-slate-600' : isSepia ? 'bg-[#f1e7d8]/70 border-[#dfd0bc] text-[#634f43]' : 'bg-stone-950/40 border-stone-800 text-stone-400'
          }`}>
            <div className="flex items-center gap-1.5 font-medium">
              <History className={`w-3.5 h-3.5 ${isSepia ? 'text-[#14532d]' : 'text-emerald-500'}`} />
              <span>{isArabic ? 'سجل البحث والتنقل الأخير' : 'Recent Search History'}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600'
              }`}>
                {searchHistory.length}
              </span>
            </div>

            <button
              onClick={() => setShowClearConfirmModal(true)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isLight
                  ? 'text-rose-600 hover:bg-rose-50'
                  : isSepia
                  ? 'text-rose-700 hover:bg-rose-100/50'
                  : 'text-rose-400 hover:bg-rose-950/40'
              }`}
              title={isArabic ? 'مسح سجل البحث المحفوظ' : 'Clear all stored search queries'}
            >
              <Trash2 className="w-3 h-3" />
              <span>{isArabic ? 'مسح السجل' : 'Clear History'}</span>
            </button>
          </div>
        )}

        {/* Results List */}
        <div 
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1 divide-y divide-transparent"
        >
          {results.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Compass className="w-8 h-8 mx-auto text-stone-400 opacity-60" />
              <p className="text-sm font-semibold">
                {isArabic ? 'لم يتم العثور على سورة أو آية مطابقة.' : 'No matching Surah, Ayah or feature found.'}
              </p>
              <p className={`text-xs ${isLight ? 'text-slate-400' : isSepia ? 'text-[#634f43]' : 'text-stone-500'}`}>
                {isArabic
                  ? 'جرّب كتابة رقم مثل 18:10 أو 2:255 أو اسم السورة.'
                  : <>Try typing references like <span className="font-mono font-bold">18:10</span>, <span className="font-mono font-bold">2:255</span>, or Surah names like <span className="font-bold">Kahf</span>.</>}
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all group ${
                    isSelected
                      ? isSepia ? 'bg-[#14532d] text-white shadow-md' : 'bg-emerald-600 text-white shadow-md'
                      : isLight
                      ? 'hover:bg-slate-100 text-slate-800'
                      : isSepia
                      ? 'hover:bg-[#f1e5d2] text-[#2b1f17]'
                      : 'hover:bg-stone-800/80 text-stone-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : item.type === 'history'
                        ? isLight ? 'bg-slate-100 text-slate-600' : isSepia ? 'bg-[#f1e5d2] text-[#634f43]' : 'bg-stone-800 text-stone-400'
                        : isLight
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        : isSepia
                        ? 'bg-[#f1e5d2] text-[#14532d] border border-[#dfd0bc]'
                        : 'bg-stone-800 text-emerald-400 border border-stone-700'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm truncate">{item.title}</span>
                        {item.type === 'verse' && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
                            isSelected ? 'bg-white/20 text-white' : isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          }`}>
                            {isArabic ? 'آية' : 'Verse'}
                          </span>
                        )}
                        {item.type === 'history' && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-500/10 text-slate-500 dark:text-stone-400'
                          }`}>
                            {isArabic ? 'سجل' : 'History'}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs truncate ${
                        isSelected ? 'text-white/80' : isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                      }`}>
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.arabicSnippet && (
                      <span className={`text-sm font-arabic font-bold ${
                        isSelected ? 'text-white' : isLight ? 'text-emerald-800' : isSepia ? 'text-[#9e6f21]' : 'text-emerald-300'
                      }`}>
                        {item.arabicSnippet}
                      </span>
                    )}

                    {item.type === 'history' && item.historyId && (
                      <button
                        onClick={(e) => removeHistoryItem(item.historyId!, e)}
                        className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer ${
                          isSelected ? 'hover:bg-white/20 text-white' : isLight ? 'hover:bg-slate-200 text-slate-400' : 'hover:bg-stone-700 text-stone-400'
                        }`}
                        title={isArabic ? 'حذف من السجل' : 'Delete from search history'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {isSelected && (
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-white/20 px-2 py-0.5 rounded-lg">
                        <span>{isArabic ? 'انتقال' : 'Jump'}</span>
                        <CornerDownLeft className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className={`px-4 py-2.5 border-t flex items-center justify-between text-[11px] ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : isSepia ? 'bg-[#f4ebd9] border-[#dfd0bc] text-[#634f43]' : 'bg-stone-950/80 border-stone-800 text-stone-400'
        }`}>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className={`px-1 py-0.5 rounded text-[10px] font-mono ${isSepia ? 'bg-[#f1e5d2] border border-[#cfb895]' : 'bg-stone-200 dark:bg-stone-800'}`}>↑</kbd>
              <kbd className={`px-1 py-0.5 rounded text-[10px] font-mono ${isSepia ? 'bg-[#f1e5d2] border border-[#cfb895]' : 'bg-stone-200 dark:bg-stone-800'}`}>↓</kbd>
              {isArabic ? 'تنقل' : 'Navigate'}
            </span>
            <span className="flex items-center gap-1">
              <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isSepia ? 'bg-[#f1e5d2] border border-[#cfb895]' : 'bg-stone-200 dark:bg-stone-800'}`}>↵</kbd>
              {isArabic ? 'اختيار وانتقال' : 'Select & Jump'}
            </span>
          </div>

          <span className="font-mono text-[10px] opacity-75">
            {isArabic ? 'انتقال سريع (Ctrl+K)' : 'Quick Jump (Ctrl+K / ⌘K)'}
          </span>
        </div>

        {/* Confirmation Modal for Clearing Search History */}
        {showClearConfirmModal && (
          <div 
            className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4 ${
              isLight 
                ? 'bg-white border-slate-200 text-slate-900' 
                : isSepia 
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]' 
                : 'bg-stone-900 border-stone-800 text-stone-100'
            }`}>
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-base">
                    {isArabic ? 'مسح سجل البحث والتنقل؟' : 'Clear Search History?'}
                  </h4>
                  <p className={`text-xs mt-1 leading-relaxed ${
                    isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                  }`}>
                    {isArabic 
                      ? 'هل أنت متأكد من رغبتك في مسح كافة عمليات البحث الأخيرة والتنقلات السريعة المخزنة محلياً؟ لا يمكن التراجع عن هذا الإجراء.'
                      : 'Are you sure you want to remove all saved search queries and quick-jump entries from local storage? This action cannot be undone.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowClearConfirmModal(false)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                      : isSepia 
                      ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319]' 
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                  }`}
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </button>

                <button
                  onClick={handleConfirmClearHistory}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isArabic ? 'نعم، امسح السجل' : 'Yes, Clear History'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
