# Inspection guide

Apply all relevant product branches. These are inspection recipes, not findings to assume or a checklist to force onto every app. Prefer the project's established libraries and framework controls. Begin with source, trace enforcement, then use safe local checks where useful.

## Protect credentials

Locate provider calls, session handling, configuration loading and client/server imports. Trace where a privileged credential is used and whether its value can enter shipped code, model context or logs. Check issuance, expiry and revocation behavior where visible. Do not assume a variable is private because its name includes SECRET, or exposed because it contains KEY.

- **Mobile:** Keep privileged backend credentials out of distributed app packages. Distinguish necessary per-user tokens in Keychain/Keystore-backed storage from service master keys. Platform storage does not make an embedded shared provider secret safe. Inspect logout cleanup and relevant backup behavior; leave actual device behavior unverified without a device test.
- **Website:** Check browser bundles, public environment variables, serialization and server boundaries. A server proxy must also enforce its own access and usage policy. Public publishable identifiers may be intentional; establish provider semantics before reporting them.
- **AI agent:** Trace tool credentials into the executor. Prefer scoped task/workload identities when supported. Avoid putting credentials in prompts, tool outputs or traces; confirm that the executor actually uses the intended identity.

**Small improvement:** Move an inappropriate provider call to a controlled backend or remove credential-bearing logging. Treat exposed credential replacement and prior-use review as additional operational work.

**Verify:** Use a synthetic credential and fake provider. Confirm the normal operation succeeds, the fake provider receives the expected authorization, and browser/mobile responses, appropriate built artifacts and logs omit the service credential. Check expiry/revocation only with a local supported identity fixture; do not claim deployed revocation from source alone.

**Optional lesson:** [Credential Management](https://lumo.guide/lessons/short-lived-credentials). Credential Lifecycle is a deeper follow-up in development; link it only when availability is known in the target environment.

## Enforce access and permissions

Trace authentication to the operation on a resource. Identify the actor, action, resource and any owner/tenant constraints. Check every relevant entry path, not just the UI. Look for centralized middleware or data-layer enforcement before reporting a missing check. Inspect server-controlled roles and credential scopes when available.

- **Mobile:** A signed-in screen or local biometric prompt does not establish backend record ownership. Inspect the backend if supplied; otherwise mark backend enforcement Unknown.
- **Website:** Check record queries, writes, roles and tenant isolation at the server/data boundary. Scope direct data queries to the authenticated principal when the product's policy requires it.
- **AI agent:** Keep initiating user, agent/workload identity and task scope distinguishable. Bound tool actions by the intersection of applicable permissions. Record who requested and executed sensitive actions without copying private payloads into logs. A read-only product should not retain unnecessary write capability.

**Small improvement:** Add an owner/tenant constraint to a well-understood operation or remove an unused permission. Confirm legitimate shared access or administrator flows before narrowing them. Complex role changes need guidance rather than an easy-fix label.

**Verify:** Test through the actual local handler/executor with two synthetic users and, where relevant, tenants: owner allowed, non-owner denied, permitted shared/admin behavior preserved. Check both reads and writes where applicable. Removing a tool definition does not prove its underlying service credential cannot write; check that boundary separately or leave it Unknown.

**Optional lessons:** Choose [Least Privilege](https://lumo.guide/lessons/least-privilege-for-coding-agents) for authority or [Identity and Accountability](https://lumo.guide/lessons/agent-identity) for attribution. Permission Boundaries and Identity and Delegation are deeper follow-ups in development.

## Control untrusted input and actions

Trace requests, files, incoming links, retrieved documents and model output to sensitive operations. Check validation appropriate to the destination, safe rendering, parameterized data operations and server-enforced action policy. Input shape validation and authorization are separate checks. Use established libraries rather than inventing parsers or escaping rules.

- **Mobile:** Inspect incoming links, exported components, file imports and WebView/native bridges. Verify destination and action allowlists where needed; incoming link arguments cannot authorize a sensitive action.
- **Website:** Inspect forms, uploads, rendered user content, URLs and webhooks. Check session/CSRF controls where applicable and webhook authenticity through established library verification. Browser validation alone is not server enforcement. Rich content needs safe handling appropriate to its render destination.
- **AI agent:** Treat retrieved text and model tool arguments as untrusted proposals. Inspect executor allowlists, argument validation, resource access and destination rules. Sensitive approvals should bind to the exact action, resource/recipient and parameters being executed. A prompt telling the model to be careful is not an enforcement boundary.

**Small improvement:** Use an existing schema at the server boundary, remove an unused operation, or enforce an explicit action/destination rule. Do not present a prompt edit as sufficient remediation for an unrestricted executor.

**Verify:** Confirm a valid request succeeds and a prohibited operation fails through the actual handler/executor. For agents, inject a disallowed proposal directly rather than relying on a model to produce one. Verify no sensitive side effect occurred, not only that the response says denied. Keep all operations on synthetic local resources.

**Optional lesson:** [Handling Untrusted Input](https://lumo.guide/lessons/prompt-injection). Trust Boundaries is a deeper follow-up in development.

## Minimize sensitive data

Trace fields from collection to storage, cache, logs, analytics, model context and other vendors. Distinguish operational metadata from user content. Identify data unnecessary for the stated function and retention mechanisms actually visible in code. Do not infer provider retention or data use from an SDK call.

- **Mobile:** Review diagnostics, analytics, local caches, notifications and requested device permissions. Recommend only permissions needed for the current feature; actual OS enforcement needs platform evidence.
- **Website:** Review form bodies, session/user objects, analytics events, third-party scripts and server logs. Preserve information necessary to perform the requested operation while reducing unnecessary secondary copies.
- **AI agent:** Review prompts, retrieved context, tool results, memory and tracing. Keep only task-relevant fields; inspect both what reaches a tool/model and what gets stored afterward.

**Small improvement:** Replace payload logs with request ID and outcome, or use an explicit integration payload containing only required fields. Explain the debugging trade-off.

**Verify:** Send a unique synthetic marker through the local intended function. Confirm it reaches the required recipient but is absent from unnecessary logs, analytics or vendor payloads. Exercise an error path too. This does not establish the recipient's retention setting.

**Optional learning:** No dedicated published lesson is established in this package. Explain inline: "Each unnecessary copy gives another system or person access to the information." Do not invent a data-minimization lesson link.

## Bound resource use and costs

Locate public entry points and expensive operations. Trace rate/admission checks, input sizes, retries, timeouts, concurrency, queues, paid calls and stop controls. Distinguish notifications from enforced limits. Check whether limits hold across parallel work or only within one process; distributed deployment settings may remain Unknown.

An injected fetch, model, database or provider adapter may enforce a timeout or limit internally. If that implementation is unavailable, describe the missing local guard and mark the effective limit Unknown; do not report a confirmed resource-control gap solely because the caller lacks a timeout. A visible unbounded retry loop is a separate evidenced gap because a per-call timeout does not bound the number of attempts.

- **Mobile:** Bound background sync, uploads and retry storms. Client backoff helps normal use; enforce backend limits independently of the client.
- **Website:** Inspect public forms, API requests, upload sizes and paid provider calls. Account for any central middleware before calling a route unlimited.
- **AI agent:** Bound steps, tokens, parallel tool calls and spending per job/user where relevant. Reserve budget before starting costly concurrent work when the system requires a hard budget. A step cap alone does not establish a dollar ceiling.

**Small improvement:** Add finite retry attempts, an appropriate timeout or an existing server limit around a known route. Do not invent a universally safe numerical cap; infer a suitable value from existing requirements or label the proposed value for builder adjustment.

**Verify:** Inject a failing fake provider and assert a finite call count and termination. Confirm normal success and permitted retry recovery still work. For shared limits, exercise concurrent requests against the intended enforcement implementation; a single-request test cannot establish a global spending cap.

**Optional lesson:** [Resource and Cost Limits](https://lumo.guide/lessons/denial-of-wallet). Budgets and Backpressure is a deeper follow-up in development.

## Coverage references

For mobile platform details, consult the applicable [OWASP MASVS](https://mas.owasp.org/MASVS/) controls and [MASTG](https://mas.owasp.org/MASTG/) guidance when necessary. These are reference sources, not a claim that this short inspection provides a complete mobile assessment. Verify current official platform/library guidance before proposing an implementation that depends on its version.
