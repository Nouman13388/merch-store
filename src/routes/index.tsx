import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../features/Home";
import { siteDescription, siteTagline } from "../data/site";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: siteTagline,
      description: siteDescription,
      path: "/",
    }),
  component: Home,
});
