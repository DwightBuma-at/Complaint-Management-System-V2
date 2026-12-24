import admin from 'firebase-admin';
import { env } from './env.js';

let db = null;

const hasFirebaseConfig = Boolean(
  env.FIREBASE_PROJECT_ID &&
    env.FIREBASE_CLIENT_EMAIL &&
    env.FIREBASE_PRIVATE_KEY
);

if (hasFirebaseConfig) {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        // Handle escaped \n from .env or Vercel environment variables
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  }
  db = admin.firestore();
  console.log(
    `[firebase] Connected to Cloud Firestore (${env.FIREBASE_PROJECT_ID})`
  );
} else {
  console.log(
    '[firebase] FIREBASE_* env vars not set — using local JSON fallback in backend/data/'
  );
}

export { db, hasFirebaseConfig };

