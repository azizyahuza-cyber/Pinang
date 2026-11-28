import {
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from './firebaseClient';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive.file'
];

const provider = new GoogleAuthProvider();
SCOPES.forEach(scope => provider.addScope(scope));
provider.setCustomParameters({
  login_hint: 'azizyahuza@gmail.com',
  prompt: 'consent'
});

let isSigningIn = false;
// Store OAuth access token strictly in memory (never in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;
let cachedFirebaseUser: FirebaseUser | null = null;

export const initGoogleAuth = (
  onFirebaseAuthReady?: (user: FirebaseUser, hasDriveToken: boolean) => void,
  onFirebaseSignedOut?: () => void
) => {
  return onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
    cachedFirebaseUser = user;
    if (user) {
      if (cachedAccessToken) {
        if (onFirebaseAuthReady) onFirebaseAuthReady(user, true);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onFirebaseAuthReady) onFirebaseAuthReady(user, false);
      }
    } else {
      cachedAccessToken = null;
      if (onFirebaseSignedOut) onFirebaseSignedOut();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: FirebaseUser; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google Drive. Pastikan Anda mencentang izin Google Drive saat login.');
    }
    cachedAccessToken = credential.accessToken;
    cachedFirebaseUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Google sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getGoogleAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCurrentGoogleUser = (): FirebaseUser | null => {
  return cachedFirebaseUser || auth.currentUser;
};

export const googleSignOut = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  cachedFirebaseUser = null;
};
