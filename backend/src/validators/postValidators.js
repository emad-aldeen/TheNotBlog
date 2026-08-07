import { z } from "zod";

const categorySchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  },
  z.string().min(2, "Category must be at least 2 characters").max(40).optional(),
);

export const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(240),
  content: z.string().min(20, "Content must be at least 20 characters"),
  category: categorySchema,
});

export const updatePostSchema = z
  .object({
    title: z.string().min(3).max(150).optional(),
    excerpt: z.string().min(10).max(240).optional(),
    content: z.string().min(20).optional(),
    category: categorySchema,
  })
  .refine((payload) => Object.keys(payload).length > 0, "At least one field is required");

export const addCommentSchema = z.object({
  content: z.string().min(2, "Comment must be at least 2 characters").max(500),
});
