# Examples

These examples are fictional. They illustrate the output contract, not findings in the builder's repository. Actual inspections need their own source locations and evidence.

## Website: one useful fix without a lesson prerequisite

**Request:** "Inspect my contact-form website and suggest easy security fixes."

**Next action:** Stop copying contact messages into server logs.

**Scope:** Inspected the contact handler and mail adapter. The site has no accounts. No code changed and no tests ran. Hosted rate limits and the mail provider's retention settings were unavailable.

**Easy fix — keep delivery metadata in logs**

- **Evidence:** `src/contact.ts:submitContact` calls the logger with the complete form body before calling the mail adapter. Confidence: High.
- **Primitive:** Minimize sensitive data.
- **Why it matters:** A visitor may include a home address in the message. Logging it creates another copy visible to anyone with log access. Keep only what you need to operate the feature.
- **Smallest useful change:** Replace the logged form body with a request ID and a fixed outcome. Preserve the original message in the delivery path.
- **Trade-off:** Reproducing message-formatting problems will require synthetic examples.
- **Verify — Not run:** Send a unique dummy phrase to a fake mailer, capturing logs. Expect delivery to receive the phrase and logs to contain only ID/outcome. Simulate a delivery error and confirm it remains traceable without the message body.

**Needs verification:** Confirm mail-provider retention and hosted submission limits. Neither can be established from the adapter alone.

| Primitive | State | Evidence and remaining check |
|---|---|---|
| Protect credentials | Supported by inspection | Provider access is confined to the server adapter; deployed configuration not checked |
| Enforce access and permissions | Not applicable | Reviewed feature is an intentionally public contact form with no private record access |
| Control untrusted input and actions | Supported by inspection | Handler validates required fields and fixes the recipient; runtime behavior not tested |
| Minimize sensitive data | Gap | Full message logging; provider retention also unknown |
| Bound resource use and costs | Unknown | Hosted rate/admission policy unavailable |

## Mobile: recognize an appropriate credential boundary

**Request:** "Check my mobile app for easy security fixes."

The native client stores a per-user session token through a platform-protected storage adapter, clears it on logout, and calls a backend. The backend's record handler checks the authenticated owner's ID. The reviewed source contains a public API base URL, with no evidence of a privileged provider key being shipped.

Do not report the API URL or necessary session token as an embedded service secret. Explain the appropriate separation and cite its implementation. Mark the native adapter's on-device behavior unverified without a device check. Treat missing production scopes, backup settings and provider retention as unknowns when relevant. Return no easy fixes if none are evidenced; do not replace protected storage just to produce a change.

## Agent: preserve urgent issues and test the executor

**Request:** "Inspect my lookup agent. Do not edit code."

The intended task is order lookup. Its executor nevertheless dispatches model-selected write operations with caller-supplied owner IDs, and no ownership policy is enforced in the reviewed path. A system prompt says to perform only lookups.

Lead with the unauthorized action path, mapped primarily to Enforce access and permissions, with Control untrusted input and actions as a related principle. Explain that the executor decides what may happen. Recommend removing unused write capability and enforcing identity/resource constraints, after checking legitimate consumers. Separate a local code change from narrowing a deployed service credential whose effective grants are unknown.

Propose a direct local executor test: an allowed lookup for the authenticated owner succeeds, another owner's record is denied, and a disallowed write proposal produces no write side effect. Do not claim a more restrictive prompt fixes authorization. Do not run the proposal against a real tool. Keep the finding even when it cannot honestly be called an easy fix.

## Authorized remediation: demonstrate both outcomes

**Request:** "Fix the contact-message logging issue you found."

Use the prior authorization and established scope. Replace the body log with ID/outcome. Add or run a focused synthetic check proving successful delivery still receives the message, the captured logs omit it, and a failed delivery is traceable by ID. Report actual commands and outcomes. Leave unrelated provider retention Unknown and do not label the whole data primitive Verified locally.
