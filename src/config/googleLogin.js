// src/config/googleLogin.js
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

// ✅ Your Firebase web app config (copy from Firebase Console)
const firebaseConfig = {
  apiKey: "AIzaSyDVQETDmmOANgJJbG5gdNaf2qSNdMx2eWM",
  authDomain: "chat-app-b7649.firebaseapp.com",
  projectId: "chat-app-b7649",
  storageBucket: "chat-app-b7649.firebasestorage.app",
  messagingSenderId: "505455170511",
  appId: "1:505455170511:web:29c0df1a5247ff0b0cb8ba",
  measurementId: "G-ZDVXDV70PG",
};

// Initialize Firebase app
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Initialize Firebase Authentication and provider
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Export a helper function
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    console.log("✅ User signed in:", user);
    return user; // You can return this user to use it in components
  } catch (error) {
    console.error("❌ Google sign-in error:", error);
    throw error;
  }
};

// Global Auth State Listener Calls `callback(user)` whenever login/logout happens.
export const listenForAuthChanges = (callback) => {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      console.log("👤 Firebase Auth user:", user.displayName);
      callback(user);
    } else {
      console.log("🚪 User signed out");
      callback(null);
    }
  });
};

//  Logout helper

export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log("✅ User signed out");
  } catch (error) {
    console.error("❌ Error during sign-out:", error);
  }
};

// Also export auth if needed elsewhere
export { auth };
