import { Router } from "express";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getPostById,
  listCategories,
  listMyPosts,
  listPosts,
  toggleLike,
  updatePost,
} from "../controllers/postController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listPosts);
router.get("/categories", listCategories);
router.get("/mine", requireAuth, listMyPosts);
router.get("/:postId", getPostById);
router.post("/", requireAuth, createPost);
router.put("/:postId", requireAuth, updatePost);
router.delete("/:postId", requireAuth, deletePost);
router.post("/:postId/comments", requireAuth, addComment);
router.delete("/:postId/comments/:commentId", requireAuth, deleteComment);
router.post("/:postId/likes/toggle", requireAuth, toggleLike);

export default router;
