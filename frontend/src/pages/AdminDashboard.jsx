import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";
import {
  FaClipboardList,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSpinner,
  FaSearch,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadComplaints = async () => {
    try {
      const res = await API.get("/complaints");
      setComplaints(res.data);
    } catch (err) {
      toast.error("Failed to load complaints");
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const updateStatus = async (id, status) => {
    const adminResponse = window.prompt("Enter admin response:");

    if (!adminResponse) {
      toast.warning("Response is required");
      return;
    }

    try {
      await API.put(`/complaints/${id}/status`, {
        status,
        adminResponse,
      });

      toast.success(`Marked as ${status}`);
      loadComplaints();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const deleteComplaint = async (id) => {
    const confirmDelete = window.confirm("Delete this complaint?");

    if (!confirmDelete) return;

    try {
      await API.delete(`/complaints/${id}`);
      toast.success("Complaint deleted");
      loadComplaints();
    } catch (err) {
      toast.error("Failed to delete complaint");
    }
  };

  const shortText = (text, limit = 90) => {
    if (!text) return "";
    return text.length > limit ? text.substring(0, limit) + "..." : text;
  };

  const filtered = complaints.filter((c) => {
    const matchesSearch = `${c.title} ${c.description} ${c.category} ${c.priority} ${c.status}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus = statusFilter === "All" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const progress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;
  const high = complaints.filter((c) => c.priority === "High").length;

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Complaints</h1>
            <p>View, filter, update and resolve all submitted complaints.</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <FaClipboardList />
            <div>
              <h3>{complaints.length}</h3>
              <p>Total</p>
            </div>
          </div>

          <div className="stat-card danger">
            <FaExclamationTriangle />
            <div>
              <h3>{high}</h3>
              <p>High Priority</p>
            </div>
          </div>

          <div className="stat-card info">
            <FaSpinner />
            <div>
              <h3>{progress}</h3>
              <p>In Progress</p>
            </div>
          </div>

          <div className="stat-card success">
            <FaCheckCircle />
            <div>
              <h3>{resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        <div className="admin-filters">
          <div className="search-box">
            <FaSearch />
            <input
              placeholder="Search complaints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Rejected</option>
          </select>
        </div>

        <section className="panel">
          <h2>All Complaints</h2>

          {filtered.length === 0 ? (
            <p className="empty-text">No complaints found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>User</th>
                    <th>AI Result</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.title}</strong>
                        <p>{shortText(item.summary || item.description, 95)}</p>

                        <Link className="view-btn" to={`/complaints/${item._id}`}>
                          View Details
                        </Link>
                      </td>

                      <td>
                        {item.user?.name}
                        <br />
                        <small>{item.user?.email}</small>
                      </td>

                      <td>
                        <div className="tags vertical">
                          <span>{item.category}</span>
                          <span>{item.priority}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`status ${item.status
                            .replaceAll(" ", "-")
                            .toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <div className="action-group">
                          <button onClick={() => updateStatus(item._id, "In Progress")}>
                            Progress
                          </button>
                          <button onClick={() => updateStatus(item._id, "Resolved")}>
                            Resolve
                          </button>
                          <button onClick={() => updateStatus(item._id, "Rejected")}>
                            Reject
                          </button>
                          <button
                            className="delete"
                            onClick={() => deleteComplaint(item._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}