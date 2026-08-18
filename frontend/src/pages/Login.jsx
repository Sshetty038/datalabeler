import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("annotator");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError("");
    try {
      const user = await api.login(username.trim(), role);
      onLogin(user);
      navigate(user.role === "manager" ? "/manager" : "/annotate");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-mark">DL</div>
        <h1>DataLabeler</h1>
        <p className="login-sub">Sign in to build or label a dataset.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. priya"
              autoFocus
            />
          </label>

          <div className="role-toggle">
            <button
              type="button"
              className={role === "annotator" ? "role-btn active" : "role-btn"}
              onClick={() => setRole("annotator")}
            >
              Annotator
            </button>
            <button
              type="button"
              className={role === "manager" ? "role-btn active" : "role-btn"}
              onClick={() => setRole("manager")}
            >
              Manager
            </button>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Signing in..." : "Enter"}
          </button>
        </form>
      </div>
    </div>
  );
}
