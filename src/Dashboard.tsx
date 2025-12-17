import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabaseAdmin } from "./supabaseAdmin";

// ---------------------------
// Types
// ---------------------------
interface UserData {
  id: string;
  email: string;
}

export default function Dashboard() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate(); // ✅ React Router navigation

  // ---------------------------
  // Fetch Users
  // ---------------------------
  const loadUsers = async () => {
    setLoading(true);

    const { data, error } = await supabaseAdmin.auth.admin.listUsers();

    if (error) {
      alert("Failed to load users.");
      setLoading(false);
      return;
    }

    setUsers(
      data.users.map((u: any) => ({
        id: u.id,
        email: u.email ?? "",
      }))
    );

    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ---------------------------
  // Create / Update User
  // ---------------------------
  const handleSave = async () => {
    if (!email.trim()) {
      alert("Email is required");
      return;
    }

    setLoading(true);

    // UPDATE USER
    if (editingId) {
      const updatePayload: any = { email };
      if (password.trim()) updatePayload.password = password;

      const { error } = await supabaseAdmin.auth.admin.updateUserById(
        editingId,
        updatePayload
      );

      if (error) {
        alert("Update failed: " + error.message);
        setLoading(false);
        return;
      }

      alert("User updated!");
      setUsers((prev) =>
        prev.map((u) => (u.id === editingId ? { ...u, email } : u))
      );

      setEditingId(null);
      setEmail("");
      setPassword("");
      setLoading(false);
      return;
    }

    // CREATE NEW USER
    if (!password.trim()) {
      alert("Password is required for new users");
      setLoading(false);
      return;
    }

    const { error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      alert("Error creating user: " + error.message);
      setLoading(false);
      return;
    }

    alert("User created!");
    setEmail("");
    setPassword("");
    await loadUsers();
    setLoading(false);
  };

  // ---------------------------
  // Delete User
  // ---------------------------
  const deleteUser = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);

    if (error) {
      alert("Error deleting user: " + error.message);
      return;
    }

    alert("User deleted!");
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const startEdit = (user: UserData) => {
    setEditingId(user.id);
    setEmail(user.email);
    setPassword("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEmail("");
    setPassword("");
  };

  // ---------------------------
  // LOGOUT → LOGIN PAGE
  // ---------------------------
  const handleLogout = async () => {
    await supabaseAdmin.auth.signOut();
    navigate("/"); // ✅ Redirect to login page
  };

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 800,
        margin: "auto",
        fontFamily: "Arial, sans-serif",
        background: "#000",
        minHeight: "100vh",
        color: "white",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25,
        }}
      >
        <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>
          User Dashboard
        </h1>

        <button
          onClick={handleLogout}
          style={{
            padding: "10px 18px",
            background: "#ff4d4d",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </div>

      {/* Add / Edit Section */}
      <div
        style={{
          marginBottom: 25,
          padding: 20,
          borderRadius: 12,
          background: "#111",
          border: "1px solid #222",
        }}
      >
        <h2 style={{ marginBottom: 15 }}>
          {editingId ? "Update User" : "Add New User"}
        </h2>

        <input
          type="text"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            padding: 12,
            width: "100%",
            marginBottom: 12,
            borderRadius: 8,
            border: "1px solid #444",
            background: "#222",
            color: "white",
          }}
        />

        <input
          type="password"
          placeholder={editingId ? "New Password" : "Password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            padding: 12,
            width: "100%",
            marginBottom: 12,
            borderRadius: 8,
            border: "1px solid #444",
            background: "#222",
            color: "white",
          }}
        />

        <button
          onClick={handleSave}
          style={{
            padding: "10px 18px",
            background: editingId ? "#ffa500" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
            cursor: "pointer",
            marginRight: 10,
          }}
        >
          {editingId ? "Update User" : "Add User"}
        </button>

        {editingId && (
          <button
            onClick={cancelEdit}
            style={{
              padding: "10px 18px",
              background: "gray",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        )}
      </div>

      <h2 style={{ marginBottom: 15 }}>All Users</h2>

      {loading ? (
        <p>Loading users...</p>
      ) : (
        users.map((u) => (
          <div
            key={u.id}
            style={{
              padding: 15,
              marginBottom: 12,
              borderRadius: 10,
              display: "flex",
              justifyContent: "space-between",
              background: "#111",
              border: "1px solid #222",
            }}
          >
            <span>{u.email}</span>

            <div>
              <button
                onClick={() => startEdit(u)}
                style={{
                  background: "green",
                  color: "white",
                  padding: "8px 14px",
                  border: "none",
                  borderRadius: 6,
                  marginRight: 10,
                }}
              >
                Edit
              </button>

              <button
                onClick={() => deleteUser(u.id)}
                style={{
                  background: "red",
                  color: "white",
                  padding: "8px 14px",
                  border: "none",
                  borderRadius: 6,
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
