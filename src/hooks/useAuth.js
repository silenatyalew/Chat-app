import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { initPresence } from "../firebase/userService";

// --------------------------------
// useAuth
// Tracks the signed-in user and fires presence tracking
// --------------------------------

export function useAuth() {
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let cleanupPresence = null;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Clean up previous presence listener if switching accounts
      if (cleanupPresence) {
        cleanupPresence();
        cleanupPresence = null;
      }

      setCurrentUser(user);
      setCheckingAuth(false);

      if (user) {
        cleanupPresence = initPresence(user.uid);
      }
    });

    return () => {
      unsubscribe();
      if (cleanupPresence) cleanupPresence();
    };
  }, []);

  return { currentUser, checkingAuth };
}
