import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import Link from "next/link";

export default async function NotesPage() {
  const { userId } = await verifySession();

  const notes = await prisma.note.findMany({
    where: { session: { userId } },
    orderBy: { createdAt: "desc" },
    include: { session: { select: { topic: true } } },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-4">
        <h1 className="text-2xl font-bold">Notes</h1>
        {notes.map((note) => (
          <Link key={note.id} href={`/notes/${note.id}`}>
            <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <p className="font-medium">{note.filename}</p>
              <p className="text-sm text-gray-500">
                {note.session.topic} &middot;{" "}
                {new Date(note.createdAt).toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">{note.content}</p>
            </div>
          </Link>
        ))}
        {notes.length === 0 && (
          <p className="text-gray-500 text-sm">No notes yet. Upload files when logging a session.</p>
        )}
      </main>
    </div>
  );
}
