import type { z } from "zod";

/** What a saved form says back. */
export type FormState = { error?: string; saved?: boolean };
export const FAILED: FormState = { error: "That could not be saved. Please try again." };
export const firstProblem = (error: z.ZodError): FormState => ({ error: error.issues[0].message });
