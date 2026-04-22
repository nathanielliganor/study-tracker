"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function NewSessionForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const res = await fetch("/api/sessions", { method: "POST", body: formData });
    setLoading(false);
    if (res.ok) {
      setOpen(false);
      formRef.current?.reset();
      router.refresh();
    } else {
      let message = "Something went wrong";
      try {
        const data = await res.json();
        message = data.error ?? message;
      } catch {
        // server returned no JSON body (e.g. unexpected 500)
      }
      setError(message);
    }
  }

  return (
    <div>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
        >
          + Log Session
        </button>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="bg-white rounded-xl p-6 shadow-sm space-y-4"
        >
          <h2 className="font-semibold text-lg">Log Study Session</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Topic</label>
            <input
              name="topic"
              required
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
            <input
              name="duration"
              type="number"
              min={1}
              required
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Upload Notes (PDF or DOCX, optional)
            </label>
            <input
              name="file"
              type="file"
              accept=".pdf,.docx"
              className="w-full text-sm"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Session"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-lg border hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
