import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

await mongoose.connect(process.env.MONGO_URI);
console.log("Mongo connected");

app.listen(process.env.PORT, () => {
  console.log(`Server on ${process.env.PORT}`);
});