import admin from 'firebase-admin';
import { env } from './env.js';

const isConfigured =
  env.FIREBASE_PROJECT_ID !== 'PASTE_HERE' &&
  env.FIREBASE_CLIENT_EMAIL !== 'PASTE_HERE' &&
  env.FIREBASE_PRIVATE_KEY !== 'PASTE_HERE';

if (isConfigured && !admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY,
    }),
  });
}

export const verifyFirebaseIdToken = async (idToken) => {
  if (!admin.apps.length) {
    const err = new Error('Firebase Admin is not configured');
    err.status = 500;
    throw err;
  }
  return admin.auth().verifyIdToken(idToken);
};
