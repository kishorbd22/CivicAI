import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import { db } from './client';
import { UserDocument } from '@/types/user';

export const USER_REPORT_POINTS = 10;
export const USER_RESOLVE_POINTS = 50;

/**
 * Get a user's profile from Firestore by UID
 */
export async function getUserProfile(uid: string): Promise<UserDocument | null> {
  if (!uid) return null;
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { uid, ...docSnap.data() } as UserDocument;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Initialize or update a user profile document
 */
export async function createOrUpdateUserProfile(
  uid: string,
  email: string,
  displayName: string,
  photoURL?: string,
  extraData?: Partial<UserDocument>
): Promise<UserDocument> {
  const userRef = doc(db, 'users', uid);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    const newUser: Omit<UserDocument, 'uid'> = {
      email: email || '',
      displayName: displayName || 'Anonymous Citizen',
      photoURL: photoURL || '',
      role: 'citizen', // default role
      points: 0,
      reportCount: 0,
      resolvedCount: 0,
      isVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      preferences: {
        notifications: true,
        language: 'en',
      },
      ...extraData,
    };

    await setDoc(userRef, newUser);
    return { uid, ...newUser } as UserDocument;
  } else {
    const updates: Partial<UserDocument> = {
      email: email || existing.data().email,
      displayName: displayName || existing.data().displayName,
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      ...extraData,
    };
    
    if (photoURL) {
      updates.photoURL = photoURL;
    }

    await updateDoc(userRef, updates as any);
    return { uid, ...existing.data(), ...updates } as UserDocument;
  }
}

/**
 * Increment a user's gamification points and update their activity
 */
export async function incrementUserPoints(uid: string, amount: number): Promise<number | null> {
  if (!uid || uid === 'anonymous') return null;
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      points: increment(amount),
      updatedAt: serverTimestamp(),
    });
    const updated = await getUserProfile(uid);
    return updated?.points ?? null;
  } catch (error) {
    console.error('Error incrementing user points:', error);
    return null;
  }
}

/**
 * Retrieve the top users sorted by gamification points
 */
export async function getLeaderboard(limitCount = 10): Promise<UserDocument[]> {
  try {
    const usersQuery = query(
      collection(db, 'users'),
      orderBy('points', 'desc'),
      limit(limitCount)
    );
    const snapshot = await getDocs(usersQuery);
    return snapshot.docs.map((doc) => ({
      uid: doc.id,
      ...doc.data(),
    })) as UserDocument[];
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
}
