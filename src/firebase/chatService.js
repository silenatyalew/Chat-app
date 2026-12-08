import { ref, set, get, push, onValue } from "firebase/database";
import { db } from "./firebase";

// --------------------------------
// Deterministic chat ID for two users
// Always the same regardless of who opens the chat first
// --------------------------------

export function getChatId(uid1, uid2) {
  return [uid1, uid2].sort().join("_");
}

// --------------------------------
// Ensure participants record exists for this chat
// If the chat is new, create participants
// If the chat exists, verify both users are in it
// --------------------------------

async function ensureParticipants(chatId, uid1, uid2) {
  const participantsRef = ref(db, `chats/${chatId}/participants`);
  const snapshot = await get(participantsRef);

  if (!snapshot.exists()) {
    // New chat — write both participants
    // The rule allows this because data does not exist yet
    await set(participantsRef, {
      [uid1]: true,
      [uid2]: true,
    });
    return;
  }

  // Existing chat — verify both users belong here
  const participants = snapshot.val();
  if (participants[uid1] !== true || participants[uid2] !== true) {
    throw new Error("You are not authorized to access this chat.");
  }
}

// --------------------------------
// Subscribe to messages for a conversation
// Initializes the chat if it does not exist yet
// Returns an unsubscribe function
// --------------------------------

export async function listenToMessages(currentUid, otherUid, onUpdate, onError) {
  const chatId = getChatId(currentUid, otherUid);

  await ensureParticipants(chatId, currentUid, otherUid);

  const messagesRef = ref(db, `chats/${chatId}/messages`);

  const unsubscribe = onValue(
    messagesRef,
    (snapshot) => {
      const data = snapshot.val();
      const messages = data
        ? Object.entries(data)
            .map(([id, msg]) => ({ id, ...msg }))
            .sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0))
        : [];
      onUpdate(messages);
    },
    (error) => {
      console.error("Messages listener error:", error);
      onError(error.message);
    }
  );

  return unsubscribe;
}

// --------------------------------
// Send a message
// The participants record must already exist (created by listenToMessages)
// --------------------------------

export async function sendMessage(currentUid, otherUid, text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const chatId = getChatId(currentUid, otherUid);
  const messagesRef = ref(db, `chats/${chatId}/messages`);
  const newRef = push(messagesRef);

  await set(newRef, {
    senderId: currentUid,
    receiverId: otherUid,
    text: trimmed,
    timestamp: Date.now(),
  });
}
