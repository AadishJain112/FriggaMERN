import express from "express";
import { taskController } from "../controllers/taskController.js";

const router = express.Router();

router.get("/", taskController.get);
router.get("/:id", taskController.getById);
router.post("/", taskController.post);
router.patch("/:id", taskController.patch);
router.delete("/:id", taskController.delete);

export default router;
