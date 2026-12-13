import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Repeat1,
  Volume2, 
  VolumeX, 
  Sparkles,
  Users,
  Gauge,
  Check,
  ListOrdered,
  Sliders,
  X,
  Moon,
  Timer,
  Clock,
  Search,
  BookmarkPlus,
  BookmarkCheck,
  Pin,
  Trash2,
  Edit3,
  Plus,
  Download,
  Loader2
} from 'lucide-react';
import { RECITERS } from '../data/quranMetadata';
import { Reciter, SurahMeta, AudioBookmarkItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getAyahAudioUrl } from '../utils/audioUtils';
import { triggerHapticFeedback } from '../utils/haptics';

const SPEED_OPTIONS = [
  { value: 0.5, label: '0.5x', desc: 'Slow / Hifz & Tadabbur', arDesc: 'بطيء / تدبر وحفظ' },
  { value: 0.75, label: '0.75x', desc: 'Relaxed Pace', arDesc: 'هادئ' },
  { value: 1.0, label: '1.0x', desc: 'Normal / Default', arDesc: 'عادي / الأصل' },
  { value: 1.25, label: '1.25x', desc: 'Brisk Pace', arDesc: 'متوسط السرعة' },
  { value: 1.5, label: '1.5x', desc: 'Fast / Quick Review', arDesc: 'سريع / مراجعة' },
  { value: 2.0, label: '2.0x', desc: '2x Double Speed', arDesc: 'مضاعف' },
];

interface AudioPlayerBarProps {
  currentSurah: SurahMeta;
  currentAyahNumber: number;
  totalAyahsInSurah: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextAyah: () => void;
  onPrevAyah: () => void;
  onPlayAyah?: (ayahNumber: number) => void;
  onJumpToAyahAndSeek?: (surahNumber: number, ayahNumber: number, timestampSec: number) => void;
  selectedReciter: Reciter;
  onSelectReciter: (reciter: Reciter) => void;
  onAyahEnded?: () => void;
  isLooping: boolean;
  onToggleLoop: () => void;
  autoPlayNext: boolean;
  onToggleAutoPlayNext: () => void;
  onTriggerTadabbur?: () => void;
  onTimeProgress?: (percent: number, currentTime: number, duration: number) => void;
  seekTargetTime?: number | null;
  onClearSeekTarget?: () => void;
  onOpenDownloadModal?: () => void;
  onPlaybackError?: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentSurah,
  currentAyahNumber,
  totalAyahsInSurah,
  isPlaying,
  onTogglePlay,
  onNextAyah,
  onPrevAyah,
  onPlayAyah,
  onJumpToAyahAndSeek,
  selectedReciter,
  onSelectReciter,
  onAyahEnded,
  isLooping,
  onToggleLoop,
  onTriggerTadabbur,
  onTimeProgress,
  seekTargetTime,
  onClearSeekTarget,
  onOpenDownloadModal,
  onPlaybackError
}) => {
  const { theme, isDark, isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedUrlRef = useRef<string>('');
  const pendingSeekRef = useRef<number | null>(null);
  const reciterMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToolsRef = useRef<HTMLDivElement | null>(null);
  const speedMenuRef = useRef<HTMLDivElement | null>(null);
  const rangeMenuRef = useRef<HTMLDivElement | null>(null);
  const bookmarkMenuRef = useRef<HTMLDivElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(() => {
    const saved = localStorage.getItem('ai_quran_playback_speed');
    if (saved) {
      const parsed = parseFloat(saved);
      if (!isNaN(parsed) && parsed >= 0.5 && parsed <= 2) {
        return parsed;
      }
    }
    return 1;
  });
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isReciterMenuOpen, setIsReciterMenuOpen] = useState(false);
  const [isMobileToolsOpen, setIsMobileToolsOpen] = useState(false);
  const [reciterSearchQuery, setReciterSearchQuery] = useState('');
  const [reciterCategory, setReciterCategory] = useState<'all' | 'arabic' | 'translation' | 'qiraat'>('all');
  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);

  // Audio Bookmarks State (Exact timestamp saves within recitation)
  const [audioBookmarks, setAudioBookmarks] = useState<AudioBookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem('ai_quran_audio_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isBookmarkMenuOpen, setIsBookmarkMenuOpen] = useState(false);
  const [bookmarkFilter, setBookmarkFilter] = useState<'current' | 'all'>('current');
  const [newBookmarkTitle, setNewBookmarkTitle] = useState('');
  const [newBookmarkNote, setNewBookmarkNote] = useState('');
  const [newBookmarkTag, setNewBookmarkTag] = useState('general');
  const [showAddDetails, setShowAddDetails] = useState(false);
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNote, setEditNote] = useState('');
  const [bookmarkToast, setBookmarkToast] = useState<string | null>(null);

  // Custom Ayah Range Repeat State for Hifz & Continuous Memorization Playback
  const [rangeRepeatEnabled, setRangeRepeatEnabled] = useState(false);
  const [rangeStartAyah, setRangeStartAyah] = useState(1);
  const [rangeEndAyah, setRangeEndAyah] = useState(() => Math.min(5, totalAyahsInSurah));
  const [rangeLoopCountLimit, setRangeLoopCountLimit] = useState(0); // 0 = infinity loop
  const [currentCycleCount, setCurrentCycleCount] = useState(1);
  const [rangePerAyahRepeat, setRangePerAyahRepeat] = useState(1); // 1x, 2x, 3x per ayah
  const [currentAyahRepeatCount, setCurrentAyahRepeatCount] = useState(1);
  const [rangeDelaySec, setRangeDelaySec] = useState(0); // 0s, 1s, 2s, 3s, 5s delay between verses
  const [isWaitingDelay, setIsWaitingDelay] = useState(false);
  const [isRangeMenuOpen, setIsRangeMenuOpen] = useState(false);
  const delayTimeoutRef = useRef<any>(null);

  // Sleep Timer State (Automatic Playback Termination)
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerRemainingSec, setSleepTimerRemainingSec] = useState<number | null>(null);
  const [stopAtEndOfSurah, setStopAtEndOfSurah] = useState<boolean>(false);
  const [isSleepTimerMenuOpen, setIsSleepTimerMenuOpen] = useState<boolean>(false);
  const sleepTimerMenuRef = useRef<HTMLDivElement | null>(null);

  // Countdown effect for active sleep timer
  useEffect(() => {
    if (sleepTimerRemainingSec === null || sleepTimerRemainingSec <= 0) return;
    if (!isPlaying) return; // Only count down while audio is playing

    const timer = setInterval(() => {
      setSleepTimerRemainingSec((prev) => {
        if (prev === null || prev <= 1) {
          // Timer finished -> auto pause playback
          if (isPlaying) {
            onTogglePlay();
          }
          setSleepTimerMinutes(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepTimerRemainingSec, isPlaying, onTogglePlay]);

  const handleSetSleepTimer = (minutes: number | null) => {
    if (minutes === null) {
      setSleepTimerMinutes(null);
      setSleepTimerRemainingSec(null);
      setStopAtEndOfSurah(false);
    } else {
      setSleepTimerMinutes(minutes);
      setSleepTimerRemainingSec(minutes * 60);
      setStopAtEndOfSurah(false);
    }
    setIsSleepTimerMenuOpen(false);
  };

  const handleToggleStopAtEndOfSurah = () => {
    setStopAtEndOfSurah((prev) => !prev);
    setSleepTimerMinutes(null);
    setSleepTimerRemainingSec(null);
    setIsSleepTimerMenuOpen(false);
  };

  // Reset range defaults when surah changes
  useEffect(() => {
    setRangeStartAyah(1);
    setRangeEndAyah(Math.min(5, totalAyahsInSurah));
    setCurrentCycleCount(1);
  }, [currentSurah.number, totalAyahsInSurah]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (reciterMenuRef.current && !reciterMenuRef.current.contains(e.target as Node)) {
        setIsReciterMenuOpen(false);
      }
      if (mobileToolsRef.current && !mobileToolsRef.current.contains(e.target as Node)) {
        setIsMobileToolsOpen(false);
      }
      if (speedMenuRef.current && !speedMenuRef.current.contains(e.target as Node)) {
        setIsSpeedMenuOpen(false);
      }
      if (rangeMenuRef.current && !rangeMenuRef.current.contains(e.target as Node)) {
        setIsRangeMenuOpen(false);
      }
      if (sleepTimerMenuRef.current && !sleepTimerMenuRef.current.contains(e.target as Node)) {
        setIsSleepTimerMenuOpen(false);
      }
      if (bookmarkMenuRef.current && !bookmarkMenuRef.current.contains(e.target as Node)) {
        setIsBookmarkMenuOpen(false);
      }
    };
    if (isReciterMenuOpen || isMobileToolsOpen || isSpeedMenuOpen || isRangeMenuOpen || isSleepTimerMenuOpen || isBookmarkMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isReciterMenuOpen, isMobileToolsOpen, isSpeedMenuOpen, isRangeMenuOpen, isSleepTimerMenuOpen, isBookmarkMenuOpen]);

  // Audio Bookmarks Methods
  const saveBookmarksToStorage = (updated: AudioBookmarkItem[]) => {
    setAudioBookmarks(updated);
    try {
      localStorage.setItem('ai_quran_audio_bookmarks', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save audio bookmarks:', e);
    }
  };

  const handleSaveCurrentAudioBookmark = () => {
    const timestampSec = Math.round((currentTime || 0) * 10) / 10;
    const formattedTime = formatTime(timestampSec);
    const durationFormatted = formatTime(duration || 0);

    const title = newBookmarkTitle.trim() || `${isArabic ? 'فاصل عند' : 'Bookmark at'} ${formattedTime}`;
    const newBm: AudioBookmarkItem = {
      id: `abm_${Date.now()}_${currentSurah.number}_${currentAyahNumber}`,
      surahNumber: currentSurah.number,
      surahName: currentSurah.englishName,
      surahArabicName: currentSurah.name,
      ayahNumber: currentAyahNumber,
      reciterId: selectedReciter.id,
      reciterName: selectedReciter.name,
      timestampSec,
      formattedTime,
      durationSec: duration || 0,
      formattedDuration: durationFormatted,
      createdAt: Date.now(),
      title,
      note: newBookmarkNote.trim() || undefined,
      tag: newBookmarkTag || 'general'
    };

    const updated = [newBm, ...audioBookmarks];
    saveBookmarksToStorage(updated);
    triggerHapticFeedback('bookmark-add');

    setBookmarkToast(isArabic ? `تم حفظ الفاصل الصوتي (${formattedTime})` : `Saved bookmark at ${formattedTime}!`);
    setTimeout(() => setBookmarkToast(null), 2500);

    setNewBookmarkTitle('');
    setNewBookmarkNote('');
    setShowAddDetails(false);
  };

  const handleJumpToAudioBookmark = (bm: AudioBookmarkItem) => {
    triggerHapticFeedback('light');
    if (bm.surahNumber === currentSurah.number && bm.ayahNumber === currentAyahNumber) {
      handleWaveformSeek(bm.timestampSec);
      if (!isPlaying) {
        onTogglePlay();
      }
    } else {
      if (onJumpToAyahAndSeek) {
        onJumpToAyahAndSeek(bm.surahNumber, bm.ayahNumber, bm.timestampSec);
      } else if (onPlayAyah && bm.surahNumber === currentSurah.number) {
        onPlayAyah(bm.ayahNumber);
        setTimeout(() => handleWaveformSeek(bm.timestampSec), 150);
      }
    }
  };

  const handleDeleteAudioBookmark = (id: string) => {
    triggerHapticFeedback('bookmark-remove');
    const updated = audioBookmarks.filter((b) => b.id !== id);
    saveBookmarksToStorage(updated);
  };

  const handleStartEditBookmark = (bm: AudioBookmarkItem) => {
    setEditingBookmarkId(bm.id);
    setEditTitle(bm.title || '');
    setEditNote(bm.note || '');
  };

  const handleSaveEditBookmark = (id: string) => {
    const updated = audioBookmarks.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          title: editTitle.trim() || b.title,
          note: editNote.trim() || undefined
        };
      }
      return b;
    });
    saveBookmarksToStorage(updated);
    setEditingBookmarkId(null);
  };

  const currentAyahAudioBookmarks = audioBookmarks.filter(
    (b) => b.surahNumber === currentSurah.number && b.ayahNumber === currentAyahNumber
  );


  // Construct audio URL using centralized audioUtils for EveryAyah, Islamic Network & MP3Quran
  const audioUrl = getAyahAudioUrl(selectedReciter, currentSurah.number, currentAyahNumber);

  const changePlaybackSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
    try {
      localStorage.setItem('ai_quran_playback_speed', speed.toString());
    } catch {
      // ignore
    }
    setIsSpeedMenuOpen(false);
  };

  const cycleSpeed = () => {
    const primarySpeeds = [0.5, 1.0, 1.5, 2.0];
    const currentIndex = primarySpeeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % primarySpeeds.length;
    changePlaybackSpeed(primarySpeeds[nextIndex]);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const urlChanged = loadedUrlRef.current !== audioUrl;
    if (urlChanged) {
      loadedUrlRef.current = audioUrl;
      audio.src = audioUrl;
      audio.load();
      audio.playbackRate = playbackSpeed;
      setCurrentTime(0);
      setDuration(0);
      setAudioError(null);
      if (onTimeProgress) onTimeProgress(0, 0, 0);
    }

    if (isPlaying) {
      setAudioError(null);
      setIsBuffering(true);
      audio.playbackRate = playbackSpeed;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          setIsBuffering(false);
          if (err?.name !== 'AbortError') {
            console.warn('Audio play interrupted or blocked:', err);
          }
        });
      }
    } else {
      setIsBuffering(false);
      audio.pause();
    }
  }, [audioUrl, isPlaying]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = playbackSpeed;
  }, [playbackSpeed]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    if (seekTargetTime !== null && seekTargetTime !== undefined && audioRef.current) {
      if (audioRef.current.readyState >= 1) {
        audioRef.current.currentTime = seekTargetTime;
        setCurrentTime(seekTargetTime);
        pendingSeekRef.current = null;
      } else {
        pendingSeekRef.current = seekTargetTime;
      }
      if (onClearSeekTarget) {
        onClearSeekTarget();
      }
    }
  }, [seekTargetTime, onClearSeekTarget]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const cur = audioRef.current.currentTime;
      const dur = audioRef.current.duration || 0;
      setCurrentTime(cur);
      setDuration(dur);
      if (onTimeProgress) {
        const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
        onTimeProgress(pct, cur, dur);
      }
    }
  };

  // Cleanup any active range repeat delay timeout on unmount or mode switch
  useEffect(() => {
    return () => {
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
      }
    };
  }, []);

  const handleEnded = () => {
    if (stopAtEndOfSurah && currentAyahNumber >= totalAyahsInSurah) {
      if (isPlaying) {
        onTogglePlay();
      }
      setStopAtEndOfSurah(false);
      return;
    }

    if (isLooping && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }

    if (rangeRepeatEnabled) {
      // 1. Check if we need to repeat the current Ayah within the range first (Tikrar)
      if (currentAyahRepeatCount < rangePerAyahRepeat) {
        setCurrentAyahRepeatCount((prev) => prev + 1);
        if (rangeDelaySec > 0) {
          setIsWaitingDelay(true);
          delayTimeoutRef.current = setTimeout(() => {
            setIsWaitingDelay(false);
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(() => {});
            }
          }, rangeDelaySec * 1000);
        } else if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
        return;
      }

      // Reset per-ayah repeat count for next verse
      setCurrentAyahRepeatCount(1);

      // 2. Advance to next verse in the range
      if (currentAyahNumber < rangeEndAyah) {
        const nextAyahNum = currentAyahNumber + 1;
        if (rangeDelaySec > 0) {
          setIsWaitingDelay(true);
          delayTimeoutRef.current = setTimeout(() => {
            setIsWaitingDelay(false);
            if (onPlayAyah) {
              onPlayAyah(nextAyahNum);
            } else {
              onNextAyah();
            }
          }, rangeDelaySec * 1000);
        } else {
          if (onPlayAyah) {
            onPlayAyah(nextAyahNum);
          } else {
            onNextAyah();
          }
        }
      } else {
        // 3. Reached the end of the range -> loop back to rangeStartAyah or stop
        triggerHapticFeedback('light');
        if (rangeLoopCountLimit === 0 || currentCycleCount < rangeLoopCountLimit) {
          setCurrentCycleCount((prev) => prev + 1);
          if (rangeDelaySec > 0) {
            setIsWaitingDelay(true);
            delayTimeoutRef.current = setTimeout(() => {
              setIsWaitingDelay(false);
              if (onPlayAyah) {
                onPlayAyah(rangeStartAyah);
              }
            }, rangeDelaySec * 1000);
          } else {
            if (onPlayAyah) {
              onPlayAyah(rangeStartAyah);
            }
          }
        } else {
          // Finished all specified repeat cycles
          triggerHapticFeedback('quiz-complete');
          setRangeRepeatEnabled(false);
          setCurrentCycleCount(1);
          setCurrentAyahRepeatCount(1);
          setIsWaitingDelay(false);
          if (onAyahEnded) {
            onAyahEnded();
          }
        }
      }
      return;
    }

    if (onAyahEnded) {
      onAyahEnded();
    }
  };

  const handleStartRangeRepeat = (
    start: number, 
    end: number, 
    limit: number = 0, 
    perAyahRepeat: number = 1,
    delay: number = 0
  ) => {
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }
    const validStart = Math.max(1, Math.min(start, totalAyahsInSurah));
    const validEnd = Math.max(validStart, Math.min(end, totalAyahsInSurah));
    setRangeStartAyah(validStart);
    setRangeEndAyah(validEnd);
    setRangeLoopCountLimit(limit);
    setRangePerAyahRepeat(perAyahRepeat);
    setRangeDelaySec(delay);
    setCurrentCycleCount(1);
    setCurrentAyahRepeatCount(1);
    setIsWaitingDelay(false);
    setRangeRepeatEnabled(true);
    setIsRangeMenuOpen(false);
    triggerHapticFeedback('selection');

    if (currentAyahNumber < validStart || currentAyahNumber > validEnd) {
      if (onPlayAyah) {
        onPlayAyah(validStart);
      }
    } else if (!isPlaying) {
      onTogglePlay();
    }
  };

  const handleStopRangeRepeat = () => {
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }
    setRangeRepeatEnabled(false);
    setCurrentCycleCount(1);
    setCurrentAyahRepeatCount(1);
    setIsWaitingDelay(false);
    triggerHapticFeedback('selection');
  };

  const handleWaveformSeek = (targetTime: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
      if (onTimeProgress && duration > 0) {
        onTimeProgress((targetTime / duration) * 100, targetTime, duration);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    handleWaveformSeek(targetTime);
  };

  const formatTime = (timeInSec: number) => {
    if (isNaN(timeInSec)) return '0:00';
    const minutes = Math.floor(timeInSec / 60);
    const seconds = Math.floor(timeInSec % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const hasOpenMenu = isReciterMenuOpen || isRangeMenuOpen || isSpeedMenuOpen || isSleepTimerMenuOpen || isBookmarkMenuOpen || isMobileToolsOpen;

  return (
    <div className={`fixed bottom-14 lg:bottom-0 left-0 right-0 ${hasOpenMenu ? 'z-50' : 'z-30'} backdrop-blur-xl transition-colors ${
      isLight
        ? 'bg-white/95 border-t border-slate-200 text-slate-900 shadow-2xl shadow-slate-300/50'
        : isSepia
        ? 'bg-white/98 border-t-2 border-[#cfb895] text-[#2b1f17] shadow-[0_-6px_24px_rgba(99,79,67,0.08)]'
        : 'bg-stone-900/95 border-t border-stone-800/90 text-stone-100 shadow-2xl'
    }`}>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadStart={() => {
          setAudioError(null);
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onLoadedMetadata={() => {
          if (!audioRef.current) return;
          audioRef.current.playbackRate = playbackSpeed;
          setDuration(audioRef.current.duration || 0);
          if (pendingSeekRef.current !== null) {
            audioRef.current.currentTime = pendingSeekRef.current;
            setCurrentTime(pendingSeekRef.current);
            pendingSeekRef.current = null;
          }
        }}
        onPlay={() => {
          setIsBuffering(false);
          setAudioError(null);
          if (audioRef.current) audioRef.current.playbackRate = playbackSpeed;
        }}
        onPlaying={() => {
          setIsBuffering(false);
          setAudioError(null);
        }}
        onPause={() => {
          setIsBuffering(false);
        }}
        onError={() => {
          setIsBuffering(false);
          if (isPlaying) {
            setAudioError(
              isArabic
                ? `تعذر تشغيل الصوت للقارئ (${selectedReciter.arabicName}).`
                : `Audio stream unavailable for ${selectedReciter.name}.`
            );
            if (onPlaybackError) onPlaybackError();
          }
        }}
        preload={isPlaying ? 'auto' : 'none'}
      />

      {/* Audio Error Recovery Strip */}
      {audioError && (
        <div className={`w-full px-3 sm:px-6 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
          isLight
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : isSepia
            ? 'bg-rose-950/15 border-rose-700/30 text-rose-900'
            : 'bg-rose-950/60 border-rose-500/30 text-rose-200'
        }`}>
          <span className="truncate font-medium">{audioError}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setAudioError(null);
                if (audioRef.current) {
                  audioRef.current.src = audioUrl;
                  audioRef.current.load();
                }
                if (!isPlaying) onTogglePlay();
              }}
              className="px-2 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
            >
              {isArabic ? 'إعادة المحاولة' : 'Retry'}
            </button>
            {selectedReciter.id !== 'ar.alafasy' && (
              <button
                onClick={() => {
                  const fallbackReciter = RECITERS.find(r => r.id === 'ar.alafasy');
                  if (fallbackReciter) {
                    setAudioError(null);
                    onSelectReciter(fallbackReciter);
                    if (!isPlaying) onTogglePlay();
                  }
                }}
                className="px-2 py-0.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
              >
                {isArabic ? 'استخدام العفاسي' : 'Use Alafasy'}
              </button>
            )}
            <button
              onClick={() => setAudioError(null)}
              className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss audio error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Active Range Repeat HUD Banner */}
      {rangeRepeatEnabled && (
        <div className={`w-full px-3 sm:px-6 py-1.5 border-b flex items-center justify-between gap-2 text-xs transition-colors ${
          isLight
            ? 'bg-amber-500/10 border-amber-200 text-amber-900'
            : isSepia
            ? 'bg-[#eedfc9] border-[#cfc1b0] text-[#5c3e1e]'
            : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
        }`}>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap font-medium">
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
              <Repeat className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              <span>{isArabic ? 'تكرار النطاق نشط:' : 'Range Loop Active:'}</span>
            </div>
            
            <span className="px-2 py-0.5 rounded-md font-mono font-bold text-[11px] bg-amber-500/20 text-amber-800 dark:text-amber-300">
              {isArabic ? `الآيات ${rangeStartAyah} ↔ ${rangeEndAyah}` : `Ayahs ${rangeStartAyah} ↔ ${rangeEndAyah}`}
            </span>

            <span className="text-[11px] opacity-80">
              • {isArabic ? `الدورة:` : `Cycle:`} <strong className="font-bold">{currentCycleCount}{rangeLoopCountLimit > 0 ? `/${rangeLoopCountLimit}` : ' (∞)'}</strong>
            </span>

            <span className="text-[11px] opacity-80 hidden md:inline">
              • {isArabic ? `الآية الحالية:` : `Playing:`} <strong className="font-bold">{currentAyahNumber}</strong>
            </span>

            {rangePerAyahRepeat > 1 && (
              <span className="text-[11px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
                {isArabic ? `تكرار الآية: ${currentAyahRepeatCount}/${rangePerAyahRepeat}` : `Verse Recite: ${currentAyahRepeatCount}/${rangePerAyahRepeat}`}
              </span>
            )}

            {isWaitingDelay && (
              <span className="text-[11px] px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold animate-pulse">
                ⏳ {isArabic ? `وقفة تدبر (${rangeDelaySec}ث)` : `Pause (${rangeDelaySec}s)`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsRangeMenuOpen(true)}
              className="px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-all hover:opacity-80 cursor-pointer"
            >
              {isArabic ? 'تعديل النطاق' : 'Edit Range'}
            </button>

            <button
              onClick={handleStopRangeRepeat}
              className="px-2.5 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shadow-xs transition-all cursor-pointer"
            >
              {isArabic ? 'إلغاء' : 'Exit'}
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1480px] mx-auto px-3 sm:px-5 xl:px-8 py-2 sm:py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-3 xl:gap-5">

          {/* Left: Surah & Reciter Info */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 md:min-w-[120px] lg:min-w-[170px] md:max-w-[200px] lg:max-w-[260px] xl:max-w-none xl:flex-initial">
            <div className="relative" ref={reciterMenuRef}>
              <button
                onClick={() => setIsReciterMenuOpen(!isReciterMenuOpen)}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isLight
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    : isSepia
                    ? 'bg-[#f4eae0] border-[#dfd0bc] text-[#14532d] hover:bg-[#eadbc8]'
                    : 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400 hover:text-emerald-300'
                }`}
                title={isArabic ? 'تغيير القارئ' : 'Change Reciter'}
                aria-label={isArabic ? 'تغيير القارئ' : 'Change Reciter'}
              >
                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Reciter selection dropdown */}
              {isReciterMenuOpen && (
                <div className={`fixed inset-x-3 bottom-[126px] sm:bottom-[132px] md:inset-x-auto md:bottom-full md:mb-3 md:start-0 md:absolute md:w-[min(24rem,calc(100vw-2rem))] max-h-[calc(100dvh-9.5rem)] md:max-h-[min(32rem,calc(100dvh-10.5rem))] lg:max-h-[min(32rem,calc(100dvh-7.5rem))] rounded-2xl shadow-2xl p-3 z-50 space-y-2.5 flex flex-col border ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-800'
                    : isSepia
                    ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-900 border-stone-800 text-stone-100'
                }`} dir={isArabic ? 'rtl' : 'ltr'}>
                  <div className="flex items-center justify-between gap-2 px-1 shrink-0">
                    <div className={`text-[11px] font-bold uppercase tracking-wider truncate ${
                      isLight ? 'text-slate-500' : isSepia ? 'text-[#8c7a68]' : 'text-stone-400'
                    }`}>
                      {isArabic ? 'اختر القارئ أو الترجمة الصوتية' : 'Select Qari or Audio Translation'}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        {RECITERS.length} {isArabic ? 'قارئ' : 'reciters'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsReciterMenuOpen(false)}
                        aria-label={isArabic ? 'إغلاق قائمة القراء' : 'Close reciter list'}
                        className={`p-1 rounded-lg transition-colors cursor-pointer ${
                          isLight ? 'hover:bg-slate-100 text-slate-500' : isSepia ? 'hover:bg-[#f1e7d8] text-[#634f43]' : 'hover:bg-stone-800 text-stone-400'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="relative shrink-0">
                    <Search className={`absolute start-2.5 top-2.5 w-3.5 h-3.5 ${
                      isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-500'
                    }`} />
                    <input
                      type="text"
                      value={reciterSearchQuery}
                      onChange={(e) => setReciterSearchQuery(e.target.value)}
                      placeholder={isArabic ? 'ابحث باسم القارئ أو الرواية أو اللغة...' : 'Search by name, narration, or language...'}
                      className={`w-full text-xs rounded-xl py-1.5 ps-8 pe-7 border transition-colors outline-none focus:ring-1 focus:ring-emerald-500 ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                          : isSepia
                          ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] placeholder:text-[#8c7a68]'
                          : 'bg-stone-950 border-stone-800 text-stone-100 placeholder:text-stone-500'
                      }`}
                    />
                    {reciterSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setReciterSearchQuery('')}
                        aria-label={isArabic ? 'مسح البحث' : 'Clear search'}
                        className="absolute end-2 top-2 text-stone-400 hover:text-stone-200 p-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Category Filter Chips */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] no-scrollbar shrink-0">
                    {[
                      { id: 'all', label: isArabic ? 'الكل' : 'All' },
                      { id: 'arabic', label: isArabic ? 'القراء' : 'Reciters' },
                      { id: 'translation', label: isArabic ? 'ترجمات صوتية' : 'Translations' },
                      { id: 'qiraat', label: isArabic ? 'روايات وقراءات' : 'Qira\'at & Warsh' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setReciterCategory(tab.id as any)}
                        className={`px-2.5 py-1 rounded-lg shrink-0 text-[11px] font-medium transition-all cursor-pointer ${
                          reciterCategory === tab.id
                            ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                            : isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319]'
                            : 'bg-stone-800 hover:bg-stone-750 text-stone-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Reciters List */}
                  <div className="overflow-y-auto flex-1 min-h-0 max-h-60 sm:max-h-72 space-y-1 pe-1">
                    {RECITERS
                      .filter((r) => {
                        // Category filter
                        if (reciterCategory === 'translation') {
                          if (r.type !== 'islamic_network' && !r.style?.includes('Translation') && r.language === 'Arabic') return false;
                        } else if (reciterCategory === 'arabic') {
                          if (r.type === 'islamic_network' || r.style?.includes('Translation') || r.language !== 'Arabic') return false;
                        } else if (reciterCategory === 'qiraat') {
                          if (!r.style?.includes('Warsh') && !r.style?.includes('Al-Duri') && !r.style?.includes('Tajweed') && !r.style?.includes('Sudanese')) return false;
                        }

                        // Search query
                        if (!reciterSearchQuery.trim()) return true;
                        const query = reciterSearchQuery.toLowerCase();
                        return (
                          r.name.toLowerCase().includes(query) ||
                          r.arabicName.toLowerCase().includes(query) ||
                          (r.language && r.language.toLowerCase().includes(query)) ||
                          (r.style && r.style.toLowerCase().includes(query)) ||
                          (r.country && r.country.toLowerCase().includes(query))
                        );
                      })
                      .map((r) => {
                        const isSelected = r.id === selectedReciter.id;
                        return (
                          <button
                            key={r.id}
                            onClick={() => {
                              onSelectReciter(r);
                              setIsReciterMenuOpen(false);
                            }}
                            className={`w-full text-start px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                                : isLight
                                ? 'text-slate-700 hover:bg-slate-100'
                                : isSepia
                                ? 'text-[#2d2319] hover:bg-[#eae0d0]'
                                : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold truncate">{isArabic ? r.arabicName : r.name}</span>
                                {r.style && (
                                  <span className={`text-[9px] px-1.5 py-0.2 rounded-md ${
                                    isSelected 
                                      ? 'bg-emerald-700 text-emerald-100' 
                                      : isLight
                                      ? 'bg-slate-200 text-slate-700'
                                      : isSepia
                                      ? 'bg-[#ded0bf] text-[#2d2319]'
                                      : 'bg-stone-800 text-stone-300'
                                  }`}>
                                    {r.style}
                                  </span>
                                )}
                              </div>
                              <div className={`text-[10px] font-arabic truncate mt-0.5 ${
                                isSelected 
                                  ? 'text-emerald-100' 
                                  : isLight 
                                  ? 'text-emerald-700' 
                                  : isSepia 
                                  ? 'text-[#8c5929]' 
                                  : 'text-emerald-400'
                              }`}>
                                {isArabic ? r.name : r.arabicName}
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 shrink-0 text-white" />}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs sm:text-sm truncate font-arabic">
                  {isArabic ? currentSurah.name : currentSurah.englishName}
                </span>
                <span className={`text-xs font-arabic shrink-0 ${
                  isLight ? 'text-emerald-700' : isSepia ? 'text-[#9e6f21]' : 'text-emerald-400'
                }`}>
                  {isArabic ? currentSurah.englishName : currentSurah.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <p className={`text-[10px] sm:text-[11px] truncate ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                }`}>
                  {isArabic ? `الآية ${currentAyahNumber} من ${totalAyahsInSurah} • ${selectedReciter.arabicName}` : `Ayah ${currentAyahNumber}/${totalAyahsInSurah} • ${selectedReciter.name}`}
                </p>
              </div>
            </div>

            {/* Live Audio Equalizer Waveform Animation */}
            <div 
              className={`hidden xl:flex items-end gap-[3px] h-6 px-2.5 py-1 rounded-xl border transition-all ${
                isPlaying 
                  ? isSepia
                    ? 'bg-[#e7efe6] border-[#14532d]/30'
                    : 'bg-emerald-500/10 border-emerald-500/30' 
                  : isLight 
                  ? 'bg-slate-100/60 border-slate-200 opacity-60'
                  : isSepia
                  ? 'bg-[#fbf7ee] border-[#dfd0bc] opacity-75'
                  : 'bg-stone-900/60 border-stone-800 opacity-60'
              }`}
              title={isPlaying ? (isArabic ? 'تلاوة صوتية جارية' : 'Recitation Active') : (isArabic ? 'التلاوة متوقفة' : 'Playback Paused')}
            >
              {[
                { delay: '0s', dur: '0.8s' },
                { delay: '0.2s', dur: '1.1s' },
                { delay: '0.4s', dur: '0.9s' },
                { delay: '0.1s', dur: '1.3s' },
                { delay: '0.35s', dur: '1.0s' },
                { delay: '0.5s', dur: '0.75s' },
                { delay: '0.25s', dur: '1.2s' },
                { delay: '0.45s', dur: '0.95s' }
              ].map((bar, i) => (
                <span
                  key={i}
                  className={`soundwave-bar ${
                    isPlaying
                      ? isSepia
                        ? 'active bg-gradient-to-t from-[#14532d] via-[#15803d] to-[#9e6f21]'
                        : 'active bg-gradient-to-t from-emerald-600 via-teal-500 to-amber-300'
                      : isLight
                      ? 'bg-slate-300'
                      : isSepia
                      ? 'bg-[#cfb895]'
                      : 'bg-stone-600'
                  }`}
                  style={{
                    height: isPlaying ? undefined : '5px',
                    animationDelay: bar.delay,
                    animationDuration: bar.dur,
                    opacity: isMuted ? 0.2 : Math.max(0.4, volume)
                  }}
                />
              ))}
            </div>
          </div>

          {/* Center: Playback Controls */}
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1 lg:gap-2">
              {/* Single Verse Loop */}
              <button
                onClick={onToggleLoop}
                className={`p-1.5 sm:p-2 rounded-lg text-xs transition-colors hidden md:inline-flex cursor-pointer ${
                  isLooping
                    ? isLight
                      ? 'bg-amber-100 text-amber-800 border border-amber-300 font-bold'
                      : isSepia
                      ? 'bg-[#f1e7d8] text-[#9e6f21] border border-[#cfb895] font-bold'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold'
                    : isLight
                    ? 'text-slate-400 hover:text-slate-700'
                    : isSepia
                    ? 'text-[#634f43] hover:text-[#2b1f17]'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title={isLooping ? (isArabic ? 'تكرار الآية الحالية (مفعل)' : 'Looping Current Verse') : (isArabic ? 'تكرار آية واحدة' : 'Loop Single Verse')}
                aria-label={isLooping ? (isArabic ? 'تكرار الآية الحالية' : 'Looping Current Verse') : (isArabic ? 'تكرار آية واحدة' : 'Loop Single Verse')}
              >
                <Repeat1 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              {/* Custom Range Repeat Button & Popover */}
              <div className="relative" ref={rangeMenuRef}>
                <button
                  onClick={() => setIsRangeMenuOpen(!isRangeMenuOpen)}
                  className={`hidden md:flex px-2 xl:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                    rangeRepeatEnabled
                      ? 'bg-[#9e6f21] text-white font-bold border-[#9e6f21] shadow-sm'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      : isSepia
                      ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] text-[#2b1f17] border-[#cfb895]'
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
                  }`}
                  title={isArabic ? 'تكرار نطاق آيات مخصص للحفظ والاستذكار' : 'Custom Ayah Range Repeat'}
                  aria-label={isArabic ? 'تكرار نطاق آيات مخصص' : 'Custom Ayah Range Repeat'}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">
                    {rangeRepeatEnabled 
                      ? `${rangeStartAyah}-${rangeEndAyah} (${currentCycleCount}${rangeLoopCountLimit > 0 ? '/' + rangeLoopCountLimit : 'x'})` 
                      : (isArabic ? 'نطاق تكرار' : 'Range')}
                  </span>
                </button>

                {/* Range Repeat Setup Popover */}
                {isRangeMenuOpen && (
                  <div className={`fixed inset-x-3 bottom-32 md:inset-x-auto md:bottom-12 md:left-1/2 md:-translate-x-1/2 md:absolute md:w-96 rounded-2xl shadow-2xl p-4 z-50 space-y-3.5 border animate-in fade-in zoom-in-95 duration-150 max-h-[70dvh] overflow-y-auto ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-800 shadow-slate-400/20'
                      : isSepia
                      ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-amber-950/20'
                      : 'bg-stone-900 border-stone-750 text-stone-100 shadow-stone-950/60'
                  }`} dir={isArabic ? 'rtl' : 'ltr'}>
                    
                    {/* Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-inherit">
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-amber-600 dark:text-amber-400">
                          <Repeat className="w-4 h-4" />
                          <span>{isArabic ? 'أداة تكرار النطاق للحفظ' : 'Repeat Range (Hifz Tool)'}</span>
                        </div>
                        <p className={`text-[10px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                          {isArabic 
                            ? `${currentSurah.name} • ${totalAyahsInSurah} آية` 
                            : `${currentSurah.englishName} • ${totalAyahsInSurah} Verses`}
                        </p>
                      </div>
                      <button
                        onClick={() => setIsRangeMenuOpen(false)}
                        className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                        title="Close"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* From & To Ayah Inputs with Steppers & Current Ayah Fast Setter */}
                    <div className="grid grid-cols-2 gap-2.5">
                      
                      {/* From Verse */}
                      <div className={`p-2.5 rounded-xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eedfc9]/50 border-[#dfd3c3]' : 'bg-stone-800/60 border-stone-750'
                      }`}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className={`text-[11px] font-bold ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6b4724]' : 'text-stone-300'}`}>
                            {isArabic ? 'من الآية:' : 'From Verse:'}
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeStartAyah(currentAyahNumber);
                              if (rangeEndAyah < currentAyahNumber) {
                                setRangeEndAyah(currentAyahNumber);
                              }
                            }}
                            className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                          >
                            {isArabic ? `الحالية (${currentAyahNumber})` : `Current (${currentAyahNumber})`}
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeStartAyah((prev) => Math.max(1, prev - 1));
                            }}
                            disabled={rangeStartAyah <= 1}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs disabled:opacity-30 cursor-pointer ${
                              isLight ? 'bg-white hover:bg-slate-100 border-slate-300' : 'bg-stone-700 hover:bg-stone-650 border-stone-600'
                            }`}
                          >
                            -
                          </button>
                          
                          <input
                            type="number"
                            min={1}
                            max={rangeEndAyah}
                            value={rangeStartAyah}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 1;
                              setRangeStartAyah(Math.max(1, Math.min(val, totalAyahsInSurah)));
                            }}
                            className={`flex-1 min-w-0 px-2 py-1 rounded-lg border text-center font-mono font-bold text-sm ${
                              isLight
                                ? 'bg-white border-slate-300 text-slate-900'
                                : isSepia
                                ? 'bg-[#fbf7ee] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-900 border-stone-700 text-stone-100'
                            }`}
                          />

                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeStartAyah((prev) => {
                                const next = Math.min(prev + 1, rangeEndAyah);
                                return next;
                              });
                            }}
                            disabled={rangeStartAyah >= rangeEndAyah}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs disabled:opacity-30 cursor-pointer ${
                              isLight ? 'bg-white hover:bg-slate-100 border-slate-300' : 'bg-stone-700 hover:bg-stone-650 border-stone-600'
                            }`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* To Verse */}
                      <div className={`p-2.5 rounded-xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eedfc9]/50 border-[#dfd3c3]' : 'bg-stone-800/60 border-stone-750'
                      }`}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className={`text-[11px] font-bold ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6b4724]' : 'text-stone-300'}`}>
                            {isArabic ? 'إلى الآية:' : 'To Verse:'}
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeEndAyah(currentAyahNumber);
                              if (rangeStartAyah > currentAyahNumber) {
                                setRangeStartAyah(currentAyahNumber);
                              }
                            }}
                            className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                          >
                            {isArabic ? `الحالية (${currentAyahNumber})` : `Current (${currentAyahNumber})`}
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeEndAyah((prev) => Math.max(rangeStartAyah, prev - 1));
                            }}
                            disabled={rangeEndAyah <= rangeStartAyah}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs disabled:opacity-30 cursor-pointer ${
                              isLight ? 'bg-white hover:bg-slate-100 border-slate-300' : 'bg-stone-700 hover:bg-stone-650 border-stone-600'
                            }`}
                          >
                            -
                          </button>

                          <input
                            type="number"
                            min={rangeStartAyah}
                            max={totalAyahsInSurah}
                            value={rangeEndAyah}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || totalAyahsInSurah;
                              setRangeEndAyah(Math.max(rangeStartAyah, Math.min(val, totalAyahsInSurah)));
                            }}
                            className={`flex-1 min-w-0 px-2 py-1 rounded-lg border text-center font-mono font-bold text-sm ${
                              isLight
                                ? 'bg-white border-slate-300 text-slate-900'
                                : isSepia
                                ? 'bg-[#fbf7ee] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-900 border-stone-700 text-stone-100'
                            }`}
                          />

                          <button
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeEndAyah((prev) => Math.min(prev + 1, totalAyahsInSurah));
                            }}
                            disabled={rangeEndAyah >= totalAyahsInSurah}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs disabled:opacity-30 cursor-pointer ${
                              isLight ? 'bg-white hover:bg-slate-100 border-slate-300' : 'bg-stone-700 hover:bg-stone-650 border-stone-600'
                            }`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                    </div>

                    {/* Range Summary Badge */}
                    <div className={`p-2 rounded-xl text-center text-xs font-semibold border ${
                      isLight 
                        ? 'bg-amber-50 border-amber-200 text-amber-900' 
                        : isSepia 
                        ? 'bg-[#eedfc9] border-[#cfc1b0] text-[#5c3e1e]' 
                        : 'bg-amber-950/30 border-amber-500/25 text-amber-300'
                    }`}>
                      <span>
                        {isArabic 
                          ? `تم اختيار ${rangeEndAyah - rangeStartAyah + 1} آيات (من ${rangeStartAyah} إلى ${rangeEndAyah})` 
                          : `Selected ${rangeEndAyah - rangeStartAyah + 1} Ayahs (Verses ${rangeStartAyah} to ${rangeEndAyah})`}
                      </span>
                    </div>

                    {/* Quick Range Presets */}
                    <div className="space-y-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider block ${isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-400'}`}>
                        {isArabic ? 'اختصارات النطاق السريعة:' : 'Quick Presets:'}
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 text-[11px]">
                        {[
                          { label: '1 - 5', start: 1, end: Math.min(5, totalAyahsInSurah) },
                          { label: '1 - 10', start: 1, end: Math.min(10, totalAyahsInSurah) },
                          { 
                            label: isArabic ? 'الحالي+3' : 'Next 3', 
                            start: currentAyahNumber, 
                            end: Math.min(totalAyahsInSurah, currentAyahNumber + 2) 
                          },
                          { 
                            label: isArabic ? 'الحالي+5' : 'Next 5', 
                            start: currentAyahNumber, 
                            end: Math.min(totalAyahsInSurah, currentAyahNumber + 4) 
                          },
                          { 
                            label: isArabic ? 'الحالي+10' : 'Next 10', 
                            start: currentAyahNumber, 
                            end: Math.min(totalAyahsInSurah, currentAyahNumber + 9) 
                          },
                          { label: isArabic ? 'السورة' : 'Full Surah', start: 1, end: totalAyahsInSurah }
                        ].map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeStartAyah(preset.start);
                              setRangeEndAyah(preset.end);
                            }}
                            className={`py-1 px-1 rounded-lg border text-center font-medium cursor-pointer transition-colors text-[10px] truncate ${
                              rangeStartAyah === preset.start && rangeEndAyah === preset.end
                                ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                                : isLight
                                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                : isSepia
                                ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Loop Repetition Count Multiplier (Overall Cycles) */}
                    <div className="space-y-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider block ${isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-400'}`}>
                        {isArabic ? 'عدد مرات تكرار النطاق بالكامل:' : 'Range Loop Multiplier:'}
                      </span>
                      <div className="grid grid-cols-6 gap-1 text-xs">
                        {[
                          { val: 0, label: '∞ Loop' },
                          { val: 3, label: '3x' },
                          { val: 5, label: '5x' },
                          { val: 7, label: '7x' },
                          { val: 10, label: '10x' },
                          { val: 20, label: '20x' },
                        ].map((m) => (
                          <button
                            key={m.val}
                            type="button"
                            onClick={() => {
                              triggerHapticFeedback('selection');
                              setRangeLoopCountLimit(m.val);
                            }}
                            className={`py-1 rounded-lg font-mono font-bold text-[11px] border transition-all cursor-pointer ${
                              rangeLoopCountLimit === m.val
                                ? 'bg-amber-600 text-white border-amber-500 shadow-xs'
                                : isLight
                                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                : isSepia
                                ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Advanced Memorization Options: Per-Ayah Tikrar & Interval Pause */}
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-inherit">
                      
                      {/* Per-Ayah Tikrar (Repeat each verse X times before advancing) */}
                      <div>
                        <span className={`text-[10px] font-bold block mb-1 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                          {isArabic ? 'تكرار كل آية منفردة:' : 'Repeat Each Ayah:'}
                        </span>
                        <div className="grid grid-cols-4 gap-1 text-[10px]">
                          {[
                            { val: 1, label: '1x' },
                            { val: 2, label: '2x' },
                            { val: 3, label: '3x' },
                            { val: 5, label: '5x' }
                          ].map((t) => (
                            <button
                              key={t.val}
                              type="button"
                              onClick={() => {
                                triggerHapticFeedback('selection');
                                setRangePerAyahRepeat(t.val);
                              }}
                              className={`py-1 rounded-md font-mono font-bold border transition-colors cursor-pointer ${
                                rangePerAyahRepeat === t.val
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isLight
                                  ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                  : isSepia
                                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                  : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Interval Delay (Pause between verses for user recall) */}
                      <div>
                        <span className={`text-[10px] font-bold block mb-1 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                          {isArabic ? 'وقفة تدبر بعد كل آية:' : 'Pause After Verse:'}
                        </span>
                        <div className="grid grid-cols-4 gap-1 text-[10px]">
                          {[
                            { val: 0, label: '0s' },
                            { val: 1, label: '1s' },
                            { val: 2, label: '2s' },
                            { val: 3, label: '3s' }
                          ].map((d) => (
                            <button
                              key={d.val}
                              type="button"
                              onClick={() => {
                                triggerHapticFeedback('selection');
                                setRangeDelaySec(d.val);
                              }}
                              className={`py-1 rounded-md font-mono font-bold border transition-colors cursor-pointer ${
                                rangeDelaySec === d.val
                                  ? 'bg-sky-600 text-white border-sky-500'
                                  : isLight
                                  ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                                  : isSepia
                                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                  : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                              }`}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Actions: Start Loop / Stop */}
                    <div className="pt-2 flex items-center gap-2 border-t border-inherit">
                      {rangeRepeatEnabled ? (
                        <div className="w-full flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              handleStartRangeRepeat(
                                rangeStartAyah, 
                                rangeEndAyah, 
                                rangeLoopCountLimit,
                                rangePerAyahRepeat,
                                rangeDelaySec
                              );
                            }}
                            className="flex-1 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                          >
                            {isArabic ? 'تحديث النطاق' : 'Update Range'}
                          </button>
                          
                          <button
                            type="button"
                            onClick={handleStopRangeRepeat}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                          >
                            {isArabic ? 'إيقاف' : 'Stop Loop'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartRangeRepeat(
                            rangeStartAyah, 
                            rangeEndAyah, 
                            rangeLoopCountLimit,
                            rangePerAyahRepeat,
                            rangeDelaySec
                          )}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-xs shadow-md transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>
                            {isArabic 
                              ? `بدء تكرار النطاق (${rangeStartAyah} إلى ${rangeEndAyah})` 
                              : `Start Range Loop (${rangeStartAyah} to ${rangeEndAyah})`}
                          </span>
                        </button>
                      )}
                    </div>

                  </div>
                )}
              </div>

              <button
                onClick={onPrevAyah}
                disabled={currentAyahNumber <= 1}
                className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center disabled:opacity-30 rounded-lg transition-colors cursor-pointer ${
                  isLight 
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' 
                    : isSepia
                    ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e7d8]'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
                title={isArabic ? 'الآية السابقة' : 'Previous Ayah'}
                aria-label={isArabic ? 'الآية السابقة' : 'Previous Ayah'}
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={onTogglePlay}
                className={`w-10 h-10 rounded-full text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 ${
                  isSepia
                    ? 'bg-[#14532d] hover:bg-[#15803d] shadow-md shadow-[#14532d]/25'
                    : isLight
                    ? 'bg-[#14532d] hover:bg-[#15803d] shadow-md shadow-emerald-900/25'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-900/30'
                }`}
                title={isPlaying ? (isArabic ? 'إيقاف مؤقت' : 'Pause') : (isArabic ? 'تشغيل التلاوة' : 'Play')}
                aria-label={isPlaying ? (isArabic ? 'إيقاف مؤقت' : 'Pause') : (isArabic ? 'تشغيل التلاوة' : 'Play')}
              >
                {isPlaying ? (
                  isBuffering ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Pause className="w-5 h-5" />
                  )
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>

              <button
                onClick={onNextAyah}
                disabled={currentAyahNumber >= totalAyahsInSurah}
                className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center disabled:opacity-30 rounded-lg transition-colors cursor-pointer ${
                  isLight 
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' 
                    : isSepia
                    ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e7d8]'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
                title={isArabic ? 'الآية التالية' : 'Next Ayah'}
                aria-label={isArabic ? 'الآية التالية' : 'Next Ayah'}
              >
                <SkipForward className="w-4 h-4" />
              </button>

              {/* Speed Control with Dropdown & Direct Presets (0.5x, 1x, 1.5x, 2x) */}
              <div className="relative" ref={speedMenuRef}>
                <button
                  onClick={() => setIsSpeedMenuOpen(!isSpeedMenuOpen)}
                  className={`hidden md:flex px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                    playbackSpeed !== 1.0
                      ? 'bg-[#14532d] text-white border-[#14532d] shadow-sm'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      : isSepia
                      ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] text-[#2b1f17] border-[#cfb895]'
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
                  }`}
                  title={isArabic ? 'سرعة التلاوة' : 'Playback Speed Control'}
                >
                  <Gauge className="w-3 h-3" />
                  <span>{playbackSpeed === 1 ? '1x' : `${playbackSpeed}x`}</span>
                </button>

                {/* Speed Selection Popover */}
                {isSpeedMenuOpen && (
                  <div className={`fixed inset-x-3 bottom-32 md:inset-x-auto md:bottom-12 md:left-1/2 md:-translate-x-1/2 md:absolute md:w-64 rounded-2xl shadow-2xl p-2.5 z-50 space-y-1.5 border animate-in fade-in zoom-in-95 duration-150 max-h-[70dvh] overflow-y-auto ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-800 shadow-slate-400/20'
                      : isSepia
                      ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-amber-950/20'
                      : 'bg-stone-900 border-stone-750 text-stone-100 shadow-stone-950/60'
                  }`} dir={isArabic ? 'rtl' : 'ltr'}>
                    <div className="flex items-center justify-between px-1.5 pb-1 border-b border-inherit">
                      <div className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-xs font-bold">
                          {isArabic ? 'سرعة التلاوة' : 'Playback Speed'}
                        </span>
                      </div>
                      {playbackSpeed !== 1.0 && (
                        <button
                          onClick={() => changePlaybackSpeed(1.0)}
                          className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
                        >
                          {isArabic ? 'إعادة ضبط' : 'Reset (1x)'}
                        </button>
                      )}
                    </div>

                    {/* Quick 4-pill shortcut selector for 0.5x, 1x, 1.5x, 2x */}
                    <div className="grid grid-cols-4 gap-1 pt-1">
                      {[0.5, 1.0, 1.5, 2.0].map((s) => (
                        <button
                          key={s}
                          onClick={() => changePlaybackSpeed(s)}
                          className={`py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                            playbackSpeed === s
                              ? 'bg-emerald-600 text-white shadow-sm scale-105'
                              : isLight
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              : isSepia
                              ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319]'
                              : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>

                    {/* Detailed list with descriptions */}
                    <div className="space-y-0.5 pt-1">
                      {SPEED_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => changePlaybackSpeed(opt.value)}
                          className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer text-left ${
                            playbackSpeed === opt.value
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold'
                              : isLight
                              ? 'hover:bg-slate-100 text-slate-700'
                              : isSepia
                              ? 'hover:bg-[#eae0d0] text-[#2d2319]'
                              : 'hover:bg-stone-800 text-stone-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold w-10 text-center px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/5 text-[11px]">
                              {opt.label}
                            </span>
                            <span className="text-[11px] opacity-85">
                              {isArabic ? opt.arDesc : opt.desc}
                            </span>
                          </div>
                          {playbackSpeed === opt.value && (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sleep Timer Control & Menu */}
              <div className="relative" ref={sleepTimerMenuRef}>
                <button
                  onClick={() => setIsSleepTimerMenuOpen(!isSleepTimerMenuOpen)}
                  className={`hidden md:flex px-2 xl:px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                    sleepTimerRemainingSec !== null || stopAtEndOfSurah
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      : isSepia
                      ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] text-[#2b1f17] border-[#cfb895]'
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
                  }`}
                  title={isArabic ? 'مؤقت النوم' : 'Sleep Timer'}
                  aria-label={isArabic ? 'مؤقت النوم' : 'Sleep Timer'}
                >
                  <Moon className="w-3 h-3" />
                  <span className="hidden xl:inline">
                    {sleepTimerRemainingSec !== null ? (
                      `${Math.floor(sleepTimerRemainingSec / 60)}:${(sleepTimerRemainingSec % 60).toString().padStart(2, '0')}`
                    ) : stopAtEndOfSurah ? (
                      (isArabic ? 'نهاية السورة' : 'End Surah')
                    ) : (
                      <span>{isArabic ? 'مؤقت' : 'Sleep'}</span>
                    )}
                  </span>
                </button>

                {/* Sleep Timer Popover */}
                {isSleepTimerMenuOpen && (
                  <div className={`fixed inset-x-3 bottom-32 md:inset-x-auto md:bottom-12 md:left-1/2 md:-translate-x-1/2 md:absolute md:w-72 rounded-2xl shadow-2xl p-3.5 z-50 space-y-2.5 border animate-in fade-in zoom-in-95 duration-150 max-h-[70dvh] overflow-y-auto ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-800 shadow-slate-400/20'
                      : isSepia
                      ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-amber-950/20'
                      : 'bg-stone-900 border-stone-750 text-stone-100 shadow-stone-950/60'
                  }`} dir={isArabic ? 'rtl' : 'ltr'}>
                    <div className="flex items-center justify-between pb-1.5 border-b border-inherit">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        <Moon className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'مؤقت النوم للتلاوة' : 'Sleep Timer'}</span>
                      </div>
                      {(sleepTimerRemainingSec !== null || stopAtEndOfSurah) && (
                        <button
                          onClick={() => handleSetSleepTimer(null)}
                          className="text-[10px] text-rose-500 hover:underline font-bold cursor-pointer"
                        >
                          {isArabic ? 'إلغاء المؤقت' : 'Turn Off'}
                        </button>
                      )}
                    </div>

                    <p className={`text-[11px] leading-tight ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                      {isArabic 
                        ? 'إيقاف تشغيل التلاوة تلقائياً بعد مرور وقت محدد للاستماع الهادئ قبل النوم.' 
                        : 'Automatically pauses playback after a set duration for peaceful listening.'}
                    </p>

                    {/* Quick Preset Options */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {[15, 30, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          onClick={() => handleSetSleepTimer(mins)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                            sleepTimerMinutes === mins
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                              : isLight
                              ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                              : isSepia
                              ? 'bg-[#f1e7d8] hover:bg-[#e7d8c2] border-[#cfb895] text-[#2b1f17]'
                              : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                          }`}
                        >
                          {mins} {isArabic ? 'د' : 'min'}
                        </button>
                      ))}

                      <button
                        onClick={handleToggleStopAtEndOfSurah}
                        className={`col-span-2 py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center flex items-center justify-center gap-1 ${
                          stopAtEndOfSurah
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                            : isLight
                            ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            : isSepia
                            ? 'bg-[#f1e7d8] hover:bg-[#e7d8c2] border-[#cfb895] text-[#2b1f17]'
                            : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{isArabic ? 'نهاية السورة' : 'End of Surah'}</span>
                      </button>
                    </div>

                    {/* Active Timer Indicator */}
                    {sleepTimerRemainingSec !== null && (
                      <div className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
                        isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-indigo-950/40 border-indigo-800 text-indigo-200'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="font-semibold">{isArabic ? 'الوقت المتبقي:' : 'Remaining:'}</span>
                        </div>
                        <span className="font-mono font-bold tabular-nums">
                          {Math.floor(sleepTimerRemainingSec / 60)}:{(sleepTimerRemainingSec % 60).toString().padStart(2, '0')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Audio Bookmarks Control & Popover (Save timestamps and jump to playback points) */}
              <div className="relative" ref={bookmarkMenuRef}>
                <button
                  onClick={() => setIsBookmarkMenuOpen(!isBookmarkMenuOpen)}
                  className={`hidden md:flex px-2 xl:px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 ${
                    currentAyahAudioBookmarks.length > 0
                      ? 'bg-[#9e6f21] text-white border-[#9e6f21] shadow-sm'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      : isSepia
                      ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] text-[#2b1f17] border-[#cfb895]'
                      : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
                  }`}
                  title={isArabic ? 'فواصل التلاوة الصوتية وحفظ التوقيت' : 'Audio Bookmarks (Save Timestamp Point)'}
                  aria-label={isArabic ? 'فواصل التلاوة الصوتية' : 'Audio Bookmarks'}
                >
                  <Pin className={`w-3 h-3 ${currentAyahAudioBookmarks.length > 0 ? 'text-white' : isSepia ? 'text-[#9e6f21]' : 'text-amber-500'}`} />
                  <span className="hidden xl:inline">{isArabic ? 'فاصل' : 'Bookmark'}</span>
                  {currentAyahAudioBookmarks.length > 0 && (
                    <span className="px-1 py-0.2 bg-white text-[#9e6f21] font-bold rounded-full text-[9px] tabular-nums">
                      {currentAyahAudioBookmarks.length}
                    </span>
                  )}
                </button>

                {/* Audio Bookmarks Popover */}
                {isBookmarkMenuOpen && (
                  <div 
                    className={`fixed inset-x-3 bottom-32 md:inset-x-auto md:bottom-12 md:left-1/2 md:-translate-x-1/2 md:absolute md:w-96 rounded-2xl shadow-2xl p-3.5 z-50 space-y-3 border animate-in fade-in zoom-in-95 duration-150 max-h-[70dvh] flex flex-col overflow-y-auto ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-800 shadow-slate-400/20'
                        : isSepia
                        ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-amber-950/20'
                        : 'bg-stone-900 border-stone-750 text-stone-100 shadow-stone-950/60'
                    }`} 
                    dir={isArabic ? 'rtl' : 'ltr'}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-inherit">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <BookmarkCheck className="w-4 h-4 text-amber-500" />
                        <span>{isArabic ? 'فواصل التلاوة الصوتية' : 'Audio Bookmarks'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-mono font-bold">
                          {audioBookmarks.length} {isArabic ? 'محفوظ' : 'saved'}
                        </span>
                        <button
                          onClick={() => setIsBookmarkMenuOpen(false)}
                          className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-stone-400 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Toast Notification */}
                    {bookmarkToast && (
                      <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-medium text-center animate-in fade-in slide-in-from-top-1">
                        {bookmarkToast}
                      </div>
                    )}

                    {/* Quick Bookmark Creation Card */}
                    <div className={`p-3 rounded-xl border space-y-2 ${
                      isLight ? 'bg-amber-50/50 border-amber-200/80' : isSepia ? 'bg-[#f4ece1] border-[#cfc1b0]' : 'bg-stone-950/70 border-stone-800'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {currentSurah.englishName} ({currentSurah.number}:{currentAyahNumber})
                        </div>
                        <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </div>
                      </div>

                      <button
                        onClick={handleSaveCurrentAudioBookmark}
                        className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-900/20 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                      >
                        <BookmarkPlus className="w-4 h-4" />
                        <span>
                          {isArabic 
                            ? `حفظ التوقيت الحالي (${formatTime(currentTime)}) كفاصل`
                            : `Save Timestamp (${formatTime(currentTime)}) as Bookmark`}
                        </span>
                      </button>

                      {/* Optional Note & Tag Expansion */}
                      <div>
                        <button
                          onClick={() => setShowAddDetails(!showAddDetails)}
                          className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 font-medium cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{showAddDetails ? (isArabic ? 'إخفاء الملاحظة' : 'Hide Note') : (isArabic ? 'إضافة ملاحظة أو تصنيف' : 'Add Note or Tag (Optional)')}</span>
                        </button>

                        {showAddDetails && (
                          <div className="mt-2 space-y-1.5 animate-in fade-in">
                            <input
                              type="text"
                              placeholder={isArabic ? 'عنوان الفاصل (مثال: وقفة تدبر، مراجعة الحفظ)...' : 'Bookmark title (e.g. Tadabbur pause, Hifz check)...'}
                              value={newBookmarkTitle}
                              onChange={(e) => setNewBookmarkTitle(e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-1 focus:ring-amber-500 ${
                                isLight ? 'bg-white border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                              }`}
                            />
                            <textarea
                              rows={2}
                              placeholder={isArabic ? 'أضف ملاحظة شخصية على هذا المقطع الصوتي...' : 'Add personal note or observation at this timestamp...'}
                              value={newBookmarkNote}
                              onChange={(e) => setNewBookmarkNote(e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-1 focus:ring-amber-500 resize-none ${
                                isLight ? 'bg-white border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                              }`}
                            />
                            <div className="flex items-center gap-1">
                              {['general', 'memorization', 'tadabbur', 'tajweed'].map((tag) => (
                                <button
                                  key={tag}
                                  onClick={() => setNewBookmarkTag(tag)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-all cursor-pointer ${
                                    newBookmarkTag === tag
                                      ? 'bg-amber-600 text-white'
                                      : isLight
                                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                      : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                                  }`}
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex items-center gap-1 border-b border-inherit pb-1.5 text-xs font-semibold">
                      <button
                        onClick={() => setBookmarkFilter('current')}
                        className={`flex-1 py-1 px-2 rounded-lg text-center transition-all cursor-pointer ${
                          bookmarkFilter === 'current'
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold'
                            : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                        }`}
                      >
                        {isArabic ? 'الآية الحالية' : 'Current Verse'} ({currentAyahAudioBookmarks.length})
                      </button>
                      <button
                        onClick={() => setBookmarkFilter('all')}
                        className={`flex-1 py-1 px-2 rounded-lg text-center transition-all cursor-pointer ${
                          bookmarkFilter === 'all'
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold'
                            : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                        }`}
                      >
                        {isArabic ? 'جميع الفواصل' : 'All Bookmarks'} ({audioBookmarks.length})
                      </button>
                    </div>

                    {/* Bookmarks List */}
                    <div className="overflow-y-auto space-y-2 pr-1 flex-1 max-h-56 min-h-[6rem]">
                      {(bookmarkFilter === 'current' ? currentAyahAudioBookmarks : audioBookmarks).length === 0 ? (
                        <div className="text-center py-6 px-3 text-stone-400 space-y-1">
                          <Pin className="w-6 h-6 mx-auto text-stone-400/50" />
                          <p className="text-xs font-medium">
                            {isArabic ? 'لا توجد فواصل صوتية محفوظة بعد.' : 'No audio bookmarks saved yet.'}
                          </p>
                          <p className="text-[10px] text-stone-400/80">
                            {isArabic 
                              ? 'انقر على "حفظ التوقيت الحالي" لحفظ أي موضع في التلاوة والرجوع إليه بدقة.'
                              : 'Tap "Save Timestamp" during recitation to bookmark any point and jump back later.'}
                          </p>
                        </div>
                      ) : (
                        (bookmarkFilter === 'current' ? currentAyahAudioBookmarks : audioBookmarks).map((bm) => (
                          <div
                            key={bm.id}
                            className={`p-2.5 rounded-xl border transition-all space-y-1.5 ${
                              bm.surahNumber === currentSurah.number && bm.ayahNumber === currentAyahNumber
                                ? isLight
                                  ? 'bg-amber-50/70 border-amber-300'
                                  : isSepia
                                  ? 'bg-[#f4ece1] border-amber-700/40'
                                  : 'bg-stone-950 border-amber-500/40'
                                : isLight
                                ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                                : isSepia
                                ? 'bg-[#eae0d0] border-[#cfc1b0]'
                                : 'bg-stone-950/60 border-stone-800 hover:border-stone-700'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-mono font-bold">
                                    {bm.surahNumber}:{bm.ayahNumber} {bm.surahName}
                                  </span>
                                  {bm.tag && (
                                    <span className="text-[9px] px-1 py-0.2 rounded bg-black/5 dark:bg-white/5 text-stone-500 uppercase tracking-wider">
                                      {bm.tag}
                                    </span>
                                  )}
                                </div>
                                
                                {editingBookmarkId === bm.id ? (
                                  <div className="space-y-1 pt-1">
                                    <input
                                      type="text"
                                      value={editTitle}
                                      onChange={(e) => setEditTitle(e.target.value)}
                                      className={`w-full px-2 py-1 rounded text-xs border ${
                                        isLight ? 'bg-white border-slate-300' : 'bg-stone-900 border-stone-700'
                                      }`}
                                    />
                                    <input
                                      type="text"
                                      placeholder="Note..."
                                      value={editNote}
                                      onChange={(e) => setEditNote(e.target.value)}
                                      className={`w-full px-2 py-1 rounded text-xs border ${
                                        isLight ? 'bg-white border-slate-300' : 'bg-stone-900 border-stone-700'
                                      }`}
                                    />
                                    <div className="flex items-center gap-1 pt-0.5">
                                      <button
                                        onClick={() => handleSaveEditBookmark(bm.id)}
                                        className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingBookmarkId(null)}
                                        className="px-2 py-0.5 rounded bg-stone-700 text-white text-[10px]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <h5 className="text-xs font-semibold leading-snug">
                                      {bm.title || `Bookmark at ${bm.formattedTime}`}
                                    </h5>
                                    {bm.note && (
                                      <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-tight">
                                        {bm.note}
                                      </p>
                                    )}
                                    <div className="text-[10px] text-stone-400">
                                      {bm.reciterName} • {new Date(bm.createdAt).toLocaleDateString()}
                                    </div>
                                  </>
                                )}
                              </div>

                              {/* Jump & Actions */}
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => handleJumpToAudioBookmark(bm)}
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                  title={isArabic ? 'الاستماع من هذا الفاصل' : 'Jump to this timestamp and play'}
                                >
                                  <Play className="w-3 h-3 fill-white ml-0.5" />
                                  <span className="font-mono">{bm.formattedTime}</span>
                                </button>
                                
                                <button
                                  onClick={() => handleStartEditBookmark(bm)}
                                  className="p-1 rounded-lg hover:bg-stone-500/10 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                                  title="Edit Note"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAudioBookmark(bm.id)}
                                  className="p-1 rounded-lg hover:bg-rose-500/10 text-stone-400 hover:text-rose-500 cursor-pointer"
                                  title="Delete Bookmark"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={`text-[10px] font-mono hidden sm:block tabular-nums ${
              isLight ? 'text-slate-400' : isSepia ? 'text-[#634f43]' : 'text-stone-500'
            }`}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>

          {/* Right: Quick Tadabbur, Offline Download, Volume & Mobile Audio Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Audio Tools Trigger + Sheet */}
            <div className="relative md:hidden" ref={mobileToolsRef}>
              <button
                onClick={() => setIsMobileToolsOpen((prev) => !prev)}
                className={`p-2 min-w-[36px] min-h-[36px] rounded-xl border flex items-center justify-center relative transition-colors cursor-pointer ${
                  isMobileToolsOpen || rangeRepeatEnabled || playbackSpeed !== 1 || sleepTimerRemainingSec !== null || isLooping
                    ? 'bg-[#14532d] text-white border-[#14532d] shadow-sm'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] border-[#cfb895] text-[#2b1f17]'
                    : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-300'
                }`}
                title={isArabic ? 'أدوات الصوت المتقدمة' : 'Audio Tools'}
                aria-label={isArabic ? 'أدوات الصوت المتقدمة' : 'Audio Tools'}
                aria-expanded={isMobileToolsOpen}
              >
                <Sliders className="w-4 h-4" />
                {(rangeRepeatEnabled || playbackSpeed !== 1 || sleepTimerRemainingSec !== null || isLooping) && !isMobileToolsOpen && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#9e6f21] border border-white dark:border-stone-900" />
                )}
              </button>

              {isMobileToolsOpen && (
                <div
                  className={`fixed inset-x-3 bottom-32 z-50 rounded-2xl border shadow-2xl p-3.5 space-y-3 animate-in fade-in zoom-in-95 duration-150 ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900'
                      : isSepia
                      ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
                      : 'bg-stone-900 border-stone-750 text-stone-100'
                  }`}
                  dir={isArabic ? 'rtl' : 'ltr'}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-inherit">
                    <span className="text-xs font-bold">
                      {isArabic ? 'أدوات التحكم بالتلاوة' : 'Recitation Tools'}
                    </span>
                    <span className="text-[11px] font-mono opacity-70 tabular-nums">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => {
                        onToggleLoop();
                      }}
                      className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                        isLooping
                          ? 'bg-[#9e6f21] text-white border-[#9e6f21]'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      <Repeat1 className="w-4 h-4 shrink-0" />
                      <span>{isArabic ? 'تكرار الآية' : 'Loop Ayah'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMobileToolsOpen(false);
                        setIsRangeMenuOpen(true);
                      }}
                      className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                        rangeRepeatEnabled
                          ? 'bg-[#9e6f21] text-white border-[#9e6f21]'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      <ListOrdered className="w-4 h-4 shrink-0" />
                      <span>{isArabic ? 'نطاق الحفظ' : 'Range Loop'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMobileToolsOpen(false);
                        setIsSpeedMenuOpen(true);
                      }}
                      className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                        playbackSpeed !== 1
                          ? 'bg-[#14532d] text-white border-[#14532d]'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      <Gauge className="w-4 h-4 shrink-0" />
                      <span>{isArabic ? `السرعة (${playbackSpeed}x)` : `Speed (${playbackSpeed}x)`}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMobileToolsOpen(false);
                        setIsSleepTimerMenuOpen(true);
                      }}
                      className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                        sleepTimerRemainingSec !== null || stopAtEndOfSurah
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      <Moon className="w-4 h-4 shrink-0" />
                      <span>{isArabic ? 'مؤقت النوم' : 'Sleep Timer'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMobileToolsOpen(false);
                        setIsBookmarkMenuOpen(true);
                      }}
                      className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                        currentAyahAudioBookmarks.length > 0
                          ? 'bg-[#9e6f21] text-white border-[#9e6f21]'
                          : isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      <Pin className="w-4 h-4 shrink-0" />
                      <span>{isArabic ? 'فواصل الصوت' : 'Bookmarks'}</span>
                    </button>

                    {onOpenDownloadModal && (
                      <button
                        onClick={() => {
                          setIsMobileToolsOpen(false);
                          onOpenDownloadModal();
                        }}
                        className={`p-2.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer ${
                          isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isSepia ? 'bg-[#f1e7d8] border-[#cfb895]' : 'bg-stone-800 border-stone-700'
                        }`}
                      >
                        <Download className="w-4 h-4 shrink-0 text-[#14532d] dark:text-emerald-400" />
                        <span>{isArabic ? 'تحميل السورة' : 'Offline Audio'}</span>
                      </button>
                    )}

                    {onTriggerTadabbur && (
                      <button
                        onClick={() => {
                          setIsMobileToolsOpen(false);
                          onTriggerTadabbur();
                        }}
                        className="col-span-2 p-2.5 rounded-xl bg-[#14532d] hover:bg-[#15803d] text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#dfc187]" />
                        <span>{isArabic ? 'AI التدبر للآية الحالية' : 'AI Tadabbur on Current Verse'}</span>
                      </button>
                    )}
                  </div>

                  {/* Mobile Volume Slider */}
                  <div className="flex items-center gap-2 pt-2 border-t border-inherit">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      aria-label={isMuted ? (isArabic ? 'إلغاء كتم الصوت' : 'Unmute') : (isArabic ? 'كتم الصوت' : 'Mute')}
                      className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      aria-label={isArabic ? 'مستوى الصوت' : 'Volume'}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        setVolume(parseFloat(e.target.value));
                        setIsMuted(false);
                      }}
                      className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer accent-[#14532d] bg-slate-200 dark:bg-stone-700"
                    />
                  </div>
                </div>
              )}
            </div>

            {onOpenDownloadModal && (
              <button
                onClick={onOpenDownloadModal}
                className={`hidden md:flex p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isLight
                    ? 'bg-slate-100 hover:bg-emerald-50 border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800'
                    : isSepia
                    ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] border-[#cfb895] text-[#634f43] hover:text-[#2b1f17]'
                    : 'bg-stone-800 hover:bg-emerald-950/60 border-stone-700 hover:border-emerald-500/40 text-stone-300 hover:text-emerald-300'
                }`}
                title={isArabic ? 'تحميل السورة للاستماع بدون إنترنت' : 'Download Surah for Offline Audio Playback'}
                aria-label={isArabic ? 'تحميل السورة للاستماع بدون إنترنت' : 'Download Surah for Offline Audio Playback'}
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{isArabic ? 'تحميل السورة' : 'Offline'}</span>
              </button>
            )}

            {onTriggerTadabbur && (
              <button
                onClick={onTriggerTadabbur}
                className={`hidden md:flex items-center gap-1 sm:gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isLight
                    ? 'bg-[#14532d] hover:bg-[#15803d] border-[#14532d] text-white'
                    : isSepia
                    ? 'bg-[#14532d] hover:bg-[#15803d] border-[#14532d] text-white shadow-xs'
                    : 'bg-emerald-950/70 hover:bg-emerald-900 border-emerald-500/30 text-emerald-300'
                }`}
                title={isArabic ? 'AI التدبر للآية الحالية' : 'AI Tadabbur on Current Verse'}
              >
                <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300' : 'text-[#dfc187]'}`} />
                <span className="hidden sm:inline">{isArabic ? 'AI التدبر' : 'AI Tadabbur'}</span>
              </button>
            )}

            {/* Volume Control */}
            <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                aria-label={isMuted ? (isArabic ? 'إلغاء كتم الصوت' : 'Unmute') : (isArabic ? 'كتم الصوت' : 'Mute')}
                className={`p-1.5 transition-colors cursor-pointer ${
                  isLight ? 'text-slate-500 hover:text-slate-800' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17]' : 'text-stone-400 hover:text-white'
                }`}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                aria-label={isArabic ? 'مستوى الصوت' : 'Volume'}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className={`w-12 lg:w-16 h-1 rounded-lg appearance-none cursor-pointer ${
                  isSepia ? 'accent-[#14532d] bg-[#dfd0bc]' : isLight ? 'accent-[#14532d] bg-slate-200' : 'accent-emerald-600 bg-stone-700'
                }`}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
