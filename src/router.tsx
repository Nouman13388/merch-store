import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { Pending, RouteError, NotFound } from "./components/layout/RouteStates";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    defaultPendingComponent: Pending,
    defaultPendingMs: 120,
    defaultPendingMinMs: 220,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFound,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 15_000,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
