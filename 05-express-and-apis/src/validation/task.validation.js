import { z } from "zod";

export const taskStatus = z.enum(["todo", "doing", "done"]);
export const taskPriority = z.enum(["low", "medium", "high"]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  notes: z.string().trim().max(5000).optional().default(""),
  status: taskStatus.optional().default("todo"),
  priority: taskPriority.optional().default("medium"),
  dueDate: z.string().trim().max(40).nullable().optional().default(null),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    notes: z.string().trim().max(5000).optional(),
    status: taskStatus.optional(),
    priority: taskPriority.optional(),
    dueDate: z.string().trim().max(40).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const listTasksQuerySchema = z.object({
  status: taskStatus.optional(),
  priority: taskPriority.optional(),
  sort: z.enum(["created_at", "due_date", "priority", "title"]).optional().default("created_at"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
