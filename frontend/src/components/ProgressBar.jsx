export default function ProgressBar({ labeled, total, percent }) {
  return (
    <div className="progress-wrap">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div className="progress-label">
        <span>{labeled} / {total} labeled</span>
        <span>{percent}%</span>
      </div>
    </div>
  );
}
