import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { WellnessState } from './types';

export const ADMIN_GMAIL = 'moesaffin@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isVerifiedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_GMAIL;
}

export async function signInWithGooglePopup(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Sign-in popup was blocked by your browser. Allow popups for this preview window and click Sign in with Google again.'
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Google sign-in popup was closed before finishing.');
    }
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `Domain "${window.location.hostname}" is not listed under Firebase Authentication Authorized Domains.`
      );
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error('Google Sign-In is not enabled in Firebase Authentication settings.');
    }
    throw err;
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export interface AdminUserOverviewRow {
  uid: string;
  displayName: string;
  mode: string;
  streakDays: number;
  completedTodayCount: number;
  waterMl: number;
  connectedDeviceCount: number;
}

export async function syncUserWellnessToFirestore(
  user: User,
  state: WellnessState,
  streakDays: number
): Promise<{ syncedAt: string; isAdmin: boolean }> {
  if (!user.emailVerified) {
    throw new Error('Google email must be verified before syncing to Firestore.');
  }

  const uid = user.uid;
  const completedTodayCount = state.habits.filter((h) => !h.paused && h.completed).length;

  // 1. Register verified admin document when signed in as moesaffin@gmail.com
  const isAdmin = isVerifiedAdminUser(user);
  if (isAdmin) {
    const adminPath = `admins/${uid}`;
    try {
      const adminRef = doc(db, 'admins', uid);
      await setDoc(adminRef, {
        uid,
        email: ADMIN_GMAIL,
        role: 'admin',
        grantedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, adminPath);
    }
  }

  // 2. Sync non-PII user wellness profile summary
  const userPath = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    const payloadBase = {
      uid,
      displayName: (state.userName || user.displayName || 'Student').slice(0, 80),
      mode: state.mode,
      streakDays: Math.max(0, Math.min(36500, Math.round(streakDays))),
      completedTodayCount: Math.max(0, Math.min(20, completedTodayCount)),
      waterMl: Math.max(0, Math.min(20000, Math.round(state.waterMl))),
      waterGoalMl: Math.max(250, Math.min(5000, Math.round(state.waterGoalMl))),
      moveGoalMinutes: Math.max(5, Math.min(240, Math.round(state.moveGoalMinutes))),
      connectedDeviceCount: Math.max(0, Math.min(50, state.connectedDevices.length)),
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      await setDoc(userRef, {
        ...payloadBase,
        createdAt: snap.data().createdAt,
      });
    } else {
      await setDoc(userRef, {
        ...payloadBase,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // 3. Sync isolated PII & consent metadata in split subcollection
  const privatePath = `users/${uid}/private/account`;
  try {
    const privRef = doc(db, 'users', uid, 'private', 'account');
    const privSnap = await getDoc(privRef);
    const privBase: Record<string, unknown> = {
      uid,
      email: (user.email ?? '').slice(0, 160),
      consentGranted: Boolean(state.healthcareConsent.consentGranted),
      updatedAt: serverTimestamp(),
    };
    if (state.healthcareConsent.linkedAccountEmail) {
      privBase.linkedHealthcareEmail = state.healthcareConsent.linkedAccountEmail.slice(0, 160);
    }

    if (privSnap.exists()) {
      await setDoc(privRef, { ...privBase, createdAt: privSnap.data().createdAt });
    } else {
      await setDoc(privRef, { ...privBase, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  // 4. Sync Move, Rest, and Hydrate browser notification schedules
  for (const pillar of ['move', 'rest', 'hydrate'] as const) {
    const schedule = state.notificationSchedules[pillar];
    const notifPath = `users/${uid}/notificationSettings/${pillar}`;
    try {
      const notifRef = doc(db, 'users', uid, 'notificationSettings', pillar);
      const existingNotif = await getDoc(notifRef);
      const notifData = {
        uid,
        pillar,
        enabled: Boolean(schedule.enabled),
        timeOfDay: /^\d{2}:\d{2}$/.test(schedule.timeOfDay) ? schedule.timeOfDay : '09:00',
        intervalMinutes: Math.max(15, Math.min(1440, Math.round(schedule.intervalMinutes))),
        label: (schedule.label || `${pillar} reminder`).slice(0, 120),
        updatedAt: serverTimestamp(),
      };
      if (existingNotif.exists()) {
        await setDoc(notifRef, { ...notifData, createdAt: existingNotif.data().createdAt });
      } else {
        await setDoc(notifRef, { ...notifData, createdAt: serverTimestamp() });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, notifPath);
    }
  }

  return { syncedAt: new Date().toISOString(), isAdmin };
}

export async function fetchAdminUsersOverview(user: User): Promise<AdminUserOverviewRow[]> {
  if (!isVerifiedAdminUser(user)) {
    return [];
  }
  const listPath = 'users';
  try {
    const q = query(collection(db, listPath), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? 'Student'),
        mode: String(data.mode ?? 'student'),
        streakDays: Number(data.streakDays ?? 0),
        completedTodayCount: Number(data.completedTodayCount ?? 0),
        waterMl: Number(data.waterMl ?? 0),
        connectedDeviceCount: Number(data.connectedDeviceCount ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}
