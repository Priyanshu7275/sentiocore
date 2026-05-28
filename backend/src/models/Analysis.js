import mongoose from "mongoose";

const entitySchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    text: { type: String, required: true }
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    inputText: { type: String, required: true },
    sentiment: { type: String, required: true },
    score: { type: Number, required: true },
    entities: { type: [entitySchema], default: [] },
    tokens: { type: [String], default: [] },
    mode: { type: String, enum: ["single", "batch"], required: true }
  },
  {
    timestamps: true
  }
);

export const Analysis = mongoose.model("Analysis", analysisSchema);
