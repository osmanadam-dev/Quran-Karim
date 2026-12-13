import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';

interface AudioWaveformBarProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onSeek: (timeInSec: number) => void;
  surahNumber: number;
  ayahNumber: number;
  audioBookmarks?: Array<{ id: string; timestampSec: number; title?: string }>;
}

// Pseudo-random deterministic number generator seeded by surah & ayah
function getSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Generate normalized amplitudes (0.15 to 1.0) for the waveform
function generateWaveformData(barCount: number, surah: number, ayah: number): number[] {
  const seed = surah * 1000 + ayah * 37 + 1337;
  const rand = getSeededRandom(seed);
  const data: number[] = [];

  for (let i = 0; i < barCount; i++) {
    const progress = i / barCount;
    // Base shape: gentle bell curve with natural recitation rhythm modulation
    const envelope = Math.sin(progress * Math.PI);
    const harmonic1 = Math.sin(progress * Math.PI * 4 + 0.5) * 0.25;
    const harmonic2 = Math.cos(progress * Math.PI * 9 + 1.2) * 0.15;
    const noise = (rand() - 0.5) * 0.35;

    let amp = 0.3 + 0.45 * envelope + harmonic1 + harmonic2 + noise;
    amp = Math.max(0.18, Math.min(1.0, amp));
    data.push(amp);
  }

  return data;
}

function formatTime(timeInSec: number): string {
  if (isNaN(timeInSec) || timeInSec < 0) return '0:00';
  const minutes = Math.floor(timeInSec / 60);
  const seconds = Math.floor(timeInSec % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export const AudioWaveformBar: React.FC<AudioWaveformBarProps> = ({
  currentTime,
  duration,
  isPlaying,
  onSeek,
  surahNumber,
  ayahNumber,
  audioBookmarks = []
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isDark, isLight, isSepia } = useTheme();

  const [containerWidth, setContainerWidth] = useState<number>(600);
  const [containerHeight, setContainerHeight] = useState<number>(26);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const animFrameRef = useRef<number | null>(null);

  // ResizeObserver for canvas dimensions
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(Math.floor(entry.contentRect.width));
          setContainerHeight(Math.max(22, Math.floor(entry.contentRect.height)));
        }
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Compute number of bars based on container width
  const barWidth = 3;
  const barGap = 2;
  const totalBarSlot = barWidth + barGap;
  const barCount = Math.max(20, Math.floor(containerWidth / totalBarSlot));

  // Generate waveform amplitudes
  const [amplitudes, setAmplitudes] = useState<number[]>(() =>
    generateWaveformData(barCount, surahNumber, ayahNumber)
  );

  useEffect(() => {
    setAmplitudes(generateWaveformData(barCount, surahNumber, ayahNumber));
  }, [barCount, surahNumber, ayahNumber]);

  // Handle Seek from pointer coordinates
  const calculateSeekTime = useCallback(
    (clientX: number): number => {
      if (!containerRef.current) return 0;
      const rect = containerRef.current.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const ratio = rect.width > 0 ? clickX / rect.width : 0;
      const targetDuration = duration > 0 ? duration : 1;
      return ratio * targetDuration;
    },
    [duration]
  );

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const seekT = calculateSeekTime(clientX);
    onSeek(seekT);
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const rect = containerRef.current.getBoundingClientRect();
    const currentHoverX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const seekT = calculateSeekTime(clientX);

    setHoverX(currentHoverX);
    setHoverTime(seekT);

    if (isDragging) {
      onSeek(seekT);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    if (!isDragging) {
      setHoverTime(null);
      setHoverX(null);
    }
  };

  // Global mouse up for dragging
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) setIsDragging(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, [isDragging]);

  // Render Canvas
  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = containerWidth * dpr;
    canvas.height = containerHeight * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, containerWidth, containerHeight);

    const safeDuration = duration > 0 ? duration : 1;
    const progressRatio = Math.min(1, Math.max(0, currentTime / safeDuration));
    const currentBarIdx = Math.floor(progressRatio * barCount);

    const hoverRatio = hoverTime !== null ? Math.min(1, Math.max(0, hoverTime / safeDuration)) : null;
    const hoverBarIdx = hoverRatio !== null ? Math.floor(hoverRatio * barCount) : null;

    const centerY = containerHeight / 2;
    const maxBarHeight = containerHeight - 4;

    // Determine Theme Colors
    let activeGradientStart = '#059669';
    let activeGradientEnd = '#10b981';
    let unplayedColor = '#cbd5e1';
    let hoverPreviewColor = 'rgba(16, 185, 129, 0.4)';
    let cursorColor = '#047857';

    if (isDark) {
      activeGradientStart = '#10b981';
      activeGradientEnd = '#34d399';
      unplayedColor = 'rgba(255, 255, 255, 0.16)';
      hoverPreviewColor = 'rgba(52, 211, 153, 0.35)';
      cursorColor = '#6ee7b7';
    } else if (isSepia) {
      activeGradientStart = '#14532d';
      activeGradientEnd = '#15803d';
      unplayedColor = 'rgba(99, 79, 67, 0.22)';
      hoverPreviewColor = 'rgba(158, 111, 33, 0.35)';
      cursorColor = '#9e6f21';
    }

    const activeGradient = ctx.createLinearGradient(0, 0, 0, containerHeight);
    activeGradient.addColorStop(0, activeGradientStart);
    activeGradient.addColorStop(1, activeGradientEnd);

    // Draw individual bars
    for (let i = 0; i < barCount; i++) {
      const x = i * totalBarSlot;
      const amp = amplitudes[i] || 0.3;
      
      // Dynamic breathing subtle modulation when playing
      let dynamicAmp = amp;
      if (isPlaying && i <= currentBarIdx) {
        const timeOffset = Date.now() / 300 + i * 0.2;
        dynamicAmp = Math.max(0.15, Math.min(1.0, amp + Math.sin(timeOffset) * 0.08));
      }

      const h = Math.max(4, dynamicAmp * maxBarHeight);
      const y = centerY - h / 2;
      const radius = barWidth / 2;

      ctx.beginPath();
      // Rounded top and bottom bar
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + barWidth - radius, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
      ctx.lineTo(x + barWidth, y + h - radius);
      ctx.quadraticCurveTo(x + barWidth, y + h, x + barWidth - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();

      if (i <= currentBarIdx) {
        ctx.fillStyle = activeGradient;
      } else if (hoverBarIdx !== null && i > currentBarIdx && i <= hoverBarIdx) {
        ctx.fillStyle = hoverPreviewColor;
      } else {
        ctx.fillStyle = unplayedColor;
      }

      ctx.fill();
    }

    // Draw current playback head line & glow dot
    const playheadX = progressRatio * containerWidth;
    ctx.beginPath();
    ctx.strokeStyle = cursorColor;
    ctx.lineWidth = 1.5;
    ctx.moveTo(playheadX, 0);
    ctx.lineTo(playheadX, containerHeight);
    ctx.stroke();

    // Pulse dot at playhead center
    ctx.beginPath();
    ctx.arc(playheadX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = activeGradientEnd;
    ctx.fill();

    // Draw hover cursor line if hovered
    if (hoverX !== null && hoverTime !== null) {
      ctx.beginPath();
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.6)' : isSepia ? 'rgba(107, 71, 36, 0.6)' : 'rgba(15, 23, 42, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.moveTo(hoverX, 0);
      ctx.lineTo(hoverX, containerHeight);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Audio Bookmark markers if present for current ayah
    if (audioBookmarks.length > 0 && safeDuration > 0) {
      audioBookmarks.forEach((bm) => {
        const bmRatio = Math.min(1, Math.max(0, bm.timestampSec / safeDuration));
        const bmX = bmRatio * containerWidth;

        // Bookmark vertical pin line
        ctx.beginPath();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([1.5, 1.5]);
        ctx.moveTo(bmX, 0);
        ctx.lineTo(bmX, containerHeight);
        ctx.stroke();
        ctx.setLineDash([]);

        // Diamond pin flag at top
        ctx.beginPath();
        ctx.moveTo(bmX, 0);
        ctx.lineTo(bmX + 3.5, 4.5);
        ctx.lineTo(bmX, 9);
        ctx.lineTo(bmX - 3.5, 4.5);
        ctx.closePath();
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });
    }
  }, [
    containerWidth,
    containerHeight,
    currentTime,
    duration,
    hoverTime,
    hoverX,
    barCount,
    totalBarSlot,
    amplitudes,
    isPlaying,
    isDark,
    isLight,
    isSepia,
    audioBookmarks,
  ]);

  // Continuous animation frame loop when playing for smooth pulse, otherwise draw on state changes
  useEffect(() => {
    drawWaveform();

    if (isPlaying) {
      const loop = () => {
        drawWaveform();
        animFrameRef.current = requestAnimationFrame(loop);
      };
      animFrameRef.current = requestAnimationFrame(loop);
      return () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };
    }
  }, [drawWaveform, isPlaying]);

  return (
    <div
      ref={containerRef}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      className="relative w-full h-7 sm:h-8 flex items-center cursor-pointer select-none group"
      title="Click or drag to seek in recitation"
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${containerWidth}px`, height: `${containerHeight}px` }}
        className="w-full h-full block"
      />

      {/* Floating Hover Timestamp Tooltip */}
      {hoverTime !== null && hoverX !== null && (
        <div
          className={`absolute bottom-full mb-1.5 -translate-x-1/2 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold shadow-lg pointer-events-none whitespace-nowrap transition-all duration-75 border ${
            isLight
              ? 'bg-slate-900 text-white border-slate-700'
              : isSepia
              ? 'bg-[#3d2b1f] text-[#fbf7ee] border-[#6b4724]'
              : 'bg-emerald-950 text-emerald-200 border-emerald-500/40'
          }`}
          style={{
            left: `${Math.max(28, Math.min(containerWidth - 28, hoverX))}px`,
          }}
        >
          {formatTime(hoverTime)} / {formatTime(duration)}
        </div>
      )}
    </div>
  );
};
