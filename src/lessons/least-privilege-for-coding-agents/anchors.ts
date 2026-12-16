// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  "your-request": "Your request",
  "coding-agent-node": "Coding agent",
  "env-and-logins": "Your .env and logins",
  "production-database": "Production database",
  "prod-orders-count": "Production orders",
  "stripe-live": "Stripe (live)",
  "cloud-account": "Cloud account",
  "terminal-delete-line": "The delete in the terminal",
  "dev-database": "Dev database",
  "approval-card": "The approval prompt",
} as const;
export type AnchorId = keyof typeof ANCHORS;
