import React, { useState } from 'react';
import { 
  Bookmark, 
  Trash2, 
  ArrowRight, 
  Edit3, 
  Save, 
  Download,
  Cloud,
  Check
} from 'lucide-react';
import { BookmarkItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useCloudSync } from '../context/CloudSyncContext';

interface BookmarksNotesDrawerProps {
  bookmarks: BookmarkItem[];
  onRemoveBookmark: (id: string) => void;
  onUpdateNote: (id: string, note: string, tag: string) => void;
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
}

export const BookmarksNotesDrawer: React.FC<BookmarksNotesDrawerProps> = ({
  bookmarks,
  onRemoveBookmark,
  onUpdateNote,
  onJumpToAyah
}) => {
  const { isLight, isSepia, isDark } = useTheme();
  const { isArabic } = useLanguage();
  const { isCloudSyncEnabled, syncStatus, manualSyncNow } = useCloudSync();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');
  const [tempTag, setTempTag] = useState('');
  const [activeFilterTag, setActiveFilterTag] = useState<string>('all');

  const allTags = Array.from(new Set(bookmarks.map((b) => b.tag || 'General'))).filter(Boolean);

  const filteredBookmarks = bookmarks.filter((b) => {
    if (activeFilterTag === 'all') return true;
    return (b.tag || 'General') === activeFilterTag;
  });

  const handleStartEdit = (b: BookmarkItem) => {
    setEditingId(b.id);
    setTempNote(b.note || '');
    setTempTag(b.tag || 'General');
  };

  const handleSaveEdit = (id: string) => {
    onUpdateNote(id, tempNote, tempTag);
    setEditingId(null);
  };

  const handleExport = () => {
    const text = bookmarks
      .map(
        (b) =>
          `[${b.surahName} ${b.surahNumber}:${b.ayahNumber}]\nArabic: ${b.arabicText}\nTranslation: "${b.translation}"\nNote: ${b.note || 'None'}\nTag: ${b.tag || 'General'}\nSaved: ${new Date(b.savedAt).toLocaleDateString()}\n--------------------\n`
      )
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Quran_Reflections_Bookmarks.txt';
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto px-0 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-8">
      
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 ${
        isLight ? 'border-slate-200' : isSepia ? 'border-[#cfb895]' : 'border-stone-800'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              isLight
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : isSepia
                ? 'bg-[#f1e7d8] text-[#9e6f21] border-[#cfb895]'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h1 className={`text-xl sm:text-2xl font-bold ${isArabic ? 'font-arabic text-[#14532d] dark:text-emerald-300' : ''}`}>
                {isArabic ? 'العلامات المرجعية وملاحظات التدبر' : 'Saved Verses & Notes'}
              </h1>
              <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                {isArabic ? 'دفتر تأملاتك الشخصية وآياتك المحفوظة في القرآن الكريم' : 'Your personal Quranic journal & Tadabbur collection'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isCloudSyncEnabled && (
            <button
              onClick={() => manualSyncNow()}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                syncStatus === 'syncing'
                  ? 'bg-emerald-500/20 text-emerald-600 border-emerald-400'
                  : isLight
                  ? 'bg-white hover:bg-emerald-50 border-slate-200 text-emerald-700'
                  : isSepia
                  ? 'bg-[#fbf7ee] hover:bg-[#e7efe6] border-[#cfb895] text-[#14532d]'
                  : 'bg-stone-900 hover:bg-emerald-950/40 border-stone-800 text-emerald-400'
              }`}
              title={isArabic ? 'المزامنة السحابية مفعلة' : 'Cloud Sync is active. Click to trigger sync now.'}
            >
              <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">{syncStatus === 'syncing' ? (isArabic ? 'جاري المزامنة...' : 'Syncing...') : (isArabic ? 'مزامنة سحابية' : 'Cloud Synced')}</span>
            </button>
          )}

          {bookmarks.length > 0 && (
            <button
              onClick={handleExport}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors border cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 shadow-sm'
                  : isSepia
                  ? 'bg-[#fbf7ee] hover:bg-[#f1e7d8] border-[#cfb895] text-[#2b1f17]'
                  : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{isArabic ? 'تصدير الملاحظات (.txt)' : 'Export Notes (.txt)'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter by Tags */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setActiveFilterTag('all')}
            className={`shrink-0 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
              activeFilterTag === 'all' 
                ? isDark ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-[#14532d] text-white border-[#14532d] shadow-sm'
                : isLight
                ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                : isSepia
                ? 'bg-[#fbf7ee] text-[#2b1f17] border-[#cfb895] hover:bg-[#f1e7d8]'
                : 'bg-stone-900 text-stone-400 border-stone-800 hover:text-white'
            }`}
          >
            {isArabic ? `الكل (${bookmarks.length})` : `All (${bookmarks.length})`}
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveFilterTag(tag)}
              className={`shrink-0 min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                activeFilterTag === tag 
                  ? isDark ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-[#14532d] text-white border-[#14532d] shadow-sm'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  : isSepia
                  ? 'bg-[#fbf7ee] text-[#2b1f17] border-[#cfb895] hover:bg-[#f1e7d8]'
                  : 'bg-stone-900 text-stone-400 border-stone-800 hover:text-white'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Bookmarks List */}
      {filteredBookmarks.length === 0 ? (
        <div className={`py-20 px-6 text-center space-y-3 rounded-[28px] border ${
          isLight
            ? 'bg-slate-50 border-slate-200 text-slate-600'
            : isSepia
            ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#634f43]'
            : 'bg-stone-900/40 border-stone-800 text-stone-300'
        }`}>
          <Bookmark className={`w-10 h-10 mx-auto ${isSepia ? 'text-[#9e6f21]/70' : 'opacity-40'}`} />
          <h3 className={`font-bold text-base ${isSepia ? 'text-[#2b1f17]' : ''}`}>
            {isArabic ? 'لا توجد آيات محفوظة بعد' : 'No Saved Verses Yet'}
          </h3>
          <p className="text-xs opacity-85 max-w-sm mx-auto leading-relaxed">
            {isArabic
              ? 'أثناء القراءة في المصحف الشريف، اضغط على أيقونة العلامة المرجعية بجانب أي آية لحفظها وتدوين خواطرك وتدبراتك.'
              : 'While reciting the Quran in the Reader tab, click the bookmark icon on any Ayah to save it with personal Tadabbur reflections.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookmarks.map((item) => (
            <div
              key={item.id}
              className={`p-4 sm:p-6 rounded-2xl border space-y-3.5 sm:space-y-4 shadow-sm transition-colors ${
                isLight
                  ? 'bg-white border-slate-200'
                  : isSepia
                  ? 'bg-[#fdfbf7] border-[#dfd0bc]'
                  : 'bg-stone-900/90 border-stone-800'
              }`}
            >
              <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs ${
                isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800/60'
              }`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-bold text-sm ${isSepia ? 'text-[#14532d]' : ''}`}>
                    {isArabic ? `سورة ${item.surahName} (${item.surahNumber}:${item.ayahNumber})` : `Surah ${item.surahName} (${item.surahNumber}:${item.ayahNumber})`}
                  </span>
                  {item.tag && (
                    <span className={`px-2 py-0.5 rounded-full font-medium text-[10px] ${
                      isLight
                        ? 'bg-emerald-100 text-[#14532d]'
                        : isSepia
                        ? 'bg-[#f1e7d8] text-[#9e6f21] border border-[#cfb895]'
                        : 'bg-stone-800 text-emerald-400'
                    }`}>
                      #{item.tag}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onJumpToAyah(item.surahNumber, item.ayahNumber)}
                    className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 min-h-[36px] rounded-xl transition-colors cursor-pointer ${
                      isLight
                        ? 'text-[#14532d] hover:bg-emerald-50'
                        : isSepia
                        ? 'text-[#14532d] bg-[#f1e7d8]/70 hover:bg-[#e7efe6]'
                        : 'text-emerald-400 hover:bg-stone-800'
                    }`}
                  >
                    <span>{isArabic ? 'فتح الآية' : 'Read'}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isArabic ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    onClick={() => onRemoveBookmark(item.id)}
                    className={`p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                      isLight ? 'text-slate-400 hover:text-red-600 hover:bg-red-50' : isSepia ? 'text-[#634f43] hover:text-red-700 hover:bg-red-50' : 'text-stone-500 hover:text-red-400 hover:bg-stone-800'
                    }`}
                    title={isArabic ? 'إزالة العلامة' : 'Remove bookmark'}
                    aria-label={isArabic ? 'إزالة العلامة' : 'Remove bookmark'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Arabic */}
              <p className={`font-quran text-2xl text-right leading-loose ${
                isLight ? 'text-[#14532d]' : isSepia ? 'text-[#2b1f17]' : 'text-amber-200'
              }`} dir="rtl">
                {item.arabicText}
              </p>

              {/* Translation */}
              <p className={`text-xs sm:text-sm italic ${
                isLight ? 'text-slate-700' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
              }`}>
                "{item.translation}"
              </p>

              {/* Personal Notes Box */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isLight
                  ? 'bg-slate-50 border-slate-200'
                  : isSepia
                  ? 'bg-[#fbf7ee] border-[#cfb895]'
                  : 'bg-stone-950 border-stone-800/80'
              }`}>
                {editingId === item.id ? (
                  <div className="space-y-3">
                    <div>
                      <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                        isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        Category Tag:
                      </label>
                      <input
                        type="text"
                        value={tempTag}
                        onChange={(e) => setTempTag(e.target.value)}
                        placeholder="e.g. Daily Dua, Gratitude, Memorization"
                        className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : isSepia
                            ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                            : 'bg-stone-900 border-stone-700 text-white'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                        isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        Personal Tadabbur / Reflection Note:
                      </label>
                      <textarea
                        value={tempNote}
                        onChange={(e) => setTempNote(e.target.value)}
                        rows={3}
                        placeholder="Write personal takeaways, thoughts, or when to recite this verse..."
                        className={`w-full p-3 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                          isLight
                            ? 'bg-white border-slate-300 text-slate-900'
                            : isSepia
                            ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                            : 'bg-stone-900 border-stone-700 text-white'
                        }`}
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className={`px-3 py-1.5 rounded-lg text-xs ${
                          isLight ? 'text-slate-600 hover:text-slate-900' : isSepia ? 'text-[#6e5e4e] hover:text-[#2d2319]' : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveEdit(item.id)}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs">
                      <span className={`font-bold block mb-0.5 ${
                        isLight ? 'text-amber-800' : isSepia ? 'text-[#6b4724]' : 'text-amber-300'
                      }`}>
                        Personal Reflection:
                      </span>
                      <p className={`leading-relaxed ${
                        isLight ? 'text-slate-800' : isSepia ? 'text-[#2d2319]' : 'text-stone-300'
                      }`}>
                        {item.note || (
                          <span className={`italic ${isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-500'}`}>
                            No notes added yet. Click edit to add your thoughts.
                          </span>
                        )}
                      </p>
                    </div>

                    <button
                      onClick={() => handleStartEdit(item)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isLight ? 'text-slate-400 hover:text-emerald-700 hover:bg-slate-200' : isSepia ? 'text-[#6e5e4e] hover:text-amber-800 hover:bg-[#eae0d0]' : 'text-stone-400 hover:text-emerald-400 hover:bg-stone-900'
                      }`}
                      title="Edit note & tag"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className={`text-[10px] ${isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-500'}`}>
                Saved on {new Date(item.savedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
