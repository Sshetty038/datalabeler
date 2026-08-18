import mongoose from "mongoose";

const dataPointSchema = new mongoose.Schema(
  {
    datasetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dataset",
      required: true,
      index: true,
    },
    rawText: { type: String, required: true },
    label: {
      type: String,
      enum: ["Positive", "Negative", "Neutral", null],
      default: null,
    },
    labeledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    labeledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// This compound index is the key to performance at scale.
// Instead of scanning every DataPoint in a dataset, MongoDB can jump
// straight to the unlabeled ones for a given dataset using this index.
dataPointSchema.index({ datasetId: 1, label: 1 });

export default mongoose.model("DataPoint", dataPointSchema);
