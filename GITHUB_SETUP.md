# Enable GitHub signup and repository connections

Use a separate GitHub App and Supabase project for development. The examples below use http://localhost:3000. Replace that origin consistently for a hosted environment.

1. Register a [GitHub App](https://github.com/settings/apps/new). Set the homepage to the app origin, the user authorization callback to `http://localhost:3000/api/github/callback`, and the installation setup URL to `http://localhost:3000/workspace`. Enable redirect on update. Keep user tokens expiring. Leave OAuth during installation, device flow and webhooks off. Sign-in happens before installation.
2. Grant repository Contents read-only and Metadata read-only. Leave all other permissions off. For an external beta allow installation on other accounts. Generate a client secret. No private key, installation token or personal token is needed.
3. Run [workspace.sql](workspace.sql) once in Supabase's SQL editor. Use the project's Data API URL origin and server-only secret key (`sb_secret_…`). Enable a daily Supabase Cron task to run `delete from public.lumo_sessions where expires_at < now()`. Expiry is enforced even before cleanup.
4. Add the following server variables in the local environment or hosting dashboard. Restart the app. Keep the existing environment entries.

```dotenv
LUMO_ORIGIN=http://localhost:3000
GITHUB_APP_SLUG=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
SUPABASE_URL=https://PROJECT.supabase.co
SUPABASE_SECRET_KEY=
LUMO_SESSION_KEY=
```

Use the slug from the GitHub App's public URL, the client ID (distinct from the numeric App ID), and an independent 32-byte random key encoded as base64 for LUMO_SESSION_KEY. Use HTTPS for hosted origins and omit trailing slashes. Never put secrets in client variables or source control.

## Verify before release

- Open /workspace, continue with GitHub, cancel once, then sign in. Install on only a test repository and return to the workspace. Save the default branch, then try a named branch and an invalid one.
- Sign out, sign back in, and verify the project persists. In a separate profile, verify a second GitHub identity sees its own empty workspace and cannot select the first user's private repository without access.
- Remove the repository from GitHub's selection, reload, and verify it no longer appears as connected. Restore access and reconnect. Disconnect locally and confirm that signing in again leaves the selection empty. Uninstall separately in GitHub if desired.
- Check /learn, /skills, /#journey, /#intermediate and /readiness. Anonymous lessons should keep their existing browser progress.

## Data and authorization

GitHub handles identity through the [user authorization flow](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app). A random session cookie refers to an encrypted, expiring user token. Sessions last up to eight hours. Each user has one saved selection. Updating it replaces the previous one. Sign-out removes the session. Disconnect deletes the selection without uninstalling the shared app.

The installation redirect never grants access. The server calls [GitHub's user installation endpoints](https://docs.github.com/en/rest/apps/installations) on workspace load and save. It checks the branch by name. No source files are downloaded or executed. Access changes take effect on the next check. There are no webhook deliveries or background jobs. Limit the pilot to accounts with at most 50 installations and fewer than 1,000 repositories per installation. Use [Supabase secret keys](https://supabase.com/docs/guides/api/api-keys) only on the server.
