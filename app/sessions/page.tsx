import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import Link from "next/link";
import NewSessionForm from "./NewSessionForm";
import DeleteButton from "@/app/components/DeleteButton";

export default async function SessionsPage() {
  const { userId } = await verifySession();

  const sessions = await prisma.studySession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { notes: true },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <h1 className="text-2xl font-bold">Study Sessions</h1>
        <NewSessionForm />
        <div className="space-y-3">
          {sessions.map((s) => (
            <div key={s.id} className="bg-white rounded-xl p-4 shadow-sm flex justify-between items-center gap-3">
              <Link href={`/sessions/${s.id}`} className="flex-1 min-w-0 hover:opacity-80 transition">
                <p className="font-medium">{s.topic}</p>
                <p className="text-sm text-gray-500">
                  {s.duration} min &middot;{" "}
                  {new Date(s.createdAt).toLocaleDateString()}
                </p>
              </Link>
              <span className="text-sm text-blue-600 shrink-0">
                {s.notes.length} note{s.notes.length !== 1 ? "s" : ""}
              </span>
              <DeleteButton
                endpoint={`/api/sessions/${s.id}`}
                redirectTo="/sessions"
              />
            </div>
          ))}
          {sessions.length === 0 && (
            <p className="text-gray-500 text-sm">No sessions yet.</p>
          )}
        </div>
      </main>
    </div>
  );
}
