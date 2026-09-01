"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { AdminSubmission } from "@/lib/types";

type Filter = "all" | "visible" | "hidden";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AdminApp() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [submissions, setSubmissions] = useState<AdminSubmission[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function loadSubmissions() {
    setLoadError(null);
    const response = await fetch("/api/admin/submissions", { credentials: "include" });
    const data = await response.json();

    if (response.status === 401) {
      setAuthed(false);
      return;
    }

    if (!response.ok) {
      setLoadError(data.error || "Could not load submissions.");
      return;
    }

    setAuthed(true);
    setSubmissions(data.submissions as AdminSubmission[]);
  }

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        await loadSubmissions();
      } catch {
        if (!cancelled) setLoadError("Could not reach the admin API.");
      } finally {
        if (!cancelled) setChecking(false);
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    if (loggingIn) return;

    setLoggingIn(true);
    setLoginError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLoginError(data.error || "Could not sign in.");
        return;
      }
      setPassword("");
      setAuthed(true);
      await loadSubmissions();
    } catch {
      setLoginError("Network error. Try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    setSubmissions([]);
    setQuery("");
    setFilter("all");
  }

  async function setHidden(id: string, hidden: boolean) {
    setPendingId(id);
    setLoadError(null);
    const previous = submissions;
    setSubmissions((rows) =>
      rows.map((row) => (row.id === id ? { ...row, hidden } : row))
    );

    try {
      const response = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, hidden }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmissions(previous);
        setLoadError(data.error || "Could not update visibility.");
        return;
      }
      setSubmissions((rows) =>
        rows.map((row) => (row.id === id ? (data.submission as AdminSubmission) : row))
      );
    } catch {
      setSubmissions(previous);
      setLoadError("Network error. Try again.");
    } finally {
      setPendingId(null);
    }
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return submissions.filter((row) => {
      if (filter === "hidden" && !row.hidden) return false;
      if (filter === "visible" && row.hidden) return false;
      if (!needle) return true;
      return (
        row.student_name.toLowerCase().includes(needle) ||
        row.project_name.toLowerCase().includes(needle)
      );
    });
  }, [submissions, query, filter]);

  const hiddenCount = submissions.filter((row) => row.hidden).length;

  if (checking) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center text-slate-500">
        Checking admin session…
      </p>
    );
  }

  if (!authed) {
    return (
      <form
        onSubmit={handleLogin}
        className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm sm:p-8"
      >
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Instructor sign in
        </h1>
        <p className="mt-2 text-slate-600">
          This page is not linked from the public gallery. Use the password from{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">ADMIN_SECRET</code>.
        </p>
        <label className="mt-6 block text-sm font-semibold text-slate-800" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15"
        />
        {loginError && (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {loginError}
          </p>
        )}
        <button
          type="submit"
          disabled={loggingIn}
          className="mt-5 w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {loggingIn ? "Signing in…" : "Sign in"}
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Hide projects
          </h1>
          <p className="mt-2 text-slate-600">
            Hidden projects stay in the database but do not appear in the class gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          Sign out
        </button>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by student or project name"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15 sm:max-w-sm"
        />
        <div className="flex gap-2">
          {(
            [
              ["all", `All (${submissions.length})`],
              ["visible", `Visible (${submissions.length - hiddenCount})`],
              ["hidden", `Hidden (${hiddenCount})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                filter === value
                  ? "bg-teal-700 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loadError && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {loadError}
        </p>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center text-slate-500">
          No matching projects.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-semibold text-slate-900">
                    {row.project_name}
                  </p>
                  {row.hidden && (
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500">
                  {row.student_name} · {row.artifact_type} · {formatDate(row.created_at)}
                </p>
                <a
                  href={row.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block truncate text-sm text-teal-800 hover:underline"
                >
                  {row.project_url}
                </a>
              </div>
              <button
                type="button"
                disabled={pendingId === row.id}
                onClick={() => setHidden(row.id, !row.hidden)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
                  row.hidden
                    ? "bg-teal-700 text-white hover:bg-teal-800"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {pendingId === row.id
                  ? "Saving…"
                  : row.hidden
                    ? "Show in gallery"
                    : "Hide from gallery"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
