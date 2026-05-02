import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../services/api";
import {
  FaUserEdit,
  FaEnvelope,
  FaUser,
  FaLock,
  FaSave,
  FaIdBadge,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function Profile() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
  });

  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(false);

  const loadProfile = async () => {
    try {
      const res = await API.get("/auth/profile");

      setForm({
        name: res.data.name,
        email: res.data.email,
        currentPassword: "",
        newPassword: "",
      });

      setUserRole(res.data.role);
    } catch (err) {
      toast.error("Failed to load profile");
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email) {
      toast.warning("Name and email are required");
      return;
    }

    if (form.newPassword && !form.currentPassword) {
      toast.warning("Current password is required to set a new password");
      return;
    }

    if (form.newPassword && form.newPassword.length < 6) {
      toast.warning("New password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: form.name,
        email: form.email,
      };

      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }

      const res = await API.put("/auth/profile", payload);

      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Profile updated successfully");

      setForm({
        ...form,
        currentPassword: "",
        newPassword: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Edit Profile</h1>
            <p>Manage your account information and password securely.</p>
          </div>
        </div>

        <section className="profile-grid">
          <div className="profile-card">
            <div className="profile-avatar">
              <FaUserEdit />
            </div>

            <h2>{form.name || "User"}</h2>
            <p>{form.email}</p>

            <div className="profile-role">
              <FaIdBadge />
              {userRole === "admin" ? "Administrator" : "User"}
            </div>
          </div>

          <div className="form-panel">
            <form onSubmit={updateProfile}>
              <label>Full Name</label>
              <div className="input-group">
                <FaUser />
                <input
                  type="text"
                  value={form.name}
                  required
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <label>Email Address</label>
              <div className="input-group">
                <FaEnvelope />
                <input
                  type="email"
                  value={form.email}
                  required
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="password-note">
                Leave password fields empty if you do not want to change password.
              </div>

              <label>Current Password</label>
              <div className="input-group">
                <FaLock />
                <input
                  type="password"
                  placeholder="Current password"
                  value={form.currentPassword}
                  onChange={(e) =>
                    setForm({ ...form, currentPassword: e.target.value })
                  }
                />
              </div>

              <label>New Password</label>
              <div className="input-group">
                <FaLock />
                <input
                  type="password"
                  placeholder="New password"
                  value={form.newPassword}
                  onChange={(e) =>
                    setForm({ ...form, newPassword: e.target.value })
                  }
                />
              </div>

              <button className="primary-btn form-btn" disabled={loading}>
                <FaSave /> {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}