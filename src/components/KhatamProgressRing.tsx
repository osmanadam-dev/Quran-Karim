import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  BookOpen, 
  Target, 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  ChevronRight, 
  TrendingUp, 
  Clock, 
  Flame, 
  ArrowRight,
  Info,
  Layers,
  Award
} from 'lucide-react';
import { useKhatam } from '../context/KhatamContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { JUZ_LIST, TOTAL_QURAN_AYAHS, TOTAL_QURAN_JUZ } from '../data/khatamData';
import { JuzMetadataItem } from '../types';

interface KhatamProgressRingProps {
  onNavigateToKhatamPlanner?: () => void;
  onJumpToAyah?: (surahNumber: number, ayahNumber: number) => void;
  className?: string;
  compact?: boolean;
}

export const KhatamProgressRing: React.FC<KhatamProgressRingProps> = ({
  onNavigateToKhatamPlanner,
  onJumpToAyah,
  className = '',
  compact = false
}) => {
  const {
    activePlan,
    progressPercent,
    completedAyahs,
    totalAyahs,
    completedJuzCount,
    daysRemaining,
    daysElapsed,
    targetDailyVerses,
    targetDailyPages,
    paceStatus,
    paceDifferenceDays,
    todayMilestone,
    toggleJuzCompleted,
    markTodayCompleted
  } = useKhatam();

  const { isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedJuz, setSelectedJuz] = useState<JuzMetadataItem | null>(null);
  const [hoveredJuz, setHoveredJuz] = useState<JuzMetadataItem | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [activeCenterMode, setActiveCenterMode] = useState<'percent' | 'juz' | 'pace'>('percent');

  const completedJuzSet = useMemo(() => {
    return new Set(activePlan?.completedJuzList || []);
  }, [activePlan?.completedJuzList]);

  // Current active in-progress Juz
  const currentJuzNumber = useMemo(() => {
    for (let i = 1; i <= 30; i++) {
      if (!completedJuzSet.has(i)) return i;
    }
    return 30;
  }, [completedJuzSet]);

  // Render interactive D3 visualization
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const size = compact ? 220 : 280;
    const margin = 12;
    const width = size;
    const height = size;
    const radius = Math.min(width, height) / 2 - margin;

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Colors according to theme
    const trackColor = isLight ? '#e2e8f0' : isSepia ? '#dfd3c3' : '#292524';
    const completedColor = '#10b981'; // Emerald 500
    const activeColor = '#f59e0b'; // Amber 500
    const upcomingColor = isLight ? '#cbd5e1' : isSepia ? '#cfc1b0' : '#3d3835';

    // -------------------------------------------------------------
    // 1. OUTER MAIN PROGRESS RING ARC (Total Khatam % Arc)
    // -------------------------------------------------------------
    const outerRingRadius = radius;
    const outerRingInner = radius - 7;

    // Background track arc
    const backgroundArc = d3.arc<any>()
      .innerRadius(outerRingInner)
      .outerRadius(outerRingRadius)
      .startAngle(0)
      .endAngle(2 * Math.PI)
      .cornerRadius(4);

    g.append('path')
      .attr('d', backgroundArc as any)
      .attr('fill', trackColor)
      .attr('opacity', 0.6);

    // Gradient for outer progress arc
    const defs = svg.append('defs');
    const linearGradient = defs.append('linearGradient')
      .attr('id', 'khatam-progress-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');

    linearGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981'); // Emerald

    linearGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#06b6d4'); // Cyan / Teal

    // Animated progress foreground arc
    const progressAngle = Math.min(2 * Math.PI, (progressPercent / 100) * 2 * Math.PI);

    const progressArc = d3.arc<any>()
      .innerRadius(outerRingInner)
      .outerRadius(outerRingRadius)
      .startAngle(0)
      .cornerRadius(4);

    const progressPath = g.append('path')
      .datum({ endAngle: 0 })
      .attr('fill', 'url(#khatam-progress-gradient)')
      .attr('d', progressArc as any);

    progressPath.transition()
      .duration(900)
      .ease(d3.easeCubicOut)
      .attrTween('d', (d: any) => {
        const interpolate = d3.interpolate(d.endAngle, progressAngle);
        return (t: number) => {
          d.endAngle = interpolate(t);
          return progressArc(d) || '';
        };
      });

    // -------------------------------------------------------------
    // 2. CONCENTRIC 30 JUZ SEGMENTS (Interactive wedges)
    // -------------------------------------------------------------
    const juzRingOuter = outerRingInner - 5;
    const juzRingInner = juzRingOuter - (compact ? 24 : 32);
    const numJuz = 30;
    const padAngle = 0.035; // Gap between Juz segments

    // Create 30 data items
    const juzData = JUZ_LIST.map((item) => ({
      ...item,
      isCompleted: completedJuzSet.has(item.juzNumber),
      isCurrent: item.juzNumber === currentJuzNumber
    }));

    const pie = d3.pie<typeof juzData[0]>()
      .value(1)
      .sort(null)
      .padAngle(padAngle)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    const arcGenerator = d3.arc<d3.PieArcDatum<typeof juzData[0]>>()
      .innerRadius(juzRingInner)
      .outerRadius(juzRingOuter)
      .cornerRadius(3);

    const hoverArcGenerator = d3.arc<d3.PieArcDatum<typeof juzData[0]>>()
      .innerRadius(juzRingInner - 2)
      .outerRadius(juzRingOuter + 4)
      .cornerRadius(4);

    const segmentsGroup = g.append('g').attr('class', 'juz-segments');

    const segments = segmentsGroup
      .selectAll('path')
      .data(pie(juzData))
      .enter()
      .append('path')
      .attr('d', arcGenerator as any)
      .attr('fill', (d) => {
        if (d.data.isCompleted) return completedColor;
        if (d.data.isCurrent) return activeColor;
        return upcomingColor;
      })
      .attr('stroke', isLight ? '#ffffff' : isSepia ? '#fbf7ee' : '#1c1917')
      .attr('stroke-width', 1.5)
      .attr('cursor', 'pointer')
      .attr('opacity', 0.9)
      .style('transition', 'transform 0.15s ease, opacity 0.15s ease');

    // D3 Interactive Events for Juz Segments
    segments
      .on('mouseenter', function (event, d) {
        d3.select(this)
          .transition()
          .duration(120)
          .attr('d', hoverArcGenerator as any)
          .attr('opacity', 1)
          .attr('stroke-width', 2.5);

        setHoveredJuz(d.data);
        const [x, y] = d3.pointer(event, svg.node());
        setTooltipPos({ x, y });
      })
      .on('mousemove', function (event) {
        const [x, y] = d3.pointer(event, svg.node());
        setTooltipPos({ x, y });
      })
      .on('mouseleave', function () {
        d3.select(this)
          .transition()
          .duration(120)
          .attr('d', arcGenerator as any)
          .attr('opacity', 0.9)
          .attr('stroke-width', 1.5);

        setHoveredJuz(null);
        setTooltipPos(null);
      })
      .on('click', function (event, d) {
        event.stopPropagation();
        setSelectedJuz(prev => (prev?.juzNumber === d.data.juzNumber ? null : d.data));
      });

    // -------------------------------------------------------------
    // 3. INNER SUBTLE DECORATIVE RING
    // -------------------------------------------------------------
    const innerDecoRadius = juzRingInner - 4;
    g.append('circle')
      .attr('r', innerDecoRadius)
      .attr('fill', 'none')
      .attr('stroke', trackColor)
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3 3')
      .attr('opacity', 0.5);

  }, [progressPercent, completedJuzSet, currentJuzNumber, isLight, isSepia, compact]);

  const activeJuz = selectedJuz || hoveredJuz;

  return (
    <div className={`p-4 sm:p-5 rounded-3xl border shadow-sm relative overflow-hidden transition-all ${
      isLight
        ? 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
        : isSepia
        ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-stone-200/40'
        : 'bg-stone-900/90 border-stone-800 text-stone-100 shadow-stone-950/40'
    } ${className}`}>

      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight">
                {isArabic ? 'خاتمة القرآن: حلقة الإنجاز التفاعلية' : 'Interactive Khatam Progress Ring'}
              </h3>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                paceStatus === 'ahead'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : paceStatus === 'behind'
                  ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800'
              }`}>
                <TrendingUp className="w-3 h-3" />
                <span>
                  {paceStatus === 'ahead' 
                    ? (isArabic ? `متقدم ${paceDifferenceDays} يوم` : `${paceDifferenceDays}d Ahead`)
                    : paceStatus === 'behind'
                    ? (isArabic ? `متأخر ${Math.abs(paceDifferenceDays)} يوم` : `${Math.abs(paceDifferenceDays)}d Behind`)
                    : (isArabic ? 'على المسار' : 'On Track')}
                </span>
              </span>
            </div>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
              {isArabic 
                ? 'تصور بصري لـ ٣٠ جزءاً ونسبة الإنجاز الكلية لمخططك' 
                : 'D3 30-Juz radial map & completion schedule'}
            </p>
          </div>
        </div>

        {onNavigateToKhatamPlanner && (
          <button
            onClick={onNavigateToKhatamPlanner}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                : isSepia
                ? 'bg-[#f4ece1] hover:bg-[#ebdcc8] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
            }`}
            title="Open Khatam Planner"
          >
            <span>{isArabic ? 'المخطط الكامل' : 'Full Planner'}</span>
            <ChevronRight className={`w-3.5 h-3.5 ${isArabic ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Main Visualizer Area: Ring on Left, Live Stats & Interactive Details on Right */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-5">
        
        {/* D3 SVG Container with Center Interactive Readout */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg 
            ref={svgRef} 
            width={compact ? 220 : 280} 
            height={compact ? 220 : 280} 
            className="overflow-visible select-none drop-shadow-xs"
          />

          {/* Center Interactive Hub */}
          <div 
            onClick={() => {
              setActiveCenterMode(prev => prev === 'percent' ? 'juz' : prev === 'juz' ? 'pace' : 'percent');
            }}
            className={`absolute flex flex-col items-center justify-center text-center cursor-pointer rounded-full transition-transform hover:scale-105 p-2 ${
              compact ? 'w-24 h-24' : 'w-32 h-32'
            }`}
            title="Click to toggle center metrics view"
          >
            {activeCenterMode === 'percent' && (
              <>
                <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
                  {progressPercent}%
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                }`}>
                  {isArabic ? 'تم إنجازه' : 'Completed'}
                </span>
                <span className="text-[10px] font-mono opacity-70">
                  {completedJuzCount}/30 {isArabic ? 'أجزاء' : 'Juz'}
                </span>
              </>
            )}

            {activeCenterMode === 'juz' && (
              <>
                <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-teal-600 dark:text-teal-400">
                  {completedAyahs.toLocaleString()}
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                }`}>
                  / {totalAyahs.toLocaleString()} {isArabic ? 'آية' : 'Ayahs'}
                </span>
                <span className="text-[10px] text-amber-500 font-semibold">
                  {isArabic ? 'انقر للتبديل' : 'Tap to switch'}
                </span>
              </>
            )}

            {activeCenterMode === 'pace' && (
              <>
                <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-500">
                  {daysRemaining}
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider ${
                  isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                }`}>
                  {isArabic ? 'يوم متبقي' : 'Days Left'}
                </span>
                <span className="text-[10px] opacity-70 font-mono">
                  {targetDailyPages} {isArabic ? 'صفحة/يوم' : 'pages/day'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Details Panel: Interactive Selected/Hovered Juz Card & Quick Actions */}
        <div className="flex-1 w-full space-y-3">
          
          {/* Active / Inspected Juz Info Card */}
          {activeJuz ? (
            <div className={`p-3.5 rounded-2xl border transition-all animate-fadeIn ${
              isLight
                ? 'bg-slate-50/90 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                : 'bg-stone-950/70 border-stone-800'
            }`}>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-lg text-xs font-bold font-mono flex items-center justify-center ${
                    completedJuzSet.has(activeJuz.juzNumber)
                      ? 'bg-emerald-500 text-white'
                      : activeJuz.juzNumber === currentJuzNumber
                      ? 'bg-amber-500 text-white'
                      : 'bg-stone-700 text-stone-200'
                  }`}>
                    {activeJuz.juzNumber}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold font-arabic leading-none">
                      الجزء {activeJuz.juzNumber} ({activeJuz.arabicName})
                    </h4>
                    <span className="text-[10px] opacity-75 font-sans">
                      {activeJuz.name}
                    </span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  completedJuzSet.has(activeJuz.juzNumber)
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : activeJuz.juzNumber === currentJuzNumber
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                }`}>
                  {completedJuzSet.has(activeJuz.juzNumber) 
                    ? (isArabic ? 'مكتمل ✓' : 'Completed ✓')
                    : activeJuz.juzNumber === currentJuzNumber
                    ? (isArabic ? 'جاري القراءة' : 'In Progress')
                    : (isArabic ? 'قادم' : 'Upcoming')}
                </span>
              </div>

              <div className="text-[11px] space-y-1 mb-2.5 opacity-85">
                <p>
                  <span className="font-semibold">{isArabic ? 'يبدأ من:' : 'Starts at:'}</span> {activeJuz.startSurahName} ({activeJuz.startSurahNumber}:{activeJuz.startAyahNumber})
                </p>
                <p>
                  <span className="font-semibold">{isArabic ? 'ينتهي عند:' : 'Ends at:'}</span> {activeJuz.endSurahName} ({activeJuz.endSurahNumber}:{activeJuz.endAyahNumber})
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-dashed border-stone-500/20">
                <button
                  onClick={() => toggleJuzCompleted(activeJuz.juzNumber)}
                  className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    completedJuzSet.has(activeJuz.juzNumber)
                      ? 'bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {completedJuzSet.has(activeJuz.juzNumber) 
                      ? (isArabic ? 'تحديد كغير مكتمل' : 'Mark Incomplete') 
                      : (isArabic ? 'تحديد كجزء مكتمل' : 'Mark Juz Done')}
                  </span>
                </button>

                {onJumpToAyah && (
                  <button
                    onClick={() => onJumpToAyah(activeJuz.startSurahNumber, activeJuz.startAyahNumber)}
                    className="py-1.5 px-3 rounded-xl border hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    title="Read this Juz in Quran Reader"
                  >
                    <span>{isArabic ? 'قراءة' : 'Read'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Default overview summary when no specific Juz is hovered */
            <div className={`p-3.5 rounded-2xl border transition-all ${
              isLight
                ? 'bg-slate-50/70 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1]/70 border-[#dfd3c3]'
                : 'bg-stone-950/50 border-stone-800'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{isArabic ? 'الورد اليومي المطلوب' : "Today's Target Pace"}</span>
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {targetDailyPages} {isArabic ? 'صفحة' : 'pages'} ({targetDailyVerses} {isArabic ? 'آية' : 'ayahs'})
                </span>
              </div>

              {todayMilestone && (
                <p className="text-[11px] opacity-80 mb-2.5">
                  {isArabic 
                    ? `اليوم رقم ${todayMilestone.dayNumber}: من ${todayMilestone.startSurahName} (${todayMilestone.startAyah}) إلى ${todayMilestone.endSurahName} (${todayMilestone.endAyah})`
                    : `Day ${todayMilestone.dayNumber}: from ${todayMilestone.startSurahName} (${todayMilestone.startAyah}) to ${todayMilestone.endSurahName} (${todayMilestone.endAyah})`}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={markTodayCompleted}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {todayMilestone?.isCompleted 
                      ? (isArabic ? 'تم إنجاز ورد اليوم ✓' : "Today's Portion Done ✓") 
                      : (isArabic ? 'إكمال ورد اليوم' : "Complete Today's Portion")}
                  </span>
                </button>

                {onNavigateToKhatamPlanner && (
                  <button
                    onClick={onNavigateToKhatamPlanner}
                    className="py-1.5 px-2.5 rounded-xl border hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isArabic ? 'تعديل الخطة' : 'Edit Plan'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quick Legend & Help */}
          <div className="flex items-center justify-between text-[10px] opacity-75 px-1 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{isArabic ? 'مكتمل' : 'Completed'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{isArabic ? 'الحالي' : 'Active Juz'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${isLight ? 'bg-slate-300' : 'bg-stone-700'}`} />
                <span>{isArabic ? 'متبقي' : 'Remaining'}</span>
              </span>
            </div>
            <span className="italic">
              {isArabic ? 'مرر الماوس أو انقر على أي جزء للتفاصيل' : 'Hover/Click any Juz sector'}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
