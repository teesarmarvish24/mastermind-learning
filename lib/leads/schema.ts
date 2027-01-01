import { z } from "zod";
import { MODULES, PRACTICES, YEARS } from "../practices";

const line = (what: string, max: number) => z.string(`${what} is required.`).trim().min(1, `${what} is required.`).max(max, `${what} is too long.`).regex(/^[^\r\n]*$/, `${what} must be on one line.`);
const optional = (max: number) => z.string().trim().max(max, "That answer is too long.").optional().transform((v) => v || undefined);
const person = {
  name: line("Your name", 120),
  email: z.email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(40, "That phone number is too long.").regex(/^[+\d\s().-]*$/, "Use only numbers in the phone field.").optional().transform((v) => v || undefined),
  message: z.string().trim().min(5, "Write at least 5 characters.").max(4000, "Keep the message under 4,000 characters."),
  page: z.string().regex(/^\/[\w/-]*$/).max(120).catch("/"),
  /** Left empty by people. Programs that fill in every box give themselves away. */
  website: z.string().max(0).optional(),
};

/** One form, one list of allowed fields. Anything else that is sent is refused. */
export const leadSchema = z.discriminatedUnion("form", [
  z.strictObject({ form: z.literal("general"), ...person, practice: z.enum(PRACTICES) }),
  z.strictObject({ form: z.literal("tutoring"), ...person, year: z.enum(YEARS, "Choose your year."), subject: optional(120), days: optional(120) }),
  z.strictObject({ form: z.literal("business"), ...person, business: line("Business name", 120), businessType: line("What you sell or do", 120) }),
  z.strictObject({ form: z.literal("training"), ...person, module: z.enum(MODULES, "Choose a module."), work: optional(120) }),
]);
export type Lead = z.output<typeof leadSchema>;
