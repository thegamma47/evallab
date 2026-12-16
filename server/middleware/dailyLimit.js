import Usage from "../models/Usage.js";

const today = () => new Date().toISOString().slice(0, 10);
export const dailyLimit = () => Number(process.env.DAILY_CALL_LIMIT || 100);

export async function getRemaining(userId) {
  const u = await Usage.findOne({ user: userId, date: today() });
  return Math.max(0, dailyLimit() - (u?.count || 0));
}

export async function consume(userId, n) {
  await Usage.findOneAndUpdate(
    { user: userId, date: today() },
    { $inc: { count: n } },
    { upsert: true }
  );
}