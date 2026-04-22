export function updateStreak(lastStudiedAt: Date | null, now: Date): number {
  if (!lastStudiedAt) return 1;

  const last = new Date(lastStudiedAt);
  last.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const diffMs = today.getTime() - last.getTime();
  if (diffMs === 0) return 0; // same day, no change
  if (last.getTime() === yesterday.getTime()) return 1; // increment
  return -1; // reset to 1
}
