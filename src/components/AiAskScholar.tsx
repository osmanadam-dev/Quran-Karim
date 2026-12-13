import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Search, 
  BookOpen, 
  Send, 
  CheckCircle2, 
  ArrowRight, 
  Loader2, 
  Compass, 
  HelpCircle,
  Copy,
  Check,
  Mic,
  MicOff,
  Volume2,
  Globe,
  X,
  AlertCircle,
  AlertTriangle,
  History,
  Clock,
  Pin,
  Trash2,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Filter,
  RotateCcw,
  Sparkle
} from 'lucide-react';
import { AiAskResponse } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  getSemanticSearchHistory, 
  saveSemanticSearchQuery, 
  togglePinSemanticSearchItem, 
  removeSemanticSearchItem, 
  clearAllSemanticSearchHistory,
  clearEverythingIncludingPinned,
  SemanticSearchHistoryItem 
} from '../utils/semanticSearchHistory';

interface AiAskScholarProps {
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
}

function formatRelativeTime(timestamp: number, isArabic: boolean): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) {
    return isArabic ? 'الآن' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return isArabic ? `منذ ${diffMin} د` : `${diffMin}m ago`;
  }
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) {
    return isArabic ? `منذ ${diffHour} س` : `${diffHour}h ago`;
  }
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) {
    return isArabic ? 'أمس' : 'Yesterday';
  }
  if (diffDay < 7) {
    return isArabic ? `منذ ${diffDay} أيام` : `${diffDay}d ago`;
  }
  const date = new Date(timestamp);
  return date.toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export const AiAskScholar: React.FC<AiAskScholarProps> = ({ onJumpToAyah }) => {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic, t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Search History State (LocalStorage backed)
  const [searchHistory, setSearchHistory] = useState<SemanticSearchHistoryItem[]>(() => getSemanticSearchHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'pinned'>('all');
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [isClearConfirmModalOpen, setIsClearConfirmModalOpen] = useState(false);

  // Voice Search States (Web Speech API)
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'ar-SA' | 'ar-EG' | 'en-US'>(isArabic ? 'ar-SA' : 'en-US');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [sampleLang, setSampleLang] = useState<'ar' | 'en'>(isArabic ? 'ar' : 'en');
  const recognitionRef = useRef<any>(null);

  // Synchronize sample language and voice language with global app language preference
  useEffect(() => {
    setSampleLang(isArabic ? 'ar' : 'en');
    setVoiceLang(isArabic ? 'ar-SA' : 'en-US');
  }, [isArabic]);

  // Handle ESC key to dismiss clear confirmation modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isClearConfirmModalOpen) {
        setIsClearConfirmModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isClearConfirmModalOpen]);

  const samplePromptsEn = [
    "What does the Quran say about overcoming anxiety and finding inner peace?",
    "Explain the wisdom behind the story of Prophet Musa and Al-Khidr in Surah Al-Kahf",
    "What are the Quranic principles regarding justice, honesty, and financial ethics?",
    "What does the Quran teach about honoring and speaking gently to parents?",
    "Describe the verses mentioning the expansion of the universe and cosmic creation",
    "What are the greatest supplications (Duas) taught by the Prophets in the Quran?"
  ];

  const samplePromptsAr = [
    "ما هي الآيات التي تتحدث عن الصبر والسكينة وتفريج الهموم؟",
    "ما هي العبر والحكم المستفادة من قصة موسى والخضر في سورة الكهف؟",
    "ما هي المبادئ القرآنية في العدل والأمانة والنزاهة المالية؟",
    "ماذا يعلمنا القرآن الكريم عن بر الوالدين والإحسان إليهما؟",
    "اذكر الآيات التي تحدثت عن خلق الكون والسماوات وتوسعه",
    "ما هي أعظم الأدعية المستجابة التي دعا بها الأنبياء في القرآن؟"
  ];

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Voice recognition toggle handler
  const handleToggleVoiceSearch = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    setVoiceError(null);
    setInterimTranscript('');

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
        setInterimTranscript('');
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let finalTrans = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTrans += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (finalTrans) {
          setQuery((prev) => {
            const next = prev ? `${prev} ${finalTrans}` : finalTrans;
            return next.trim();
          });
          setInterimTranscript('');
        } else {
          setInterimTranscript(currentInterim);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setVoiceError('Microphone permission was denied. Please allow microphone access in your browser.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech detected. Please try speaking closer to your microphone.');
        } else if (event.error === 'network') {
          setVoiceError('Network error during voice recognition. Please check your internet connection.');
        } else {
          setVoiceError(`Voice input issue (${event.error}). Please try again.`);
        }
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to initialize speech recognition:', err);
      setVoiceError('Could not initialize microphone. Please check permissions.');
      setIsListening(false);
    }
  };

  const handleAsk = async (questionText: string) => {
    if (!questionText.trim() || loading) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    setLoading(true);
    setError(null);
    setVoiceError(null);
    setQuery(questionText);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: questionText })
      });

      if (!res.ok) throw new Error('Could not retrieve AI Quran answer');
      const data = await res.json();
      setResult(data);
      
      // Save search query to local storage history
      const updatedHistory = saveSemanticSearchQuery(questionText, data);
      setSearchHistory(updatedHistory);
    } catch (err: any) {
      setError(err.message || 'Failed to process inquiry');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistoryItem = (item: SemanticSearchHistoryItem, viewCached = false) => {
    if (viewCached && item.cachedResult) {
      setResult(item.cachedResult);
      setQuery(item.query);
      setError(null);
      setVoiceError(null);
    } else {
      setQuery(item.query);
      handleAsk(item.query);
    }
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = togglePinSemanticSearchItem(id);
    setSearchHistory(updated);
  };

  const handleRemoveHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removeSemanticSearchItem(id);
    setSearchHistory(updated);
  };

  const handleClearHistory = (includePinned = false) => {
    const updated = includePinned ? clearEverythingIncludingPinned() : clearAllSemanticSearchHistory();
    setSearchHistory(updated);
    setIsClearConfirmModalOpen(false);
  };

  const filteredHistory = searchHistory.filter(item => {
    if (historyFilter === 'pinned' && !item.isPinned) return false;
    if (historySearchQuery.trim()) {
      const q = historySearchQuery.toLowerCase().trim();
      return item.query.toLowerCase().includes(q) || (item.topSurah && item.topSurah.toLowerCase().includes(q));
    }
    return true;
  });

  const handleCopy = () => {
    if (!result) return;
    const text = `Question: ${result.query}\n\nAnswer:\n${result.answer}\n\nQuranic References:\n${result.relevantAyahs.map(a => `${a.surahName} (${a.surahNumber}:${a.ayahNumber}): "${a.translation}"`).join('\n\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-0 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-8">
      
      {/* Hero Header */}
      <div className={`relative rounded-[28px] border p-4 sm:p-8 text-center space-y-3 overflow-hidden shadow-sm transition-colors ${
        isLight
          ? 'bg-gradient-to-tr from-emerald-100/70 via-white to-slate-50 border-emerald-200 text-slate-900 shadow-slate-200/60'
          : isSepia
          ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#2b1f17] shadow-[0_10px_28px_rgba(99,79,67,0.06)]'
          : 'bg-gradient-to-tr from-emerald-950 via-stone-900 to-stone-950 border-emerald-500/30 text-white'
      }`}>
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${
          isLight
            ? 'bg-emerald-100 text-[#14532d] border-emerald-200'
            : isSepia
            ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          <Sparkles className={`w-3.5 h-3.5 ${isSepia ? 'text-[#9e6f21]' : 'text-amber-500 dark:text-amber-300'}`} />
          <span>{isArabic ? 'الباحث القرآني والتدبر الذكي مع البحث الصوتي' : 'Semantic Quranic Scholar & Voice Search'}</span>
        </div>

        <h1 className={`text-xl sm:text-3xl font-bold tracking-tight ${isArabic ? 'font-arabic text-[#14532d] dark:text-emerald-300' : ''}`}>
          {isArabic ? 'اسأل القرآن الكريم' : 'Ask the Noble Quran'}
        </h1>
        <p className={`text-xs sm:text-sm max-w-xl mx-auto leading-relaxed ${
          isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
        }`}>
          {isArabic 
            ? 'اطرح أي سؤال حول التحديات اليومية، قصص الأنبياء، الأحكام الإيمانية، أو المعاني اللغوية. إجابات موثقة بالآيات الكريمة والتفاسير المعتمدة.'
            : 'Ask any question about life challenges, Quranic stories, theological principles, or wisdom in Arabic or English. Grounded in authentic verses and classical Islamic scholarship.'}
        </p>

        {/* Search Input Bar with Voice-to-Text Button */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleAsk(query); }}
          className="pt-2 max-w-2xl mx-auto"
        >
          <div className="relative flex items-center">
            <Search className={`absolute left-3.5 sm:left-4 w-4 h-4 sm:w-5 sm:h-5 ${isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-emerald-400'}`} />
            
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isArabic
                  ? 'اسأل باللغة العربية أو الإنجليزية...'
                  : voiceLang.startsWith('ar')
                  ? 'اسأل باللغة العربية أو الإنجليزية...'
                  : 'Ask in English or Arabic...'
              }
              dir={query && /[\u0600-\u06FF]/.test(query) ? 'rtl' : 'ltr'}
              className={`w-full pl-10 sm:pl-12 pr-28 sm:pr-36 py-3 sm:py-3.5 rounded-2xl text-sm border focus:outline-none focus:ring-1 shadow-sm transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-[#14532d] focus:ring-[#14532d]'
                  : isSepia
                  ? 'bg-[#fdfbf7] border-[#cfb895] text-[#2b1f17] placeholder:text-[#634f43]/70 focus:border-[#14532d] focus:ring-[#14532d]'
                  : 'bg-stone-950/90 border-stone-700/90 text-white placeholder:text-stone-500 focus:border-emerald-500 focus:ring-emerald-500 shadow-inner'
              }`}
            />

            {/* Right Action Controls: Voice Input & Ask Button */}
            <div className="absolute right-1.5 sm:right-2 flex items-center gap-1 sm:gap-1.5">
              {/* Web Speech API Arabic Voice Recognition Button */}
              <button
                type="button"
                onClick={handleToggleVoiceSearch}
                className={`p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                  isListening
                    ? 'bg-red-600 hover:bg-red-500 text-white ring-4 ring-red-400/40 shadow-lg'
                    : isLight
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-[#14532d] border border-emerald-200'
                    : isSepia
                    ? 'bg-[#f1e7d8] hover:bg-[#e7d8c2] text-[#9e6f21] border border-[#cfb895]'
                    : 'bg-stone-800 hover:bg-stone-750 text-emerald-400 border border-stone-700'
                }`}
                title={isListening ? (isArabic ? 'جارٍ الاستماع (اضغط للإيقاف)' : 'Listening (Click to stop)') : (isArabic ? 'البحث الصوتي باللغة العربية' : 'Speak your question in Arabic / English')}
                aria-label={isListening ? (isArabic ? 'إيقاف البحث الصوتي' : 'Stop voice search') : (isArabic ? 'البحث الصوتي' : 'Voice search')}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <button
                type="submit"
                disabled={!query.trim() || loading}
                className={`px-3 sm:px-4 py-2 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer ${
                  isDark ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#14532d] hover:bg-[#15803d]'
                }`}
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isArabic ? 'اسأل' : 'Ask'}</span>
              </button>
            </div>
          </div>

          {/* Voice Input Language Selector & Helper Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 px-1 sm:px-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className={`flex items-center gap-1 font-medium ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
              }`}>
                <Globe className="w-3 h-3" /> {isArabic ? 'لغة الصوت:' : 'Voice:'}
              </span>
              <div className="inline-flex flex-wrap rounded-lg p-0.5 border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setVoiceLang('ar-SA')}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    voiceLang === 'ar-SA'
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  🇸🇦 الفصحى
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceLang('ar-EG')}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    voiceLang === 'ar-EG'
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  🇪🇬 عامة
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceLang('en-US')}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    voiceLang === 'en-US'
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  🇬🇧 English
                </button>
              </div>
            </div>

            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[11px] text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer"
              >
                {isArabic ? 'مسح النص' : 'Clear input'}
              </button>
            )}
          </div>

          {/* Recent Search History Fast Access Chips */}
          {searchHistory.length > 0 && (
            <div className="mt-3.5 pt-3 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
                <span className={`text-[11px] font-bold shrink-0 flex items-center gap-1 ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                }`}>
                  <History className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {isArabic ? 'سجل البحث:' : 'Recent Queries:'}
                </span>

                {searchHistory.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectHistoryItem(item, true)}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                      isLight
                        ? 'bg-white hover:bg-emerald-50 border-slate-200 hover:border-emerald-300 text-slate-700'
                        : isSepia
                        ? 'bg-[#f4ece1] hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-200'
                    }`}
                    title={item.query}
                  >
                    {item.isPinned && <Pin className="w-2.5 h-2.5 text-amber-500 fill-amber-500 shrink-0" />}
                    <span className="truncate max-w-[130px] sm:max-w-[180px]" dir={item.language === 'ar' ? 'rtl' : 'ltr'}>
                      {item.query}
                    </span>
                    {item.versesCount ? (
                      <span className="text-[10px] opacity-60 font-mono">({item.versesCount})</span>
                    ) : null}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-xl border flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                  isHistoryOpen
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : isLight
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                    : isSepia
                    ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#6b4724] border-[#cfc1b0]'
                    : 'bg-stone-800 hover:bg-stone-750 text-emerald-400 border-stone-700'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>{isArabic ? `كل السجل (${searchHistory.length})` : `History (${searchHistory.length})`}</span>
                {isHistoryOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>
          )}
        </form>

        {/* Search History & Pinned Inquiries Panel */}
        {isHistoryOpen && (
          <div className={`mt-4 p-3.5 sm:p-5 rounded-3xl border shadow-lg space-y-4 text-left animate-in fade-in zoom-in-95 duration-150 ${
            isLight
              ? 'bg-white/95 border-emerald-200 text-slate-900 shadow-slate-200/50'
              : isSepia
              ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-stone-200/50'
              : 'bg-stone-900 border-stone-800 text-stone-100'
          }`}>
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-black/5 dark:border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                    {isArabic ? 'سجل استعلامات وتدبر القرآن' : 'Quranic Search & Inquiry History'}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                      {searchHistory.length}
                    </span>
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {isArabic 
                      ? 'الاستعلامات السابقة محفوظة محلياً في متصفحك لسرعة الرجوع إليها وإعادة تكرار البحث'
                      : 'Previous queries saved in your local browser for rapid re-exploration and review'}
                  </p>
                </div>
              </div>

              {/* Filter Tabs & Clear Action */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl p-0.5 border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs">
                  <button
                    type="button"
                    onClick={() => setHistoryFilter('all')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      historyFilter === 'all'
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {isArabic ? 'الكل' : 'All'} ({searchHistory.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryFilter('pinned')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                      historyFilter === 'pinned'
                        ? 'bg-amber-600 text-white font-bold shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    <Pin className="w-3 h-3" />
                    <span>{isArabic ? 'المميزة' : 'Pinned'}</span> ({searchHistory.filter(h => h.isPinned).length})
                  </button>
                </div>

                {searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsClearConfirmModalOpen(true)}
                    className="px-2 py-1 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
                    title={isArabic ? 'مسح كل السجل' : 'Clear search history'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'مسح السجل' : 'Clear'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search within history (if more than 3 items) */}
            {searchHistory.length > 3 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  placeholder={isArabic ? 'تصفية في السجل...' : 'Filter previous queries...'}
                  className={`w-full pl-9 pr-8 py-1.5 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-800'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                      : 'bg-stone-950/70 border-stone-800 text-stone-200'
                  }`}
                />
                {historySearchQuery && (
                  <button
                    type="button"
                    onClick={() => setHistorySearchQuery('')}
                    className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* List of History Items */}
            {filteredHistory.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <History className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-600" />
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {historyFilter === 'pinned'
                    ? (isArabic ? 'لا توجد استعلامات مثبتة بعد. اضغط على أيقونة الدبوس لحفظ استعلاماتك المهمة.' : 'No pinned inquiries yet. Click the pin icon on any query to save it.')
                    : (isArabic ? 'لا توجد عمليات بحث مطابقة في السجل.' : 'No matching searches in history.')}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
                {filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 group relative ${
                      item.isPinned
                        ? isLight
                          ? 'bg-amber-50/60 border-amber-300/80 shadow-xs'
                          : isSepia
                          ? 'bg-[#eedfc9]/70 border-amber-600/40 shadow-xs'
                          : 'bg-amber-950/20 border-amber-500/30'
                        : isLight
                        ? 'bg-slate-50/80 hover:bg-slate-100/90 border-slate-200'
                        : isSepia
                        ? 'bg-[#f4ece1] hover:bg-[#eae0d0] border-[#dfd3c3]'
                        : 'bg-stone-950/60 hover:bg-stone-850 border-stone-800'
                    }`}
                  >
                    {/* Top Bar: Timestamp, Verses Count, Pin & Delete Actions */}
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`flex items-center gap-1 font-mono font-medium ${
                          isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'
                        }`}>
                          <Clock className="w-3 h-3 text-stone-400" />
                          {formatRelativeTime(item.timestamp, isArabic)}
                        </span>

                        {item.versesCount ? (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold text-[10px]">
                            {item.versesCount} {isArabic ? 'آيات' : 'verses'}
                          </span>
                        ) : null}

                        {item.topSurah && (
                          <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate max-w-[120px]">
                            • {item.topSurah}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* Pin button */}
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(item.id, e)}
                          className={`p-1 rounded-lg transition-colors cursor-pointer ${
                            item.isPinned
                              ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20'
                              : 'text-stone-400 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                          title={item.isPinned ? (isArabic ? 'إلغاء التثبيت' : 'Unpin query') : (isArabic ? 'تثبيت الاستعلام' : 'Pin query')}
                        >
                          <Pin className={`w-3.5 h-3.5 ${item.isPinned ? 'fill-amber-500' : ''}`} />
                        </button>

                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={(e) => handleRemoveHistoryItem(item.id, e)}
                          className="p-1 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title={isArabic ? 'حذف من السجل' : 'Remove from history'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Query Text */}
                    <p 
                      className="text-xs sm:text-sm font-semibold leading-snug line-clamp-2 text-stone-900 dark:text-stone-100"
                      dir={item.language === 'ar' ? 'rtl' : 'ltr'}
                    >
                      "{item.query}"
                    </p>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/5 dark:border-white/5">
                      {/* View Instant Cached Answer if available */}
                      {item.cachedResult ? (
                        <button
                          type="button"
                          onClick={() => handleSelectHistoryItem(item, true)}
                          className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>{isArabic ? 'عرض الإجابة المحفوظة' : 'View Cached Answer'}</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      {/* Re-run search */}
                      <button
                        type="button"
                        onClick={() => handleSelectHistoryItem(item, false)}
                        className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer ml-auto"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{isArabic ? 'إعادة البحث' : 'Re-run Query'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Live Active Voice Listening Panel */}
        {isListening && (
          <div className={`mt-3 p-4 rounded-2xl border text-center animate-in fade-in zoom-in-95 duration-150 ${
            isLight
              ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-md'
              : isSepia
              ? 'bg-[#eedfc9] border-amber-500 text-[#2d2319] shadow-md'
              : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-100 shadow-xl'
          }`}>
            <div className="flex items-center justify-center gap-3">
              {/* 5 Animated Waveform Bars */}
              <div className="flex items-center gap-1 h-5">
                <span className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-3" />
                <span className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite_0.1s] h-5" />
                <span className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.3s_ease-in-out_infinite_0.2s] h-2" />
                <span className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.5s_ease-in-out_infinite_0.15s] h-4" />
                <span className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.7s_ease-in-out_infinite_0.05s] h-3" />
              </div>
              
              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  <Mic className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  {voiceLang.startsWith('ar') ? 'نستمع إليك الآن... تحدث بسؤالك' : 'Listening... Speak your question'}
                </p>
                {interimTranscript && (
                  <p className="text-sm sm:text-base font-arabic font-semibold mt-1 text-emerald-900 dark:text-emerald-200" dir="rtl">
                    "{interimTranscript}"
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (recognitionRef.current) recognitionRef.current.stop();
                  setIsListening(false);
                }}
                className="ml-auto px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
              >
                {isArabic ? 'إنهاء التحدث' : 'Finish Speaking'}
              </button>
            </div>
          </div>
        )}

        {/* Voice Error Alert */}
        {voiceError && (
          <div className="mt-3 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center justify-between text-left animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{voiceError}</span>
            </div>
            <button
              type="button"
              onClick={() => setVoiceError(null)}
              className="p-1 hover:bg-red-500/20 rounded-lg text-red-700 dark:text-red-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Suggested Topic Prompts (If no result yet) */}
      {!result && !loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
              isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
            }`}>
              <Compass className={`w-4 h-4 ${isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'}`} />
              <span>{isArabic ? 'أسئلة وتأملات مقترحة' : 'Recommended Explorations'}</span>
            </div>

            {/* Prompt Language Switcher */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSampleLang('ar')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                  sampleLang === 'ar'
                    ? isDark ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-[#14532d] text-white border-[#14532d] shadow-xs'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-800 border-stone-700 text-stone-300'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setSampleLang('en')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                  sampleLang === 'en'
                    ? isDark ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-[#14532d] text-white border-[#14532d] shadow-xs'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-800 border-stone-700 text-stone-300'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(sampleLang === 'ar' ? samplePromptsAr : samplePromptsEn).map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleAsk(prompt)}
                dir={sampleLang === 'ar' ? 'rtl' : 'ltr'}
                className={`p-3.5 rounded-2xl border text-xs sm:text-sm transition-all flex items-start justify-between group shadow-xs cursor-pointer ${
                  sampleLang === 'ar' ? 'text-right' : 'text-left'
                } ${
                  isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-500/50 text-slate-800'
                    : isSepia
                    ? 'bg-[#fdfbf7] hover:bg-[#fbf7ee] border-[#dfd0bc] hover:border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-900/80 hover:bg-stone-850 border-stone-800 hover:border-emerald-500/40 text-stone-300 hover:text-white'
                }`}
              >
                <span className={`leading-snug px-1 ${sampleLang === 'ar' ? 'font-arabic text-sm' : ''}`}>{prompt}</span>
                <ArrowRight className={`w-4 h-4 shrink-0 mt-0.5 transition-transform ${
                  sampleLang === 'ar' ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                } ${
                  isLight ? 'text-slate-400 group-hover:text-[#14532d]' : isSepia ? 'text-[#9e6f21] group-hover:text-[#14532d]' : 'text-stone-500 group-hover:text-emerald-400'
                }`} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <h3 className="font-bold text-lg">{isArabic ? 'جارٍ استخراج الآيات وتدبر المعاني القرآنية...' : 'Searching the Quranic Corpus...'}</h3>
          <p className={`text-xs max-w-md ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
            {isArabic ? 'تحديد الآيات المناسبة بدقة، استخلاص المعاني من كتب التفسير المعتمدة، واستخراج الدروس العملية.' : 'Locating relevant verses, authentic commentary, linguistic roots, and synthesizing practical takeaways.'}
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-200 text-sm">
          <p className="font-semibold mb-1">{isArabic ? 'تعذر إتمام الاستعلام' : 'Could not complete query'}</p>
          <p className="text-xs">{error}</p>
        </div>
      )}

      {/* AI Scholar Answer Display */}
      {result && !loading && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Main Answer Card */}
          <div className={`p-4 sm:p-6 rounded-[24px] border shadow-sm space-y-4 ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
              : isSepia
              ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#2b1f17]'
              : 'bg-stone-900 border-stone-800 text-stone-100 shadow-xl'
          }`}>
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${
              isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
            }`}>
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isSepia ? 'bg-[#e7efe6] text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                }`}>
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className={`font-bold text-sm sm:text-base ${isSepia ? 'text-[#14532d]' : ''}`}>{isArabic ? 'الخلاصة والتدبر القرآني الموثق' : 'Scholarly Quranic Synthesis'}</h3>
              </div>

              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors border cursor-pointer ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fdfbf7] hover:bg-[#f1e7d8] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300 hover:text-white'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#14532d] dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ الإجابة' : 'Copy Answer')}</span>
              </button>
            </div>

            <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${
              isLight ? 'text-slate-800' : isSepia ? 'text-[#2b1f17]' : 'text-stone-200'
            }`}>
              {result.answer}
            </p>

            {/* Themes Badges */}
            {result.themes && result.themes.length > 0 && (
              <div className={`flex flex-wrap gap-1.5 pt-2 border-t ${
                isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800/80'
              }`}>
                {result.themes.map((theme, i) => (
                  <span key={i} className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    isLight ? 'bg-slate-100 text-slate-700' : isSepia ? 'bg-[#f1e7d8] text-[#9e6f21] border border-[#cfb895]/60' : 'bg-stone-800 text-stone-300'
                  }`}>
                    #{theme}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Primary Quranic Verses Found */}
          <div className="space-y-3">
            <h3 className={`font-bold text-sm uppercase tracking-wider flex items-center gap-2 ${
              isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              <BookOpen className="w-4 h-4" />
              {isArabic ? `الآيات القرآنية الشاهدة (${result.relevantAyahs.length} آيات)` : `Direct Quranic Evidence (${result.relevantAyahs.length} Verses)`}
            </h3>

            <div className="grid grid-cols-1 gap-3.5">
              {result.relevantAyahs.map((ayah, idx) => (
                <div 
                  key={idx}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                    isLight
                      ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-500/40 shadow-sm'
                      : isSepia
                      ? 'bg-[#fdfbf7] hover:bg-[#fbf7ee] border-[#dfd0bc] hover:border-[#cfb895] shadow-xs'
                      : 'bg-stone-900/90 border-stone-800 hover:border-emerald-500/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${
                        isLight
                          ? 'bg-emerald-100 text-[#14532d] border-emerald-200'
                          : isSepia
                          ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className={`font-bold text-sm ${isSepia ? 'text-[#14532d]' : ''}`}>
                        {isArabic ? `سورة ${ayah.surahName} [الآية ${ayah.ayahNumber}]` : `Surah ${ayah.surahName} (${ayah.surahNumber}:${ayah.ayahNumber})`}
                      </span>
                    </div>

                    <button
                      onClick={() => onJumpToAyah(ayah.surahNumber, ayah.ayahNumber)}
                      className={`flex items-center gap-1 text-xs hover:underline font-semibold transition-colors cursor-pointer ${
                        isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      <span>{isArabic ? 'فتح في المصحف' : 'Read in Context'}</span>
                      <ArrowRight className={`w-3.5 h-3.5 ${isArabic ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {/* Arabic Text */}
                  <p className={`font-quran text-xl sm:text-2xl text-right leading-loose ${
                    isLight ? 'text-[#14532d]' : isSepia ? 'text-[#2b1f17]' : 'text-amber-200'
                  }`} dir="rtl">
                    {ayah.arabicText}
                  </p>

                  {/* Translation */}
                  <p className={`text-xs sm:text-sm italic border-t pt-2.5 ${
                    isLight ? 'border-slate-100 text-slate-700' : isSepia ? 'border-[#dfd0bc] text-[#634f43]' : 'border-stone-800/60 text-stone-300'
                  }`}>
                    "{ayah.translation}"
                  </p>

                  {/* Context Note */}
                  {ayah.context && (
                    <div className={`p-2.5 rounded-xl text-xs ${
                      isLight ? 'bg-slate-50 text-slate-600' : isSepia ? 'bg-[#f1e7d8]/70 text-[#634f43]' : 'bg-stone-950/60 text-stone-400'
                    }`}>
                      <span className="font-semibold">{isArabic ? 'السياق التفسيري: ' : 'Context: '}</span>
                      {ayah.context}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Takeaways */}
          {result.actionableTakeaways && result.actionableTakeaways.length > 0 && (
            <div className={`p-5 rounded-3xl border space-y-3 ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#cfb895] shadow-xs'
                : 'bg-stone-900 border-stone-800'
            }`}>
              <h3 className="font-bold text-sm uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {isArabic ? 'الفوائد والدروس العملية المستفادة' : 'Actionable Quranic Takeaways'}
              </h3>

              <div className="space-y-2">
                {result.actionableTakeaways.map((takeaway, i) => (
                  <div key={i} className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-800'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                      : 'bg-stone-950/50 border-stone-800/80 text-stone-200'
                  }`}>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                    <span className="leading-relaxed">{takeaway}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggested Follow-Ups */}
          {result.suggestedFollowUps && result.suggestedFollowUps.length > 0 && (
            <div className="space-y-2.5">
              <h4 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
              }`}>
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {isArabic ? 'لتعميق التدبر والتأمل:' : 'Deepen Your Contemplation:'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.suggestedFollowUps.map((fu, i) => (
                  <button
                    key={i}
                    onClick={() => handleAsk(fu)}
                    className={`px-3.5 py-2 rounded-xl border text-xs transition-all text-left cursor-pointer ${
                      isLight
                        ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                        : isSepia
                        ? 'bg-[#f4ece1] hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-900 hover:bg-stone-800 border-stone-800 text-stone-300 hover:text-white'
                    }`}
                  >
                    {fu} →
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Confirmation Modal Before Clearing Search History */}
      {isClearConfirmModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-history-title"
          onClick={() => setIsClearConfirmModalOpen(false)}
        >
          <div 
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 transition-all text-left animate-in zoom-in-95 duration-150 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
                : isSepia
                ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-amber-950/20'
                : 'bg-stone-900 border-stone-800 text-stone-100 shadow-black/60'
            }`}
            onClick={(e) => e.stopPropagation()}
            dir={isArabic ? 'rtl' : 'ltr'}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="clear-history-title" className="font-bold text-base sm:text-lg text-red-600 dark:text-red-400">
                    {isArabic ? 'تأكيد مسح سجل استعلامات البحث' : 'Clear Search History'}
                  </h3>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                    {isArabic ? 'حماية بياناتك واستعلاماتك من الضياع العرضي' : 'Prevent accidental deletion of your queries'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsClearConfirmModalOpen(false)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  isLight
                    ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                    : isSepia
                    ? 'text-[#8c7865] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Warning Message & Details */}
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-2 ${
              isLight
                ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                : isSepia
                ? 'bg-[#f5e9d9] border-[#dfd3c3] text-[#543b1e]'
                : 'bg-amber-950/20 border-amber-500/20 text-amber-200'
            }`}>
              <p className="font-semibold">
                {isArabic
                  ? `أنت على وشك مسح ${searchHistory.length} استعلام بحث محفوظ محلياً في متصفحك.`
                  : `You are about to delete ${searchHistory.length} search quer${searchHistory.length === 1 ? 'y' : 'ies'} saved in your browser.`}
              </p>
              <p className="opacity-90">
                {isArabic
                  ? 'سيتم حذف الاستعلامات والإجابات المخزنة ولن تتمكن من استرجاعها بعد الحذف.'
                  : 'Cached answers and query shortcuts will be permanently removed from local storage.'}
              </p>
            </div>

            {/* Pinned Items Notice (if any) */}
            {searchHistory.some(h => h.isPinned) && (
              <div className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs ${
                isLight
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : isSepia
                  ? 'bg-[#e8dec8] border-[#cfc1b0] text-[#2d2319]'
                  : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
              }`}>
                <Pin className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                <span>
                  {isArabic
                    ? `لديك ${searchHistory.filter(h => h.isPinned).length} استعلام مثبت بنجمة. يمكنك مسح غير المثبتة فقط والإبقاء على مفضلاتك.`
                    : `You have ${searchHistory.filter(h => h.isPinned).length} pinned quer${searchHistory.filter(h => h.isPinned).length === 1 ? 'y' : 'ies'}. You can preserve them or erase everything.`}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {searchHistory.some(h => h.isPinned) ? (
                <>
                  {/* Option 1: Clear Unpinned, keep pinned */}
                  <button
                    type="button"
                    onClick={() => handleClearHistory(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {isArabic
                        ? `مسح العادية فقط (الإبقاء على ${searchHistory.filter(h => h.isPinned).length} المثبتة)`
                        : `Clear Unpinned Only (Keep ${searchHistory.filter(h => h.isPinned).length} Pinned)`}
                    </span>
                  </button>

                  {/* Option 2: Clear Everything including pinned */}
                  <button
                    type="button"
                    onClick={() => handleClearHistory(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {isArabic ? 'مسح كل شيء نهائياً (بما فيها المثبتة)' : 'Delete Everything (Including Pinned)'}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleClearHistory(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isArabic ? 'تأكيد مسح كل سجل البحث' : 'Yes, Delete All Search History'}</span>
                </button>
              )}

              {/* Cancel Button */}
              <button
                type="button"
                onClick={() => setIsClearConfirmModalOpen(false)}
                className={`w-full py-2 px-4 rounded-xl border text-xs font-semibold transition-colors cursor-pointer text-center ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                    : isSepia
                    ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                    : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
              >
                {isArabic ? 'إلغاء التراجع' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
