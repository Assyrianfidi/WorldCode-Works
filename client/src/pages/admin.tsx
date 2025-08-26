import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

type ContactT = { id: string; name: string; email: string; phone?: string; message: string; createdAt?: string };

function useAdminStatus() {
  return useQuery({
    queryKey: ["admin-status"],
    queryFn: async () => {
      const res = await fetch("/api/admin/status", { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    },
  });
}

function useAdminContacts(q: string) {
  return useQuery({
    queryKey: ["admin-contacts", q],
    queryFn: async () => {
      const url = q ? `/api/admin/contacts?q=${encodeURIComponent(q)}` : "/api/admin/contacts";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json() as { ok: boolean; contacts: ContactT[] };
      return data.contacts;
    },
  });
}

function useContactStats() {
  return useQuery({
    queryKey: ["admin-contacts-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/contacts/stats", { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json() as { ok: boolean; stats: { total: number; latestCreatedAt: string | null } };
      return data.stats;
    },
  });
}

export default function Admin() {
  const [q, setQ] = useState("");
  const { data: status, error: statusError, isLoading: statusLoading } = useAdminStatus();
  const { data: contacts, error: contactsError, isLoading: contactsLoading } = useAdminContacts(q);
  const { data: stats, error: statsError, isLoading: statsLoading } = useContactStats();
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const qc = useQueryClient();

  useEffect(() => {
    const err = (statusError || contactsError || statsError) as Error | undefined;
    if (err) {
      if (err.message === "401") setAuthMsg("You must be logged in to view admin.");
      else if (err.message === "403") setAuthMsg("You are not authorized to view admin.");
      else setAuthMsg("Failed to load admin data.");
    } else {
      setAuthMsg(null);
    }
  }, [statusError, contactsError, statsError]);

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/contacts/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-contacts"] });
      qc.invalidateQueries({ queryKey: ["admin-contacts-stats"] });
    },
  });

  const latestStr = useMemo(() => {
    if (!stats?.latestCreatedAt) return "—";
    try { return new Date(stats.latestCreatedAt).toLocaleString(); } catch { return String(stats.latestCreatedAt); }
  }, [stats]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Admin Dashboard</h1>

      {authMsg && (
        <div className="rounded border border-yellow-400 bg-yellow-50 text-yellow-800 p-3 mb-4 flex items-center justify-between gap-4">
          <span>{authMsg}</span>
          <a href="/login" className="shrink-0 inline-flex items-center px-3 py-1.5 text-sm rounded border border-blue-300 text-blue-700 hover:bg-blue-50">Go to Login</a>
        </div>
      )}

      <section className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded border p-4 bg-white">
          <div className="text-sm text-gray-500">Total contacts</div>
          {statsLoading ? <div className="text-xl">…</div> : <div className="text-2xl font-semibold">{stats?.total ?? 0}</div>}
        </div>
        <div className="rounded border p-4 bg-white">
          <div className="text-sm text-gray-500">Latest message</div>
          {statsLoading ? <div className="text-xl">…</div> : <div className="text-base">{latestStr}</div>}
        </div>
        <div className="rounded border p-4 bg-white">
          <div className="text-sm text-gray-500">System</div>
          {statusLoading ? <div className="text-xl">…</div> : <div className="text-base">OK at {new Date(status?.ts ?? Date.now()).toLocaleTimeString()}</div>}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 gap-2">
          <h2 className="text-xl font-medium">Contacts</h2>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, or message…"
            className="border rounded px-3 py-2 text-sm w-72 max-w-full"
          />
        </div>

        {contactsLoading ? (
          <p>Loading contacts…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 text-left border-b">Name</th>
                  <th className="px-3 py-2 text-left border-b">Email</th>
                  <th className="px-3 py-2 text-left border-b">Phone</th>
                  <th className="px-3 py-2 text-left border-b">Message</th>
                  <th className="px-3 py-2 text-left border-b w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts?.map((c) => (
                  <tr key={c.id} className="odd:bg-white even:bg-gray-50">
                    <td className="px-3 py-2 border-b">{c.name}</td>
                    <td className="px-3 py-2 border-b">{c.email}</td>
                    <td className="px-3 py-2 border-b">{c.phone ?? ""}</td>
                    <td className="px-3 py-2 border-b whitespace-pre-wrap">{c.message}</td>
                    <td className="px-3 py-2 border-b">
                      <button
                        className="px-2 py-1 text-xs rounded border hover:bg-red-50 text-red-700 border-red-300"
                        onClick={() => mutation.mutate(c.id)}
                        disabled={mutation.isPending}
                        title="Delete contact"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
