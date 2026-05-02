import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";
import {
  FaArrowLeft,
  FaUser,
  FaRobot,
  FaReply,
  FaTools,
  FaTrash,
  FaSave,
  FaEdit,
  FaTimes,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function ComplaintView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [complaint, setComplaint] = useState(null);
  const [status, setStatus] = useState("");
  const [adminResponse, setAdminResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", description: "" });

  const [confirmBox, setConfirmBox] = useState({
    show: false,
    title: "",
    message: "",
    action: null,
  });

  const loadComplaint = async () => {
    try {
      const res = await API.get(`/complaints/${id}`);
      setComplaint(res.data);
      setStatus(res.data.status || "Pending");
      setAdminResponse(res.data.adminResponse || "");
      setEditForm({
        title: res.data.title || "",
        description: res.data.description || "",
      });
    } catch (err) {
      toast.error("Failed to load complaint");
    }
  };

  useEffect(() => {
    loadComplaint();
  }, []);

  const openConfirm = (title, message, action) => {
    setConfirmBox({
      show: true,
      title,
      message,
      action,
    });
  };

  const closeConfirm = () => {
    setConfirmBox({
      show: false,
      title: "",
      message: "",
      action: null,
    });
  };

  const runConfirmAction = async () => {
    if (confirmBox.action) {
      await confirmBox.action();
    }

    closeConfirm();
  };

  const updateComplaint = async (e) => {
    e.preventDefault();

    if (!adminResponse.trim()) {
      toast.warning("Please enter admin response");
      return;
    }

    openConfirm(
      "Update Complaint",
      `Are you sure you want to mark this complaint as "${status}"?`,
      async () => {
        try {
          setLoading(true);

          await API.put(`/complaints/${id}/status`, {
            status,
            adminResponse,
          });

          toast.success("Complaint updated successfully");
          loadComplaint();
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to update complaint");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const deleteComplaintAdmin = async () => {
    openConfirm(
      "Delete Complaint",
      "Are you sure you want to delete this complaint permanently?",
      async () => {
        try {
          await API.delete(`/complaints/${id}`);
          toast.success("Complaint deleted successfully");
          navigate("/admin");
        } catch (err) {
          toast.error("Failed to delete complaint");
        }
      }
    );
  };

  const saveUserEdit = async (e) => {
    e.preventDefault();

    if (!editForm.title.trim() || !editForm.description.trim()) {
      toast.warning("Title and description are required");
      return;
    }

    openConfirm(
      "Save Changes",
      "Are you sure you want to update this complaint?",
      async () => {
        try {
          setLoading(true);

          await API.put(`/complaints/my/${id}`, editForm);

          toast.success("Complaint updated successfully");
          setEditMode(false);
          loadComplaint();
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to update complaint");
        } finally {
          setLoading(false);
        }
      }
    );
  };

  const deleteUserComplaint = async () => {
    openConfirm(
      "Delete Complaint",
      "Are you sure you want to delete this complaint? This can only be done while it is pending.",
      async () => {
        try {
          await API.delete(`/complaints/my/${id}`);
          toast.success("Complaint deleted successfully");
          navigate("/my-complaints");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to delete complaint");
        }
      }
    );
  };

  if (!complaint) {
    return (
      <div className="app-layout">
        <Navbar />
        <main className="main-content">
          <p className="empty-text">Loading complaint details...</p>
        </main>
      </div>
    );
  }

  const canUserEdit =
    user.role !== "admin" &&
    complaint.user?._id?.toString() === user.id?.toString() &&
    complaint.status === "Pending";

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <button className="back-btn" onClick={() => window.history.back()}>
          <FaArrowLeft /> Back
        </button>

        <section className="detail-panel">
          <div className="detail-header">
            <div>
              <h1>{complaint.title}</h1>
              <p>{new Date(complaint.createdAt).toLocaleString()}</p>
            </div>

            <span
              className={`status ${complaint.status
                .replaceAll(" ", "-")
                .toLowerCase()}`}
            >
              {complaint.status}
            </span>
          </div>

          <div className="tags">
            <span>{complaint.category}</span>
            <span>{complaint.priority}</span>
          </div>

          {canUserEdit && !editMode && (
            <div className="user-detail-actions">
              <button className="edit-btn" onClick={() => setEditMode(true)}>
                <FaEdit /> Edit Complaint
              </button>

              <button className="danger-light-btn" onClick={deleteUserComplaint}>
                <FaTrash /> Delete Complaint
              </button>
            </div>
          )}

          {editMode ? (
            <div className="detail-box edit-complaint-box">
              <h3>
                <FaEdit /> Edit Complaint
              </h3>

              <form onSubmit={saveUserEdit}>
                <label>Complaint Title</label>
                <input
                  className="form-input"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                />

                <label>Description</label>
                <textarea
                  className="form-textarea"
                  rows="6"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />

                <div className="detail-actions">
                  <button className="primary-btn form-btn" disabled={loading}>
                    <FaSave /> {loading ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setEditMode(false);
                      setEditForm({
                        title: complaint.title,
                        description: complaint.description,
                      });
                    }}
                  >
                    <FaTimes /> Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              <div className="detail-box">
                <h3>Complaint Description</h3>
                <p>{complaint.description}</p>
              </div>

              <div className="detail-box ai">
                <h3>
                  <FaRobot /> AI Summary
                </h3>
                <p>{complaint.summary}</p>
              </div>
            </>
          )}

          {complaint.user && (
            <div className="detail-box">
              <h3>
                <FaUser /> Submitted By
              </h3>
              <p>{complaint.user.name}</p>
              <p>{complaint.user.email}</p>
            </div>
          )}

          {complaint.adminResponse && (
            <div className="detail-box response">
              <h3>
                <FaReply /> Admin Response
              </h3>
              <p>{complaint.adminResponse}</p>
            </div>
          )}

          {user.role === "admin" && (
            <div className="detail-box admin-manage-box">
              <h3>
                <FaTools /> Manage Complaint
              </h3>

              <form onSubmit={updateComplaint}>
                <label>Status</label>
                <select
                  className="form-input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Rejected</option>
                </select>

                <label>Admin Response</label>
                <textarea
                  className="form-textarea"
                  rows="5"
                  placeholder="Write response or resolution note..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                />

                <div className="detail-actions">
                  <button className="primary-btn form-btn" disabled={loading}>
                    <FaSave /> {loading ? "Saving..." : "Save Update"}
                  </button>

                  <button
                    type="button"
                    className="danger-btn"
                    onClick={deleteComplaintAdmin}
                  >
                    <FaTrash /> Delete Complaint
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>

        {confirmBox.show && (
          <div className="confirm-overlay">
            <div className="confirm-modal">
              <h3>{confirmBox.title}</h3>
              <p>{confirmBox.message}</p>

              <div className="confirm-actions">
                <button className="cancel-btn" onClick={closeConfirm}>
                  Cancel
                </button>

                <button className="confirm-btn" onClick={runConfirmAction}>
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}