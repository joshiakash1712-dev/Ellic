import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase Application singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

// CRITICAL: Initialize Firestore with HTTP long polling (avoids WebChannel chunked-streaming 10s stalls in proxied/iframe environments) and explicit firestoreDatabaseId
const dbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId?.trim() || undefined;

function createFirestoreInstance() {
  const settings = {
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
  };
  try {
    return dbId ? initializeFirestore(app, settings, dbId) : initializeFirestore(app, settings);
  } catch {
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
}

export const db = createFirestoreInstance();

// Initialize Firebase Authentication singleton
export const auth = getAuth(app);

// Configure Google Auth Provider with recommended scopes
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Error handling conforming to Firebase Security Skill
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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo: currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection validation per Firebase Skill guidelines
async function testFirestoreConnection() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    const isOfflineOrUnavailable =
      error?.code === 'unavailable' ||
      error?.code === 'failed-precondition' ||
      (error instanceof Error && (
        error.message.includes('the client is offline') ||
        error.message.includes('unavailable') ||
        error.message.includes('Could not reach Cloud Firestore backend')
      ));

    if (isOfflineOrUnavailable) {
      console.info('[Firebase] Operating in offline-ready local cache mode while connecting to Cloud Firestore backend.');
    } else {
      console.warn('[Firebase] Connection check notice:', error?.message || error);
    }
  }
}

if (typeof window !== 'undefined') {
  const scheduleConnectionCheck = () => {
    setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        window.addEventListener('online', () => {
          void testFirestoreConnection();
        }, { once: true });
        return;
      }
      void testFirestoreConnection();
    }, 1500);
  };
  scheduleConnectionCheck();
}

export default app;
