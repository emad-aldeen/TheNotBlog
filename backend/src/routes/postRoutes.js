import { Router } from "express";
import {
  createPost,
  deletePost,
  getPostById,
  listMyPosts,
  listPosts,
  updatePost,
} from "../controllers/postController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listPosts);
router.get("/mine", requireAuth, listMyPosts);
router.get("/:postId", getPostById);
router.post("/", requireAuth, createPost);
router.put("/:postId", requireAuth, updatePost);
router.delete("/:postId", requireAuth, deletePost);

export default router;
