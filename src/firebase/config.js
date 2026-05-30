import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

// Read Firebase configuration from environment or localStorage
export const getFirebaseConfig = () => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || localStorage.getItem('FB_API_KEY');
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || localStorage.getItem('FB_AUTH_DOMAIN');
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || localStorage.getItem('FB_PROJECT_ID');
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || localStorage.getItem('FB_STORAGE_BUCKET');
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || localStorage.getItem('FB_MESSAGING_SENDER_ID');
  const appId = import.meta.env.VITE_FIREBASE_APP_ID || localStorage.getItem('FB_APP_ID');

  if (!apiKey || !projectId) {
    return null; // Indicates Demo Mode
  }

  return { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId };
};

const config = getFirebaseConfig();

let app = null;
let auth = null;
let db = null;
let isDemoMode = true;

if (config) {
  try {
    app = getApps().length === 0 ? initializeApp(config) : getApp();
    auth = getAuth(app);
    // Initialize Firestore with offline persistent cache enabled
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
      })
    });
    isDemoMode = false;
    console.log("Firebase initialized successfully in live mode.");
  } catch (error) {
    console.error("Firebase initialization failed, falling back to Demo Mode:", error);
  }
} else {
  console.log("No Firebase config found. Running in Offline Demo Mode.");
}

export { app, auth, db, isDemoMode };
