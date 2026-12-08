import { useEffect, useRef, useState } from "react";
import { listenToMessages, sendMessage as firebaseSendMessage } from "../firebase/chatService";

// --------------------------------
// useChat
// Manages messages for a conversation between currentUser and selectedUser
// --------------------------------

export function useChat(currentUser, selectedUser) {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messageAreaRef = useRef(null);

  // Subscribe to messages when the selected conversation changes
  useEffect(() => {
    if (!currentUser || !selectedUser) {
      setMessages([]);
      setError("");
      return;
    }

    let unsubscribe = null;
    let cancelled = false;

    setMessages([]);
    setError("");

    async function subscribe() {
      try {
        const unsub = await listenToMessages(
          currentUser.uid,
          selectedUser.uid,
          (msgs) => {
            if (!cancelled) {
              setMessages(msgs);
              setError("");
            }
          },
          (errorMessage) => {
            if (!cancelled) setError(errorMessage);
          }
        );

        if (!cancelled) {
          unsubscribe = unsub;
        } else {
          unsub(); // was cancelled before we stored it
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Chat subscription error:", err);
          setError(err.message);
        }
      }
    }

    subscribe();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser, selectedUser]);

  // Auto-scroll to bottom when messages arrive
  useEffect(() => {
    const el = messageAreaRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, selectedUser]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || !currentUser || !selectedUser || sending) return;

    setSending(true);
    setError("");

    try {
      await firebaseSendMessage(currentUser.uid, selectedUser.uid, text);
      setInput("");
    } catch (err) {
      console.error("Send error:", err);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return {
    messages,
    error,
    input,
    setInput,
    sending,
    sendMessage,
    messageAreaRef,
  };
}
