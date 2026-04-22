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

    const note = await prisma.note.findUnique({
      where: { id },
      include: { session: { select: { userId: true } } },
    });
    if (!note || note.session.userId !== userId) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.note.delete({ where: { id } });

    return Response.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/notes/[id] error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
