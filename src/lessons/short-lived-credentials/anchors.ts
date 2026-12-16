// Diagram elements a scene callout can point at. Value = the "Pointing at: <label>" text.
export const ANCHORS = {
  "concept-card": "The concept",
  "support-app": "Support agent",
  "request-line": "Requests to Claude on Bedrock",
  "env-access-key": "The access key in your env vars",
  "key-copies": "Copies of the key",
  "copy-github-repo": "The GitHub repo copy",
  "aws-account": "Your AWS account",
  bedrock: "Claude on Bedrock",
  "bedrock-access-granted": "AWS accepting the stolen key",
  "aws-bill": "Your AWS bill",
  attacker: "Someone, anywhere",
  "sts-node": "AWS STS",
  "fresh-pass": "Your app's fresh pass",
  "sts-denied": "The expired pass being denied",
} as const;
export type AnchorId = keyof typeof ANCHORS;
