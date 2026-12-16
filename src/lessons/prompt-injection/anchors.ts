// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  "support-inbox": "Support inbox",
  "agent-node": "Support agent",
  tools: "The agent's tools",
  "refund-tool": "Issue refund tool",
  "refunds-meter": "Refunds issued today",
  "model-reads-panel": "What the model reads",
  "model-reads-injected-line": "The injected line",
  "hidden-text-label": "Hidden text in what the agent reads",
  "filter-results": "What got past the filter",
  "approval-card": "The approval request",
} as const;
export type AnchorId = keyof typeof ANCHORS;
