import { useState } from "react";
import { logout } from "./firebase/authService";
import { getChatId } from "./firebase/chatService";
import { useAuth } from "./hooks/useAuth";
import { useUsers } from "./hooks/useUsers";
import { useChat } from "./hooks/useChat";
import Auth from "./Component/Auth";
import "./App.css";

// --------------------------------
// Helpers
// --------------------------------

function initial(str) {
  return (str || "U").charAt(0).toUpperCase();
}

function formatTime(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// --------------------------------
// Main App
// --------------------------------

function App() {
  const { currentUser, checkingAuth } = useAuth();

  const {
    users,
    filteredUsers,
    loading: loadingUsers,
    error: userError,
    search,
    setSearch,
    selectedUser,
    setSelectedUser,
  } = useUsers(currentUser);

  const {
    messages,
    error: messageError,
    input,
    setInput,
    sending,
    sendMessage,
    messageAreaRef,
  } = useChat(currentUser, selectedUser);

  const [loggingOut, setLoggingOut] = useState(false);

  // --------------------------------
  // Logout
  // --------------------------------

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      alert(`Logout failed: ${error.message}`);
      setLoggingOut(false);
    }
  }

  // --------------------------------
  // Loading screen
  // --------------------------------

  if (checkingAuth) {
    return (
      <div className="loading-screen">
        <h2>ChatApp</h2>
        <p>Loading your account...</p>
      </div>
    );
  }

  // --------------------------------
  // Auth page
  // --------------------------------

  if (!currentUser) {
    return <Auth />;
  }

  const profileInitial =
    initial(currentUser.displayName) !== "U"
      ? initial(currentUser.displayName)
      : initial(currentUser.email);

  // --------------------------------
  // Main application
  // --------------------------------

  return (
    <div className="app-container">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="brand">
          <h2>ChatApp</h2>
          <span>Connect with everyone</span>
        </div>

        {/* My Profile */}

        <div className="profile">

          <div className="profile-avatar">{profileInitial}</div>

          <div className="profile-details">
            <h4>{currentUser.displayName || "My Profile"}</h4>
            <p>Available</p>
            <small>{currentUser.email}</small>
          </div>

          <button
            className="more-btn"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
          >
            {loggingOut ? "..." : "Logout"}
          </button>

        </div>

        {/* Search */}

        <div className="search-box">
          <span>Search:</span>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Contacts heading */}

        <div className="contact-heading">
          <h3>Messages</h3>
          <span>{filteredUsers.length}</span>
        </div>

        {/* Contacts list */}

        <div className="contacts">

          {loadingUsers && (
            <p className="no-users">Loading users...</p>
          )}

          {userError && (
            <p className="auth-error">{userError}</p>
          )}

          {!loadingUsers && !userError && filteredUsers.map((user) => (
            <div
              key={user.uid}
              className={`contact ${selectedUser?.uid === user.uid ? "selected" : ""}`}
              onClick={() => setSelectedUser(user)}
            >
              <div className="contact-avatar">
                {initial(user.name || user.email)}
                {user.presence?.online && <span className="online-dot" />}
              </div>

              <div className="contact-info">
                <h4>{user.name || "Unknown User"}</h4>
                <p>{user.email}</p>
              </div>

              <span className="contact-time">User</span>

            </div>
          ))}

          {!loadingUsers && !userError && filteredUsers.length === 0 && (
            <p className="no-users">
              {users.length === 0
                ? "No registered users yet."
                : "No users found."}
            </p>
          )}

        </div>

        <div className="sidebar-footer">
          <p>ChatApp © 2026</p>
        </div>

      </aside>

      {/* Chat Section */}

      <main className="chat-section">

        {selectedUser ? (
          <>

            {/* Chat Header */}

            <header className="chat-header">

              <small style={{ fontSize: "11px", color: "gray" }}>
                Chat ID: {getChatId(currentUser.uid, selectedUser.uid)}
              </small>

              <div className="header-user">

                <div className="contact-avatar large">
                  {initial(selectedUser.name || selectedUser.email)}
                </div>

                <div>
                  <h3>{selectedUser.name || "Unknown User"}</h3>
                  <p>{selectedUser.email}</p>
                </div>

              </div>

            </header>

            {/* Message Area */}

            <section className="message-area" ref={messageAreaRef}>

              <div className="date-divider">
                <span>Today</span>
              </div>

              {messageError && (
                <p className="auth-error">{messageError}</p>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message-row ${
                    message.senderId === currentUser.uid ? "sent" : "received"
                  }`}
                >
                  <div className="message-bubble">
                    <p>{message.text}</p>
                    <span>{formatTime(message.timestamp)}</span>
                  </div>
                </div>
              ))}

              {messages.length === 0 && !messageError && (
                <div className="empty-chat">
                  <h3>Start a conversation 💬</h3>
                  <p>Send your first message to {selectedUser.name}.</p>
                </div>
              )}

            </section>

            {/* Message Input */}

            <footer className="message-footer">

              <input
                type="text"
                placeholder="Write your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
              />

              <button
                className="send-btn"
                onClick={sendMessage}
                disabled={sending || !input.trim()}
              >
                {sending ? "Sending..." : "Send"}
              </button>

            </footer>

          </>
        ) : (

          <div className="empty-chat">
            <h2>💬 Welcome to ChatApp</h2>
            <p>
              {users.length === 0
                ? "Waiting for other users to register."
                : "Select a user to start chatting."}
            </p>
          </div>

        )}

      </main>

    </div>
  );
}

export default App;
