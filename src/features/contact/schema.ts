import { z } from "zod";

export const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter your name")
      .max(100, "Name is too long"),
    email: z
      .string()
      .trim()
      .max(254, "Email is too long")
      .refine(
        (value) => value === "" || z.email().safeParse(value).success,
        "Enter a valid email address",
      ),
    subject: z.enum(
      [
        "Sizing & measurements",
        "Order status & delivery",
        "Returns & exchanges",
        "Something else",
      ],
      { error: "Choose a subject" },
    ),
    message: z
      .string()
      .trim()
      .min(10, "Write a little more, at least 10 characters")
      .max(2000, "Keep your message under 2,000 characters"),
  })
  .strict();
