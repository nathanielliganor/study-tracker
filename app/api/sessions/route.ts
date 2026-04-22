import { NextRequest } from "next/server";
import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { calculateXP, updateStreak } from "@/lib/xp";
import { parsePDF, parseDOCX } from "@/lib/parse";
import path from "path";
import os from "os";
import fs from "fs";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await verifySession();

    const formData = await request.formData();
    const topic = formData.get("topic") as string | null;
    const durationStr = formData.get("duration") as string | null;

    if (!topic || !durationStr) {
      return Response.json({ error: "Missing topic or duration" }, { status: 400 });
    }
    const duration = parseInt(durationStr, 10);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const now = new Date();
    const streakChange = updateStreak(user.lastStudiedAt, now);
    let newStreak = user.streak;
    if (streakChange === -1) newStreak = 1;
    else if (streakChange === 1) newStreak = user.streak + 1;

    const xpGained = calculateXP(duration, newStreak);

    const session = await prisma.studySession.create({
      data: { userId, topic, duration },
    });

    const uploadedFile = formData.get("file") as File | null;
    if (uploadedFile && uploadedFile.size > 0) {
      const ext = path.extname(uploadedFile.name).toLowerCase();
      const tmpPath = path.join(os.tmpdir(), `upload-${Date.now()}${ext}`);
      const buf = Buffer.from(await uploadedFile.arrayBuffer());
      fs.writeFileSync(tmpPath, buf);
      let content = "";
      try {
        if (ext === ".pdf") content = await parsePDF(tmpPath);
        else if (ext === ".docx") content = await parseDOCX(tmpPath);
      } catch (parseErr) {
        console.error("File parsing failed:", parseErr);
      } finally {
        fs.unlink(tmpPath, () => {});
      }
      if (content) {
        await prisma.note.create({
          data: { sessionId: session.id, filename: uploadedFile.name, content },
        });
      }
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        xp: user.xp + xpGained,
        streak: newStreak,
        lastStudiedAt: streakChange !== 0 ? now : user.lastStudiedAt,
      },
    });

    return Response.json({ id: session.id, xpGained });
  } catch (err) {
    console.error("POST /api/sessions error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
