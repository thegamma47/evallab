import { Router } from "express";
import mongoose from "mongoose";
import Dataset from "../models/Dataset.js";
import TestCase from "../models/TestCase.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const validId = (id) => mongoose.isValidObjectId(id);

async function ownDataset(req, res) {
  if (!validId(req.params.id)) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  const ds = await Dataset.findOne({ _id: req.params.id, user: req.userId });
  if (!ds) res.status(404).json({ error: "Dataset not found" });
  return ds;
}

router.post("/", async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const ds = await Dataset.create({ user: req.userId, name, description });
  res.status(201).json({ dataset: ds });
});

router.get("/", async (req, res) => {
  const datasets = await Dataset.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ datasets });
});

router.delete("/:id", async (req, res) => {
  const ds = await ownDataset(req, res);
  if (!ds) return;
  await TestCase.deleteMany({ dataset: ds._id });
  await ds.deleteOne();
  res.json({ ok: true });
});

router.post("/:id/cases", async (req, res) => {
  const ds = await ownDataset(req, res);
  if (!ds) return;
  const { input, expected } = req.body;
  if (!input || !expected) {
    return res.status(400).json({ error: "input and expected required" });
  }
  const tc = await TestCase.create({ dataset: ds._id, user: req.userId, input, expected });
  res.status(201).json({ testCase: tc });
});

router.get("/:id/cases", async (req, res) => {
  const ds = await ownDataset(req, res);
  if (!ds) return;
  const cases = await TestCase.find({ dataset: ds._id }).sort({ createdAt: 1 });
  res.json({ cases });
});

router.delete("/:id/cases/:caseId", async (req, res) => {
  const ds = await ownDataset(req, res);
  if (!ds) return;
  if (!validId(req.params.caseId)) return res.status(400).json({ error: "Invalid id" });
  const del = await TestCase.findOneAndDelete({ _id: req.params.caseId, dataset: ds._id });
  if (!del) return res.status(404).json({ error: "Test case not found" });
  res.json({ ok: true });
});

export default router;