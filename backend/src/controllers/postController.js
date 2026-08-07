import { dataStore } from "../services/dataStore.js";
import { createPostSchema, updatePostSchema } from "../validators/postValidators.js";

export function listPosts(_req, res) {
  const posts = dataStore.listPosts();
  return res.status(200).json({ posts });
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

    const post = dataStore.createPost({
      ...payload,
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
    const payload = updatePostSchema.parse(req.body);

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
