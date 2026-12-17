import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const ADMIN_GMAIL = 'moesaffin@gmail.com';
const STORAGE_KEY = 'tgpu_wellness_v2_state';

const $ = (id) => document.getElementById(id);
const statusEl = $('status');
const guestEl = $('guest');
const signedEl = $('signed');
const signedEmailEl = $('signed-email');
const roleBadgeEl = $('role-badge');
const adminPanelEl = $('admin-panel');
const adminTableBodyEl = $('admin-users-body');
const signInBtn = $('google-sign-in');
const signOutBtn = $('sign-out');
const loadUsersBtn = $('load-admin-users');

function setStatus(msg, isError = false) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.style.color = isError ? '#b91c1c' : '#059669';
}

function setBusy(isBusy) {
  for (const btn of document.querySelectorAll('button')) {
    btn.disabled = isBusy;
  }
}

function isAdminUser(user) {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_GMAIL;
}

function readLocalWellnessSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by your browser. Please allow popups for this site and click Sign in with Google again.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in popup was closed before completing.';
  }
  if (code === 'auth/unauthorized-domain') {
    return `Current domain (${window.location.hostname}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google provider is not enabled yet in Firebase Console → Authentication → Sign-in method.';
  }
  return err?.message || 'Unable to sign in with Firebase Authentication.';
}

async function initFirebaseAuthPage() {
  let cfg;
  try {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Missing /firebase-applet-config.json');
    cfg = await res.json();
  } catch (err) {
    setStatus('Firebase configuration unavailable: ' + (err?.message || ''), true);
    return;
  }

  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app, cfg.firestoreDatabaseId);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  async function syncProfileAndAdmin(user) {
    if (!user.emailVerified) {
      throw new Error('Your Google account email must be verified to sync with Firestore.');
    }
    const admin = isAdminUser(user);
    if (admin) {
      await setDoc(doc(db, 'admins', user.uid), {
        uid: user.uid,
        email: ADMIN_GMAIL,
        role: 'admin',
        grantedAt: serverTimestamp(),
      });
    }

    const local = readLocalWellnessSnapshot();
    const habits = Array.isArray(local?.habits) ? local.habits : [];
    const completedTodayCount = habits.filter((h) => !h.paused && h.completed).length;

    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const payload = {
      uid: user.uid,
      displayName: String(local?.userName || user.displayName || 'Student').slice(0, 80),
      mode: ['personal', 'student', 'family', 'sakinah', 'senior', 'campus'].includes(local?.mode)
        ? local.mode
        : 'student',
      streakDays: Math.max(0, Math.min(36500, Math.round(Number(local?.checkInDates?.length || 0)))),
      completedTodayCount: Math.max(0, Math.min(20, completedTodayCount)),
      waterMl: Math.max(0, Math.min(20000, Math.round(Number(local?.waterMl || 0)))),
      waterGoalMl: Math.max(250, Math.min(5000, Math.round(Number(local?.waterGoalMl || 1750)))),
      moveGoalMinutes: Math.max(5, Math.min(240, Math.round(Number(local?.moveGoalMinutes || 20)))),
      connectedDeviceCount: Array.isArray(local?.connectedDevices) ? Math.min(50, local.connectedDevices.length) : 0,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await setDoc(userRef, { ...payload, createdAt: snap.data().createdAt });
    } else {
      await setDoc(userRef, { ...payload, createdAt: serverTimestamp() });
    }

    const privRef = doc(db, 'users', user.uid, 'private', 'account');
    const privSnap = await getDoc(privRef);
    const privPayload = {
      uid: user.uid,
      email: String(user.email || '').slice(0, 160),
      consentGranted: Boolean(local?.healthcareConsent?.consentGranted),
      updatedAt: serverTimestamp(),
    };
    if (privSnap.exists()) {
      await setDoc(privRef, { ...privPayload, createdAt: privSnap.data().createdAt });
    } else {
      await setDoc(privRef, { ...privPayload, createdAt: serverTimestamp() });
    }

    return admin;
  }

  async function renderUser(user) {
    if (!user) {
      if (guestEl) guestEl.style.display = 'block';
      if (signedEl) signedEl.style.display = 'none';
      if (adminPanelEl) adminPanelEl.style.display = 'none';
      return;
    }

    if (guestEl) guestEl.style.display = 'none';
    if (signedEl) signedEl.style.display = 'block';
    const admin = isAdminUser(user);

    if (signedEmailEl) {
      signedEmailEl.textContent = `${user.displayName || 'Google Account'} (${user.email || ''})`;
    }
    if (roleBadgeEl) {
      roleBadgeEl.textContent = admin
        ? `Administrator Verified (${ADMIN_GMAIL})`
        : 'Personal Account (Standard Member)';
      roleBadgeEl.style.color = admin ? '#059669' : '#40564c';
    }
    if (adminPanelEl) {
      adminPanelEl.style.display = admin ? 'block' : 'none';
    }
  }

  onAuthStateChanged(auth, (user) => {
    void renderUser(user);
    if (user) {
      const admin = isAdminUser(user);
      setStatus(
        admin
          ? `Signed in as Administrator (${ADMIN_GMAIL}). Firebase Auth & Firestore ready.`
          : `Signed in as ${user.email}. Admin privileges are reserved for ${ADMIN_GMAIL}.`
      );
    }
  });

  if (signInBtn) {
    signInBtn.addEventListener('click', async () => {
      setBusy(true);
      setStatus('Opening Google Sign-In...');
      try {
        const result = await signInWithPopup(auth, provider);
        const admin = await syncProfileAndAdmin(result.user);
        await renderUser(result.user);
        setStatus(
          admin
            ? `Verified Admin (${ADMIN_GMAIL}) linked & synced with Firestore.`
            : `Signed in as ${result.user.email} and synced to Firestore.`
        );
      } catch (err) {
        setStatus(formatAuthError(err), true);
      } finally {
        setBusy(false);
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', async () => {
      setBusy(true);
      try {
        await signOut(auth);
        if (adminTableBodyEl) adminTableBodyEl.innerHTML = '';
        setStatus('Signed out cleanly from Firebase.');
      } catch (err) {
        setStatus(err?.message || 'Sign out failed.', true);
      } finally {
        setBusy(false);
      }
    });
  }

  if (loadUsersBtn) {
    loadUsersBtn.addEventListener('click', async () => {
      const user = auth.currentUser;
      if (!isAdminUser(user)) {
        setStatus(`Admin directory access requires verified ${ADMIN_GMAIL}.`, true);
        return;
      }
      setBusy(true);
      try {
        const q = query(collection(db, 'users'), limit(25));
        const snap = await getDocs(q);
        if (adminTableBodyEl) {
          adminTableBodyEl.innerHTML = '';
          if (snap.empty) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 4;
            td.textContent = 'No synced profiles found yet.';
            td.style.padding = '8px';
            tr.appendChild(td);
            adminTableBodyEl.appendChild(tr);
          } else {
            snap.docs.forEach((d) => {
              const data = d.data();
              const tr = document.createElement('tr');
              [
                String(data.displayName || 'User'),
                String(data.mode || 'student'),
                `${Number(data.streakDays || 0)}d`,
                `${Number(data.completedTodayCount || 0)}/4`,
              ].forEach((val) => {
                const td = document.createElement('td');
                td.textContent = val;
                td.style.padding = '8px';
                td.style.borderTop = '1px solid #e7e3d7';
                tr.appendChild(td);
              });
              adminTableBodyEl.appendChild(tr);
            });
          }
        }
        setStatus(`Loaded ${snap.size} synced user record(s) from Firestore.`);
      } catch (err) {
        setStatus(err?.message || 'Failed to read admin directory.', true);
      } finally {
        setBusy(false);
      }
    });
  }
}

void initFirebaseAuthPage();