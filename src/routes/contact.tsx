import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../lib/meta";
import { Contact } from "../features/contact/Contact";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title: "Contact & FAQ",
      description:
        "Sizing help, Cash on Delivery details, 4–5 day shipping across Pakistan, and 7-day return policy for Red.Line Clothing.",
      path: "/contact",
    }),
  component: Contact,
});
