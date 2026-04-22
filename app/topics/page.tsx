import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";

export default async function TopicsPage() {
  const { userId } = await verifySession();

  const sessions = await prisma.studySession.findMany({
    where: { userId },
    include: { notes: true },
  });

  const topicMap: Record<string, { minutes: number; sessions: number; notes: number; last: Date }> = {};
  for (const s of sessions) {
    if (!topicMap[s.topic]) {
      topicMap[s.topic] = { minutes: 0, sessions: 0, notes: 0, last: s.createdAt };
    }
    topicMap[s.topic].minutes += s.duration;
    topicMap[s.topic].sessions += 1;
    topicMap[s.topic].notes += s.notes.length;
    if (s.createdAt > topicMap[s.topic].last) {
      topicMap[s.topic].last = s.createdAt;
    }
  }

  const topics = Object.entries(topicMap).sort((a, b) => b[1].minutes - a[1].minutes);

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-4">
        <h1 className="text-2xl font-bold">Topics</h1>
        {topics.map(([topic, stats]) => (
          <div key={topic} className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-lg">{topic}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {stats.sessions} session{stats.sessions !== 1 ? "s" : ""} &middot;{" "}
                  {stats.notes} note{stats.notes !== 1 ? "s" : ""} &middot; last studied{" "}
                  {new Date(stats.last).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{stats.minutes}</p>
                <p className="text-xs text-gray-400">minutes</p>
              </div>
            </div>
          </div>
        ))}
        {topics.length === 0 && (
          <p className="text-gray-500 text-sm">No topics yet. Start logging sessions!</p>
        )}
      </main>
    </div>
  );
}
