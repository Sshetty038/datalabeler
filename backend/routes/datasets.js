import express from "express";
import mongoose from "mongoose";
import Dataset from "../models/Dataset.js";
import DataPoint from "../models/DataPoint.js";

const router = express.Router();

// POST /api/datasets
// Creates a new empty dataset owned by a manager.
router.post("/", async (req, res) => {
  try {
    const { name, ownerId } = req.body;
    if (!name || !ownerId) {
      return res.status(400).json({ error: "name and ownerId are required" });
    }
    const dataset = await Dataset.create({ name, ownerId });
    res.status(201).json(dataset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/datasets
// Lists all datasets along with a progress summary for each.
// Uses a single aggregation pipeline instead of N+1 queries.
router.get("/", async (req, res) => {
  try {
    const datasets = await Dataset.find().sort({ createdAt: -1 }).lean();

    const progressByDataset = await DataPoint.aggregate([
      {
        $group: {
          _id: "$datasetId",
          total: { $sum: 1 },
          labeled: {
            $sum: { $cond: [{ $ne: ["$label", null] }, 1, 0] },
          },
        },
      },
    ]);

    const progressMap = new Map(
      progressByDataset.map((p) => [p._id.toString(), p])
    );

    const result = datasets.map((d) => {
      const progress = progressMap.get(d._id.toString()) || { total: 0, labeled: 0 };
      return {
        ...d,
        total: progress.total,
        labeled: progress.labeled,
        percentComplete:
          progress.total === 0 ? 0 : Math.round((progress.labeled / progress.total) * 100),
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/datasets/:id/progress
// Lightweight endpoint for polling a single dataset's completion status.
router.get("/:id/progress", async (req, res) => {
  try {
    const { id } = req.params;
    const total = await DataPoint.countDocuments({ datasetId: id });
    const labeled = await DataPoint.countDocuments({ datasetId: id, label: { $ne: null } });
    res.json({
      total,
      labeled,
      percentComplete: total === 0 ? 0 : Math.round((labeled / total) * 100),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/datasets/:id/datapoints/bulk
// Body: { texts: ["text 1", "text 2", ...] }
// This is the "Manager uploads raw items" step of the pipeline.
router.post("/:id/datapoints/bulk", async (req, res) => {
  try {
    const { id } = req.params;
    const { texts } = req.body;

    if (!Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({ error: "texts must be a non-empty array" });
    }

    const dataset = await Dataset.findById(id);
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });

    const docs = texts
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((rawText) => ({
        datasetId: new mongoose.Types.ObjectId(id),
        rawText,
      }));

    const inserted = await DataPoint.insertMany(docs);
    res.status(201).json({ insertedCount: inserted.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
