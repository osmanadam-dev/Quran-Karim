import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  serverTimestamp,
  Unsubscribe
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with custom databaseId if configured
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Initialize Firebase Auth
export const auth = getAuth(app);

export interface UserSyncPayload {
  bookmarks?: any[];
  readingHistory?: {
    recentVerses?: any[];
    surahProgressMap?: Record<string | number, number[]>;
  };
  khatam?: {
    activePlan?: any;
    completedArchives?: any[];
    reminderSettings?: any;
  };
  streak?: {
    streakData?: any;
  };
  preferences?: {
    arabicFontSize?: number;
    translationFontSize?: number;
    arabicFontFamily?: string;
    showTransliteration?: boolean;
    showTajweed?: boolean;
    selectedTranslationId?: string;
    selectedReciterId?: string;
  };
  updatedAt?: any;
  deviceInfo?: string;
}

/**
 * Ensure user is authenticated anonymously or with their existing session
 */
export async function ensureAuthenticatedUser(): Promise<User> {
  if (auth.currentUser) {
    return auth.currentUser;
  }
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (user) {
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          resolve(cred.user);
        } catch (err) {
          console.error('Anonymous sign-in failed:', err);
          reject(err);
        }
      }
    });
  });
}

/**
 * Upload local data bundle to user's Firestore document
 */
export async function uploadUserDataToFirestore(userId: string, data: UserSyncPayload): Promise<void> {
  const userDocRef = doc(db, 'users', userId, 'syncData', 'quran_state');
  await setDoc(userDocRef, {
    ...data,
    updatedAt: serverTimestamp(),
    deviceInfo: navigator.userAgent
  }, { merge: true });
}

/**
 * Fetch remote state from user's Firestore document once
 */
export async function fetchUserDataFromFirestore(userId: string): Promise<UserSyncPayload | null> {
  const userDocRef = doc(db, 'users', userId, 'syncData', 'quran_state');
  const snap = await getDoc(userDocRef);
  if (snap.exists()) {
    return snap.data() as UserSyncPayload;
  }
  return null;
}

/**
 * Subscribe to real-time changes on user's Firestore state document
 */
export function subscribeToUserCloudData(
  userId: string, 
  onData: (data: UserSyncPayload) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const userDocRef = doc(db, 'users', userId, 'syncData', 'quran_state');
  return onSnapshot(userDocRef, (snap) => {
    if (snap.exists()) {
      onData(snap.data() as UserSyncPayload);
    }
  }, (err) => {
    console.error('Firestore snapshot listener error:', err);
    if (onError) onError(err);
  });
}
