import { dataStore } from "../services/dataStore.js";
import {
  addCommentSchema,
  createPostSchema,
  updatePostSchema,
} from "../validators/postValidators.js";

export function listPosts(_req, res) {
  const posts = dataStore.listPosts();
  return res.status(200).json({ posts });
}

export function listCategories(_req, res) {
  const categories = dataStore.listCategories();
  return res.status(200).json({ categories });
}

export function getPostById(req, res) {
  const { postId } = req.params;
  const post = dataStore.getPostById(postId);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.status(200).json({ post });
}

export function listMyPosts(req, res) {
  const posts = dataStore.listPostsByAuthor(req.user.userId);
  return res.status(200).json({ posts });
}

export function createPost(req, res, next) {
  try {
    const payload = createPostSchema.parse(req.body);
    const user = dataStore.getUserById(req.user.userId);
    const derivedNameFromEmail = req.user?.email ? req.user.email.split("@")[0] : null;
    const category = dataStore.resolveCategory(payload.category);

    const post = dataStore.createPost({
      ...payload,
      ...(category ? { category } : {}),
      authorId: req.user.userId,
      authorName: user?.name || req.user?.name || derivedNameFromEmail || "Unknown",
    });

    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
}

export function updatePost(req, res, next) {
  try {
    const { postId } = req.params;
    const parsed = updatePostSchema.parse(req.body);
    const payload = {
      ...parsed,
      ...(Object.prototype.hasOwnProperty.call(parsed, "category")
        ? { category: dataStore.resolveCategory(parsed.category) }
        : {}),
    };

    const existing = dataStore.getPostById(postId);
    if (!existing) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (existing.authorId !== req.user.userId) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    const post = dataStore.updatePost(postId, payload);
    return res.status(200).json({ post });
  } catch (error) {
    return next(error);
  }
}

export function deletePost(req, res) {
  const { postId } = req.params;

  const existing = dataStore.getPostById(postId);
  if (!existing) {
    return res.status(404).json({ message: "Post not found" });
  }

  if (existing.authorId !== req.user.userId) {
    return res.status(403).json({ message: "You can only delete your own posts" });
  }

  dataStore.deletePost(postId);
  return res.status(204).send();
}

export function addComment(req, res, next) {
  try {
    const { postId } = req.params;
    const payload = addCommentSchema.parse(req.body);
    const post = dataStore.getPostById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const user = dataStore.getUserById(req.user.userId);
    const derivedNameFromEmail = req.user?.email ? req.user.email.split("@")[0] : null;
    const comment = dataStore.addComment(postId, {
      content: payload.content,
      authorId: req.user.userId,
      authorName: user?.name || req.user?.name || derivedNameFromEmail || "Unknown",
    });

    return res.status(201).json({ comment });
  } catch (error) {
    return next(error);
  }
}

export function deleteComment(req, res) {
  const { postId, commentId } = req.params;
  const post = dataStore.getPostById(postId);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const comment = (post.comments || []).find((item) => item.id === commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const canDelete = comment.authorId === req.user.userId || post.authorId === req.user.userId;
  if (!canDelete) {
    return res.status(403).json({ message: "You can only delete your own comments" });
  }

  dataStore.deleteComment(postId, commentId);
  return res.status(204).send();
}

export function toggleLike(req, res) {
  const { postId } = req.params;
  const result = dataStore.toggleLike(postId, req.user.userId);

  if (!result) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.status(200).json(result);
}
