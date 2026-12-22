export const checks = [
  {
    id: "access", title: "Who can see or change each person’s data?",
    why: "Signing in proves who someone is. Your server still needs to decide which records belong to them.",
    fix: "Restrict private records to the owner or an explicitly authorized role. Hiding an edit button only changes the screen.",
    verify: "In a local test with two fictional accounts, confirm the owner can edit a record and the other account cannot read or edit it.",
    lesson: "agent-identity",
  },
  {
    id: "data", title: "Where do secrets and personal data end up?",
    why: "A private provider key shipped to a browser can be copied. Logging entire requests can also create a second copy of customer data.",
    fix: "Keep private keys on the server and log request IDs and outcomes. If a key was exposed, revoke and replace it and review past use.",
    verify: "Use dummy values and a fake provider. Confirm the request succeeds, the browser never receives the key and logs omit the customer message.",
    lesson: "short-lived-credentials",
  },
  {
    id: "vendors", title: "What can vendors and dependencies access?",
    why: "A tool that counts sign-ups rarely needs a full customer profile. Every extra field gives another service data to protect.",
    fix: "Send only required fields and remove unused permissions. Check retention settings before sending sensitive data.",
    verify: "Inspect a mock request for unexpected fields. Confirm the integration still works with the smaller payload and check the provider’s actual permissions.",
    lesson: "least-privilege-for-coding-agents",
  },
  {
    id: "actions", title: "What can untrusted input make your product do?",
    why: "A form submission or text read by an AI agent can suggest an action that the sender has no authority to perform.",
    fix: "Enforce allowed actions on the server. Require explicit approval for sensitive actions such as issuing a refund.",
    verify: "Use a local fake payment service. Confirm an ordinary support request succeeds and a refund cannot proceed without approval.",
    lesson: "prompt-injection",
  },
  {
    id: "cost", title: "What stops abuse or runaway costs?",
    why: "An alert tells you spending has risen. A limit actually stops work, which can also interrupt legitimate users.",
    fix: "Set request and retry limits for paid services. Choose a cap that fits your budget and give users a clear message when it is reached.",
    verify: "Simulate a provider failure locally. Confirm retries stop at the cap and a normal request still succeeds.",
    lesson: "denial-of-wallet",
  },
];
