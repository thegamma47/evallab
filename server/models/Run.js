import mongoose from "mongoose";

const runSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dataset: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", required: true },
    prompt: { type: String, required: true },
    results: { type: Array, default: [] },
    summary: { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Run", runSchema);