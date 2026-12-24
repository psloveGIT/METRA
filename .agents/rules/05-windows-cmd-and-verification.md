# Rule 05: Windows `cmd.exe` Environment & Automated Verification Gates

1. **Windows GPO Compliance:**
   - 64-bit Windows PowerShell is disabled by corporate Group Policy.
   - NEVER execute `powershell.exe` or `pwsh`.
   - Always use `cmd.exe` syntax for terminal commands and scripts inside `C:\Users\Arash\Projects\METRA-v1`.
   - All packages MUST install cleanly on Node.js v26 LTS + pnpm 12 on Windows without requiring native C++ build toolchains (`node-gyp`).

2. **Mandatory 6-Gate Verification Pipeline (`metra-checks` MCP):**
   Before declaring any phase complete, run and pass all 6 gates:
   1. `pnpm run guard:sources`
   2. `pnpm check`
   3. `pnpm typecheck`
   4. `pnpm test`
   5. `pnpm build`
   6. `pnpm test:e2e`

3. **Playwright E2E Configuration:**
   - Configure Playwright to use locally installed Microsoft Edge (`channel: 'msedge'`) or Chrome (`channel: 'chrome'`) so no external browser downloads are blocked.
   - Every E2E run MUST assert **zero network requests outside localhost/serving origin**.
   - Test all 4 styles (`swiss-precision`, `blueprint-cad`, `anodized-panel`, `prism-glass`), both `fa` (RTL) and `en` (LTR), Outdoor High-Contrast mode, and mobile viewport (`390x844`).
