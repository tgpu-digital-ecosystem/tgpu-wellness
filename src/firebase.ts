import type { User } from 'firebase/auth';

// Shared projects are not an allowed fallback. This public build never loads
// a Firebase app, uses an auth session, or uploads a guest wellness record.
export function isVerifiedAdminUser(_user: User | null): boolean {
  return false;
}
