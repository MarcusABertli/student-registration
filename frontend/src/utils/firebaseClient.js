import { getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
  );
}

export function getFirebaseAuthInstance() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase Google Sign-In is not configured in frontend/.env (VITE_FIREBASE_*)."
    );
  }
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  return getAuth(app);
}

export async function signInWithGoogleFirebase() {
  const auth = getFirebaseAuthInstance();
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const idToken = await result.user.getIdToken(true);
  return {
    idToken,
    email: result.user.email || "",
    displayName: result.user.displayName || "",
  };
}

export async function firebaseClientSignOut() {
  if (!isFirebaseConfigured() || getApps().length === 0) return;
  const auth = getAuth(getApps()[0]);
  await signOut(auth);
}
