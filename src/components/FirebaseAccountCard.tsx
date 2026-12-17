import { ShieldCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { WellnessState } from '../types';

interface FirebaseAccountCardProps {
  firebaseUser: User | null;
  authReady: boolean;
  state: WellnessState;
  streakDays: number;
}

export function FirebaseAccountCard(_props: FirebaseAccountCardProps) {
  return (
    <section className="no-print space-y-2 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <ShieldCheck className="h-5 w-5 text-[#059669]" aria-hidden="true" />
        Guest session
      </h2>
      <p className="text-sm text-[#65736A] dark:text-[#BBD0C2]">
        Google Sign-In and cloud sync are unavailable in this preview. Entries stay in this open page and reset when you reload it. Do not enter sensitive information on a shared device.
      </p>
    </section>
  );
}
