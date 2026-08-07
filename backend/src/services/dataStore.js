import { v4 as uuidv4 } from "uuid";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

function sanitizeCategory(category) {
  if (typeof category !== "string") {
    return undefined;
  }

  const normalized = category.trim();
  return normalized.length > 0 ? normalized : undefined;
}

class DataStore {
  constructor() {
    this.users = [];
    this.posts = [];
    this.load();
  }

  load() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (!fs.existsSync(DATA_FILE)) {
        this.save();
        return;
      }

      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      const canonicalCategories = new Map();

      this.users = Array.isArray(parsed.users) ? parsed.users : [];
      this.posts = Array.isArray(parsed.posts)
        ? parsed.posts.map((post) => {
            const { category: rawCategory, ...rest } = post;
            const sanitizedCategory = sanitizeCategory(rawCategory);
            let canonicalCategory;

            if (sanitizedCategory) {
              const key = sanitizedCategory.toLowerCase();
              canonicalCategory = canonicalCategories.get(key) || sanitizedCategory;
              canonicalCategories.set(key, canonicalCategory);
            }

            return {
              ...rest,
              ...(canonicalCategory ? { category: canonicalCategory } : {}),
              comments: Array.isArray(post.comments) ? post.comments : [],
              likedBy: Array.isArray(post.likedBy) ? post.likedBy : [],
              likesCount: Array.isArray(post.likedBy)
                ? post.likedBy.length
                : typeof post.likesCount === "number"
                  ? post.likesCount
                  : 0,
            };
          })
        : [];
    } catch (_error) {
      this.users = [];
      this.posts = [];
      this.save();
    }
  }

  save() {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(
        {
          users: this.users,
          posts: this.posts,
        },
        null,
        2,
      ),
      "utf-8",
    );
  }

  createUser(user) {
    const newUser = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      ...user,
    };
    this.users.push(newUser);
    this.save();
    return newUser;
  }

  getUserByEmail(email) {
    return this.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id) {
    return this.users.find((user) => user.id === id);
  }

  createPost(post) {
    const category = this.resolveCategory(post.category);
    const newPost = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
      likedBy: [],
      likesCount: 0,
      ...post,
      ...(category ? { category } : {}),
    };
    this.posts.push(newPost);
    this.save();
    return newPost;
  }

  updatePost(id, updates) {
    const post = this.posts.find((item) => item.id === id);
    if (!post) {
      return null;
    }

    const nextUpdates = { ...updates };
    if (Object.prototype.hasOwnProperty.call(nextUpdates, "category")) {
      const resolved = this.resolveCategory(nextUpdates.category);
      if (resolved) {
        nextUpdates.category = resolved;
      } else {
        delete nextUpdates.category;
        delete post.category;
      }
    }

    Object.assign(post, nextUpdates, { updatedAt: new Date().toISOString() });
    this.save();
    return post;
  }

  deletePost(id) {
    const index = this.posts.findIndex((post) => post.id === id);
    if (index === -1) {
      return false;
    }

    this.posts.splice(index, 1);
    this.save();
    return true;
  }

  listPosts() {
    return [...this.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getPostById(id) {
    return this.posts.find((post) => post.id === id);
  }

  listPostsByAuthor(authorId) {
    return this.posts
      .filter((post) => post.authorId === authorId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  listCategories() {
    const uniqueCategories = new Map();

    this.posts.forEach((post) => {
      const category = sanitizeCategory(post.category);
      if (!category) {
        return;
      }

      const key = category.toLowerCase();
      if (!uniqueCategories.has(key)) {
        uniqueCategories.set(key, category);
      }
    });

    return [...uniqueCategories.values()].sort((a, b) => a.localeCompare(b));
  }

  resolveCategory(category) {
    const sanitizedCategory = sanitizeCategory(category);
    if (!sanitizedCategory) {
      return undefined;
    }

    const existingCategory = this.listCategories().find(
      (item) => item.toLowerCase() === sanitizedCategory.toLowerCase(),
    );

    return existingCategory || sanitizedCategory;
  }

  addComment(postId, comment) {
    const post = this.getPostById(postId);
    if (!post) {
      return null;
    }

    const newComment = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      ...comment,
    };

    post.comments = post.comments || [];
    post.comments.push(newComment);
    post.updatedAt = new Date().toISOString();
    this.save();
    return newComment;
  }

  deleteComment(postId, commentId) {
    const post = this.getPostById(postId);
    if (!post) {
      return null;
    }

    const index = (post.comments || []).findIndex((comment) => comment.id === commentId);
    if (index === -1) {
      return false;
    }

    post.comments.splice(index, 1);
    post.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  toggleLike(postId, userId) {
    const post = this.getPostById(postId);
    if (!post) {
      return null;
    }

    post.likedBy = post.likedBy || [];
    const likeIndex = post.likedBy.indexOf(userId);

    if (likeIndex === -1) {
      post.likedBy.push(userId);
    } else {
      post.likedBy.splice(likeIndex, 1);
    }

    post.likesCount = post.likedBy.length;
    post.updatedAt = new Date().toISOString();
    this.save();

    return {
      likesCount: post.likesCount,
      liked: likeIndex === -1,
    };
  }

  reset() {
    this.users = [];
    this.posts = [];
    this.save();
  }
}

class DataStoreSingleton {
  static instance;

  static getInstance() {
    if (!DataStoreSingleton.instance) {
      DataStoreSingleton.instance = new DataStore();
    }
    return DataStoreSingleton.instance;
  }
}

export const dataStore = DataStoreSingleton.getInstance();
