import { Router } from "express";
import { protect } from "../middleware/auth";
import { upload } from "../middleware/upload";
import {
  uploadDocument,
  listDocuments,
  getDocument,
  deleteDocument,
} from "../controllers/documentController";

const router = Router();

router.use(protect);
router.post("/", upload.single("file"), uploadDocument);
router.get("/", listDocuments);
router.get("/:id", getDocument);
router.delete("/:id", deleteDocument);

export default router;
