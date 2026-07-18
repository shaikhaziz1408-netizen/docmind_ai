import { Router } from "express";
import { protect } from "../middleware/auth";
import { sendMessage, getHistory } from "../controllers/chatController";

const router = Router();

router.use(protect);
router.post("/:documentId", sendMessage);
router.get("/:documentId", getHistory);

export default router;
