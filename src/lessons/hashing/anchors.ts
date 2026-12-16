// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  "customer-table": "The customers table",
  "hash-function": "SHA-256",
  "no-way-back": "No way back",
  "signin-match": "The sign-in match",
  "gpu-node": "The graphics card",
  "reuse-sites": "Other sites",
  "maya-ana-salted": "Maya's and Ana's fingerprints",
  "slow-hash-bar": "Guesses with a slow hash",
  "quantum-node": "A quantum computer",
} as const;
export type AnchorId = keyof typeof ANCHORS;
