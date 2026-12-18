# Rule 02: Zero-Wikipedia Policy & Engineering Math Integrity

1. **Strict Source Governance (`guard:sources`):**
   - Never cite or copy data from Wikipedia, Wikimedia, Quora, unverified blogs, or generic AI summaries.
   - Approved publishers only: **BIPM, NIST, CODATA, ISO, IEC, ASME, ASTM, ASM International, DIN, EN, JIS, IEEE, NFPA/NEC, ISA, AWS, NACE/AMPP, SSPC, Crane Co. (TP-410), RAL gGmbH, NEMA, ATEX/IECEx**.
   - Every dataset module in `packages/standards-data/src/` MUST export a `STANDARD_REF` or per-table `standardRef` object validated against `StandardReferenceSchema`.
   - Every engineering table and calculator view MUST render a `<StandardBadge refData={...} />` displaying standard code, edition, and clause.

2. **Deterministic Math (`Decimal.js`):**
   - All unit conversions, tolerance bounds, thermocouple/RTD polynomials, pressure drop equations, cable voltage drops, and DFT/WFT calculations MUST use `Decimal.js` wrappers from `@metra/engineering-core`.
   - Never use raw JS floating-point addition/multiplication for unit factors or rounding.
   - Format outputs with configurable significant figures / decimal places without mutating the underlying `Decimal` precision.

3. **Mandatory Verification Tests:**
   - Every formula implemented in `@metra/engineering-core` MUST have Vitest test cases verifying known benchmark points from the governing standard (including boundary temperatures, zero/negative edge cases, and inverse calculations).
