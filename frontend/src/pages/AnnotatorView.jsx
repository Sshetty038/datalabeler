import { useEffect, useState } from "react";
import { api } from "../api.js";

const LABELS = [
  { value: "Positive", cls: "stamp-positive" },
  { value: "Negative", cls: "stamp-negative" },
  { value: "Neutral", cls: "stamp-neutral" },
];

export default function AnnotatorView({ user }) {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [current, setCurrent] = useState(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [labeledCount, setLabeledCount] = useState(0);

  useEffect(() => {
    api.getDatasets().then((data) => {
      setDatasets(data);
      if (data.length > 0) setSelectedDatasetId(data[0]._id);
    });
  }, []);

  useEffect(() => {
    if (selectedDatasetId) {
      setLabeledCount(0);
      loadNext(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  async function loadNext(datasetId) {
    setLoading(true);
    try {
      const result = await api.getNextDataPoint(datasetId);
      if (result.done) {
        setDone(true);
        setCurrent(null);
      } else {
        setDone(false);
        setCurrent(result.dataPoint);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLabel(label) {
    if (!current || submitting) return;
    setSubmitting(true);
    try {
      await api.submitLabel(current._id, label, user._id);
      setLabeledCount((c) => c + 1);
      await loadNext(selectedDatasetId);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Annotation station</h1>
          <p className="page-sub">Read the item, choose a label. Next one loads automatically.</p>
        </div>
        <div className="session-count">{labeledCount} labeled this session</div>
      </header>

      <div className="dataset-picker">
        <label>Dataset</label>
        <select value={selectedDatasetId} onChange={(e) => setSelectedDatasetId(e.target.value)}>
          {datasets.length === 0 && <option value="">No datasets available</option>}
          {datasets.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
      </div>

      {loading && <p className="empty-state">Loading next item...</p>}

      {!loading && done && (
        <div className="all-done">
          <div className="all-done-mark">✓</div>
          <h2>All caught up</h2>
          <p>Every item in this dataset has been labeled.</p>
        </div>
      )}

      {!loading && !done && current && (
        <div className="data-card">
          <div className="data-card-tag">ITEM #{current._id.slice(-6)}</div>
          <p className="data-card-text">{current.rawText}</p>

          <div className="stamp-row">
            {LABELS.map((l) => (
              <button
                key={l.value}
                className={`stamp-btn ${l.cls}`}
                disabled={submitting}
                onClick={() => handleLabel(l.value)}
              >
                {l.value}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
