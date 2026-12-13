import { AiAskResponse } from '../types';

export interface SemanticSearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
  language: 'ar' | 'en';
  versesCount?: number;
  topSurah?: string;
  isPinned?: boolean;
  cachedResult?: AiAskResponse;
}

const STORAGE_KEY = 'ai_quran_semantic_search_history_v1';
const MAX_HISTORY_ITEMS = 30;

export function getSemanticSearchHistory(): SemanticSearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.sort((a, b) => {
        // Pinned items first, then most recent timestamp
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.timestamp - a.timestamp;
      });
    }
  } catch (err) {
    console.warn('Failed to load semantic search history:', err);
  }
  return [];
}

export function saveSemanticSearchQuery(
  query: string, 
  result?: AiAskResponse | null
): SemanticSearchHistoryItem[] {
  const trimmed = query.trim();
  if (!trimmed) return getSemanticSearchHistory();

  try {
    const current = getSemanticSearchHistory();
    const existingIndex = current.findIndex(
      item => item.query.trim().toLowerCase() === trimmed.toLowerCase()
    );

    const isArabic = /[\u0600-\u06FF]/.test(trimmed);
    const existingPinned = existingIndex !== -1 ? current[existingIndex].isPinned : false;

    const topAyah = result?.relevantAyahs?.[0];
    const topSurah = topAyah ? `${topAyah.surahName} (${topAyah.surahNumber}:${topAyah.ayahNumber})` : undefined;

    const newItem: SemanticSearchHistoryItem = {
      id: existingIndex !== -1 ? current[existingIndex].id : `search_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      query: trimmed,
      timestamp: Date.now(),
      language: isArabic ? 'ar' : 'en',
      versesCount: result?.relevantAyahs?.length || 0,
      topSurah,
      isPinned: existingPinned,
      cachedResult: result || undefined
    };

    // Remove old occurrence if present
    const filtered = current.filter(item => item.query.trim().toLowerCase() !== trimmed.toLowerCase());
    
    // Insert at front
    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to save semantic search query:', err);
    return getSemanticSearchHistory();
  }
}

export function togglePinSemanticSearchItem(id: string): SemanticSearchHistoryItem[] {
  try {
    const current = getSemanticSearchHistory();
    const updated = current.map(item => {
      if (item.id === id) {
        return { ...item, isPinned: !item.isPinned };
      }
      return item;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to toggle pin for search item:', err);
    return getSemanticSearchHistory();
  }
}

export function removeSemanticSearchItem(id: string): SemanticSearchHistoryItem[] {
  try {
    const current = getSemanticSearchHistory();
    const updated = current.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Failed to delete search history item:', err);
    return getSemanticSearchHistory();
  }
}

export function clearAllSemanticSearchHistory(): SemanticSearchHistoryItem[] {
  try {
    // Keep pinned items if user wants, or clear unpinned
    const current = getSemanticSearchHistory();
    const pinnedOnly = current.filter(item => item.isPinned);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pinnedOnly));
    return pinnedOnly;
  } catch (err) {
    console.warn('Failed to clear search history:', err);
    return [];
  }
}

export function clearEverythingIncludingPinned(): SemanticSearchHistoryItem[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  } catch (err) {
    return [];
  }
}
