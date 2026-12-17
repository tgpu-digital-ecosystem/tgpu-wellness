import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
const rules = await readFile('firestore.rules','utf8');
const env = await initializeTestEnvironment({ projectId: 'demo-wellness-preview', firestore: { rules } });
const google = { email_verified: true, firebase: { sign_in_provider: 'google.com' } };
const db = (uid, extra = {}) => env.authenticatedContext(uid, { ...google, email: uid + '@example.test', ...extra }).firestore();
const path = 'users/alice/private/account';
const payload = { uid: 'alice', email: 'alice@example.test', consentGranted: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
await env.withSecurityRulesDisabled(async (context) => {
  await setDoc(doc(context.firestore(), 'users/alice/wellnessLogs/log1'), { uid: 'alice' });
});
await test('verified Google identity can save and read its private account record', async () => {
  await assertSucceeds(setDoc(doc(db('alice'),path),payload));
  assert.equal((await assertSucceeds(getDoc(doc(db('alice'),path)))).data().uid,'alice');
});
await test('private account and journal data are owner-only', async () => {
  await assertFails(getDoc(doc(db('bob'),path)));
  await assertFails(getDoc(doc(db('operator',{email:'moesaffin@gmail.com'}),'users/alice/wellnessLogs/log1')));
  await assertFails(deleteDoc(doc(db('bob'),path)));
});
await test('unverified and non-Google sessions do not have account access', async () => {
  await assertFails(getDoc(doc(db('alice',{email_verified:false}),path)));
  await assertFails(getDoc(doc(db('alice',{firebase:{sign_in_provider:'password'}}),path)));
});
await test('administration records are not client-managed', async () => {
  await assertFails(setDoc(doc(db('alice'),'admins/alice'), { uid:'alice' }));
});
await test('owner can delete the private account record', async () => {
  await assertSucceeds(deleteDoc(doc(db('alice'),path)));
});
await env.cleanup();
