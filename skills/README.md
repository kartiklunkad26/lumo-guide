# Lumo skills

The first published skill is **Inspect my app**, in [`repo-readiness/SKILL.md`](repo-readiness/SKILL.md). It guides a coding assistant through a repository inspection for mobile apps, websites and AI agents. Findings connect to five security primitives, with practical fixes, explanations and verification steps. Lessons are optional.

Download the complete folder, including its `references/`, `assets/` and `LICENSE`. Make it available to your coding assistant in the project, then ask:

> Use repo-readiness to inspect my app and recommend easy security fixes. Don't edit code yet.

The assistant uses its existing project access and data handling. The skill starts with inspection; local changes require a request to make fixes. External security tools are optional references and are not bundled integrations.

## Maintaining the download

Edit the canonical files in `skills/repo-readiness/`, then run from the repository root:

```sh
python3 scripts/package-skills.py
```

The script uses only Python's standard library. It validates the package's relative links and license, rejects selected symlinks, and writes a deterministic archive to `public/downloads/repo-readiness.zip`. Only the six explicitly listed files are included. Update the script's file manifest deliberately if the skill needs another resource. Commit the source changes and regenerated ZIP together.

The ZIP is a checked-in public asset; packaging is a local release step and is not part of the website build. Other proposed Lumo skills are not published in this directory.
