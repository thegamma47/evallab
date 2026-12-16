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
export const globalLimit = () => Number(process.env.GLOBAL_DAILY_LIMIT || 300);

export async function getGlobalRemaining() {
  const r = await Usage.aggregate([
    { $match: { date: today() } },
    { $group: { _id: null, total: { $sum: "$count" } } },
  ]);
  return Math.max(0, globalLimit() - (r[0]?.total || 0));
}