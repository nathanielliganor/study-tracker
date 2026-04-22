import { verifySession } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import Nav from "@/app/components/Nav";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
  const { userId } = await verifySession();

  const weeklyGoal = await prisma.weeklyGoal.findFirst({
    where: { userId },
    orderBy: { weekStart: "desc" },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>
        <SettingsForm currentGoal={weeklyGoal?.minutes ?? 300} />
      </main>
    </div>
  );
}
