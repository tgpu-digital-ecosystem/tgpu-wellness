import { getApps, initializeApp } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  inMemoryPersistence,
  initializeAuth,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { useState } from 'react';

const PROJECT = 'tgpu-wellness';
const APP_NAME = 'wellness-local-sign-in-verification';
const apiKey = import.meta.env.VITE_WELLNESS_AUTH_TEST_API_KEY?.trim();
const appId = import.meta.env.VITE_WELLNESS_AUTH_TEST_APP_ID?.trim();

// This is an identity check only. Production builds cannot start this flow.
// No Firestore, Storage, clinical integration, or guest state is attached.
export const localAuthEnabled = import.meta.env.DEV
  && import.meta.env.VITE_WELLNESS_AUTH_TEST === 'true'
  && import.meta.env.VITE_WELLNESS_AUTH_TEST_PROJECT_ID === PROJECT
  && typeof window !== 'undefined'
  && window.location.hostname === 'localhost'
  && typeof apiKey === 'string' && /^AIza[0-9A-Za-z_-]{35}$/.test(apiKey)
  && typeof appId === 'string' && /^1:\d+:web:[0-9a-f]+$/.test(appId);

function openLocalAuth() {
  if (!localAuthEnabled) throw new Error('Wellness local sign-in verification disabled');
  const existing = getApps().find(app => app.name === APP_NAME);
  if (existing) return getAuth(existing);
  return initializeAuth(initializeApp({
    apiKey,
    appId,
    projectId: PROJECT,
    authDomain: `${PROJECT}.firebaseapp.com`,
  }, APP_NAME), {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
}

export function LocalGoogleSignInCheck() {
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run() {
    if (busy) return;
    setBusy(true);
    setConfirmed(false);
    setError('');
    let auth: ReturnType<typeof openLocalAuth> | undefined;
    try {
      auth = openLocalAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const identity = await result.user.getIdTokenResult(true);
      if (identity.signInProvider !== 'google.com' || !result.user.emailVerified
          || identity.claims.aud !== PROJECT
          || identity.claims.iss !== `https://securetoken.google.com/${PROJECT}`) {
        throw new Error('Unexpected Wellness sign-in identity');
      }
      await signOut(auth);
      setConfirmed(true);
    } catch (cause: unknown) {
      if (auth?.currentUser) await signOut(auth).catch(() => {});
      const code = (cause as { code?: string } | null)?.code;
      setError(code === 'auth/unauthorized-domain'
        ? 'Firebase has not authorized localhost for Google Sign-In.'
        : code === 'auth/popup-closed-by-user'
        ? 'The Google window closed before sign-in completed.'
        : code === 'auth/popup-blocked'
        ? 'Your browser blocked the Google window. Allow pop-ups and retry.'
        : 'Google Sign-In could not be verified for Wellness.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="no-print space-y-3 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <h2 className="text-lg font-bold">Wellness Google Sign-In check</h2>
      <p className="text-sm">Local verification only. This does not sync records, grant admin access, or change your live account.</p>
      <button type="button" disabled={busy} onClick={run}
        className="min-h-[44px] rounded-xl bg-[#103B2C] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {busy ? 'Checking Google Sign-In…' : 'Test Google Sign-In'}
      </button>
      {confirmed && <p role="status">Google Sign-In verified for Wellness. The test signed you out automatically.</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

