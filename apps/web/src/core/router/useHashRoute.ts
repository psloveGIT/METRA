import { useCallback, useEffect, useState } from "react";

const ROUTE_REFRESH_EVENT = "metra:route-refresh";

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
  if (window.location.hash === targetHash) {
    if (parsed.search.length > 0) {
      window.dispatchEvent(new CustomEvent(ROUTE_REFRESH_EVENT));
    }
    return;
  }
  window.location.hash = targetHash;
}

export function useHashRoute() {
  const [location, setLocation] = useState<ParsedHashRoute>(() =>
    typeof window === "undefined" ? { route: "/", search: "" } : parseHash(window.location.hash),
  );
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const onHashChange = () => {
      setLocation(parseHash(window.location.hash));
    };
    const onRefresh = () => {
      setLocation(parseHash(window.location.hash));
      setRefreshTick((prev) => prev + 1);
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener(ROUTE_REFRESH_EVENT, onRefresh);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener(ROUTE_REFRESH_EVENT, onRefresh);
    };
  }, []);

  const navigate = useCallback((nextTarget: string) => {
    const parsed = parseHash(nextTarget);
    navigateToRoute(nextTarget);
    setLocation(parsed);
    if (parsed.search.length > 0) {
      setRefreshTick((prev) => prev + 1);
    }
  }, []);

  return { route: location.route, search: location.search, refreshTick, navigate };
}
