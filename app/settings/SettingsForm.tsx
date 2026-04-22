"use client";
import { useState } from "react";

export default function SettingsForm({ currentGoal }: { currentGoal: number }) {
  const [goalMsg, setGoalMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  async function handleGoal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch("/api/settings", {
      method: "POST",
      body: JSON.stringify({ type: "goal", minutes: Number(formData.get("minutes")) }),
      headers: { "Content-Type": "application/json" },
    });
    setGoalMsg(res.ok ? "Goal updated!" : "Failed to update.");
  }

  async function handlePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch("/api/settings", {
      method: "POST",
      body: JSON.stringify({
        type: "password",
        current: formData.get("current"),
        next: formData.get("next"),
      }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    setPwMsg(data.message ?? (res.ok ? "Password updated!" : "Failed."));
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Weekly Goal</h2>
        <form onSubmit={handleGoal} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Target minutes per week</label>
            <input
              name="minutes"
              type="number"
              min={1}
              defaultValue={currentGoal}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Save Goal
          </button>
          {goalMsg && <p className="text-sm text-green-600">{goalMsg}</p>}
        </form>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Change Password</h2>
        <form onSubmit={handlePassword} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Current password</label>
            <input name="current" type="password" required className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">New password</label>
            <input name="next" type="password" required minLength={6} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Update Password
          </button>
          {pwMsg && <p className="text-sm text-green-600">{pwMsg}</p>}
        </form>
      </div>
    </div>
  );
}
