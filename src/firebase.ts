import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

// Firebase project config for react-challenge-160a4
const firebaseConfig = {
  apiKey: "AIzaSyBhlKftxa0GKqnnvj1J9swnTrqARL72G7g",
  authDomain: "react-challenge-160a4.firebaseapp.com",
  projectId: "react-challenge-160a4",
  storageBucket: "react-challenge-160a4.firebasestorage.app",
  messagingSenderId: "208858603043",
  appId: "1:208858603043:web:f58c9c08761b2e12951b96",
  // Realtime Database URL — required when using getDatabase()
  databaseURL: "https://react-challenge-160a4-default-rtdb.firebaseio.com",
};

const app = initializeApp(firebaseConfig);

export const db   = getDatabase(app);
export const auth = getAuth(app);
