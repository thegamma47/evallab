import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import datasetRoutes from "./routes/datasets.js";
import runRoutes from "./routes/runs.js";

const app = express();
const origins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : true;
app.use(cors({ origin: origins }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/datasets", datasetRoutes);
app.use("/api/runs", runRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

await mongoose.connect(process.env.MONGO_URI);
console.log("Mongo connected");

app.listen(process.env.PORT, () => {
  console.log(`Server on ${process.env.PORT}`);
});