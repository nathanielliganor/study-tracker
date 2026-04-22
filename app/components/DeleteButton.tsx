"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  endpoint: string;   // e.g. "/api/sessions/abc123"
  redirectTo: string; // where to navigate after successful delete
  label?: string;     // button text, defaults to "Delete"
};

export default function DeleteButton({ endpoint, redirectTo, label = "Delete" }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleDelete() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        router.push(redirectTo);
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Delete failed");
        setConfirming(false);
      }
    } catch {
      setError("Network error");
      setConfirming(false);
    } finally {
      setLoading(false);
    }
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="text-sm text-gray-500">Are you sure?</span>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="text-sm font-medium text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded-lg disabled:opacity-50"
        >
          {loading ? "Deleting…" : "Confirm"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={loading}
          className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1 rounded-lg border"
        >
          Cancel
        </button>
        {error && <span className="text-sm text-red-500">{error}</span>}
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-1 rounded-lg border border-red-200 hover:border-red-400 transition"
    >
      {label}
    </button>
  );
}
