import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import TopicChart from "./TopicChart";

export default async function DashboardPage() {
  const { userId } = await verifySession();

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const sessions = await prisma.studySession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { notes: true },
  });

  const weeklyGoal = await prisma.weeklyGoal.findFirst({
    where: { userId },
    orderBy: { weekStart: "desc" },
  });

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const weeklySessions = await prisma.studySession.findMany({
    where: { userId, createdAt: { gte: weekStart } },
  });
  const weeklyMinutes = weeklySessions.reduce((s, sess) => s + sess.duration, 0);
  const goalMinutes = weeklyGoal?.minutes ?? 300;
  const goalPct = Math.min(Math.round((weeklyMinutes / goalMinutes) * 100), 100);

  const topicMap: Record<string, number> = {};
  const allSessions = await prisma.studySession.findMany({ where: { userId } });
  for (const s of allSessions) {
    topicMap[s.topic] = (topicMap[s.topic] ?? 0) + s.duration;
  }
  const topicData = Object.entries(topicMap).map(([topic, minutes]) => ({
    topic,
    minutes,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <div className="grid grid-cols-3 gap-4">
          <StatCard label="XP" value={user?.xp ?? 0} />
          <StatCard label="Streak" value={`${user?.streak ?? 0} days`} />
          <StatCard label="Weekly Progress" value={`${goalPct}%`} sub={`${weeklyMinutes}/${goalMinutes} min`} />
        </div>

        {topicData.length > 0 && <TopicChart data={topicData} />}

        <section>
          <h2 className="text-lg font-semibold mb-3">Recent Sessions</h2>
          <div className="space-y-2">
            {sessions.map((s) => (
              <div key={s.id} className="bg-white rounded-xl p-4 shadow-sm flex justify-between items-center">
                <div>
                  <p className="font-medium">{s.topic}</p>
                  <p className="text-sm text-gray-500">{s.duration} min &middot; {new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="text-sm text-blue-600">{s.notes.length} note{s.notes.length !== 1 ? "s" : ""}</span>
              </div>
            ))}
            {sessions.length === 0 && (
              <p className="text-gray-500 text-sm">No sessions yet. Log your first study session!</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
