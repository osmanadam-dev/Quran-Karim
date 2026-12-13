import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Sparkles, 
  BookOpen, 
  Feather, 
  History, 
  HelpCircle, 
  CheckCircle2, 
  Send, 
  Bookmark, 
  Copy, 
  Check, 
  Loader2,
  Cloud,
  Layers,
  Lightbulb,
  Compass,
  Tag,
  PenLine,
  Download,
  FileText,
  Save,
  Trash2,
  Calendar,
  Clock,
  Heart,
  Target,
  FileDown,
  BookMarked,
  ArrowUpRight
} from 'lucide-react';
import { AyahData, SurahMeta, AiTafsirResponse, UserReflectionNote } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';


export interface TadabburWordTag {
  id: string;
  word: string;
  arWord: string;
  category: 'divine' | 'virtue' | 'hereafter' | 'wisdom' | 'nature' | 'tazkiyah';
  weight: number; // 1 to 5
  significance: string;
  arSignificance: string;
  actionPrompt: string;
}

interface AiTadabburModalProps {
  isOpen: boolean;
  onClose: () => void;
  surah: SurahMeta;
  ayah: AyahData | null;
  onBookmarkAyah?: (ayah: AyahData) => void;
  onNavigateToJournal?: () => void;
}

export const AiTadabburModal: React.FC<AiTadabburModalProps> = ({
  isOpen,
  onClose,
  surah,
  ayah,
  onBookmarkAyah,
  onNavigateToJournal
}) => {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();
  const [activeTab, setActiveTab] = useState<'tafsir' | 'linguistics' | 'context' | 'reflections' | 'insights' | 'notes' | 'chat'>('tafsir');
  const [loading, setLoading] = useState(false);
  const [tafsirData, setTafsirData] = useState<AiTafsirResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedWord, setSelectedWord] = useState<TadabburWordTag | null>(null);
  const [journalSavedToast, setJournalSavedToast] = useState<{ show: boolean; message: string } | null>(null);

  // User-specific personal notes & reflection state
  const verseKey = ayah ? `${surah.number}:${ayah.numberInSurah}` : '';
  const [userNoteText, setUserNoteText] = useState<string>('');
  const [userNoteCategory, setUserNoteCategory] = useState<'reflection' | 'action_item' | 'dua' | 'gratitude' | 'question' | 'ai_tadabbur'>('reflection');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState<boolean>(false);
  const [allUserNotes, setAllUserNotes] = useState<Record<string, UserReflectionNote>>(() => {
    const saved = localStorage.getItem('ai_quran_user_reflections_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  // Load existing note for current verse when modal opens or verse changes
  useEffect(() => {
    if (!verseKey) return;
    const existing = allUserNotes[verseKey];
    if (existing) {
      setUserNoteText(existing.noteText || '');
      setUserNoteCategory(existing.category || 'reflection');
    } else {
      setUserNoteText('');
      setUserNoteCategory('reflection');
    }
    setNoteSavedFeedback(false);
    setJournalSavedToast(null);
  }, [verseKey, allUserNotes]);

  const handleSaveUserNote = () => {
    if (!ayah || !verseKey) return;
    const now = new Date().toISOString();
    const updatedNote: UserReflectionNote = {
      id: verseKey,
      surahNumber: surah.number,
      surahName: surah.englishName,
      surahArabicName: surah.name,
      ayahNumber: ayah.numberInSurah,
      arabicText: ayah.text,
      translation: ayah.translation || '',
      noteText: userNoteText.trim(),
      category: userNoteCategory,
      createdAt: allUserNotes[verseKey]?.createdAt || now,
      updatedAt: now,
      source: 'user'
    };

    const updatedMap = {
      ...allUserNotes,
      [verseKey]: updatedNote
    };

    // If note is empty, remove it
    if (!userNoteText.trim()) {
      delete updatedMap[verseKey];
    }

    setAllUserNotes(updatedMap);
    localStorage.setItem('ai_quran_user_reflections_v1', JSON.stringify(updatedMap));
    setNoteSavedFeedback(true);
    setJournalSavedToast({ show: true, message: 'Reflection saved to Journal!' });
    setTimeout(() => setNoteSavedFeedback(false), 2500);
    setTimeout(() => setJournalSavedToast(null), 4500);
  };

  // Save AI-generated reflection to Journal
  const handleSaveAiToJournal = (focusText?: string, customCategory?: UserReflectionNote['category']) => {
    if (!ayah || !verseKey) return;
    const now = new Date().toISOString();
    
    // Formulate comprehensive reflection text if user note is empty
    let compiledNote = userNoteText.trim();
    if (!compiledNote) {
      if (focusText) {
        compiledNote = focusText;
      } else if (tafsirData?.modernReflections && tafsirData.modernReflections.length > 0) {
        compiledNote = tafsirData.modernReflections.join('\n\n• ');
        if (!compiledNote.startsWith('• ')) compiledNote = '• ' + compiledNote;
      } else if (tafsirData?.tafsirSummary) {
        compiledNote = tafsirData.tafsirSummary;
      } else {
        compiledNote = `Contemplation and deep reflection on Surah ${surah.englishName} (${surah.number}:${ayah.numberInSurah}).`;
      }
    }

    const updatedNote: UserReflectionNote = {
      id: verseKey,
      surahNumber: surah.number,
      surahName: surah.englishName,
      surahArabicName: surah.name,
      ayahNumber: ayah.numberInSurah,
      arabicText: ayah.text,
      translation: ayah.translation || '',
      noteText: compiledNote,
      category: customCategory || userNoteCategory || 'ai_tadabbur',
      createdAt: allUserNotes[verseKey]?.createdAt || now,
      updatedAt: now,
      source: 'ai_tadabbur',
      aiSummary: tafsirData?.tafsirSummary || undefined,
      modernReflections: tafsirData?.modernReflections || undefined,
      reflectionQuestions: tafsirData?.reflectionQuestions || undefined,
      historicalContext: tafsirData?.historicalContext || undefined
    };

    const updatedMap = {
      ...allUserNotes,
      [verseKey]: updatedNote
    };

    setAllUserNotes(updatedMap);
    localStorage.setItem('ai_quran_user_reflections_v1', JSON.stringify(updatedMap));
    setUserNoteText(compiledNote);
    setNoteSavedFeedback(true);
    setJournalSavedToast({ show: true, message: 'AI Tadabbur saved to your Journal!' });
    setTimeout(() => setNoteSavedFeedback(false), 2500);
    setTimeout(() => setJournalSavedToast(null), 4500);
  };

  const handleDeleteUserNote = () => {
    if (!verseKey) return;
    const updatedMap = { ...allUserNotes };
    delete updatedMap[verseKey];
    setAllUserNotes(updatedMap);
    localStorage.setItem('ai_quran_user_reflections_v1', JSON.stringify(updatedMap));
    setUserNoteText('');
    setNoteSavedFeedback(false);
  };

  // Export current verse's reflection or all reflections as Markdown file
  const handleExportReflections = (exportAll: boolean = false) => {
    let content = '';
    const nowStr = new Date().toLocaleDateString(undefined, { dateStyle: 'full' });

    if (exportAll) {
      const notesList = Object.values(allUserNotes) as UserReflectionNote[];
      if (notesList.length === 0) {
        alert('You have not written any personal reflections yet.');
        return;
      }

      content = `# My Quran Tadabbur & Personal Reflections\n` +
        `_Exported on ${nowStr} • Total Verses Reflected Upon: ${notesList.length}_\n\n` +
        `---\n\n` +
        notesList.map((n: UserReflectionNote, i: number) => (
          `### ${i + 1}. Surah ${n.surahName} (${n.surahArabicName}) — Ayah ${n.ayahNumber} [${n.surahNumber}:${n.ayahNumber}]\n\n` +
          `> **${n.arabicText}**\n>\n` +
          `> _"${n.translation}"_\n\n` +
          `**Category:** ${n.category.toUpperCase()}\n` +
          `**Date:** ${new Date(n.updatedAt).toLocaleDateString()}\n\n` +
          `**My Reflection & Personal Notes:**\n` +
          `${n.noteText}\n\n` +
          `---\n`
        )).join('\n');
    } else {
      if (!ayah || !userNoteText.trim()) {
        alert('Please write a reflection note first before exporting.');
        return;
      }
      content = `# Tadabbur Reflection: Surah ${surah.englishName} (${surah.name}) [${surah.number}:${ayah.numberInSurah}]\n` +
        `_Recorded on ${nowStr}_\n\n` +
        `---\n\n` +
        `### Sacred Verse:\n` +
        `> **${ayah.text}**\n>\n` +
        `> _"${ayah.translation}"_\n\n` +
        `### Category: ${userNoteCategory.toUpperCase()}\n\n` +
        `### My Personal Reflection & Commitments:\n` +
        `${userNoteText.trim()}\n\n` +
        `---\n\n` +
        (tafsirData ? `### AI Tafsir Reference Insight:\n${tafsirData.tafsirSummary}\n` : '');
    }

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportAll 
      ? `My_Quran_Reflections_${new Date().toISOString().slice(0, 10)}.md`
      : `Tadabbur_Surah_${surah.englishName}_${surah.number}_${ayah?.numberInSurah}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  // Dynamic Word Cloud Generator based on current Surah and Ayah content
  const wordCloudData = useMemo<TadabburWordTag[]>(() => {
    if (!ayah) return [];
    
    // Core default vocabulary bank with contextual weighting
    const tags: TadabburWordTag[] = [
      {
        id: 'w-tawheed',
        word: 'Tawheed (Divine Unity)',
        arWord: 'التوحيد',
        category: 'divine',
        weight: 5,
        significance: 'Recognizing Allah as the sole Creator, Sustainer, and Ruler of all existence.',
        arSignificance: 'إفراد الله سبحانه بالربوبية والألوهية والأسماء والصفات.',
        actionPrompt: 'Reflect on how this verse deepens your conscious reliance upon Allah alone without partners.'
      },
      {
        id: 'w-rahmah',
        word: 'Rahmah (Boundless Mercy)',
        arWord: 'الرحمة الإلهية',
        category: 'divine',
        weight: 4,
        significance: 'The encompassing compassion that precedes and overcomes Divine wrath.',
        arSignificance: 'سعة رحمة الله التي وسعت كل شيء وتشمل المؤمنين في الدنيا والآخرة.',
        actionPrompt: 'Manifest this Divine Mercy in your daily dealings with family, colleagues, and all creation.'
      },
      {
        id: 'w-sabr',
        word: 'Sabr (Patient Perseverance)',
        arWord: 'الصبر واليقين',
        category: 'virtue',
        weight: 4,
        significance: 'Unwavering steadfastness through trial, holding firm to righteousness.',
        arSignificance: 'حبس النفس عن الجزع واللسان عن التشكي والثبات في طاعة الله.',
        actionPrompt: 'Identify a current difficulty in your life and resolve to meet it with dignified Sabr Jameel.'
      },
      {
        id: 'w-tawakkul',
        word: 'Tawakkul (Sacred Trust)',
        arWord: 'التوكل على الله',
        category: 'virtue',
        weight: 4,
        significance: 'Entrusting all outcomes to Divine wisdom after expending one’s utmost effort.',
        arSignificance: 'صدق اعتماد القلب على الله تعالى في استجلاب المصالح ودفع المضار.',
        actionPrompt: 'Take practical action while releasing anxiety over the unseen future to Allah.'
      },
      {
        id: 'w-hikmah',
        word: 'Hikmah (Divine Wisdom)',
        arWord: 'الحكمة والبصيرة',
        category: 'wisdom',
        weight: 3,
        significance: 'The profound wisdom behind Divine commands, prohibitions, and cosmic laws.',
        arSignificance: 'وضع الأمور في مواضعها الصحيحة وفق حكمة العليم الحكيم.',
        actionPrompt: 'Contemplate how this verse offers clarity and discernment in modern moral dilemmas.'
      },
      {
        id: 'w-tazkiyah',
        word: 'Tazkiyah (Spiritual Purification)',
        arWord: 'تزكية النفس',
        category: 'tazkiyah',
        weight: 4,
        significance: 'Cleansing the heart from envy, pride, and spiritual heedlessness.',
        arSignificance: 'تطهير الباطن من الشرك وأمراض القلوب وتحليته بالإخلاص والتقوى.',
        actionPrompt: 'Make sincere Istighfar and align your inner intentions with the light of this verse.'
      },
      {
        id: 'w-shukr',
        word: 'Shukr (Gratitude & Praise)',
        arWord: 'الشكر والثناء',
        category: 'virtue',
        weight: 3,
        significance: 'Acknowledging Divine favors with heart, tongue, and upright conduct.',
        arSignificance: 'الاعتراف بنعم المنعم سبحانه وصرفها في مرضاته.',
        actionPrompt: 'List 3 specific blessings mentioned or implied in this revelation and thank Allah.'
      },
      {
        id: 'w-akhirah',
        word: 'Akhirah (Eternal Accountability)',
        arWord: 'اليقين بالآخرة',
        category: 'hereafter',
        weight: 4,
        significance: 'Living with mindful awareness of the ultimate Return and eternal reality.',
        arSignificance: 'استحضار الحساب والجزاء والوقوف بين يدي الله عز وجل.',
        actionPrompt: 'Assess your daily priorities through the lens of eternity rather than transient worldly gain.'
      },
      {
        id: 'w-ibadah',
        word: 'Ibadah & Khushu (Devotion)',
        arWord: 'الخشوع والعبودية',
        category: 'tazkiyah',
        weight: 3,
        significance: 'The state of humble awe and complete surrender before Divine Majesty.',
        arSignificance: 'حضور القلب وسكون الجوارح عند الوقوف بين يدي الرب جل وعلا.',
        actionPrompt: 'Bring the spirit of this verse into your next Salah for deeper focus and connection.'
      },
      {
        id: 'w-ayat',
        word: 'Cosmic Signs (Ayat)',
        arWord: 'التفكر في الآيات',
        category: 'nature',
        weight: 3,
        significance: 'Pondering the intricate order and beauty across the horizons and within the soul.',
        arSignificance: 'إعمال العقل في ملكوت السماوات والأرض وعجائب خلق الله.',
        actionPrompt: 'Look upon the world today as an open book illustrating Allah’s creative perfection.'
      }
    ];

    // If linguistic roots or tafsir is present, adjust weights
    if (tafsirData) {
      if (tafsirData.tafsirSummary.toLowerCase().includes('mercy') || tafsirData.tafsirSummary.toLowerCase().includes('rahmah')) {
        tags.find(t => t.id === 'w-rahmah')!.weight = 5;
      }
      if (tafsirData.tafsirSummary.toLowerCase().includes('patience') || tafsirData.tafsirSummary.toLowerCase().includes('sabr')) {
        tags.find(t => t.id === 'w-sabr')!.weight = 5;
      }
    }

    return tags;
  }, [ayah, tafsirData]);

  // Mini Q&A chat for this specific verse
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !ayah) return;

    let isMounted = true;
    setLoading(true);
    setError(null);
    setChatMessages([]);

    async function fetchTafsir() {
      try {
        const response = await fetch('/api/ai/tafsir', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            surahNumber: surah.number,
            surahName: surah.englishName,
            ayahNumber: ayah?.numberInSurah,
            arabicText: ayah?.text,
            translation: ayah?.translation
          })
        });

        if (!response.ok) {
          throw new Error('Could not retrieve Tafsir at this moment');
        }

        const data = await response.json();
        if (isMounted) {
          setTafsirData(data);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to generate Tadabbur reflection');
          setLoading(false);
        }
      }
    }

    fetchTafsir();

    return () => {
      isMounted = false;
    };
  }, [isOpen, surah.number, ayah?.numberInSurah]);

  if (!isOpen || !ayah) return null;

  const handleCopy = () => {
    const textToCopy = `${surah.englishName} (${surah.number}:${ayah.numberInSurah})\n${ayah.text}\n\n"${ayah.translation}"\n\nAI Tadabbur Insight:\n${tafsirData?.tafsirSummary || ''}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userQuery = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: userQuery }]);
    setChatLoading(true);

    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `Regarding Surah ${surah.englishName} (${surah.number}:${ayah.numberInSurah}) which states "${ayah.text}" ("${ayah.translation}"): ${userQuery}`
        })
      });

      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.answer || 'Thank you for your contemplation.' }
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Apologies, could not process this follow-up at the moment.' }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`border rounded-3xl w-full max-w-4xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 sm:p-5 border-b flex items-start justify-between gap-4 ${
          isLight
            ? 'bg-slate-50 border-slate-200'
            : isSepia
            ? 'bg-[#f4ebd9] border-[#dfd0bc]'
            : 'bg-stone-950/70 border-stone-800'
        }`}>
          <div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                isLight
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : isSepia
                  ? 'bg-[#eae0d0] text-[#6b4724] border-[#cfc1b0]'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Tadabbur & Tafsir</span>
              </span>
              <span className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                Surah {surah.englishName} ({surah.number}:{ayah.numberInSurah})
              </span>
            </div>
            <h3 className="text-lg font-bold mt-1 font-arabic">
              {surah.name} • الآية {ayah.numberInSurah}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Save to Journal Quick Button */}
            <button
              onClick={() => handleSaveAiToJournal()}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs ${
                allUserNotes[verseKey]
                  ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
                  : isLight
                  ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                  : isSepia
                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#6b4724]'
                  : 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-500/30 text-emerald-300'
              }`}
              title="Save this AI reflection into your personal Quran Journal"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {allUserNotes[verseKey] ? 'In Journal' : 'Save to Journal'}
              </span>
            </button>

            {onBookmarkAyah && (
              <button
                onClick={() => onBookmarkAyah(ayah)}
                className={`p-2 rounded-xl transition-colors ${
                  isLight ? 'text-slate-400 hover:text-amber-600 hover:bg-slate-200' : isSepia ? 'text-[#6e5e4e] hover:text-amber-800 hover:bg-[#eae0d0]' : 'text-stone-400 hover:text-amber-400 hover:bg-stone-800'
                }`}
                title="Bookmark Ayah"
              >
                <Bookmark className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleCopy}
              className={`p-2 rounded-xl transition-colors ${
                isLight ? 'text-slate-400 hover:text-emerald-600 hover:bg-slate-200' : isSepia ? 'text-[#6e5e4e] hover:text-amber-800 hover:bg-[#eae0d0]' : 'text-stone-400 hover:text-emerald-400 hover:bg-stone-800'
              }`}
              title="Copy verse and reflection"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors ${
                isLight ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-200' : isSepia ? 'text-[#6e5e4e] hover:text-[#2d2319] hover:bg-[#eae0d0]' : 'text-stone-400 hover:text-white hover:bg-stone-800'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Saved to Journal Feedback Toast Banner */}
        {journalSavedToast && (
          <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-2xl bg-emerald-600 text-white flex items-center justify-between shadow-lg animate-fade-in text-xs font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>{journalSavedToast.message}</span>
            </div>
            {onNavigateToJournal && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToJournal();
                }}
                className="px-2.5 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>View in Journal</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Verse Card Banner */}
        <div className={`p-4 sm:p-5 border-b ${
          isLight
            ? 'bg-slate-100/60 border-slate-200'
            : isSepia
            ? 'bg-[#f1e5d2]/50 border-[#dfd0bc]'
            : 'bg-gradient-to-b from-stone-950 to-stone-900 border-stone-800/80'
        }`}>
          <div className={`p-4 rounded-2xl border ${
            isLight
              ? 'bg-white border-slate-200 shadow-sm'
              : isSepia
              ? 'bg-[#fdfbf7] border-[#dfd0bc] shadow-sm'
              : 'bg-stone-900/90 border-stone-800'
          }`}>
            <p className={`text-xl sm:text-2xl font-quran text-right leading-loose mb-3 select-text ${
              isLight ? 'text-emerald-900' : isSepia ? 'text-[#2b1f17]' : 'text-amber-100'
            }`} dir="rtl">
              {ayah.text}
            </p>
            <p className={`text-sm italic leading-relaxed border-t pt-3 ${
              isLight ? 'border-slate-100 text-slate-700' : isSepia ? 'border-[#dfd0bc] text-[#634f43]' : 'border-stone-800/60 text-stone-300'
            }`}>
              "{ayah.translation}"
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={`flex items-center px-4 border-b overflow-x-auto no-scrollbar gap-1 pt-1 ${
          isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ebd9] border-[#dfd0bc]' : 'bg-stone-950/80 border-stone-800'
        }`}>
          <button
            onClick={() => setActiveTab('tafsir')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'tafsir'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Scholarly Tafsir
          </button>

          <button
            onClick={() => setActiveTab('linguistics')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'linguistics'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Feather className="w-3.5 h-3.5" />
            Linguistic Roots
          </button>

          <button
            onClick={() => setActiveTab('context')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'context'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Asbab al-Nuzul & Context
          </button>

          <button
            onClick={() => setActiveTab('reflections')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'reflections'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Modern Tadabbur
          </button>

          <button
            onClick={() => setActiveTab('insights')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'insights'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Cloud className="w-3.5 h-3.5 text-teal-500" />
            Word Cloud Insights
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors relative ${
              activeTab === 'notes'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <PenLine className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>My Reflections</span>
            {allUserNotes[verseKey]?.noteText && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'chat'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : isLight ? 'border-transparent text-slate-500 hover:text-slate-900' : isSepia ? 'border-transparent text-[#6e5e4e] hover:text-[#2d2319]' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
            Ask Follow-up
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
              <p className="font-semibold">Consulting Classical Commentaries & Linguistic Lexicons...</p>
              <p className={`text-xs max-w-sm ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                Distilling insights from Ibn Kathir, As-Sa'di, and classical Arabic Balaghah through Gemini AI.
              </p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-200 text-sm">
              <p className="font-semibold mb-1">Could not generate AI Tadabbur</p>
              <p className="text-xs">{error}</p>
            </div>
          ) : tafsirData ? (
            <>
              {/* TAB: Scholarly Tafsir */}
              {activeTab === 'tafsir' && (
                <div className="space-y-5 animate-fade-in">
                  <div className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3]'
                      : 'bg-stone-950/60 border-stone-800/80'
                  }`}>
                    <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" /> Comprehensive Synthesis
                    </h4>
                    <p className={`text-sm leading-relaxed whitespace-pre-line ${
                      isLight ? 'text-slate-800' : isSepia ? 'text-[#2d2319]' : 'text-stone-200'
                    }`}>
                      {tafsirData.tafsirSummary}
                    </p>
                  </div>

                  {tafsirData.scholarlyPerspectives && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {tafsirData.scholarlyPerspectives.ibnKathir && (
                        <div className={`p-3.5 rounded-2xl border ${
                          isLight
                            ? 'bg-slate-50 border-slate-200'
                            : isSepia
                            ? 'bg-[#f4ece1] border-[#dfd3c3]'
                            : 'bg-stone-950/40 border-stone-800'
                        }`}>
                          <h5 className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">Tafsir Ibn Kathir Perspective</h5>
                          <p className={`text-xs leading-relaxed ${
                            isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                          }`}>
                            {tafsirData.scholarlyPerspectives.ibnKathir}
                          </p>
                        </div>
                      )}
                      {tafsirData.scholarlyPerspectives.asSadi && (
                        <div className={`p-3.5 rounded-2xl border ${
                          isLight
                            ? 'bg-slate-50 border-slate-200'
                            : isSepia
                            ? 'bg-[#f4ece1] border-[#dfd3c3]'
                            : 'bg-stone-950/40 border-stone-800'
                        }`}>
                          <h5 className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">Tafsir As-Sa'di (Spiritual Core)</h5>
                          <p className={`text-xs leading-relaxed ${
                            isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                          }`}>
                            {tafsirData.scholarlyPerspectives.asSadi}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Linguistic Gems */}
              {activeTab === 'linguistics' && (
                <div className="space-y-4 animate-fade-in">
                  <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                    Classical Arabic root words (الجذور) and subtle eloquence (البلاغة) embedded in this verse:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tafsirData.linguisticGems.map((gem, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-2xl border transition-colors ${
                          isLight
                            ? 'bg-slate-50 hover:bg-white border-slate-200 hover:border-emerald-500/40'
                            : isSepia
                            ? 'bg-[#f4ece1] hover:bg-[#eae0d0] border-[#dfd3c3] hover:border-amber-700/40'
                            : 'bg-stone-950/60 border-stone-800 hover:border-emerald-500/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-quran text-xl font-bold ${
                            isLight ? 'text-emerald-800' : isSepia ? 'text-[#6b4724]' : 'text-emerald-300'
                          }`}>{gem.arabicWord}</span>
                          <span className={`text-xs px-2 py-0.5 rounded font-mono ${
                            isLight
                              ? 'bg-slate-200 text-slate-800'
                              : isSepia
                              ? 'bg-[#eae0d0] text-[#2d2319]'
                              : 'bg-stone-800 text-stone-300'
                          }`}>
                            Root: {gem.root}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-200 mb-1">Meaning: {gem.meaning}</p>
                        <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'}`}>
                          {gem.nuance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: Asbab al-Nuzul & Context */}
              {activeTab === 'context' && (
                <div className="space-y-4 animate-fade-in">
                  <div className={`p-4 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3]'
                      : 'bg-stone-950/60 border-stone-800'
                  }`}>
                    <h4 className="text-sm font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <History className="w-4 h-4" /> Circumstances of Revelation (أسباب النزول)
                    </h4>
                    <p className={`text-sm leading-relaxed whitespace-pre-line ${
                      isLight ? 'text-slate-800' : isSepia ? 'text-[#2d2319]' : 'text-stone-200'
                    }`}>
                      {tafsirData.historicalContext}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB: Modern Reflections & Takeaways */}
              {activeTab === 'reflections' && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Actionable Takeaways for Daily Life
                    </h4>
                    <div className="space-y-2">
                      {tafsirData.modernReflections.map((reflection, idx) => (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-2xl border flex items-start gap-3 ${
                            isLight
                              ? 'bg-slate-50 border-slate-200'
                              : isSepia
                              ? 'bg-[#f4ece1] border-[#dfd3c3]'
                              : 'bg-stone-950/50 border-stone-800'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                            isLight
                              ? 'bg-emerald-100 text-emerald-800'
                              : isSepia
                              ? 'bg-[#eae0d0] text-[#6b4724]'
                              : 'bg-emerald-500/20 text-emerald-400'
                          }`}>
                            {idx + 1}
                          </div>
                          <p className={`text-xs sm:text-sm leading-relaxed ${
                            isLight ? 'text-slate-800' : isSepia ? 'text-[#2d2319]' : 'text-stone-200'
                          }`}>{reflection}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4" /> Introspective Tadabbur Questions
                    </h4>
                    <div className="space-y-2">
                      {tafsirData.reflectionQuestions.map((question, idx) => (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-2xl border text-xs sm:text-sm italic ${
                            isLight
                              ? 'bg-slate-50 border-slate-200 text-slate-700'
                              : isSepia
                              ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#4d3d2e]'
                              : 'bg-stone-950/30 border-stone-800/80 text-stone-300'
                          }`}
                        >
                          " {question} "
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: Word Cloud & Thematic Insights */}
              {activeTab === 'insights' && (
                <div className="space-y-6 animate-fade-in">
                  <div className={`p-5 rounded-2xl border ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3]'
                      : 'bg-stone-950/60 border-stone-800'
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-teal-500" />
                        <h4 className="text-sm font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                          Tadabbur Word Cloud & Thematic Dimensions
                        </h4>
                      </div>
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                        isLight ? 'bg-white border-slate-200 text-slate-600' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0] text-[#6b4724]' : 'bg-stone-900 border-stone-700 text-stone-300'
                      }`}>
                        Tap any concept to explore reflection
                      </span>
                    </div>

                    <p className={`text-xs leading-relaxed mb-5 ${
                      isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-300'
                    }`}>
                      A visual synthesis of recurring theological, moral, and metaphysical anchors revealed within this verse and Surah {surah.englishName}.
                    </p>

                    {/* Interactive Word Cloud Visual Canvas */}
                    <div className={`p-3.5 sm:p-6 rounded-2xl border flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 min-h-[160px] sm:min-h-[220px] transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200 shadow-inner'
                        : isSepia
                        ? 'bg-[#fbf7ee] border-[#dfd3c3] shadow-inner'
                        : 'bg-stone-900/90 border-stone-800 shadow-inner'
                    }`}>
                      {wordCloudData.map((tag) => {
                        const isSelected = selectedWord?.id === tag.id;
                        
                        // Dynamic sizing classes based on weight
                        const sizeClasses = 
                          tag.weight === 5 
                            ? 'text-base sm:text-lg font-bold px-4 py-2'
                            : tag.weight === 4
                            ? 'text-sm sm:text-base font-semibold px-3.5 py-1.5'
                            : 'text-xs sm:text-sm font-medium px-3 py-1';

                        // Theme colors
                        const colorMap: Record<string, string> = {
                          divine: isLight 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 hover:border-emerald-400' 
                            : isSepia 
                            ? 'bg-[#eae0d0] text-[#6b4724] border-[#dfd3c3] hover:bg-[#dfd3c3]' 
                            : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/70',
                          virtue: isLight 
                            ? 'bg-teal-50 text-teal-800 border-teal-300 hover:bg-teal-100' 
                            : isSepia 
                            ? 'bg-[#eedfc9] text-[#523d29] border-[#cfc1b0] hover:bg-[#dfd3c3]' 
                            : 'bg-teal-950/60 text-teal-300 border-teal-500/30 hover:bg-teal-900/70',
                          hereafter: isLight 
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100' 
                            : isSepia 
                            ? 'bg-[#e4d8c8] text-[#4a3627] border-[#cbbca9] hover:bg-[#dfd3c3]' 
                            : 'bg-indigo-950/60 text-indigo-300 border-indigo-500/30 hover:bg-indigo-900/70',
                          wisdom: isLight 
                            ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100' 
                            : isSepia 
                            ? 'bg-[#f0e6d6] text-[#7a4e23] border-[#d5c7b3] hover:bg-[#dfd3c3]' 
                            : 'bg-amber-950/60 text-amber-300 border-amber-500/30 hover:bg-amber-900/70',
                          nature: isLight 
                            ? 'bg-sky-50 text-sky-800 border-sky-300 hover:bg-sky-100' 
                            : isSepia 
                            ? 'bg-[#e8decb] text-[#483726] border-[#ccbea9] hover:bg-[#dfd3c3]' 
                            : 'bg-sky-950/60 text-sky-300 border-sky-500/30 hover:bg-sky-900/70',
                          tazkiyah: isLight 
                            ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100' 
                            : isSepia 
                            ? 'bg-[#ecdccb] text-[#5f3825] border-[#cfbfa9] hover:bg-[#dfd3c3]' 
                            : 'bg-rose-950/60 text-rose-300 border-rose-500/30 hover:bg-rose-900/70'
                        };

                        const baseColor = colorMap[tag.category] || colorMap.divine;

                        return (
                          <button
                            key={tag.id}
                            onClick={() => setSelectedWord(isSelected ? null : tag)}
                            className={`rounded-2xl border transition-all cursor-pointer flex items-center gap-2 transform active:scale-95 ${sizeClasses} ${
                              isSelected 
                                ? 'ring-2 ring-emerald-500 shadow-md scale-105 ' + (isLight ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-700 text-white border-emerald-500')
                                : baseColor
                            }`}
                          >
                            <span>{tag.word}</span>
                            <span className={`font-arabic text-xs ${isSelected ? 'text-emerald-100' : 'opacity-70'}`}>
                              {tag.arWord}
                            </span>
                            {tag.weight === 5 && (
                              <Sparkles className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-amber-500'}`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Concept Deep Dive Details Card */}
                  {selectedWord ? (
                    <div className={`p-5 rounded-2xl border animate-fade-in space-y-4 ${
                      isLight
                        ? 'bg-emerald-50/50 border-emerald-200 text-slate-800'
                        : isSepia
                        ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-emerald-950/20 border-emerald-500/30 text-stone-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="w-5 h-5 text-amber-500" />
                          <div>
                            <h5 className="font-bold text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                              {selectedWord.word}
                              <span className="font-arabic font-normal text-xs text-emerald-600 dark:text-emerald-400">
                                {selectedWord.arWord}
                              </span>
                            </h5>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedWord(null)}
                          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-stone-300 cursor-pointer"
                        >
                          ✕ Close
                        </button>
                      </div>

                      <div className="space-y-2 text-xs sm:text-sm">
                        <div>
                          <span className="font-bold uppercase text-[10px] tracking-wider text-slate-500 dark:text-stone-400 block">Theological Essence:</span>
                          <p className="leading-relaxed mt-0.5">{selectedWord.significance}</p>
                          <p className="leading-relaxed mt-0.5 font-arabic text-emerald-700 dark:text-emerald-400" dir="rtl">{selectedWord.arSignificance}</p>
                        </div>

                        <div className={`p-3.5 rounded-xl border mt-3 ${
                          isLight
                            ? 'bg-white border-emerald-200'
                            : isSepia
                            ? 'bg-[#fbf7ee] border-[#dfd3c3]'
                            : 'bg-stone-900 border-stone-800'
                        }`}>
                          <span className="font-bold uppercase text-[10px] tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-1">
                            <Compass className="w-3.5 h-3.5" /> Practical Tadabbur Call-to-Action:
                          </span>
                          <p className="leading-relaxed text-xs sm:text-sm italic">
                            "{selectedWord.actionPrompt}"
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`p-4 rounded-xl border text-center text-xs ${
                      isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#6e5e4e]' : 'bg-stone-950/40 border-stone-800 text-stone-400'
                    }`}>
                      Click on any word badge above to view its theological significance and practical contemplation prompt.
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Personal Notes & Reflections */}
              {activeTab === 'notes' && (
                <div className="space-y-5 animate-fade-in">
                  {/* Header & Export Actions Bar */}
                  <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3]'
                      : 'bg-stone-950/60 border-stone-800'
                  }`}>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <PenLine className="w-4 h-4" />
                        <span>My Personal Tadabbur Journal</span>
                      </h4>
                      <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                        Capture your heartfelt reflections, actionable resolutions, and personal duas attached to this verse.
                      </p>
                    </div>

                    {/* Download My Reflections Dropdown/Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {onNavigateToJournal && (
                        <button
                          onClick={() => {
                            onClose();
                            onNavigateToJournal();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Open dedicated Quran Journal view"
                        >
                          <BookMarked className="w-3.5 h-3.5" />
                          <span>Open Full Journal</span>
                          <ArrowUpRight className="w-3 h-3 opacity-70" />
                        </button>
                      )}

                      <button
                        onClick={() => handleExportReflections(false)}
                        disabled={!userNoteText.trim()}
                        className="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-40 cursor-pointer bg-white dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-stone-750 border-slate-200 dark:border-stone-700 text-slate-700 dark:text-stone-200"
                        title="Download this verse reflection as Markdown"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Export Verse Note</span>
                      </button>

                      <button
                        onClick={() => handleExportReflections(true)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                        title="Download all saved reflections across the Holy Quran"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download My Reflections</span>
                        {Object.keys(allUserNotes).length > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-bold">
                            {Object.keys(allUserNotes).length}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Category Pill Selector */}
                  <div className="space-y-1.5">
                    <label className={`text-xs font-semibold block ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                      Focus Category:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'reflection', label: 'Spiritual Reflection', icon: Lightbulb, color: 'emerald' },
                        { id: 'action_item', label: 'Actionable Commitment', icon: Target, color: 'blue' },
                        { id: 'dua', label: 'Personal Dua & Repentance', icon: Heart, color: 'rose' },
                        { id: 'gratitude', label: 'Shukr & Gratitude', icon: Sparkles, color: 'amber' },
                        { id: 'question', label: 'Question / Inquiry', icon: HelpCircle, color: 'indigo' },
                      ].map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = userNoteCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setUserNoteCategory(cat.id as any)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : isLight
                                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                                : isSepia
                                ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-300'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Text Editor Area */}
                  <div className="space-y-2">
                    <div className="relative">
                      <textarea
                        value={userNoteText}
                        onChange={(e) => setUserNoteText(e.target.value)}
                        placeholder="Write your personal Tadabbur reflection on this ayah here... What is Allah speaking to your heart? What practical life changes will you make today?"
                        rows={6}
                        className={`w-full p-4 rounded-2xl text-sm border leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600'
                            : isSepia
                            ? 'bg-[#fcf9f2] border-[#dfd3c3] text-[#2d2319] placeholder:text-[#8c7a68] focus:border-amber-700'
                            : 'bg-stone-950 border-stone-800 text-stone-100 placeholder:text-stone-500 focus:border-emerald-500'
                        }`}
                      />
                      <div className="flex items-center justify-between mt-1 px-1 text-[11px] text-stone-400">
                        <span>{userNoteText.length} characters</span>
                        {allUserNotes[verseKey]?.updatedAt && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Last saved: {new Date(allUserNotes[verseKey].updatedAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSaveUserNote}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Reflection</span>
                        </button>

                        {noteSavedFeedback && (
                          <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
                            <Check className="w-4 h-4" />
                            Saved securely!
                          </span>
                        )}
                      </div>

                      {allUserNotes[verseKey] && (
                        <button
                          onClick={handleDeleteUserNote}
                          className={`p-2 rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer text-red-500 hover:bg-red-500/10`}
                          title="Delete this reflection"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Saved Reflections History in Other Verses */}
                  {Object.keys(allUserNotes).length > 0 && (
                    <div className={`mt-6 pt-5 border-t ${isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'}`}>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3 flex items-center gap-1.5">
                        <Bookmark className="w-3.5 h-3.5 text-emerald-500" />
                        All My Saved Quran Reflections ({Object.keys(allUserNotes).length})
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto">
                        {(Object.values(allUserNotes) as UserReflectionNote[]).map((note: UserReflectionNote) => (
                          <div
                            key={note.id}
                            className={`p-3 rounded-xl border text-xs transition-colors ${
                              note.id === verseKey
                                ? 'border-emerald-500/80 bg-emerald-50/40 dark:bg-emerald-950/30'
                                : isLight
                                ? 'bg-slate-50 border-slate-200'
                                : isSepia
                                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                                : 'bg-stone-950/40 border-stone-800'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                Surah {note.surahName} ({note.id})
                              </span>
                              <span className="text-[10px] opacity-75 font-mono">
                                {new Date(note.updatedAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="line-clamp-2 italic text-stone-600 dark:text-stone-300">
                              "{note.noteText}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Interactive Verse Chat */}
              {activeTab === 'chat' && (
                <div className="space-y-4 flex flex-col h-full min-h-[260px] animate-fade-in">
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] p-2">
                    <div className={`p-3 rounded-2xl border text-xs ${
                      isLight
                        ? 'bg-emerald-50 border-emerald-200 text-slate-800'
                        : isSepia
                        ? 'bg-[#eae0d0] border-[#cfc1b0] text-[#2d2319]'
                        : 'bg-emerald-950/30 border-emerald-800/40 text-stone-300'
                    }`}>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300 block mb-1">AI Quran Scholar:</span>
                      Feel free to ask any question regarding the theological, spiritual, or practical depth of Surah {surah.englishName} ({surah.number}:{ayah.numberInSurah}).
                    </div>

                    {chatMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-2xl text-xs sm:text-sm ${
                          msg.role === 'user'
                            ? isLight
                              ? 'bg-emerald-600 text-white ml-6'
                              : isSepia
                              ? 'bg-[#6b4724] text-white ml-6'
                              : 'bg-stone-800 text-white ml-6 border border-stone-700'
                            : isLight
                            ? 'bg-slate-100 text-slate-900 mr-6 border border-slate-200'
                            : isSepia
                            ? 'bg-[#f4ece1] text-[#2d2319] mr-6 border border-[#dfd3c3]'
                            : 'bg-stone-950/80 text-stone-200 mr-6 border border-stone-800'
                        }`}
                      >
                        <span className={`font-bold text-[11px] block mb-1 ${
                          msg.role === 'user' ? 'opacity-80' : isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                        }`}>
                          {msg.role === 'user' ? 'You' : 'AI Companion'}
                        </span>
                        <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                      </div>
                    ))}

                    {chatLoading && (
                      <div className={`p-3 rounded-2xl border flex items-center gap-2 text-xs ${
                        isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#6e5e4e]' : 'bg-stone-950/80 border-stone-800 text-stone-400'
                      }`}>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
                        Reflecting on your inquiry...
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendChatMessage} className={`flex gap-2 pt-2 border-t ${
                    isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
                  }`}>
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="e.g. How can I apply this verse during times of hardship?"
                      className={`flex-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600'
                          : isSepia
                          ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] placeholder:text-[#8c7a68] focus:border-amber-700'
                          : 'bg-stone-950 border-stone-700 text-white placeholder:text-stone-500 focus:border-emerald-500'
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || chatLoading}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Ask</span>
                    </button>
                  </form>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
