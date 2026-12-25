import Task from "../models/Task.js";

const ALLOWED_SORTS = ["createdAt", "-createdAt", "dueDate", "-dueDate", "title"];

export const taskController = {
  get: async (req, res, next) => {
    try {
      const { status, priority, search, sort = "-createdAt" } = req.query;
      const filter = {};

      if (status && ["todo", "in-progress", "done"].includes(status)) filter.status = status;
      if (priority && ["low", "medium", "high"].includes(priority)) filter.priority = priority;
      if (search) filter.title = { $regex: search.trim(), $options: "i" };

      const tasks = await Task.find(filter).sort(ALLOWED_SORTS.includes(sort) ? sort : "-createdAt");
      res.json({ success: true, data: tasks });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      res.json({ success: true, data: task });
    } catch (error) {
      next(error);
    }
  },

  post: async (req, res, next) => {
    try {
      const task = await Task.create(req.body);
      res.status(201).json({ success: true, data: task });
    } catch (error) {
      next(error);
    }
  },

  patch: async (req, res, next) => {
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
  },

  delete: async (req, res, next) => {
    try {
      const task = await Task.findByIdAndDelete(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      res.json({ success: true, message: "Task deleted" });
    } catch (error) {
      next(error);
    }
  }
};
