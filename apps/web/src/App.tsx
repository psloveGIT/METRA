import { AppShell } from "@core/shell/AppShell";
import { CommandPaletteProvider } from "@core/state/CommandPaletteProvider";
import { ComparisonProvider } from "@core/state/ComparisonProvider";
import { ThemeProvider } from "@core/theme/ThemeProvider";
import { AppErrorBoundary } from "@core/ui";

export function App() {
  return (
    <AppErrorBoundary variant="fullscreen">
      <ThemeProvider>
        <ComparisonProvider>
          <CommandPaletteProvider>
            <AppShell />
          </CommandPaletteProvider>
        </ComparisonProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}

export default App;
