import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";
import { FaPaperPlane, FaMagic, FaUndo } from "react-icons/fa";
import { FaWandMagicSparkles } from "react-icons/fa6";
import { toast } from "react-toastify";

export default function SubmitComplaint() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEnhanced, setAiEnhanced] = useState(false);
  const [previousDescription, setPreviousDescription] = useState("");

  const improveDescription = async () => {
    if (!form.description.trim()) {
      toast.warning("Write a short description first");
      return;
    }

    if (form.description.trim().length < 8) {
      toast.warning("Description is too short for AI enhancement");
      return;
    }

    try {
      setAiLoading(true);
      setPreviousDescription(form.description);

      const res = await API.post("/complaints/improve-description", {
        description: form.description,
      });

      setForm({
        ...form,
        description: res.data.improvedDescription,
      });

      setAiEnhanced(true);
      toast.success("Description enhanced with AI");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to enhance description"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const undoEnhancement = () => {
    if (!previousDescription) return;

    setForm({
      ...form,
      description: previousDescription,
    });

    setAiEnhanced(false);
    setPreviousDescription("");
    toast.info("AI enhancement undone");
  };

  const submitComplaint = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      toast.warning("Please fill all fields");
      return;
    }

    if (form.description.trim().length < 10) {
      toast.warning("Description should be at least 10 characters");
      return;
    }

    try {
      setLoading(true);

      await API.post("/complaints", form);

      toast.success("Complaint submitted successfully");
      navigate("/my-complaints");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit complaint");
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
            <h1>Submit Complaint</h1>
            <p>
              Use <strong>AI Enhance</strong> to improve your description before submitting.
            </p>
          </div>
        </div>

        <section className="form-panel">
          <form onSubmit={submitComplaint}>
            <label>Complaint Title</label>
            <input
              className="form-input"
              placeholder="Example: WiFi not working in lab"
              value={form.title}
              required
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <label>Description</label>

            <div className="textarea-wrapper">
              <textarea
                className="form-textarea"
                rows="8"
                placeholder="Write a rough issue here..."
                value={form.description}
                required
                onChange={(e) => {
                  setForm({ ...form, description: e.target.value });
                  setAiEnhanced(false);
                }}
              />

              {/* 🔥 REPLACEMENT BUTTON */}
              <button
                type="button"
                className={`ai-inside-btn ${aiEnhanced ? "enhanced" : ""}`}
                onClick={!aiEnhanced ? improveDescription : undefined}
                disabled={aiLoading || loading || aiEnhanced}
                title={
                  aiEnhanced
                    ? "Description enhanced with AI"
                    : "Enhance description using AI"
                }
              >
                {aiEnhanced ? <FaMagic /> : <FaWandMagicSparkles />}
                {aiLoading
                  ? "..."
                  : aiEnhanced
                  ? "AI Enhanced"
                  : "AI Enhance"}
              </button>
            </div>

            <div className="complaint-submit-row">
              {aiEnhanced && (
                <button
                  type="button"
                  className="undo-ai-btn"
                  onClick={undoEnhancement}
                >
                  <FaUndo /> Undo
                </button>
              )}

              <button
                type="submit"
                className="primary-btn form-btn"
                disabled={loading || aiLoading}
              >
                <FaPaperPlane />
                {loading ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
} 