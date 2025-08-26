import React, { useState } from 'react';
import { useLocation } from 'wouter';

export default function Login() {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!username || !password) {
      setError("Username and password are required");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Login failed");
      }

      navigate("/admin");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSeedAdmin() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: "admin", password: "admin123" }),
      });

      if (!res.ok && res.status !== 409) {
        throw new Error("Failed to create admin user");
      }

      // Auto-login after successful register or if already exists
      setUsername("admin");
      setPassword("admin123");
      await handleLogin(new Event("submit") as any);
    } catch (err: any) {
      setError(err.message || "Admin setup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8 border">
        <h1 className="text-2xl font-semibold text-center mb-6">Secure Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            className="w-full border rounded px-3 py-2"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
        <button
          onClick={handleSeedAdmin}
          disabled={loading}
          className="w-full border mt-4 py-2 rounded text-gray-700 hover:bg-gray-100"
        >
          Create Default Admin
        </button>
        <div className="text-center text-xs text-gray-500 mt-4">
          Tip: default seeded user is <span className="font-mono">admin</span>
        </div>
      </div>
    </div>
  );
}
