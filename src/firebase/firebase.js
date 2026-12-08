import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB_CMhaQ0hUNx5aTuhC3a5-CtHWwYPZ7OU",
  authDomain: "chat-application-de569.firebaseapp.com",
  projectId: "chat-application-de569",
  storageBucket: "chat-application-de569.firebasestorage.app",
  messagingSenderId: "693914194780",
  appId: "1:693914194780:web:7ecd6fdcee10b850532799",
  measurementId: "G-XMT9GY81DC"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Realtime Database
export const db = getDatabase(app);

export default app;