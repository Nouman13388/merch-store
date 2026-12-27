import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { captureAttribution } from "../../lib/attribution";
import { trackPageView } from "../../lib/pixel";

export function RouteFocus() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const initial = useRef(true);

  useEffect(() => {
    captureAttribution();
    trackPageView(pathname);
    if (initial.current) {
      initial.current = false;
      return;
    }
    const main = document.getElementById("main");
    main?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
