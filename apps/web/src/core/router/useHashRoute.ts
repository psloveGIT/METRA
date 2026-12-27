import { useCallback, useEffect, useState } from "react";

const ROUTE_REFRESH_EVENT = "metra:route-refresh";
let routeHandoffSeq = 0;

interface RouteRefreshDetail {
  readonly route: string;
  readonly search: string;
  readonly seq: number;
}

export interface ParsedHashRoute {
  readonly route: string;
  readonly search: string;
}

function parseHash(hash: string): ParsedHashRoute {
  const raw = hash.replace(/^#/, "").trim();
  if (!raw) {
    return { route: "/", search: "" };
  }
  const qIdx = raw.indexOf("?");
  const pathPart = qIdx === -1 ? raw : raw.slice(0, qIdx);
  const searchPart = qIdx === -1 ? "" : raw.slice(qIdx);
  const normalizedPath =
    !pathPart || pathPart === "/" ? "/" : pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  return { route: normalizedPath, search: searchPart };
}

export function navigateToRoute(target: string): void {
  const parsed = parseHash(target);
  const targetHash = `#${parsed.route}${parsed.search}`;
  routeHandoffSeq += 1;
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  }
  const detail: RouteRefreshDetail = {
    route: parsed.route,
    search: parsed.search,
    seq: routeHandoffSeq,
  };
  window.dispatchEvent(new CustomEvent<RouteRefreshDetail>(ROUTE_REFRESH_EVENT, { detail }));
}

export function useHashRoute() {
  const [location, setLocation] = useState<ParsedHashRoute>(() =>
    typeof window === "undefined" ? { route: "/", search: "" } : parseHash(window.location.hash),
  );
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      setLocation((prev) =>
        prev.route === next.route && prev.search === next.search ? prev : next,
      );
    };
    const onRefresh = (event: Event) => {
      const detail = (event as CustomEvent<RouteRefreshDetail | undefined>).detail;
      const next =
        detail && typeof detail.route === "string" && typeof detail.search === "string"
          ? { route: detail.route, search: detail.search }
          : parseHash(window.location.hash);
      setLocation((prev) =>
        prev.route === next.route && prev.search === next.search ? prev : next,
      );
      setRefreshTick((prev) => (typeof detail?.seq === "number" ? detail.seq : prev + 1));
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener(ROUTE_REFRESH_EVENT, onRefresh);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener(ROUTE_REFRESH_EVENT, onRefresh);
    };
  }, []);

  const navigate = useCallback((nextTarget: string) => {
    navigateToRoute(nextTarget);
  }, []);

  return { route: location.route, search: location.search, refreshTick, navigate };
}
