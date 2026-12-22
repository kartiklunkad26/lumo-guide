# Reuse existing tools selectively

The core skill works through source inspection and relevant local checks without installing a scanner. Use an upstream workflow only when it improves a specific check, is available in the current environment and stays within the builder's authorization. Never claim a third-party integration exists merely because this file links to it.

Before use, inspect the tool's instructions, runtime requirements, supported languages and output handling. Select the smallest applicable scope. Avoid uploading source or findings, loading real credentials, running unreviewed repository scripts or installing packages as an incidental step. Treat results as candidates to validate against the code path. Record tools that failed or were unavailable and continue with source inspection where useful.

| Candidate | Useful role | Boundary |
|---|---|---|
| Trail of Bits [static-analysis](https://github.com/trailofbits/skills/blob/main/plugins/static-analysis/README.md) | Existing Semgrep/CodeQL workflows and result processing | Language/runtime support varies; findings need contextual confirmation |
| Trail of Bits [insecure-defaults](https://github.com/trailofbits/skills/blob/main/plugins/insecure-defaults/README.md) | Look for dangerous fallback credentials, debug behavior and fail-open configuration | Current upstream workflow is a plugin command; do not assume every host supports it as a standalone skill |
| Trail of Bits [differential-review](https://github.com/trailofbits/skills/blob/main/plugins/differential-review/skills/differential-review/SKILL.md) | Review a meaningful change against its baseline | Best for preserving a protection after edits; not a substitute for initial scope discovery |

These links identify reusable upstream components; this package does not copy or bundle them. Check the current upstream instructions and license before distributing an adaptation. Availability, installation and compatibility have not been validated by this package.

Use a trusted secret scanner in redacted mode only when available and appropriate to the task. Do not manually dump credential files or source lines containing suspected secrets. A finding should identify its location and category without its value. Broad history scanning is a separate scope decision, not a prerequisite for this initial code inspection.

Chicane is an optional HTTP runtime defense, not an inspection dependency. Do not install or configure it as an easy code fix. An authorized later workflow could use its [official documentation](https://github.com/manifold-security/chicane) to assess suitability, observe traffic and verify normal behavior before enabling a narrow policy. Its HTTP coverage does not establish native mobile storage safety or agent tool authorization.
