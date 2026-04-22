"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type Props = {
  data: { topic: string; minutes: number }[];
};

export default function TopicChart({ data }: Props) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Time by Topic</h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
          <XAxis dataKey="topic" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} unit=" min" />
          <Tooltip formatter={(v) => [`${v} min`, "Duration"]} />
          <Bar dataKey="minutes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
