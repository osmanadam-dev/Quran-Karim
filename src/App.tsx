import React, { useState, useEffect } from 'react';
import { EyeOff, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { QuranReader } from './components/QuranReader';
import { SurahSelectorModal } from './components/SurahSelectorModal';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { AiTadabburModal } from './components/AiTadabburModal';
import { AiAskScholar } from './components/AiAskScholar';
import { RabbanaDuasView } from './components/RabbanaDuasView';
import { BookmarksNotesDrawer } from './components/BookmarksNotesDrawer';
import { SettingsModal } from './components/SettingsModal';
import { StreakModal } from './components/StreakModal';
import { TajweedModal } from './components/TajweedModal';
import { KhatamPlannerView } from './components/KhatamPlannerView';
import { KhatamCelebrationModal } from './components/KhatamCelebrationModal';
import { QuickJumpModal } from './components/QuickJumpModal';
import { DownloadSurahModal } from './components/DownloadSurahModal';
import { triggerHapticFeedback } from './utils/haptics';
import { useTheme } from './context/ThemeContext';
import { useKhatam } from './context/KhatamContext';
import { useReadingHistory } from './context/ReadingHistoryContext';
import { CloudSyncProvider } from './context/CloudSyncContext';

import { SURAH_LIST, TRANSLATION_EDITIONS, RECITERS } from './data/quranMetadata';
import { SurahMeta, AyahData, TranslationEdition, Reciter, BookmarkItem, ViewTab } from './types';

export default function App() {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { 
    isCompletedCelebrationOpen, 
    closeCelebrationModal, 
    activePlan,
    completedArchives,
    reminderSettings,
    importKhatamData
  } = useKhatam();
  const { recentVerses, surahProgressMap, importReadingHistory } = useReadingHistory();

  // Navigation
  const [activeTab, setActiveTab] = useState<ViewTab>('reader');

  // Quran Reader State
  const [currentSurah, setCurrentSurah] = useState<SurahMeta>(() => {
    const saved = localStorage.getItem('ai_quran_last_surah');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return SURAH_LIST.find(s => s.number === parsed.number) || SURAH_LIST[0];
      } catch {
        return SURAH_LIST[0];
      }
    }
    return SURAH_LIST[0];
  });

  // Audio Playback State
  const [currentPlayingAyah, setCurrentPlayingAyah] = useState<number>(1);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isAudioLooping, setIsAudioLooping] = useState<boolean>(false);
  const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true);
  const [audioProgressPercent, setAudioProgressPercent] = useState<number>(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [seekTargetTime, setSeekTargetTime] = useState<number | null>(null);

  // Settings State
  const [selectedReciter, setSelectedReciter] = useState<Reciter>(() => {
    const defaultReciter = RECITERS.find(r => r.id === 'ar.alafasy') || RECITERS[0];
    const saved = localStorage.getItem('ai_quran_reciter');
    if (saved) {
      return RECITERS.find(r => r.id === saved) || defaultReciter;
    }
    return defaultReciter;
  });

  const [selectedTranslation, setSelectedTranslation] = useState<TranslationEdition>(() => {
    const saved = localStorage.getItem('ai_quran_translation');
    if (saved) {
      return TRANSLATION_EDITIONS.find(t => t.id === saved) || TRANSLATION_EDITIONS[0];
    }
    return TRANSLATION_EDITIONS[0];
  });

  // Translation Comparison Mode State & Secondary Translation
  const [isComparisonMode, setIsComparisonMode] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_split_mode') === 'true';
  });

  const [secondaryTranslation, setSecondaryTranslation] = useState<TranslationEdition>(() => {
    const saved = localStorage.getItem('ai_quran_secondary_translation');
    if (saved) {
      const found = TRANSLATION_EDITIONS.find(t => t.id === saved);
      if (found) return found;
    }
    return TRANSLATION_EDITIONS.find(t => t.id === 'en.khattab') || TRANSLATION_EDITIONS[1] || TRANSLATION_EDITIONS[0];
  });

  const handleToggleComparisonMode = (enabled?: boolean) => {
    setIsComparisonMode(prev => {
      const next = typeof enabled === 'boolean' ? enabled : !prev;
      localStorage.setItem('ai_quran_split_mode', String(next));
      return next;
    });
  };

  const handleSetSecondaryTranslation = (trans: TranslationEdition) => {
    setSecondaryTranslation(trans);
    localStorage.setItem('ai_quran_secondary_translation', trans.id);
  };

  const [arabicFontSize, setArabicFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('ai_quran_arabic_size');
    return saved ? parseFloat(saved) : 1.85;
  });

  const [translationFontSize, setTranslationFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('ai_quran_trans_size');
    return saved ? parseFloat(saved) : 0.95;
  });

  const [arabicFontFamily, setArabicFontFamily] = useState<string>(() => {
    return localStorage.getItem('ai_quran_font_family') || 'amiri';
  });

  const [showTransliteration, setShowTransliteration] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_transliteration') === 'true';
  });

  const [showTajweed, setShowTajweed] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_tajweed_rules') === 'true';
  });

  const [hifzMode, setHifzMode] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_hifz_mode') === 'true';
  });

  // Distraction-Free Focus Mode State (Hides navbar & audio player for pure reading experience)
  const [isFocusMode, setIsFocusMode] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_focus_mode') === 'true';
  });

  // Modals & Drawers
  const [isSurahModalOpen, setIsSurahModalOpen] = useState(false);
  const [isDownloadSurahModalOpen, setIsDownloadSurahModalOpen] = useState(false);
  const [downloadTargetSurah, setDownloadTargetSurah] = useState<SurahMeta | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isTajweedGuideModalOpen, setIsTajweedGuideModalOpen] = useState(false);
  const [isStreakModalOpen, setIsStreakModalOpen] = useState(false);
  const [isQuickJumpModalOpen, setIsQuickJumpModalOpen] = useState(false);
  const [activeTadabburAyah, setActiveTadabburAyah] = useState<AyahData | null>(null);

  // Global Keyboard Shortcuts (Ctrl+K for Jump, Esc for exiting Focus Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickJumpModalOpen(prev => !prev);
      }
      if (e.key === 'Escape' && isFocusMode) {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  useEffect(() => {
    localStorage.setItem('ai_quran_focus_mode', isFocusMode ? 'true' : 'false');
  }, [isFocusMode]);

  // Bookmarks & Notes
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    const saved = localStorage.getItem('ai_quran_bookmarks');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });


  // Global Download Surah Modal handler
  const handleOpenDownloadModal = (surah?: SurahMeta) => {
    if (surah) {
      setDownloadTargetSurah(surah);
    } else {
      setDownloadTargetSurah(currentSurah);
    }
    setIsDownloadSurahModalOpen(true);
  };

  // Persist settings
  useEffect(() => {
    localStorage.setItem('ai_quran_last_surah', JSON.stringify({ number: currentSurah.number }));
  }, [currentSurah.number]);

  useEffect(() => {
    localStorage.setItem('ai_quran_reciter', selectedReciter.id);
  }, [selectedReciter.id]);

  useEffect(() => {
    localStorage.setItem('ai_quran_translation', selectedTranslation.id);
  }, [selectedTranslation.id]);

  useEffect(() => {
    localStorage.setItem('ai_quran_arabic_size', arabicFontSize.toString());
  }, [arabicFontSize]);

  useEffect(() => {
    localStorage.setItem('ai_quran_trans_size', translationFontSize.toString());
  }, [translationFontSize]);

  useEffect(() => {
    localStorage.setItem('ai_quran_font_family', arabicFontFamily);
  }, [arabicFontFamily]);

  useEffect(() => {
    localStorage.setItem('ai_quran_transliteration', showTransliteration ? 'true' : 'false');
  }, [showTransliteration]);

  useEffect(() => {
    localStorage.setItem('ai_quran_tajweed_rules', showTajweed ? 'true' : 'false');
  }, [showTajweed]);

  useEffect(() => {
    localStorage.setItem('ai_quran_hifz_mode', hifzMode ? 'true' : 'false');
  }, [hifzMode]);

  useEffect(() => {
    localStorage.setItem('ai_quran_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);


  const handleSelectSurah = (surahNumber: number) => {
    const found = SURAH_LIST.find((s) => s.number === surahNumber);
    if (found) {
      setCurrentSurah(found);
      setCurrentPlayingAyah(1);
      setIsPlayingAudio(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePlayAyah = (ayahNum: number) => {
    if (currentPlayingAyah === ayahNum && isPlayingAudio) {
      setIsPlayingAudio(false);
    } else {
      setCurrentPlayingAyah(ayahNum);
      setIsPlayingAudio(true);
    }
  };

  const handleNextAyah = () => {
    if (currentPlayingAyah < currentSurah.numberOfAyahs) {
      setCurrentPlayingAyah((prev) => prev + 1);
      setIsPlayingAudio(true);
    } else if (currentSurah.number < 114) {
      handleSelectSurah(currentSurah.number + 1);
      setCurrentPlayingAyah(1);
      setIsPlayingAudio(true);
    } else {
      setIsPlayingAudio(false);
    }
  };

  const handlePrevAyah = () => {
    if (currentPlayingAyah > 1) {
      setCurrentPlayingAyah((prev) => prev - 1);
      setIsPlayingAudio(true);
    }
  };

  const handleAyahEnded = () => {
    if (autoPlayNext) {
      handleNextAyah();
    } else {
      setIsPlayingAudio(false);
    }
  };

  const handleJumpToAyah = (surahNumber: number, ayahNumber: number, seekTime?: number) => {
    const found = SURAH_LIST.find((s) => s.number === surahNumber);
    if (found) {
      setCurrentSurah(found);
    }
    setCurrentPlayingAyah(ayahNumber);
    if (typeof seekTime === 'number') {
      setSeekTargetTime(seekTime);
      setIsPlayingAudio(true);
    }
    setActiveTab('reader');
  };

  const handlePlaySurahAyah = (surahNumber: number, ayahNumber: number) => {
    const found = SURAH_LIST.find((s) => s.number === surahNumber);
    if (found) {
      setCurrentSurah(found);
    }
    setCurrentPlayingAyah(ayahNumber);
    setIsPlayingAudio(true);
  };

  const handleBookmarkToggle = (ayah: AyahData) => {
    const id = `${currentSurah.number}:${ayah.numberInSurah}`;
    const exists = bookmarks.some((b) => b.id === id);

    if (exists) {
      triggerHapticFeedback('bookmark-remove');
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } else {
      triggerHapticFeedback('bookmark-add');
      const newBookmark: BookmarkItem = {
        id,
        surahNumber: currentSurah.number,
        surahName: currentSurah.englishName,
        ayahNumber: ayah.numberInSurah,
        arabicText: ayah.text,
        translation: ayah.translation || '',
        savedAt: Date.now(),
        tag: 'General'
      };
      setBookmarks((prev) => [newBookmark, ...prev]);
    }
  };

  const handleRemoveBookmark = (id: string) => {
    triggerHapticFeedback('bookmark-remove');
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleUpdateNote = (id: string, note: string, tag: string) => {
    setBookmarks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, note, tag } : b))
    );
  };

  const handleResetDefaults = () => {
    setArabicFontSize(1.85);
    setTranslationFontSize(0.95);
    setArabicFontFamily('amiri');
    setShowTransliteration(false);
    setShowTajweed(false);
    setHifzMode(false);
    setSelectedReciter(RECITERS.find(r => r.id === 'ar.alafasy') || RECITERS[0]);
    setSelectedTranslation(TRANSLATION_EDITIONS[0]);
  };

  const savedBookmarkIds = new Set(bookmarks.map((b) => b.id));

  return (
    <CloudSyncProvider
      bookmarks={bookmarks}
      onImportBookmarks={(newB) => setBookmarks(newB)}
      recentVerses={recentVerses}
      surahProgressMap={surahProgressMap}
      onImportReadingHistory={importReadingHistory}
      activePlan={activePlan}
      completedArchives={completedArchives}
      reminderSettings={reminderSettings}
      onImportKhatamData={importKhatamData}
    >
      <div className={`min-h-screen flex flex-col selection:bg-[#dfc187] selection:text-[#2b1f17] transition-colors duration-200 ${
      isLight 
        ? 'bg-slate-50 text-slate-900' 
        : isSepia 
        ? 'bg-[#f5ede0] text-[#2b1f17]' 
        : 'bg-stone-950 text-stone-100'
    }`}>
      
      {/* Top Navigation Bar (Hidden in Distraction-Free Focus Mode) */}
      {!isFocusMode ? (
        <Navbar
          currentSurah={currentSurah}
          onOpenSurahModal={() => setIsSurahModalOpen(true)}
          onOpenQuickJump={() => setIsQuickJumpModalOpen(true)}
          onOpenDownloadModal={() => handleOpenDownloadModal()}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenStreakModal={() => setIsStreakModalOpen(true)}
          bookmarksCount={bookmarks.length}
          onJumpToAyah={handleJumpToAyah}
          selectedReciterSubfolder={selectedReciter.subfolder}
          selectedEdition={selectedTranslation.id}
        />
      ) : (
        /* Subtle Focus Mode Status Bar */
        <div className="w-full flex items-center justify-between gap-2 px-3 sm:px-6 py-2 bg-[#14532d]/95 backdrop-blur-md border-b border-[#9e6f21]/40 text-xs select-none sticky top-0 z-40 text-amber-50">
          <div className="flex items-center gap-2 min-w-0">
            <EyeOff className="w-3.5 h-3.5 text-[#dfc187] shrink-0" />
            <span className="font-semibold truncate">
              {currentSurah.englishName} ({currentSurah.name}) • {currentSurah.numberOfAyahs} Ayahs
            </span>
            <span className="opacity-75 hidden sm:inline shrink-0">• Focus Mode</span>
          </div>
          <button
            onClick={() => setIsFocusMode(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer shrink-0"
            title="Exit Focus Mode (Esc)"
          >
            <span>Exit</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 w-full max-w-[1480px] mx-auto px-3 sm:px-6 lg:px-10 pt-5 sm:pt-7 ${
        isFocusMode ? 'pb-8' : 'pb-40 lg:pb-32'
      }`}>
        
        {/* Tab 1: Quran Reader */}
        {activeTab === 'reader' && (
          <>
            <QuranReader
              currentSurah={currentSurah}
              onSelectSurah={handleSelectSurah}
              onOpenSurahModal={() => setIsSurahModalOpen(true)}
              onOpenQuickJump={() => setIsQuickJumpModalOpen(true)}
              onOpenDownloadModal={() => handleOpenDownloadModal()}
              onJumpToAyah={handleJumpToAyah}
              selectedTranslation={selectedTranslation}
              onSelectTranslation={setSelectedTranslation}
              selectedReciter={selectedReciter}
              onSelectReciter={setSelectedReciter}
              isComparisonMode={isComparisonMode}
              setIsComparisonMode={handleToggleComparisonMode}
              secondaryTranslation={secondaryTranslation}
              setSecondaryTranslation={handleSetSecondaryTranslation}
              arabicFontSize={arabicFontSize}
              setArabicFontSize={setArabicFontSize}
              translationFontSize={translationFontSize}
              setTranslationFontSize={setTranslationFontSize}
              arabicFontFamily={arabicFontFamily}
              setArabicFontFamily={setArabicFontFamily}
              showTransliteration={showTransliteration}
              showTajweed={showTajweed}
              setShowTajweed={setShowTajweed}
              onOpenTajweedGuide={() => setIsTajweedGuideModalOpen(true)}
              hifzMode={hifzMode}
              setHifzMode={setHifzMode}
              isFocusMode={isFocusMode}
              onToggleFocusMode={() => setIsFocusMode(prev => !prev)}
              currentPlayingAyah={currentPlayingAyah}
              isPlayingAudio={isPlayingAudio}
              audioProgressPercent={audioProgressPercent}
              audioCurrentTime={audioCurrentTime}
              audioDuration={audioDuration}
              onPlayAyah={handlePlayAyah}
              onSeekToTime={(timeInSec) => setSeekTargetTime(timeInSec)}
              onOpenTadabbur={(ayah) => setActiveTadabburAyah(ayah)}
              onBookmarkAyah={handleBookmarkToggle}
              savedBookmarkIds={savedBookmarkIds}
            />
          </>
        )}

        {/* Tab 2: Ask AI Scholar / Semantic Search */}
        {activeTab === 'ai-ask' && (
          <AiAskScholar onJumpToAyah={handleJumpToAyah} />
        )}

        {/* Tab 3: 40 Rabbana Duas */}
        {activeTab === 'rabbana' && (
          <RabbanaDuasView
            onJumpToAyah={handleJumpToAyah}
            onPlayDuaAudio={(sNum, aNum) => {
              handlePlaySurahAyah(sNum, aNum);
            }}
          />
        )}

        {/* Tab 4: Saved Bookmarks & Notes */}
        {activeTab === 'bookmarks' && (
          <BookmarksNotesDrawer
            bookmarks={bookmarks}
            onRemoveBookmark={handleRemoveBookmark}
            onUpdateNote={handleUpdateNote}
            onJumpToAyah={handleJumpToAyah}
          />
        )}

        {/* Tab 5: Khatam Al-Quran Recitation Planner & Schedule */}
        {activeTab === 'khatam' && (
          <KhatamPlannerView onJumpToAyah={handleJumpToAyah} />
        )}

      </main>

      {/* Persistent Audio Player Bar (Hidden in Distraction-Free Focus Mode) */}
      {!isFocusMode && (
        <AudioPlayerBar
          currentSurah={currentSurah}
          currentAyahNumber={currentPlayingAyah}
          totalAyahsInSurah={currentSurah.numberOfAyahs}
          isPlaying={isPlayingAudio}
          onTogglePlay={() => setIsPlayingAudio(!isPlayingAudio)}
          onNextAyah={handleNextAyah}
          onPrevAyah={handlePrevAyah}
          onPlayAyah={(num) => {
            setCurrentPlayingAyah(num);
            setIsPlayingAudio(true);
          }}
          onJumpToAyahAndSeek={handleJumpToAyah}
          selectedReciter={selectedReciter}
          onSelectReciter={setSelectedReciter}
          onAyahEnded={handleAyahEnded}
          isLooping={isAudioLooping}
          onToggleLoop={() => setIsAudioLooping(!isAudioLooping)}
          autoPlayNext={autoPlayNext}
          onToggleAutoPlayNext={() => setAutoPlayNext(!autoPlayNext)}
          seekTargetTime={seekTargetTime}
          onClearSeekTarget={() => setSeekTargetTime(null)}
          onTimeProgress={(pct, cur, dur) => {
            setAudioProgressPercent(pct);
            setAudioCurrentTime(cur);
            setAudioDuration(dur);
          }}
          onTriggerTadabbur={() => {
            setActiveTadabburAyah({
              number: currentPlayingAyah,
              numberInSurah: currentPlayingAyah,
              text: '',
              translation: ''
            });
          }}
          onOpenDownloadModal={() => handleOpenDownloadModal()}
          onPlaybackError={() => setIsPlayingAudio(false)}
        />
      )}


      {/* Surah Selector Modal */}
      <SurahSelectorModal
        isOpen={isSurahModalOpen}
        onClose={() => setIsSurahModalOpen(false)}
        currentSurahNumber={currentSurah.number}
        onSelectSurah={(surah) => handleSelectSurah(surah.number)}
        onOpenDownloadModal={(surah) => handleOpenDownloadModal(surah)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        arabicFontSize={arabicFontSize}
        setArabicFontSize={setArabicFontSize}
        translationFontSize={translationFontSize}
        setTranslationFontSize={setTranslationFontSize}
        arabicFontFamily={arabicFontFamily}
        setArabicFontFamily={setArabicFontFamily}
        showTransliteration={showTransliteration}
        setShowTransliteration={setShowTransliteration}
        showTajweed={showTajweed}
        setShowTajweed={setShowTajweed}
        onOpenTajweedGuide={() => {
          setIsSettingsModalOpen(false);
          setIsTajweedGuideModalOpen(true);
        }}
        hifzMode={hifzMode}
        setHifzMode={setHifzMode}
        selectedTranslation={selectedTranslation}
        setSelectedTranslation={setSelectedTranslation}
        isComparisonMode={isComparisonMode}
        setIsComparisonMode={handleToggleComparisonMode}
        secondaryTranslation={secondaryTranslation}
        setSecondaryTranslation={handleSetSecondaryTranslation}
        selectedReciter={selectedReciter}
        setSelectedReciter={setSelectedReciter}
        onResetDefaults={handleResetDefaults}
        bookmarks={bookmarks}
        onImportBookmarks={(newBookmarks) => setBookmarks(newBookmarks)}
      />

      {/* Tajweed Rules Color Legend Modal */}
      <TajweedModal
        isOpen={isTajweedGuideModalOpen}
        onClose={() => setIsTajweedGuideModalOpen(false)}
        showTajweed={showTajweed}
        setShowTajweed={setShowTajweed}
        currentSurahNumber={currentSurah.number}
        onNavigateToAyah={(surahNum, ayahNum) => {
          setIsTajweedGuideModalOpen(false);
          handleJumpToAyah(surahNum, ayahNum);
        }}
      />

      {/* AI Tadabbur & Tafsir Modal */}
      <AiTadabburModal
        isOpen={!!activeTadabburAyah}
        onClose={() => setActiveTadabburAyah(null)}
        surah={currentSurah}
        ayah={activeTadabburAyah}
        onBookmarkAyah={handleBookmarkToggle}
        onNavigateToJournal={() => setActiveTab('bookmarks')}
      />

      {/* Daily Reading Streak & Consistency Tracker Modal */}
      <StreakModal
        isOpen={isStreakModalOpen}
        onClose={() => setIsStreakModalOpen(false)}
        onContinueReading={() => {
          setIsStreakModalOpen(false);
          setActiveTab('reader');
        }}
      />

      {/* Khatam Al-Quran Completion Celebration & Du'a Modal */}
      <KhatamCelebrationModal
        isOpen={isCompletedCelebrationOpen}
        onClose={closeCelebrationModal}
        totalDaysTaken={activePlan?.totalDays || 30}
        startDate={activePlan?.startDate}
        completionDate={activePlan?.completedAt}
        onStartNewKhatam={() => setActiveTab('khatam')}
      />

      {/* Global Quick Jump Modal (Ctrl+K / Cmd+K) */}
      <QuickJumpModal
        isOpen={isQuickJumpModalOpen}
        onClose={() => setIsQuickJumpModalOpen(false)}
        onJumpToSurahAyah={(surahNumber, ayahNumber) => handleJumpToAyah(surahNumber, ayahNumber || 1)}
        onNavigateTab={(tab) => setActiveTab(tab as ViewTab)}
      />

      {/* Global Download Surah for Offline Access Modal */}
      {isDownloadSurahModalOpen && (
        <DownloadSurahModal
          isOpen={isDownloadSurahModalOpen}
          onClose={() => {
            setIsDownloadSurahModalOpen(false);
            setDownloadTargetSurah(null);
          }}
          currentSurah={downloadTargetSurah || currentSurah}
          selectedReciter={selectedReciter}
          selectedTranslation={selectedTranslation}
          onSelectReciter={setSelectedReciter}
          onSelectTranslation={setSelectedTranslation}
          onSelectSurah={(surah) => {
            handleSelectSurah(surah.number);
            setIsDownloadSurahModalOpen(false);
          }}
        />
      )}

      </div>
    </CloudSyncProvider>
  );
};
