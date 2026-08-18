import { useEffect, useState } from "react";
import { api } from "../api.js";
import ProgressBar from "../components/ProgressBar.jsx";

export default function ManagerView({ user }) {
  const [datasets, setDatasets] = useState([]);
  const [newDatasetName, setNewDatasetName] = useState("");
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function refreshDatasets() {
    const data = await api.getDatasets();
    setDatasets(data);
    if (!selectedDatasetId && data.length > 0) {
      setSelectedDatasetId(data[0]._id);
    }
  }

  useEffect(() => {
    refreshDatasets();
    const interval = setInterval(refreshDatasets, 4000); // poll for live progress
    return () => clearInterval(interval);
  }, []);

  async function handleCreateDataset(e) {
    e.preventDefault();
    if (!newDatasetName.trim()) return;
    setLoading(true);
    try {
      const dataset = await api.createDataset(newDatasetName.trim(), user._id);
      setNewDatasetName("");
      await refreshDatasets();
      setSelectedDatasetId(dataset._id);
      setStatus(`Created dataset "${dataset.name}".`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!selectedDatasetId || !bulkText.trim()) return;
    setLoading(true);
    try {
      const lines = bulkText.split("\n").map((l) => l.trim()).filter(Boolean);
      const result = await api.uploadTexts(selectedDatasetId, lines);
      setBulkText("");
      await refreshDatasets();
      setStatus(`Uploaded ${result.insertedCount} item(s).`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Manager console</h1>
          <p className="page-sub">Upload raw text and track labeling progress.</p>
        </div>
      </header>

      <section className="panel">
        <h2>New dataset</h2>
        <form onSubmit={handleCreateDataset} className="inline-form">
          <input
            value={newDatasetName}
            onChange={(e) => setNewDatasetName(e.target.value)}
            placeholder="e.g. Customer Reviews Q1"
          />
          <button className="primary-btn" disabled={loading}>Create</button>
        </form>
      </section>

      <section className="panel">
        <h2>Upload raw text</h2>
        <p className="panel-hint">One item per line. Each line becomes one unlabeled datapoint.</p>
        <form onSubmit={handleUpload} className="upload-form">
          <select value={selectedDatasetId} onChange={(e) => setSelectedDatasetId(e.target.value)}>
            {datasets.length === 0 && <option value="">No datasets yet</option>}
            {datasets.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={6}
            placeholder={"The delivery was fast and the packaging was great.\nI regret buying this product.\nIt's an okay product, nothing special."}
          />
          <button className="primary-btn" disabled={loading || !selectedDatasetId}>
            Upload items
          </button>
        </form>
        {status && <p className="status-text">{status}</p>}
      </section>

      <section className="panel">
        <h2>Datasets</h2>
        {datasets.length === 0 ? (
          <p className="empty-state">No datasets yet — create one above to get started.</p>
        ) : (
          <div className="dataset-list">
            {datasets.map((d) => (
              <div key={d._id} className="dataset-card">
                <div className="dataset-card-top">
                  <span className="dataset-name">{d.name}</span>
                  <span className="dataset-count">{d.total} items</span>
                </div>
                <ProgressBar labeled={d.labeled} total={d.total} percent={d.percentComplete} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
