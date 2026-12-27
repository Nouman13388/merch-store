import { z } from "zod";

const text = (label: string, min = 1, max = 100) =>
  z
    .string()
    .trim()
    .min(min, `${label} is required`)
    .max(max, `${label} is too long`);

export const checkoutSchema = z
  .object({
    fullName: text("Full name", 2, 100),
    phone: z
      .string()
      .trim()
      .max(25, "Phone number is too long")
      .regex(
        /^[+\d\s\-()]+$/,
        "Use digits only (e.g. 0300 1234567)",
      )
      .refine((value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      }, "Enter a valid phone number (e.g. 0300 1234567)"),
    email: z
      .string()
      .trim()
      .max(254, "Email is too long")
      .refine(
        (value) => value === "" || z.email().safeParse(value).success,
        "Enter a valid email address",
      ),
    city: text("City", 2, 80),
    address: text("Full delivery address", 6, 250),
    website: z.string().max(0, "Invalid submission"),
  })
  .strict();

export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const emptyCheckout: CheckoutValues = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  website: "",
};
