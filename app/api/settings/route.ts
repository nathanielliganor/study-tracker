import { NextRequest } from "next/server";
import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  const { userId } = await verifySession();
  const body = await request.json();

  if (body.type === "goal") {
    const minutes = Number(body.minutes);
    if (!minutes || minutes < 1) {
      return Response.json({ error: "Invalid minutes" }, { status: 400 });
    }
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    await prisma.weeklyGoal.create({ data: { userId, minutes, weekStart } });
    return Response.json({ ok: true });
  }

  if (body.type === "password") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const valid = await bcrypt.compare(body.current, user.password);
    if (!valid) return Response.json({ message: "Current password is incorrect" }, { status: 400 });

    const hashed = await bcrypt.hash(body.next, 12);
    await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
    return Response.json({ message: "Password updated!" });
  }

  return Response.json({ error: "Unknown type" }, { status: 400 });
}
