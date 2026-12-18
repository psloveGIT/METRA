import { defineStandardRef } from "@metra/engineering-core";

export const BIPM_SI_9TH = defineStandardRef({
  standard: "BIPM SI Brochure",
  edition: "9th Ed. (2019)",
  publisher: "BIPM",
  clause: "Section 2.2.1 & 2.3.1",
  notes: "SI defining constants and seven base units of the International System of Units.",
  verifiedByTest: true,
});

export const NIST_SP_811 = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B.8",
  notes: "Guide for the Use of the International System of Units (SI) — exact conversion factors.",
  verifiedByTest: true,
});

export const CODATA_2022 = defineStandardRef({
  standard: "CODATA Recommended Values",
  edition: "2022",
  publisher: "CODATA",
  clause: "Fundamental Physical Constants",
  notes: "Exact SI defining constants and standard gravity reference values.",
  verifiedByTest: true,
});
