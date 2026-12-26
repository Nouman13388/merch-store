import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../lib/meta";
import { Checkout } from "../features/checkout/Checkout";

export const Route = createFileRoute("/checkout")({
  head: () =>
    pageHead({
      title: "Cash on Delivery Checkout",
      noIndex: true,
    }),
  component: Checkout,
});
