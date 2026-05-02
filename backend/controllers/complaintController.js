const Complaint = require("../models/Complaint");
const {
  analyzeComplaint,
  improveComplaintDescription,
} = require("../utils/aiAnalyzer");

exports.createComplaint = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Title and description are required",
      });
    }

    const aiResult = await analyzeComplaint(title, description);

    const complaint = await Complaint.create({
      user: req.user._id,
      title,
      description,
      category: aiResult.category || "Other",
      priority: aiResult.priority || "Medium",
      summary: aiResult.summary || "",
      status: "Pending",
    });

    res.status(201).json({
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create complaint",
      error: error.message,
    });
  }
};

exports.improveDescription = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({
        message: "Description is required",
      });
    }

    const improvedDescription = await improveComplaintDescription(description);

    res.json({
      message: "Description improved successfully",
      improvedDescription,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to improve description",
      error: error.message,
    });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaints",
      error: error.message,
    });
  }
};

exports.getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch all complaints",
      error: error.message,
    });
  }
};

exports.getSingleComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      "user",
      "name email role"
    );

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      complaint.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Not allowed to view this complaint",
      });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaint",
      error: error.message,
    });
  }
};

exports.updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminResponse } = req.body;

    const allowedStatus = ["Pending", "In Progress", "Resolved", "Rejected"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid status value",
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    complaint.status = status;
    complaint.adminResponse = adminResponse || complaint.adminResponse;

    await complaint.save();

    res.json({
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update complaint",
      error: error.message,
    });
  }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    await complaint.deleteOne();

    res.json({
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete complaint",
      error: error.message,
    });
  }
};

exports.updateMyComplaint = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Title and description are required",
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to edit this complaint" });
    }

    if (complaint.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending complaints can be edited",
      });
    }

    const aiResult = await analyzeComplaint(title, description);

    complaint.title = title;
    complaint.description = description;
    complaint.category = aiResult.category || complaint.category;
    complaint.priority = aiResult.priority || complaint.priority;
    complaint.summary = aiResult.summary || complaint.summary;

    await complaint.save();

    res.json({
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update complaint",
      error: error.message,
    });
  }
};

exports.deleteMyComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to delete this complaint" });
    }

    if (complaint.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending complaints can be deleted",
      });
    }

    await complaint.deleteOne();

    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete complaint",
      error: error.message,
    });
  }
};