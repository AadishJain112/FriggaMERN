import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";
import { createApp } from "./app.js";

dotenv.config({ path: new URL("../../.env", import.meta.url) });

const port = process.env.PORT || 5000;

async function start() {
  try {
    await connectDatabase(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/frigga-task-board");
    const app = createApp();
    app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
