const router = require("express").Router();
const mongoose = require("mongoose");
const Task = require("../models/Task");
const auth = require("../middleware/auth");

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status && ["todo", "inprogress", "completed"].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (_error) {
    res.status(500).json({ message: "Could not fetch tasks" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: "Task title is required" });
    const task = await Task.create({
      user: req.userId, title: title.trim(), description,
      priority, status, dueDate: dueDate || null
    });
    res.status(201).json(task);
  } catch (_error) {
    res.status(400).json({ message: "Invalid task data" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID" });
    const allowed = ["title", "description", "priority", "status", "dueDate"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.title !== undefined && !String(updates.title).trim()) {
      return res.status(400).json({ message: "Task title cannot be empty" });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (_error) {
    res.status(400).json({ message: "Could not update task" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID" });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (_error) {
    res.status(500).json({ message: "Could not delete task" });
  }
});

module.exports = router;
