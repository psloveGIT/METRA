import { AppShell } from "@core/shell/AppShell";
import { CommandPaletteProvider } from "@core/state/CommandPaletteProvider";
import { ComparisonProvider } from "@core/state/ComparisonProvider";
import { ThemeProvider } from "@core/theme/ThemeProvider";

export function App() {
  return (
    <ThemeProvider>
      <ComparisonProvider>
        <CommandPaletteProvider>
          <AppShell />
        </CommandPaletteProvider>
      </ComparisonProvider>
    </ThemeProvider>
  );
}

export default App;
