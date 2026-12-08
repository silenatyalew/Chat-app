import { useEffect, useState } from "react";
import { listenToUsers } from "../firebase/userService";

// --------------------------------
// useUsers
// Real-time list of all other registered users
// Handles search filtering internally
// --------------------------------

export function useUsers(currentUser) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      setUsers([]);
      setLoading(false);
      setError("");
      setSelectedUser(null);
      return;
    }

    setLoading(true);
    setError("");

    const unsubscribe = listenToUsers(
      currentUser.uid,
      (updatedUsers) => {
        setUsers(updatedUsers);

        // Only keep selectedUser if that user still exists in the list.
        // Never auto-select — the user must click a contact explicitly.
        setSelectedUser((prev) => {
          if (!prev) return null;
          return updatedUsers.find((u) => u.uid === prev.uid) || null;
        });

        setLoading(false);
      },
      (errorMessage) => {
        setError(errorMessage);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const filteredUsers = users.filter((u) =>
    (u.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return {
    users,
    filteredUsers,
    loading,
    error,
    search,
    setSearch,
    selectedUser,
    setSelectedUser,
  };
}
