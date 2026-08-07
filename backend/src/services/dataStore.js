import { v4 as uuidv4 } from "uuid";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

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

      this.users = Array.isArray(parsed.users) ? parsed.users : [];
      this.posts = Array.isArray(parsed.posts) ? parsed.posts : [];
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
    const newPost = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...post,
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

    Object.assign(post, updates, { updatedAt: new Date().toISOString() });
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
