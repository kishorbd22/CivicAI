import { collection, doc, getDoc, query, orderBy, limit, getDocs, serverTimestamp, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase';
import type { User } from '../types';

export const USER_REPORT_POINTS = 10;
export const USER_RESOLVE_POINTS = 50;

export function createUserIdFromEmail(email: string) {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) {
    return null;
  }
  const data = userDoc.data();
  return {
    uid: userDoc.id,
    email: data.email ?? '',
    displayName: data.displayName ?? 'Anonymous',
    role: data.role ?? 'citizen',
    points: typeof data.points === 'number' ? data.points : 0,
  };
}

export async function createOrUpdateUserProfile(user: User): Promise<User> {
  const userRef = doc(db, 'users', user.uid);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      points: typeof user.points === 'number' ? user.points : 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(userRef, {
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      updatedAt: serverTimestamp(),
    });
  }

  return {
    ...user,
    points: typeof user.points === 'number' ? user.points : 0,
  };
}

export async function getOrCreateUserProfile(user: User): Promise<User> {
  return await createOrUpdateUserProfile(user);
}

export async function incrementUserPoints(uid: string, amount: number): Promise<number | null> {
  if (!uid || uid === 'anonymous') return null;
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, {
    points: increment(amount),
    updatedAt: serverTimestamp(),
  }, { merge: true });

  const updatedUser = await getUserProfile(uid);
  return updatedUser?.points ?? null;
}

export async function getLeaderboard(limitCount = 20): Promise<User[]> {
  const usersQuery = query(collection(db, 'users'), orderBy('points', 'desc'), limit(limitCount));
  const snapshot = await getDocs(usersQuery);
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      uid: doc.id,
      email: data.email ?? '',
      displayName: data.displayName ?? 'Anonymous',
      role: data.role ?? 'citizen',
      points: typeof data.points === 'number' ? data.points : 0,
    };
  });
}
