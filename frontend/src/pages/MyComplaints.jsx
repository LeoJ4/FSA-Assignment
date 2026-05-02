import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";
import { FaSearch, FaCalendarAlt } from "react-icons/fa";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");

  const loadComplaints = async () => {
    try {
      const res = await API.get("/complaints/my");
      setComplaints(res.data);
    } catch (err) {
      alert("Failed to load complaints");
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const shortText = (text, limit = 130) => {
    if (!text) return "";
    return text.length > limit ? text.substring(0, limit) + "..." : text;
  };

  const filtered = complaints.filter((c) =>
    `${c.title} ${c.description} ${c.category} ${c.priority} ${c.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>My Complaints</h1>
            <p>View complaint status, AI summary and admin responses.</p>
          </div>
        </div>

        <div className="search-box">
          <FaSearch />
          <input
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <section className="panel">
          {filtered.length === 0 ? (
            <p className="empty-text">No complaints found.</p>
          ) : (
            <div className="complaint-list">
              {filtered.map((item) => (
                <div className="complaint-card large" key={item._id}>
                  <div className="complaint-main">
                    <h3>{item.title}</h3>

                    <p>{shortText(item.description, 140)}</p>

                    <Link className="view-btn" to={`/complaints/${item._id}`}>
                      View Details
                    </Link>

                    <div className="ai-output">
                      <strong>AI Summary:</strong>{" "}
                      {shortText(item.summary || "No summary available.", 120)}
                    </div>

                    {item.adminResponse && (
                      <div className="admin-response">
                        <strong>Admin Response:</strong>{" "}
                        {shortText(item.adminResponse, 120)}
                      </div>
                    )}

                    <div className="tags">
                      <span>{item.category}</span>
                      <span>{item.priority}</span>
                      <span>
                        <FaCalendarAlt />{" "}
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`status ${item.status
                      .replaceAll(" ", "-")
                      .toLowerCase()}`}
                  >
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