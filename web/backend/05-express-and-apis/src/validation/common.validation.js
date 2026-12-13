import { z } from "zod";

// Reusable param schemas. z.coerce turns the string ":id" into a number and
// rejects anything that is not a positive integer.
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const projectIdParamSchema = z.object({
  projectId: z.coerce.number().int().positive(),
});
