import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaRobot } from "react-icons/fa";
import { toast } from "react-toastify";
import API from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/auth/login", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Login successful");

      if (res.data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* LEFT SIDE */}
      <div className="auth-left">
        <div className="floating-card">
          <FaRobot />
          <h1>AI-Powered Complaint & Issue Tracker</h1>
          <p>
            Submit complaints, auto-classify them with AI, track progress, and
            resolve issues faster with a modern dashboard.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="muted">Login to continue to your dashboard</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <div className="input-group">
            <FaEnvelope />
            <input
              type="email"
              placeholder="user@test.com"
              value={form.email}
              required
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <label>Password</label>
          <div className="input-group">
            <FaLock />
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              required
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          <button className="primary-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="switch-text">
          No account? <Link to="/register">Create account</Link>
        </p>
      </div>
    </div>
  );
}