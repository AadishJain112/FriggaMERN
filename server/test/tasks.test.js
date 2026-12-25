import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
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
