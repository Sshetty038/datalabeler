import { useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import ManagerView from "./pages/ManagerView.jsx";
import AnnotatorView from "./pages/AnnotatorView.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("datalabeler_user");
    return saved ? JSON.parse(saved) : null;
  });
  const navigate = useNavigate();

  function handleLogin(u) {
    setUser(u);
    localStorage.setItem("datalabeler_user", JSON.stringify(u));
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem("datalabeler_user");
    navigate("/login");
  }

  return (
    <div className="app-shell">
      {user && (
        <nav className="topbar">
          <Link to="/" className="brand">DataLabeler</Link>
          <div className="topbar-links">
            {user.role === "manager" && <Link to="/manager">Manager</Link>}
            <Link to="/annotate">Annotate</Link>
          </div>
          <div className="topbar-user">
            <span>{user.username} · {user.role}</span>
            <button onClick={handleLogout} className="ghost-btn">Log out</button>
          </div>
        </nav>
      )}

      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route
          path="/manager"
          element={user ? <ManagerView user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/annotate"
          element={user ? <AnnotatorView user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/"
          element={
            <Navigate to={user ? (user.role === "manager" ? "/manager" : "/annotate") : "/login"} />
          }
        />
      </Routes>
    </div>
  );
}
