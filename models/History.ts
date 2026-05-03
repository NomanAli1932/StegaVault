// models/History.ts
import mongoose from "mongoose";

const HistorySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  type: { type: String, enum: ["encode", "decode"], required: true },
  originalMessage: { type: String, default: "" },
  encryptedData: { type: String },
  key: { type: String, required: true },
  imageName: { type: String, default: "image.png" },
  createdAt: { type: Date, default: Date.now },
});

const History = mongoose.models.History || mongoose.model("History", HistorySchema);
export default History;