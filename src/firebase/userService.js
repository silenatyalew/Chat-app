import { ref, set, get, onValue, onDisconnect, serverTimestamp } from "firebase/database";
import { db } from "./firebase";

// --------------------------------
// Write / update a user record
// Only writes if the record doesn't exist yet (preserves createdAt)
// --------------------------------

export async function writeUser(uid, data) {
  const userRef = ref(db, `users/${uid}`);
  const snapshot = await get(userRef);
  if (!snapshot.exists()) {
    await set(userRef, data);
  }
}

// --------------------------------
// Set presence (online/offline)
// Call this once after the user logs in
// --------------------------------

export function initPresence(uid) {
  const presenceRef = ref(db, `users/${uid}/presence`);
  const connectedRef = ref(db, ".info/connected");

  // When the Firebase connection state changes
  const unsubscribe = onValue(connectedRef, (snapshot) => {
    if (snapshot.val() === true) {
      // Mark online
      set(presenceRef, { online: true, lastSeen: serverTimestamp() });
      // Mark offline automatically when disconnected
      onDisconnect(presenceRef).set({ online: false, lastSeen: serverTimestamp() });
    }
  });

  return unsubscribe;
}

// --------------------------------
// Listen to all users (real-time)
// Returns unsubscribe function
// --------------------------------

export function listenToUsers(currentUid, onUpdate, onError) {
  const usersRef = ref(db, "users");

  const unsubscribe = onValue(
    usersRef,
    (snapshot) => {
      const data = snapshot.val();
      const users = data
        ? Object.values(data).filter((u) => u.uid !== currentUid)
        : [];
      onUpdate(users);
    },
    (error) => {
      console.error("Users listener error:", error);
      onError(error.message);
    }
  );

  return unsubscribe;
}
