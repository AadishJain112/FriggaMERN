import express from "express";
import Task from "../models/Task.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { status, priority, search, sort = "-createdAt" } = req.query;
    const allowedSorts = ["createdAt", "-createdAt", "dueDate", "-dueDate", "title"];
    const filter = {};

    if (status && ["todo", "in-progress", "done"].includes(status)) filter.status = status;
    if (priority && ["low", "medium", "high"].includes(priority)) filter.priority = priority;
    if (search) filter.title = { $regex: search.trim(), $options: "i" };

    const tasks = await Task.find(filter).sort(allowedSorts.includes(sort) ? sort : "-createdAt");
    res.json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.json({ success: true, message: "Task deleted" });
  } catch (error) {
    next(error);
  }
});

export default router;
