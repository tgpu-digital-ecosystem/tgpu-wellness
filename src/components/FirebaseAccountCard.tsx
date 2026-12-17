import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  AlertCircle,
} from 'lucide-react';
import {
  ADMIN_GMAIL,
  AdminUserOverviewRow,
  fetchAdminUsersOverview,
  isVerifiedAdminUser,
  signInWithGooglePopup,
  signOutFirebase,
  syncUserWellnessToFirestore,
} from '../firebase';
import { WellnessState } from '../types';

interface FirebaseAccountCardProps {
  firebaseUser: User | null;
  authReady: boolean;
  state: WellnessState;
  streakDays: number;
}

export const FirebaseAccountCard: React.FC<FirebaseAccountCardProps> = ({
  firebaseUser,
  authReady,
  state,
  streakDays,
}) => {
  const [busy, setBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [adminRows, setAdminRows] = useState<AdminUserOverviewRow[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const isAdmin = isVerifiedAdminUser(firebaseUser);

  const handleSignIn = async () => {
    setBusy(true);
    setErrorMessage(null);
    setSyncMessage(null);
    try {
      const user = await signInWithGooglePopup();
      const res = await syncUserWellnessToFirestore(user, state, streakDays);
      setSyncMessage(
        res.isAdmin
          ? `Signed in & verified Admin (${ADMIN_GMAIL}). Firestore profile synced.`
          : 'Signed in with Google and synced wellness snapshot to Firestore.'
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    if (!firebaseUser) return;
    setBusy(true);
    setErrorMessage(null);
    try {
      const res = await syncUserWellnessToFirestore(firebaseUser, state, streakDays);
      setSyncMessage(
        `Synced wellness profile & notification schedules at ${new Date(res.syncedAt).toLocaleTimeString()}.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Firestore sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadAdminOverview = async () => {
    if (!firebaseUser || !isAdmin) return;
    setLoadingAdmin(true);
    setErrorMessage(null);
    try {
      const rows = await fetchAdminUsersOverview(firebaseUser);
      setAdminRows(rows);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load admin directory.');
    } finally {
      setLoadingAdmin(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMessage(null);
    setSyncMessage(null);
    setAdminRows([]);
    try {
      await signOutFirebase();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print space-y-5 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            <Cloud className="h-4.5 w-4.5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>Firebase Cloud Sync &amp; Admin Link</span>
          </h2>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Sign in with Google to sync routines and push schedules to Firestore. Verified admin:{' '}
            <span className="font-mono-num font-semibold text-[#103B2C] dark:text-[#D9F56C]">
              {ADMIN_GMAIL}
            </span>
          </p>
        </div>

        {!authReady ? (
          <span className="text-xs text-[#65736A] dark:text-[#9FB0A6]">Checking session...</span>
        ) : firebaseUser ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSyncNow}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white disabled:opacity-50 dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Sync Now</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleSignOut}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-black/15 px-3.5 text-xs font-semibold text-[#101410] dark:border-white/15 dark:text-[#F2F6F3]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={handleSignIn}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign in with Google</span>
          </button>
        )}
      </div>

      {firebaseUser && (
        <div className="rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 text-xs dark:border-white/10 dark:bg-[#15241C]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">
                {firebaseUser.displayName || 'Signed-in Google Account'}
              </p>
              <p className="font-mono-num text-[#65736A] dark:text-[#A9B8AF]">
                {firebaseUser.email} · {firebaseUser.emailVerified ? 'Verified' : 'Unverified'}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isAdmin ? 'text-[#059669] dark:text-[#D9F56C]' : 'text-[#47554D] dark:text-[#C8D5CD]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isAdmin ? 'Administrator Access' : 'Personal Account'}</span>
            </span>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="space-y-3 rounded-2xl border border-[#059669]/30 bg-[#DDF5D8]/35 p-4 dark:border-[#D9F56C]/30 dark:bg-[#173325]/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold text-[#103B2C] dark:text-[#D9F56C]">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Admin Oversight Summary ({ADMIN_GMAIL})</span>
              </p>
              <p className="text-xs text-[#47554D] dark:text-[#B6C5BC]">
                Lists non-PII routine counts across synced users. Private Feel journals remain strictly local on each user’s device.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingAdmin}
              onClick={handleLoadAdminOverview}
              className="min-h-[38px] rounded-xl bg-[#103B2C] px-3.5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              {loadingAdmin ? 'Loading...' : 'Refresh Directory'}
            </button>
          </div>

          {adminRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#101B14]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-black/8 text-[#65736A] dark:border-white/10 dark:text-[#9FB0A6]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Profile</th>
                    <th className="px-3 py-2 font-semibold">Mode</th>
                    <th className="px-3 py-2 font-semibold">Streak</th>
                    <th className="px-3 py-2 font-semibold">Today</th>
                    <th className="px-3 py-2 font-semibold">Hydrate</th>
                    <th className="px-3 py-2 font-semibold">Wearables</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 dark:divide-white/8">
                  {adminRows.map((row) => (
                    <tr key={row.uid}>
                      <td className="px-3 py-2 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                        {row.displayName}
                      </td>
                      <td className="px-3 py-2 text-[#65736A] dark:text-[#A9B8AF]">{row.mode}</td>
                      <td className="font-mono-num px-3 py-2">{row.streakDays}d</td>
                      <td className="font-mono-num px-3 py-2">{row.completedTodayCount}/4</td>
                      <td className="font-mono-num px-3 py-2">{row.waterMl} ml</td>
                      <td className="font-mono-num px-3 py-2">{row.connectedDeviceCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {syncMessage && (
        <p className="text-xs font-medium text-[#059669] dark:text-[#D9F56C]">{syncMessage}</p>
      )}

      {errorMessage && (
        <p className="flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
};
