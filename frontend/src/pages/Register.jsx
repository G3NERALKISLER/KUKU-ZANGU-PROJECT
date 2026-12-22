import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      await api.post("/auth/register/", form);
      await login(form.username, form.password);
      navigate("/");
    } catch (err) {
      const data = err.response?.data;
      const first = data && Object.values(data).flat()[0];
      setError(first || "Could not create the account.");
      setLoading(false);
    }
  }

    return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>KUKU ZANGU</h1>
        <p className="muted">Create your farm account</p>
        {error && <p className="error">{error}</p>}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" value={form.username} onChange={update("username")} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email (optional)</label>
          <input id="email" type="email" value={form.email} onChange={update("email")} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={update("password")}
            required
          />
        </div>
        <button type="submit" className="primary">Sign up</button>
        {loading && <p className="loading">Creating account please wait...</p>}
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}