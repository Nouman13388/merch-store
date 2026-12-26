import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../lib/meta";
import { About } from "../features/About";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About Red.Line",
      description:
        "Learn about Red.Line Clothing leather jackets, nationwide Cash on Delivery in Pakistan, and our quality standards.",
      path: "/about",
    }),
  component: About,
});
