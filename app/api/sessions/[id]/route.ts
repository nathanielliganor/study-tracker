import { NextRequest } from "next/server";
import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await verifySession();

    const session = await prisma.studySession.findUnique({ where: { id } });
    if (!session || session.userId !== userId) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    // Delete notes first — no cascade configured in schema
    await prisma.note.deleteMany({ where: { sessionId: id } });
    await prisma.studySession.delete({ where: { id } });

    return Response.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/sessions/[id] error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
