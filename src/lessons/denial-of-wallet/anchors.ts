// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  callers: "Visitors and AI assistants",
  doors: "The two doors",
  "support-chat-node": "Support chat",
  "mcp-server-node": "MCP server",
  "agent-node": "Support agent",
  "model-node": "AI model",
  "bill-meter": "AI bill this week",
  "calls-per-question": "Model calls for one question",
  scripts: "Scripts calling your doors",
  "loop-counter": "The agent's loop",
  "mcp-door-lock": "The MCP server's lock",
} as const;
export type AnchorId = keyof typeof ANCHORS;
