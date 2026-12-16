// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  "checkout-node": "Checkout",
  "support-agent-node": "Support agent",
  "marketing-agent-node": "Marketing agent",
  "coding-agent-node": "Coding agent",
  "stripe-node": "Stripe",
  "shared-key": "The shared live key",
  "full-access-label": "The key's full access",
  "named-keys": "One key per holder",
  "test-mode-node": "Stripe test mode",
  "request-log": "Stripe request log",
  "log-coupon-line": "The coupon request in Stripe's log",
  "platform-identity-node": "Platform identity",
} as const;
export type AnchorId = keyof typeof ANCHORS;
