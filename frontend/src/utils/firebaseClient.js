import { getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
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
      "Firebase client config is not set in frontend/.env. Please use Email OTP verification or set VITE_FIREBASE_* variables."
    );
  }
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  return getAuth(app);
}

export async function signUpAndSendFirebaseVerification({ email, password, fullName }) {
  const auth = getFirebaseAuthInstance();
  let userCredential;
  try {
    userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (fullName) {
      await updateProfile(userCredential.user, { displayName: fullName });
    }
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      userCredential = await signInWithEmailAndPassword(auth, email, password);
    } else {
      throw err;
    }
  }

  const user = userCredential.user;
  await user.reload();
  if (!user.emailVerified) {
    await sendEmailVerification(user);
  }
  return {
    emailVerified: Boolean(user.emailVerified),
    idToken: user.emailVerified ? await user.getIdToken(true) : "",
    email: user.email,
  };
}

export async function reloadAndGetVerifiedFirebaseToken() {
  const auth = getFirebaseAuthInstance();
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No active Firebase sign-in session. Please submit your email and password first.");
  }
  await user.reload();
  if (!user.emailVerified) {
    return { verified: false, idToken: "" };
  }
  const idToken = await user.getIdToken(true);
  return { verified: true, idToken };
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

export async function resendFirebaseVerification() {
  const auth = getFirebaseAuthInstance();
  if (auth.currentUser) {
    await sendEmailVerification(auth.currentUser);
  }
}

export async function firebaseClientSignOut() {
  if (!isFirebaseConfigured() || getApps().length === 0) return;
  const auth = getAuth(getApps()[0]);
  await signOut(auth);
}
