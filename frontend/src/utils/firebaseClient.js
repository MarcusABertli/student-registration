const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

let firebaseModulesPromise = null;

function loadFirebaseModules() {
  if (!firebaseModulesPromise) {
    firebaseModulesPromise = Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]).then(([appMod, authMod]) => ({ appMod, authMod }));
  }
  return firebaseModulesPromise;
}

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
  );
}

export async function getFirebaseAuthInstance() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase Google Sign-In is not configured in frontend/.env (VITE_FIREBASE_*)."
    );
  }
  const { appMod, authMod } = await loadFirebaseModules();
  const app =
    appMod.getApps().length > 0
      ? appMod.getApps()[0]
      : appMod.initializeApp(firebaseConfig);
  return authMod.getAuth(app);
}

export async function signInWithGoogleFirebase() {
  const { authMod } = await loadFirebaseModules();
  const auth = await getFirebaseAuthInstance();
  const provider = new authMod.GoogleAuthProvider();
  const result = await authMod.signInWithPopup(auth, provider);
  const idToken = await result.user.getIdToken(true);
  return {
    idToken,
    email: result.user.email || "",
    displayName: result.user.displayName || "",
  };
}

export async function firebaseClientSignOut() {
  if (!isFirebaseConfigured()) return;
  const { appMod, authMod } = await loadFirebaseModules();
  if (appMod.getApps().length === 0) return;
  const auth = authMod.getAuth(appMod.getApps()[0]);
  await authMod.signOut(auth);
}
