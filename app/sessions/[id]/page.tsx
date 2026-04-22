import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import { notFound } from "next/navigation";

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId } = await verifySession();

  const session = await prisma.studySession.findUnique({
    where: { id },
    include: { notes: true },
  });

  if (!session || session.userId !== userId) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{session.topic}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {session.duration} minutes &middot;{" "}
            {new Date(session.createdAt).toLocaleString()}
          </p>
        </div>

        <section>
          <h2 className="text-lg font-semibold mb-3">Notes</h2>
          {session.notes.length === 0 && (
            <p className="text-gray-500 text-sm">No notes attached.</p>
          )}
          {session.notes.map((note) => (
            <div key={note.id} className="bg-white rounded-xl p-5 shadow-sm mb-4">
              <p className="font-medium text-sm text-gray-600 mb-2">{note.filename}</p>
              <pre className="whitespace-pre-wrap text-sm text-gray-800 max-h-96 overflow-y-auto">
                {note.content}
              </pre>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
