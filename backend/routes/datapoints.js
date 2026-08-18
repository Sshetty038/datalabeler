import express from "express";
import DataPoint from "../models/DataPoint.js";

const router = express.Router();

// GET /api/datasets/:id/next
// Returns exactly ONE unlabeled datapoint for this dataset.
//
// Why this scales: because DataPoint has an index on { datasetId, label },
// MongoDB uses that index to jump directly to matching documents instead of
// scanning the whole collection. Even with millions of datapoints, this stays fast.
router.get("/datasets/:id/next", async (req, res) => {
  try {
    const { id } = req.params;

    const next = await DataPoint.findOne({ datasetId: id, label: null })
      .sort({ _id: 1 }) // stable order, oldest-inserted first
      .lean();

    if (!next) {
      return res.json({ done: true, dataPoint: null });
    }

    res.json({ done: false, dataPoint: next });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/datapoints/:id
// Body: { label: "Positive" | "Negative" | "Neutral", userId }
// This is the "Annotator labels an item" step of the pipeline.
router.patch("/datapoints/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { label, userId } = req.body;

    const validLabels = ["Positive", "Negative", "Neutral"];
    if (!validLabels.includes(label)) {
      return res.status(400).json({ error: "label must be Positive, Negative, or Neutral" });
    }

    const updated = await DataPoint.findByIdAndUpdate(
      id,
      { label, labeledBy: userId || null, labeledAt: new Date() },
      { new: true }
    );

    if (!updated) return res.status(404).json({ error: "DataPoint not found" });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
