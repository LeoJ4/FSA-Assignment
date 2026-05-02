import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../services/api";
import {
  FaClipboardList,
  FaClock,
  FaSpinner,
  FaCheckCircle,
  FaPlusCircle,
} from "react-icons/fa";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [complaints, setComplaints] = useState([]);

  const loadComplaints = async () => {
    try {
      const res = await API.get("/complaints/my");
      setComplaints(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const pending = complaints.filter((c) => c.status === "Pending").length;
  const progress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Hello, {user.name}</h1>
            <p>Track your complaints and issue resolution updates.</p>
          </div>

          <Link to="/submit-complaint" className="top-action">
            <FaPlusCircle /> New Complaint
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <FaClipboardList />
            <div>
              <h3>{complaints.length}</h3>
              <p>Total Complaints</p>
            </div>
          </div>

          <div className="stat-card warning">
            <FaClock />
            <div>
              <h3>{pending}</h3>
              <p>Pending</p>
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

        <section className="panel">
          <h2>Recent Complaints</h2>

          {complaints.length === 0 ? (
            <p className="empty-text">No complaints submitted yet.</p>
          ) : (
            <div className="complaint-list">
              {complaints.slice(0, 5).map((item) => (
                <div className="complaint-card" key={item._id}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.summary || item.description}</p>
                    <div className="tags">
                      <span>{item.category}</span>
                      <span>{item.priority}</span>
                    </div>
                  </div>
                  <span className={`status ${item.status.replaceAll(" ", "-").toLowerCase()}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}