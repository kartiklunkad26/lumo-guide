/*
 * Sources (checked 2026-12-14; Stripe re-checked 2026-12-15):
 * - OWASP Non-Human Identities Top 10 2025: NHI9 (one identity shared across multiple applications or
 *   components), NHI5 (more privileges than needed), NHI7 (long-lived secrets):
 *   https://owasp.org/www-project-non-human-identities-top-10/2025/top-10-2025
 * - Stripe, API keys: sk_ (full access) and rk_ (restricted) prefixes; per-key "View request logs"; "Rotate key"
 *   keeps old and new keys working for up to 7 days, and expiration "Now" deletes the old key at once;
 *   "Expire key"; no OIDC/workload-identity option listed: https://docs.stripe.com/keys
 * Not re-checked in this pass: Vercel OIDC docs (wording unchanged).
 */
import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "The idea",
    title: "Agent identity",
    line: "Agent identity means each agent proves who it is with a credential of its own, so you can see what it did and stop just that agent. Share one key, and you can't. Forty 100%-off discount codes appear overnight, Stripe says your live key made them, and four things in your store have that key.",
    callout: "OWASP lists one identity shared across several programs as a top risk: NHI9.",
    note: "Agent identity gives each agent its own credential, so you can trace and stop each one alone.",
    more: "Agents are [non-human identities](term:non-human-identity). Share one key and you can't: forty 100%-off coupons appear overnight, Stripe says your live key made them, and four things in your store hold it. OWASP lists this shared-identity risk as NHI9.",
    about: "Concept: agent identity means each agent has its own credential, so its actions can be traced, limited and revoked on their own; sharing one identity is OWASP NHI9:2025. Example: Stripe shows 40 coupons for 100% off created overnight with the store's live secret key sk_live_…4f2a, which four programs share.",
    questions: [
      "What's an agent identity, exactly?",
      "Why can't Stripe tell me which program did it?",
      "Is it always an attacker in cases like this?",
    ],
    terms: ["non-human-identity"],
  },
  {
    id: "one-key-four-places",
    act: "Act 1 · The setup",
    title: "One key, four places",
    line: "Your live Stripe key runs checkout. It was quick to paste the same key into the support agent, the marketing agent that makes discount codes, and the coding agent's .env.",
    callout: "Convenient on day one. From then on, all four look identical to Stripe.",
    note: "One live Stripe key, four holders: checkout plus the support, marketing and coding agents. That's a [shared credential](term:shared-credential).",
    more: "It was quick to paste the same key into the support agent (refunds), the marketing agent (discount codes) and the coding agent's .env. Convenient on day one. From then on, all four look identical to Stripe.",
    anchor: "shared-key",
    placement: "bottom",
    about: "The setup: one live Stripe secret key is used by checkout, the support agent (refunds), a marketing agent (discount codes) and the coding agent (.env).",
    questions: [
      "Why do builders reuse one key like this?",
      "What counts as a non-human identity?",
      "Is a shared key worse than one key per agent?",
    ],
    terms: ["shared-credential", "non-human-identity"],
  },
  {
    id: "who-did-that",
    act: "Act 2 · What goes wrong",
    title: "Who did that?",
    line: "Stripe's log shows which key made each request, not which program was holding it. Checkout, refunds and the coupons all look the same.",
    note: "Stripe's log shows which key made each request, not which program held it. All four look the same.",
    more: "Checkout, refunds and the 40 coupons all show sk_live_…4f2a. An [audit trail](term:audit-trail) can only name an actor that has its own identity. A name added to the request isn't proof: anything holding the key can claim any name.",
    anchor: "log-coupon-line",
    placement: "top",
    about: "Audit problem: every request in Stripe's log shows key sk_live_…4f2a; the coupon creation can't be traced to one agent.",
    questions: [
      "What should a good audit trail show?",
      "Could I tag each request with the agent's name?",
      "Why isn't a name in the request enough?",
    ],
    terms: ["audit-trail"],
  },
  {
    id: "roll-the-key",
    act: "Act 2 · What goes wrong",
    title: "Revoke it, and checkout stops",
    line: "To cut off whichever agent did it, the old key has to stop working now. Every copy stops at once, checkout included, until checkout has the new key. Stripe's 7-day grace period on a rotated key would keep the culprit working too.",
    callout: "One shared key means you can't stop the problem without stopping the store.",
    note: "To cut off whichever agent did it, the old key must stop now. Every copy stops, checkout included.",
    more: "[Revocation](term:revocation) hits every holder at once. Stripe can keep a rotated key alive for up to 7 days, but that keeps the culprit working too. Expire it now, and customers can't pay until checkout has the new key.",
    anchor: "checkout-node",
    placement: "right",
    about: "Revocation problem: to stop the culprit, the shared key must expire now (Stripe: rotate with expiration Now, or expire the key); that stops all four holders, including checkout, so customers can't pay. Stripe's up-to-7-day grace period on rotation would keep the culprit working.",
    questions: [
      "What does rotating a key do?",
      "Why not use Stripe's 7-day grace period?",
      "How do I limit damage while I investigate?",
    ],
    terms: ["revocation"],
  },
  {
    id: "every-copy-everything",
    act: "Act 2 · What goes wrong",
    title: "Every copy can do everything",
    line: "Each holder gets the key's full power. The support agent only needs refunds, but it could create coupons. The marketing agent could issue refunds.",
    note: "Every holder gets the key's full power. Support only needs refunds, but it could also create coupons.",
    more: "The marketing agent could issue refunds. A full-access live key covers charges, refunds, coupons and customer data. [Least privilege](term:least-privilege) gives each holder only what its job needs.",
    anchor: "full-access-label",
    placement: "bottom",
    about: "Scope problem: each holder needs one capability but the shared key grants all of them (charges, refunds, coupons, customer data).",
    questions: [
      "What can a Stripe secret key do?",
      "Why does the extra power matter if I trust my agents?",
      "How does this connect to prompt injection?",
    ],
    terms: ["least-privilege"],
  },
  {
    id: "own-keys",
    act: "Act 3 · The fix",
    title: "One named key per agent",
    line: "Give each agent its own restricted key, named after it and limited to its job: refunds for support, coupons for marketing, test mode for the coding agent. Checkout keeps its own key.",
    callout: "One holder, one key, one job.",
    note: "Give each agent its own [restricted key](term:restricted-key), named after it and limited to its job.",
    more: "Refunds for support, coupons for marketing, a test key for the coding agent, and checkout keeps its own. Store each as a secret. Limits like a maximum refund amount still belong in your code.",
    anchor: "named-keys",
    placement: "bottom",
    about: "The fix: each holder gets its own restricted, named key: support (refunds), marketing (coupons), coding agent (test mode only), checkout (its own key).",
    questions: [
      "How do I create a restricted key in Stripe?",
      "Can I cap how big a refund the agent makes?",
      "Where should each key be stored?",
    ],
    terms: ["restricted-key"],
  },
  {
    id: "see-and-stop",
    act: "Act 3 · The fix",
    title: "Now you can see and stop one",
    line: "The log now names the marketing agent's key. You revoke just that one; checkout and the other agents keep working.",
    note: "The log names the marketing agent's key. Revoke just that one; checkout and the other agents keep working.",
    more: "Every line in Stripe's request log now says which holder made it, so the coupons trace to the marketing agent. Why it made them, a bad instruction or a prompt injection, is the next question.",
    anchor: "log-coupon-line",
    placement: "top",
    about: "Result: Stripe's log shows rk_marketing created the coupons; only the marketing key is revoked; checkout and the other agents keep running.",
    questions: [
      "Why did the marketing agent make those coupons?",
      "How fast can I revoke one key?",
      "What should I alert on for each key?",
    ],
    terms: [],
  },
  {
    id: "no-key-at-all",
    act: "Act 3 · The fix",
    title: "Better still: no key to copy",
    line: "Where a service supports it, let the platform vouch for each agent and hand out short-lived credentials, like the badge in Short-Lived Credentials. Your cloud and AI gateway can work this way today.",
    callout: "Named keys are the step you can take with Stripe now. Platform identity is where it's heading.",
    note: "Better still, the platform vouches for each agent and issues [short-lived](term:short-lived) credentials, so there's no key to copy.",
    more: "That's [workload identity](term:workload-identity), like the signed badge in Short-Lived Credentials. Your cloud provider and Vercel's AI Gateway support it today. Stripe doesn't, so named restricted keys are the step to take there.",
    anchor: "platform-identity-node",
    placement: "left",
    about: "Beyond named keys: workload identity per agent via platform OIDC and short-lived credentials, available today for cloud providers and AI gateways.",
    questions: [
      "What's workload identity?",
      "Why can't I do this with Stripe yet?",
      "What if my agent runs on my laptop?",
    ],
    terms: ["workload-identity", "short-lived"],
  },
  {
    id: "how-to",
    act: "Do it",
    title: "Name, scope, separate",
    line: "Give every agent and automation its own credential, restrict it to its job, keep live keys away from coding agents, and watch each key's activity.",
    note: "Give every agent its own credential, restrict it to its job, keep live keys away from coding agents.",
    more: "Prefer short-lived platform identity wherever a service supports it, and watch each key's activity so you notice when one starts doing something new.",
    about: "Checklist: one credential per agent, restricted permissions, live keys out of coding agents, short-lived platform identity where supported, per-key alerts.",
    questions: [
      "Where do I start if everything shares one key?",
      "Which services support restricted keys?",
      "How does this relate to acting on a customer's behalf?",
    ],
    terms: [],
  },
];

export const lesson: LessonContent = {
  id: "agent-identity",
  title: "Identity and Accountability",
  description: "When four agents share one Stripe key, you can't tell which made the coupons or stop it without stopping checkout. Give each agent its own identity.",
  previewScene: "see-and-stop",
  context: `The concept: agent identity means each agent (a kind of non-human identity) proves who it is with its own credential, so you can see what it did, limit it to its job and revoke it without touching anything else. OWASP's Non-Human Identities Top 10 lists sharing one identity across multiple applications or components as NHI9:2025. The lesson opens with this concept, then the example below (illustrative, not a real incident).
The story: the online store's live Stripe secret key (sk_live_…4f2a) is used by four things: checkout, the support agent (refunds), a marketing agent (creates discount codes) and the coding agent (in .env, from Least Privilege for Coding Agents). Forty 100%-off coupons appear overnight.
- Shared credentials break three things: attribution (Stripe's log shows which key made each request, not which program held it), containment, and scope (every holder gets the key's full power: charges, refunds, coupons, customer data). A name added to a request is not proof; anything holding the key can claim any name.
- Containment, precisely: in the Stripe Dashboard you "Rotate" a key (older docs and tutorials say "roll"). Rotation creates a new key and lets the old one keep working for up to 7 days so you can update your code without downtime. That grace period would also keep the misbehaving agent working, so to cut it off you rotate with expiration "Now" (or expire the key), and every holder stops at once, checkout included, until checkout is updated with the new key.
- Non-human identities (API keys, service accounts, bots, agents) already outnumber people in most organizations.
- The practical fix with Stripe today: one restricted API key per holder, named after it and limited to its job (support: refunds; marketing: coupons; coding agent: test mode only; checkout: its own key). Store each as a secret. Limits like a maximum refund amount must be enforced in your own code, since Stripe's key permissions are per resource, not per amount.
- Better where supported: workload identity per agent, where the platform an agent runs on issues a signed OIDC token that's exchanged for short-lived, scoped credentials (as in Short-Lived Credentials). Cloud providers and AI gateways such as Vercel's support this today; Stripe doesn't offer it, so named restricted keys are the step to take there.
- Don't speculate about why the marketing agent made the coupons; prompt injection or a bad instruction are both plausible.
- The next lesson (Delegated Access) covers an agent acting for a specific customer.`,
  scenes,
};
