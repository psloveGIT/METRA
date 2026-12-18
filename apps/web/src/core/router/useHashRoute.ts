import { useCallback, useEffect, useState } from "react";

function normalizeHashToPath(hash: string): string {
  const cleaned = hash.replace(/^#/, "").trim();
  if (!cleaned || cleaned === "/") {
    return "/";
  }
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

export function navigateToRoute(route: string): void {
  const normalized = route.startsWith("/") ? route : `/${route}`;
  const targetHash = `#${normalized}`;
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<string>(() =>
    typeof window === "undefined" ? "/" : normalizeHashToPath(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(normalizeHashToPath(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: string) => {
    navigateToRoute(nextRoute);
    setRoute(normalizeHashToPath(nextRoute));
  }, []);

  return { route, navigate };
}
