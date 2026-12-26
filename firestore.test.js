import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-tgpu-wellness';
const DB_ID = 'ai-studio-android-tgpuwell-5e942b84-a3dc-4381-b367-9246a7da3bbe';

const rules = fs.readFileSync('firestore.rules', 'utf8');

function validProfile(uid, overrides = {}) {
  const past = new Date(Date.now() - 2000);
  return {
    uid,
    displayName: 'Amina',
    mode: 'student',
    streakDays: 3,
    completedTodayCount: 2,
    waterMl: 1250,
    waterGoalMl: 2000,
    moveGoalMinutes: 15,
    connectedDeviceCount: 0,
    createdAt: past,
    updatedAt: past,
    ...overrides,
  };
}

let testEnv;

test.before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: '127.0.0.1',
      port: 8085,
    },
  });
});

test.after(async () => {
  if (testEnv) await testEnv.cleanup();
});

test.beforeEach(async () => {
  await testEnv.clearFirestore();
});

test('unauthenticated users are denied reads and writes', async () => {
  const db = testEnv.unauthenticatedContext().firestore(DB_ID);
  await assertFails(getDoc(doc(db, 'users', 'u1')));
  await assertFails(setDoc(doc(db, 'users', 'u1'), validProfile('u1')));
});

test('verified owner can create, read, update partial fields, and list own subcollections', async () => {
  const db = testEnv
    .authenticatedContext('userA', { email: 'usera@example.com', email_verified: true })
    .firestore(DB_ID);

  await assertSucceeds(setDoc(doc(db, 'users', 'userA'), validProfile('userA')));
  await assertSucceeds(getDoc(doc(db, 'users', 'userA')));
  await assertSucceeds(
    updateDoc(doc(db, 'users', 'userA'), {
      waterMl: 1500,
      updatedAt: new Date(Date.now() - 1000),
    }),
  );

  // Unfiltered list on empty subcollections should succeed for owner
  await assertSucceeds(getDocs(collection(db, 'users', 'userA', 'notificationSettings')));
  await assertSucceeds(getDocs(collection(db, 'users', 'userA', 'wellnessLogs')));
  await assertSucceeds(getDocs(collection(db, 'users', 'userA', 'private')));
  await assertSucceeds(
    getDocs(query(collection(db, 'users'), where('uid', '==', 'userA'))),
  );
});

test('rejects future timestamps, immutable createdAt changes, and unverified email', async () => {
  const unverified = testEnv
    .authenticatedContext('userU', { email: 'u@example.com', email_verified: false })
    .firestore(DB_ID);
  await assertFails(setDoc(doc(unverified, 'users', 'userU'), validProfile('userU')));

  const db = testEnv
    .authenticatedContext('userA', { email: 'usera@example.com', email_verified: true })
    .firestore(DB_ID);

  const future = new Date(Date.now() + 60 * 60 * 1000);
  await assertFails(
    setDoc(doc(db, 'users', 'userA'), validProfile('userA', { createdAt: future })),
  );

  await assertSucceeds(setDoc(doc(db, 'users', 'userA'), validProfile('userA')));
  await assertFails(
    updateDoc(doc(db, 'users', 'userA'), {
      createdAt: new Date(Date.now() - 50000),
      updatedAt: new Date(Date.now() - 500),
    }),
  );
});

test('denies cross-user access and enforces verified admin email gate', async () => {
  const userA = testEnv
    .authenticatedContext('userA', { email: 'usera@example.com', email_verified: true })
    .firestore(DB_ID);
  const userB = testEnv
    .authenticatedContext('userB', { email: 'userb@example.com', email_verified: true })
    .firestore(DB_ID);
  const spoofAdmin = testEnv
    .authenticatedContext('spoof', { email: 'moesaffin@gmail.com', email_verified: false })
    .firestore(DB_ID);
  const verifiedAdmin = testEnv
    .authenticatedContext('admin1', { email: 'moesaffin@gmail.com', email_verified: true })
    .firestore(DB_ID);

  await assertSucceeds(setDoc(doc(userA, 'users', 'userA'), validProfile('userA')));
  await assertFails(getDoc(doc(userB, 'users', 'userA')));
  await assertFails(getDocs(collection(userB, 'users', 'userA', 'private')));
  await assertFails(getDoc(doc(spoofAdmin, 'users', 'userA')));
  await assertSucceeds(getDoc(doc(verifiedAdmin, 'users', 'userA')));
  await assertSucceeds(getDocs(collection(verifiedAdmin, 'users')));
});

test('validates notificationSettings, private account, and wellnessLogs schemas', async () => {
  const db = testEnv
    .authenticatedContext('userA', { email: 'usera@example.com', email_verified: true })
    .firestore(DB_ID);
  const past = new Date(Date.now() - 1000);

  await assertSucceeds(
    setDoc(doc(db, 'users', 'userA', 'private', 'account'), {
      uid: 'userA',
      email: 'usera@example.com',
      consentGranted: false,
      createdAt: past,
      updatedAt: past,
    }),
  );
  await assertFails(
    setDoc(doc(db, 'users', 'userA', 'private', 'other'), {
      uid: 'userA',
      email: 'usera@example.com',
      consentGranted: false,
      createdAt: past,
      updatedAt: past,
    }),
  );
  await assertSucceeds(
    setDoc(doc(db, 'users', 'userA', 'notificationSettings', 'hydrate'), {
      uid: 'userA',
      pillar: 'hydrate',
      enabled: true,
      timeOfDay: '09:00',
      intervalMinutes: 120,
      label: 'Drink water',
      createdAt: past,
      updatedAt: past,
    }),
  );
  await assertSucceeds(
    setDoc(doc(db, 'users', 'userA', 'wellnessLogs', 'log1'), {
      uid: 'userA',
      date: '2026-12-26',
      category: 'hydrate',
      metric: 'Water intake',
      value: 250,
      unit: 'ml',
      source: 'Manual',
      createdAt: past,
      updatedAt: past,
    }),
  );
});
