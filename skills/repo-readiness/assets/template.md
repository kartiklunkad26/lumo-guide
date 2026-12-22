---
title: "<Project> security inspection"
created: "<YYYY-MM-DD>"
doc_type: repo_readiness
repo_ref: "<Workspace-relative project path or supplied repository identifier>"
mode: "<Inspection | Inspection and local fixes>"
---

# <Project> security inspection

**Next action:** <Lead with the highest-priority evidenced action; if no finding, state the bounded result and any material missing check.>

**Scope:** <Product types, intended feature, reviewed paths, inspection/test methods, and important exclusions.>

## Urgent issues

<Omit this section if empty. Include every material urgent finding even when it needs more than an easy fix. Use the finding format below.>

## Easy fixes

<Omit this section if empty. Include at most three high-confidence easy fixes. Use the finding format below.>

### <Finding title>

- **Evidence:** <File:line or file and symbol; observed behavior; confidence and any condition. Never a credential value.>
- **Primitive:** <One of the five primitives.>
- **Why it matters:** <Who is affected and a short self-contained explanation.>
- **Smallest useful change:** <Specific proposed edit, or actual edit when authorized and completed.>
- **Trade-off:** <Functional, debugging or operational impact.>
- **Verify:** <Local check with prohibited behavior rejected and intended behavior preserved; actual command/result if executed. Label Not run, Passed, Failed or Blocked.>
- **Optional lesson:** <One relevant lesson link, or omit when none is established.>

## Needs guidance or verification

<Omit if empty. Preserve harder findings and material unknowns, with evidence or the exact missing evidence, consequence and next check.>

## Coverage of the five primitives

<Include all five rows for an initial inspection. For a follow-up fix, an unchanged table may be omitted; preserve known unresolved findings in the changes summary.>

| Primitive | State | Evidence and remaining check |
|---|---|---|
| Protect credentials | <State> | <Scoped evidence or reason> |
| Enforce access and permissions | <State> | <Scoped evidence or reason> |
| Control untrusted input and actions | <State> | <Scoped evidence or reason> |
| Minimize sensitive data | <State> | <Scoped evidence or reason> |
| Bound resource use and costs | <State> | <Scoped evidence or reason> |

<Allowed states: Gap, Unknown, Supported by inspection, Verified locally, Not applicable. Mixed rows prioritize Gap, then Unknown. Qualify every result by the behavior actually reviewed/tested.>

## Changes and verification

<If inspected only, say no code changed and distinguish checks run from checks proposed. Otherwise list scoped changes, actual check commands/outcomes and unresolved follow-up. Do not imply deployment was checked.>

<Use the same information in chat without YAML metadata when no saved report was requested. Remove all placeholders and instructional text from the delivered report.>
