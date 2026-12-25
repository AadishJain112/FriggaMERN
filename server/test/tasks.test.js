import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { taskController } from "../src/controllers/taskController.js";
import { createApp } from "../src/app.js";
import Task from "../src/models/Task.js";

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

beforeEach(async () => {
  vi.clearAllMocks();
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("Task API", () => {
  it("reports a healthy API", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("creates and lists a valid task", async () => {
    const created = await request(app).post("/api/tasks").send({
      title: "Prepare project demo",
      description: "Record a short walkthrough",
      status: "todo",
      priority: "high",
      dueDate: "2026-12-30"
    });

    expect(created.status).toBe(201);
    expect(created.body.data.title).toBe("Prepare project demo");

    const listed = await request(app).get("/api/tasks");
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
  });

  it("rejects an invalid task", async () => {
    const response = await request(app).post("/api/tasks").send({
      title: "x",
      priority: "urgent"
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("filters tasks by status and updates one", async () => {
    await Task.create([
      { title: "First task", status: "todo" },
      { title: "Second task", status: "done" }
    ]);

    const filtered = await request(app).get("/api/tasks?status=done");
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/tasks/${filtered.body.data[0]._id}`)
      .send({ status: "in-progress" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe("in-progress");
  });

  it("deletes a task and handles missing resources", async () => {
    const task = await Task.create({ title: "Temporary task" });
    const deleted = await request(app).delete(`/api/tasks/${task._id}`);
    expect(deleted.status).toBe(200);

    const missing = await request(app).get(`/api/tasks/${task._id}`);
    expect(missing.status).toBe(404);
  });
});

describe("taskController unit", () => {
  const createResponse = () => {
    const response = { status: vi.fn(), json: vi.fn() };
    response.status.mockReturnValue(response);
    response.json.mockReturnValue(response);
    return response;
  };

  const next = vi.fn();

  it("get returns all tasks with success true", async () => {
    await Task.create({ title: "Unit task" });
    const response = createResponse();
    await taskController.get({ query: {} }, response, next);
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      data: expect.arrayContaining([expect.objectContaining({ title: "Unit task" })])
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("get filters by status and sorts", async () => {
    await Task.create([
      { title: "Todo one", status: "todo" },
      { title: "Done one", status: "done" }
    ]);
    const response = createResponse();
    await taskController.get({ query: { status: "done" } }, response, next);
    const body = response.json.mock.calls[0][0];
    expect(body.data).toHaveLength(1);
    expect(body.data[0].status).toBe("done");
  });

  it("getById returns 404 for missing task", async () => {
    const response = createResponse();
    const fakeId = new mongoose.Types.ObjectId();
    await taskController.getById({ params: { id: fakeId } }, response, next);
    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: "Task not found"
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("post creates a task and returns 201", async () => {
    const response = createResponse();
    await taskController.post({ body: { title: "New task" } }, response, next);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({ title: "New task" })
    });
  });

  it("rejects an invalid task in post", async () => {
    const response = createResponse();
    await taskController.post({ body: { title: "x", priority: "urgent" } }, response, next);
    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });

  it("patch updates a task and returns updated data", async () => {
    const created = await Task.create({ title: "Original", status: "todo" });
    const response = createResponse();
    await taskController.patch(
      { params: { id: created._id }, body: { status: "done" } },
      response,
      next
    );
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({ status: "done" })
    });
  });

  it("patch returns 404 for missing task", async () => {
    const response = createResponse();
    const fakeId = new mongoose.Types.ObjectId();
    await taskController.patch({ params: { id: fakeId }, body: {} }, response, next);
    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: "Task not found"
    });
  });

  it("delete removes a task and reports success", async () => {
    const created = await Task.create({ title: "To delete" });
    const response = createResponse();
    await taskController.delete({ params: { id: created._id } }, response, next);
    expect(response.json).toHaveBeenCalledWith({
      success: true,
      message: "Task deleted"
    });
    const found = await Task.findById(created._id);
    expect(found).toBeNull();
  });

  it("delete returns 404 for missing task", async () => {
    const response = createResponse();
    const fakeId = new mongoose.Types.ObjectId();
    await taskController.delete({ params: { id: fakeId } }, response, next);
    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: "Task not found"
    });
  });
});
