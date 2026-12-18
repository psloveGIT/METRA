import {
  type ComparisonItemRecord,
  loadComparisonItems,
  persistComparisonItems,
} from "@core/db/metraDb";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const MAX_COMPARISON_ITEMS = 3;

export type ComparisonCandidate = Omit<ComparisonItemRecord, "addedAt">;

export interface ComparisonContextValue {
  readonly items: readonly ComparisonItemRecord[];
  readonly isOpen: boolean;
  readonly isFull: boolean;
  setOpen: (open: boolean) => void;
  toggleItem: (item: ComparisonCandidate) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
  hasItem: (id: string) => boolean;
}

const ComparisonContext = createContext<ComparisonContextValue | null>(null);

export function ComparisonProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<readonly ComparisonItemRecord[]>([]);
  const [isOpen, setOpen] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;
    void loadComparisonItems().then((stored) => {
      if (active && !dirtyRef.current && stored.length > 0) {
        setItems(stored.slice(0, MAX_COMPARISON_ITEMS));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleItem = useCallback((candidate: ComparisonCandidate) => {
    dirtyRef.current = true;
    setItems((prev) => {
      const exists = prev.some((entry) => entry.id === candidate.id);
      let next: ComparisonItemRecord[];
      if (exists) {
        next = prev.filter((entry) => entry.id !== candidate.id);
      } else if (prev.length >= MAX_COMPARISON_ITEMS) {
        return prev;
      } else {
        next = [...prev, { ...candidate, addedAt: Date.now() }];
      }
      void persistComparisonItems(next);
      return next;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    dirtyRef.current = true;
    setItems((prev) => {
      const next = prev.filter((entry) => entry.id !== id);
      void persistComparisonItems(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    dirtyRef.current = true;
    setItems([]);
    void persistComparisonItems([]);
  }, []);

  const hasItem = useCallback((id: string) => items.some((entry) => entry.id === id), [items]);

  const value = useMemo<ComparisonContextValue>(
    () => ({
      items,
      isOpen,
      isFull: items.length >= MAX_COMPARISON_ITEMS,
      setOpen,
      toggleItem,
      removeItem,
      clearAll,
      hasItem,
    }),
    [items, isOpen, toggleItem, removeItem, clearAll, hasItem],
  );

  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}

export function useComparison(): ComparisonContextValue {
  const ctx = useContext(ComparisonContext);
  if (!ctx) {
    throw new Error("useComparison must be used inside ComparisonProvider");
  }
  return ctx;
}
