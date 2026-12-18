const activeOverlayStack: string[] = [];
let savedBodyOverflow: string | null = null;

export function pushOverlay(id: string): void {
  if (typeof document === "undefined") return;
  if (activeOverlayStack.length === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  if (!activeOverlayStack.includes(id)) {
    activeOverlayStack.push(id);
  }
}

export function removeOverlay(id: string): void {
  if (typeof document === "undefined") return;
  const idx = activeOverlayStack.indexOf(id);
  if (idx !== -1) {
    activeOverlayStack.splice(idx, 1);
  }
  if (activeOverlayStack.length === 0 && savedBodyOverflow !== null) {
    document.body.style.overflow = savedBodyOverflow;
    savedBodyOverflow = null;
  }
}

export function isTopOverlay(id: string): boolean {
  return activeOverlayStack[activeOverlayStack.length - 1] === id;
}
