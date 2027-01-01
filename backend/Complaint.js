import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 1000 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, default: "Other" },
    priority: { type: String, default: "Medium" },
    summary: String,
    status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
    assignedTo: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", schema);
