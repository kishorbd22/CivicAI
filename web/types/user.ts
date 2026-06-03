export type UserRole = 'citizen' | 'admin' | 'supervisor';

export interface UserPreferences {
  notifications: boolean;
  language: 'en' | 'hi' | 'mr';
}

export interface UserDocument {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  ward?: string;              // Municipal ward number
  city?: string;
  points: number;             // Gamification
  reportCount: number;
  resolvedCount: number;
  createdAt: any;             // Firestore Timestamp or IsoString
  updatedAt: any;
  lastLoginAt: any;
  isVerified: boolean;
  preferences: UserPreferences;
}
