import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Complaint from "./Complaint.js";
import { analyse } from "./ai.js";

const app = express();
app.use(cors());
app.use(express.json());

const isAdmin = (req) => Boolean(process.env.ADMIN_KEY) && req.get("x-admin-key") === process.env.ADMIN_KEY;
const adminOnly = (req, res, next) =>
  isAdmin(req) ? next() : res.status(401).json({ error: "Wrong admin key" });
const handle = (fn) => (req, res) =>
  fn(req, res).catch((err) => res.status(400).json({ error: err.message }));
const text = ({ title, description, location }) => ({ title, description, location });

// Create
app.post("/api/complaints", handle(async (req, res) => {
  const complaint = new Complaint(text(req.body));
  await complaint.validate();
  complaint.set(await analyse(complaint));
  res.status(201).json(await complaint.save());
}));

// Read
app.get("/api/complaints", handle(async (req, res) => {
  res.json(await Complaint.find().sort({ createdAt: -1 }));
}));

// Update: students can edit Pending complaints, admin sets status and staff
app.put("/api/complaints/:id", handle(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ error: "Not found" });

  if (isAdmin(req)) {
    const { status, assignedTo } = req.body;
    complaint.set({ status, assignedTo });
  } else {
    if (complaint.status !== "Pending")
      return res.status(403).json({ error: "Only pending complaints can be edited" });
    complaint.set(text(req.body));
    await complaint.validate();
    complaint.set(await analyse(complaint));
  }
  res.json(await complaint.save());
}));

// Delete
app.delete("/api/complaints/:id", adminOnly, handle(async (req, res) => {
  await Complaint.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((err) => console.error("Database connection failed:", err.message));
