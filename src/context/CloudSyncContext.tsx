import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  auth, 
  ensureAuthenticatedUser, 
  uploadUserDataToFirestore, 
  fetchUserDataFromFirestore, 
  subscribeToUserCloudData,
  UserSyncPayload 
} from '../lib/firebase';
import { BookmarkItem, RecentVerseItem, KhatamPlan, CompletedKhatamArchive, KhatamReminderSettings } from '../types';

export interface CloudSyncContextType {
  isCloudSyncEnabled: boolean;
  setIsCloudSyncEnabled: (enabled: boolean) => void;
  toggleCloudSync: () => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: Date | null;
  syncError: string | null;
  syncUserId: string | null;
  manualSyncNow: (payload?: UserSyncPayload) => Promise<boolean>;
  restoreFromCloud: () => Promise<UserSyncPayload | null>;
}

const STORAGE_SYNC_ENABLED_KEY = 'ai_quran_cloud_sync_enabled';
const STORAGE_SYNC_USER_KEY = 'ai_quran_cloud_sync_user_id';
const STORAGE_LAST_SYNC_KEY = 'ai_quran_last_cloud_sync_time';

const CloudSyncContext = createContext<CloudSyncContextType | undefined>(undefined);

export interface CloudSyncProviderProps {
  children: React.ReactNode;
  bookmarks: BookmarkItem[];
  onImportBookmarks?: (bookmarks: BookmarkItem[]) => void;
  recentVerses: RecentVerseItem[];
  surahProgressMap: Record<number, number[]>;
  onImportReadingHistory?: (recent?: RecentVerseItem[], progress?: Record<number, number[]>, merge?: boolean) => void;
  activePlan: KhatamPlan | null;
  completedArchives: CompletedKhatamArchive[];
  reminderSettings: KhatamReminderSettings;
  onImportKhatamData?: (plan: KhatamPlan | null, archives?: CompletedKhatamArchive[], reminder?: KhatamReminderSettings) => void;
}

export const CloudSyncProvider: React.FC<CloudSyncProviderProps> = ({
  children,
  bookmarks,
  onImportBookmarks,
  recentVerses,
  surahProgressMap,
  onImportReadingHistory,
  activePlan,
  completedArchives,
  reminderSettings,
  onImportKhatamData,
}) => {
  const [isCloudSyncEnabled, setIsCloudSyncEnabledState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_SYNC_ENABLED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LAST_SYNC_KEY);
      return saved ? new Date(saved) : null;
    } catch {
      return null;
    }
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncUserId, setSyncUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_SYNC_USER_KEY);
    } catch {
      return null;
    }
  });

  const isInitialMount = useRef(true);
  const isApplyingRemoteRef = useRef(false);

  // Authenticate user anonymously when Cloud Sync is turned on
  useEffect(() => {
    if (isCloudSyncEnabled) {
      ensureAuthenticatedUser()
        .then((user) => {
          setSyncUserId(user.uid);
          localStorage.setItem(STORAGE_SYNC_USER_KEY, user.uid);
        })
        .catch((err) => {
          console.error('Failed to init cloud sync user:', err);
          setSyncStatus('error');
          setSyncError(err?.message || 'Authentication error');
        });
    }
  }, [isCloudSyncEnabled]);

  // Set toggle state helper
  const setIsCloudSyncEnabled = useCallback((enabled: boolean) => {
    setIsCloudSyncEnabledState(enabled);
    localStorage.setItem(STORAGE_SYNC_ENABLED_KEY, String(enabled));
    if (!enabled) {
      setSyncStatus('idle');
      setSyncError(null);
    }
  }, []);

  const toggleCloudSync = useCallback(() => {
    setIsCloudSyncEnabled(!isCloudSyncEnabled);
  }, [isCloudSyncEnabled, setIsCloudSyncEnabled]);

  // Manual Sync upload helper
  const manualSyncNow = useCallback(async (customPayload?: UserSyncPayload): Promise<boolean> => {
    if (!isCloudSyncEnabled) {
      setSyncError('Cloud Sync is currently disabled.');
      return false;
    }

    try {
      setSyncStatus('syncing');
      setSyncError(null);

      const user = await ensureAuthenticatedUser();
      const payload: UserSyncPayload = customPayload || {
        bookmarks: bookmarks || [],
        readingHistory: {
          recentVerses: recentVerses || [],
          surahProgressMap: surahProgressMap || {}
        },
        khatam: {
          activePlan: activePlan || null,
          completedArchives: completedArchives || [],
          reminderSettings: reminderSettings || {}
        }
      };

      await uploadUserDataToFirestore(user.uid, payload);
      const now = new Date();
      setLastSyncedAt(now);
      localStorage.setItem(STORAGE_LAST_SYNC_KEY, now.toISOString());
      setSyncStatus('synced');
      return true;
    } catch (err: any) {
      console.error('Error during manual sync to Firestore:', err);
      setSyncStatus('error');
      setSyncError(err?.message || 'Failed to sync with cloud database.');
      return false;
    }
  }, [isCloudSyncEnabled, bookmarks, recentVerses, surahProgressMap, activePlan, completedArchives, reminderSettings]);

  // Restore/Download from Firestore once
  const restoreFromCloud = useCallback(async (): Promise<UserSyncPayload | null> => {
    try {
      setSyncStatus('syncing');
      setSyncError(null);

      const user = await ensureAuthenticatedUser();
      const remoteData = await fetchUserDataFromFirestore(user.uid);

      if (!remoteData) {
        setSyncStatus('idle');
        return null;
      }

      isApplyingRemoteRef.current = true;

      // Apply bookmarks if present
      if (remoteData.bookmarks && onImportBookmarks) {
        onImportBookmarks(remoteData.bookmarks);
      }

      // Apply reading history & surah progress
      if (remoteData.readingHistory && onImportReadingHistory) {
        onImportReadingHistory(
          remoteData.readingHistory.recentVerses,
          remoteData.readingHistory.surahProgressMap as Record<number, number[]>,
          true // merge
        );
      }

      // Apply Khatam data
      if (remoteData.khatam && onImportKhatamData) {
        onImportKhatamData(
          remoteData.khatam.activePlan,
          remoteData.khatam.completedArchives,
          remoteData.khatam.reminderSettings
        );
      }

      const now = new Date();
      setLastSyncedAt(now);
      localStorage.setItem(STORAGE_LAST_SYNC_KEY, now.toISOString());
      setSyncStatus('synced');

      setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 1000);

      return remoteData;
    } catch (err: any) {
      console.error('Failed to restore from cloud Firestore:', err);
      setSyncStatus('error');
      setSyncError(err?.message || 'Failed to download cloud data.');
      return null;
    }
  }, [onImportBookmarks, onImportReadingHistory, onImportKhatamData]);

  // Auto-sync debounced upload when local state changes and Cloud Sync is enabled
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!isCloudSyncEnabled || isApplyingRemoteRef.current) {
      return;
    }

    const timer = setTimeout(() => {
      manualSyncNow();
    }, 2500);

    return () => clearTimeout(timer);
  }, [
    isCloudSyncEnabled, 
    bookmarks, 
    recentVerses, 
    surahProgressMap, 
    activePlan, 
    completedArchives,
    manualSyncNow
  ]);

  // Real-time Firestore snapshot listener when Cloud Sync is on
  useEffect(() => {
    if (!isCloudSyncEnabled || !syncUserId) return;

    const unsubscribe = subscribeToUserCloudData(
      syncUserId,
      (remoteData) => {
        if (!remoteData || isApplyingRemoteRef.current) return;

        // Auto-merge bookmarks if new items exist
        if (remoteData.bookmarks && Array.isArray(remoteData.bookmarks) && onImportBookmarks) {
          onImportBookmarks(remoteData.bookmarks);
        }

        // Auto-merge reading logs & progress
        if (remoteData.readingHistory && onImportReadingHistory) {
          onImportReadingHistory(
            remoteData.readingHistory.recentVerses,
            remoteData.readingHistory.surahProgressMap as Record<number, number[]>,
            true
          );
        }

        // Auto-merge Khatam progress
        if (remoteData.khatam && onImportKhatamData) {
          onImportKhatamData(
            remoteData.khatam.activePlan,
            remoteData.khatam.completedArchives,
            remoteData.khatam.reminderSettings
          );
        }

        setLastSyncedAt(new Date());
        setSyncStatus('synced');
      },
      (err) => {
        setSyncStatus('error');
        setSyncError(err.message);
      }
    );

    return () => unsubscribe();
  }, [isCloudSyncEnabled, syncUserId, onImportBookmarks, onImportReadingHistory, onImportKhatamData]);

  return (
    <CloudSyncContext.Provider
      value={{
        isCloudSyncEnabled,
        setIsCloudSyncEnabled,
        toggleCloudSync,
        syncStatus,
        lastSyncedAt,
        syncError,
        syncUserId,
        manualSyncNow,
        restoreFromCloud
      }}
    >
      {children}
    </CloudSyncContext.Provider>
  );
};

export const useCloudSync = () => {
  const context = useContext(CloudSyncContext);
  if (!context) {
    return {
      isCloudSyncEnabled: false,
      setIsCloudSyncEnabled: () => {},
      toggleCloudSync: () => {},
      syncStatus: 'idle' as const,
      lastSyncedAt: null,
      syncError: null,
      syncUserId: null,
      manualSyncNow: async () => false,
      restoreFromCloud: async () => null
    };
  }
  return context;
};
