import { Router } from "express";
import mongoose from "mongoose";
import Dataset from "../models/Dataset.js";
import TestCase from "../models/TestCase.js";
import Run from "../models/Run.js";
import { requireAuth } from "../middleware/auth.js";
import { getRemaining, consume, dailyLimit, getGlobalRemaining } from "../middleware/dailyLimit.js";
import { callModel } from "../services/llm.js";

const router = Router();
router.use(requireAuth);

const norm = (s) => s.toLowerCase().replace(/[.!?\s]+$/g, "").trim();

router.get("/usage", async (req, res) => {
  const remaining = await getRemaining(req.userId);
  res.json({ limit: dailyLimit(), remaining });
});

router.post("/", async (req, res) => {
  const { datasetId, prompt, models } = req.body;
  const allowed = (process.env.ALLOWED_MODELS || "").split(",").map((m) => m.trim());

  if (!mongoose.isValidObjectId(datasetId) || !prompt) {
    return res.status(400).json({ error: "datasetId and prompt required" });
  }
  if (!Array.isArray(models) || models.length < 1 || models.length > 2 ||
      !models.every((m) => allowed.includes(m))) {
    return res.status(400).json({ error: "Pick 1 or 2 allowed models", allowed });
  }

  const ds = await Dataset.findOne({ _id: datasetId, user: req.userId });
  if (!ds) return res.status(404).json({ error: "Dataset not found" });

  const cases = await TestCase.find({ dataset: ds._id }).limit(10);
  if (!cases.length) return res.status(400).json({ error: "Dataset has no test cases" });

  const needed = cases.length * models.length;
  const remaining = await getRemaining(req.userId);
  if (needed > remaining) {
    return res.status(429).json({
      error: "Daily demo quota reached. Please try again tomorrow.",
      needed,
      remaining,
    });
  }
  const globalRemaining = await getGlobalRemaining();
if (needed > globalRemaining) {
  return res.status(429).json({ error: "Daily demo quota reached. Please try again tomorrow." });
}
  await consume(req.userId, needed);

  const results = [];
  for (const tc of cases) {
    const outputs = await Promise.all(
      models.map(async (model) => {
        const r = await callModel(model, prompt, tc.input);
        return {
          model,
          output: r.output,
          error: r.error,
          latencyMs: r.latencyMs,
          pass: !r.error && norm(r.output) === norm(tc.expected),
        };
      })
    );
    results.push({ input: tc.input, expected: tc.expected, outputs });
  }

  const summary = models.map((model) => {
    const rows = results.map((r) => r.outputs.find((o) => o.model === model));
    return {
      model,
      passed: rows.filter((o) => o.pass).length,
      total: rows.length,
      avgLatencyMs: Math.round(rows.reduce((a, o) => a + o.latencyMs, 0) / rows.length),
    };
  });

  const run = await Run.create({ user: req.userId, dataset: ds._id, prompt, results, summary });
  res.status(201).json({ run });
});

router.get("/", async (req, res) => {
  const runs = await Run.find({ user: req.userId }).sort({ createdAt: -1 }).limit(20).select("-results");
  res.json({ runs });
});

export default router;