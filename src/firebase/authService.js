import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import { writeUser } from "./userService";

// --------------------------------
// Friendly error messages
// --------------------------------

function friendlyError(code) {
  const map = {
    "auth/email-already-in-use": "That email is already registered.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/too-many-requests": "Too many attempts — please try again later.",
    "auth/network-request-failed": "Network error — check your connection.",
  };
  return map[code] || "Something went wrong. Please try again.";
}

// --------------------------------
// Register
// --------------------------------

export async function register(name, email, password) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name });
  await writeUser(result.user.uid, {
    uid: result.user.uid,
    name,
    email,
    createdAt: Date.now(),
  });
  return result.user;
}

// --------------------------------
// Login
// --------------------------------

export async function login(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  // Ensure user record exists (handles accounts created outside the app)
  await writeUser(result.user.uid, {
    uid: result.user.uid,
    name: result.user.displayName || "",
    email: result.user.email || email,
    createdAt: Date.now(),
  });
  return result.user;
}

// --------------------------------
// Logout
// --------------------------------

export async function logout() {
  await signOut(auth);
}

// --------------------------------
// Re-export helper
// --------------------------------

export { friendlyError };
