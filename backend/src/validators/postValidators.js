import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(240),
  content: z.string().min(20, "Content must be at least 20 characters"),
});

export const updatePostSchema = z
  .object({
    title: z.string().min(3).max(150).optional(),
    excerpt: z.string().min(10).max(240).optional(),
    content: z.string().min(20).optional(),
  })
  .refine((payload) => Object.keys(payload).length > 0, "At least one field is required");
