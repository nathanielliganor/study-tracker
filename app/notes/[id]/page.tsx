import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import { notFound } from "next/navigation";
import DeleteButton from "@/app/components/DeleteButton";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId } = await verifySession();

  const note = await prisma.note.findUnique({
    where: { id },
    include: { session: true },
  });

  if (!note || note.session.userId !== userId) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-8 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{note.filename}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {note.session.topic} &middot;{" "}
              {new Date(note.createdAt).toLocaleString()}
            </p>
          </div>
          <DeleteButton
            endpoint={`/api/notes/${note.id}`}
            redirectTo="/notes"
            label="Delete note"
          />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <pre className="whitespace-pre-wrap text-sm text-gray-800">{note.content}</pre>
        </div>
      </main>
    </div>
  );
}
