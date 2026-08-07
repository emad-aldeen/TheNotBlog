import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { dataStore } from "../src/services/dataStore.js";

afterEach(() => {
  dataStore.reset();
});

describe("auth endpoints", () => {
  it("registers and logs in a user", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Alice",
      email: "alice@example.com",
      password: "secret123",
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.token).toBeTruthy();

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "secret123",
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe("alice@example.com");
  });

  it("rejects duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Alice",
      email: "alice@example.com",
      password: "secret123",
    });

    const duplicateRes = await request(app).post("/api/auth/register").send({
      name: "Alice 2",
      email: "alice@example.com",
      password: "secret123",
    });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.message).toBe("Email already in use");
  });

  it("rejects invalid login credentials", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Alice",
      email: "alice@example.com",
      password: "secret123",
    });

    const badLogin = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "wrong-password",
    });

    expect(badLogin.status).toBe(401);
    expect(badLogin.body.message).toBe("Invalid credentials");
  });

  it("returns validation details for malformed auth payload", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "A",
      email: "bad-email",
      password: "123",
    });

    expect(response.status).toBe(422);
    expect(response.body.message).toBe("Validation failed");
    expect(Array.isArray(response.body.errors)).toBe(true);
  });
});

describe("post endpoints", () => {
  it("creates, updates, and deletes own post", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Bob",
      email: "bob@example.com",
      password: "secret123",
    });

    const token = registerRes.body.token;

    const createRes = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "My first post",
        excerpt: "This is my very first post excerpt",
        content: "This is my first post content with enough text to pass validation.",
      });

    expect(createRes.status).toBe(201);

    const postId = createRes.body.post.id;

    const updateRes = await request(app)
      .put(`/api/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated title" });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.post.title).toBe("Updated title");

    const deleteRes = await request(app)
      .delete(`/api/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.status).toBe(204);
  });

  it("blocks editing another user's post", async () => {
    const authorRes = await request(app).post("/api/auth/register").send({
      name: "Author",
      email: "author@example.com",
      password: "secret123",
    });

    const otherRes = await request(app).post("/api/auth/register").send({
      name: "Other",
      email: "other@example.com",
      password: "secret123",
    });

    const createRes = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${authorRes.body.token}`)
      .send({
        title: "Author post",
        excerpt: "A detailed excerpt for author's post",
        content: "This content belongs to the author and should not be editable by others.",
      });

    const postId = createRes.body.post.id;

    const updateRes = await request(app)
      .put(`/api/posts/${postId}`)
      .set("Authorization", `Bearer ${otherRes.body.token}`)
      .send({ title: "Hacked title" });

    expect(updateRes.status).toBe(403);
  });

  it("rejects creating post without token", async () => {
    const response = await request(app).post("/api/posts").send({
      title: "No token",
      excerpt: "This should fail due to missing auth token",
      content: "Even valid content should fail without the bearer token present.",
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toContain("authorization header");
  });

  it("returns validation details for malformed post payload", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Bob",
      email: "bob@example.com",
      password: "secret123",
    });

    const response = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${registerRes.body.token}`)
      .send({ title: "ab", excerpt: "short", content: "tiny" });

    expect(response.status).toBe(422);
    expect(response.body.message).toBe("Validation failed");
    expect(Array.isArray(response.body.errors)).toBe(true);
  });

  it("returns 404 for unknown post id", async () => {
    const response = await request(app).get("/api/posts/not-a-real-post-id");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Post not found");
  });

  it("returns 404 for unknown route", async () => {
    const response = await request(app).get("/api/unknown/route");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Route not found");
  });

  it("supports categories listing", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Category User",
      email: "category@example.com",
      password: "secret123",
    });

    await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${registerRes.body.token}`)
      .send({
        title: "Data post",
        excerpt: "A long enough excerpt for data post",
        content: "A valid content block for category testing in the API route.",
        category: "Data",
      });

    const categoriesRes = await request(app).get("/api/posts/categories");

    expect(categoriesRes.status).toBe(200);
    expect(categoriesRes.body.categories).toContain("Data");
  });

  it("supports comment create and delete by owner", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Commenter",
      email: "commenter@example.com",
      password: "secret123",
    });

    const postRes = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${registerRes.body.token}`)
      .send({
        title: "Post for comments",
        excerpt: "A long enough excerpt for comments test",
        content: "A valid content body to enable comments and ownership checks.",
      });

    const commentRes = await request(app)
      .post(`/api/posts/${postRes.body.post.id}/comments`)
      .set("Authorization", `Bearer ${registerRes.body.token}`)
      .send({ content: "Great post!" });

    expect(commentRes.status).toBe(201);

    const deleteRes = await request(app)
      .delete(`/api/posts/${postRes.body.post.id}/comments/${commentRes.body.comment.id}`)
      .set("Authorization", `Bearer ${registerRes.body.token}`);

    expect(deleteRes.status).toBe(204);
  });

  it("blocks deleting someone else's comment", async () => {
    const ownerRes = await request(app).post("/api/auth/register").send({
      name: "Owner",
      email: "owner@example.com",
      password: "secret123",
    });

    const commenterRes = await request(app).post("/api/auth/register").send({
      name: "Commenter",
      email: "commenter2@example.com",
      password: "secret123",
    });

    const outsiderRes = await request(app).post("/api/auth/register").send({
      name: "Outsider",
      email: "outsider@example.com",
      password: "secret123",
    });

    const postRes = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${ownerRes.body.token}`)
      .send({
        title: "Post for comment ownership",
        excerpt: "A long enough excerpt for comment ownership",
        content: "A valid content body to test forbidden comment deletion scenario.",
      });

    const commentRes = await request(app)
      .post(`/api/posts/${postRes.body.post.id}/comments`)
      .set("Authorization", `Bearer ${commenterRes.body.token}`)
      .send({ content: "I commented first" });

    const forbiddenDelete = await request(app)
      .delete(`/api/posts/${postRes.body.post.id}/comments/${commentRes.body.comment.id}`)
      .set("Authorization", `Bearer ${outsiderRes.body.token}`);

    expect(forbiddenDelete.status).toBe(403);
  });

  it("supports like toggling", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Liker",
      email: "liker@example.com",
      password: "secret123",
    });

    const postRes = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${registerRes.body.token}`)
      .send({
        title: "Like target",
        excerpt: "A long enough excerpt for like test",
        content: "A valid content body to test like toggling behavior end to end.",
      });

    const likeRes = await request(app)
      .post(`/api/posts/${postRes.body.post.id}/likes/toggle`)
      .set("Authorization", `Bearer ${registerRes.body.token}`);

    expect(likeRes.status).toBe(200);
    expect(likeRes.body.likesCount).toBe(1);

    const unlikeRes = await request(app)
      .post(`/api/posts/${postRes.body.post.id}/likes/toggle`)
      .set("Authorization", `Bearer ${registerRes.body.token}`);

    expect(unlikeRes.status).toBe(200);
    expect(unlikeRes.body.likesCount).toBe(0);
  });
});
