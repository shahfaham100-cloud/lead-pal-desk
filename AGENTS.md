<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep Hostinger builds in a separate Vite configuration using Nitro's node-server preset; the default configuration must continue targeting Lovable.
- Package only bundled server/public output for Hostinger and validate required runtime settings at startup; credentials must never enter deployment archives.
- Accounts are app-managed rows (users + a separate roles table) reached only through token-gated `dsx_user_*` database functions, with passwords hashed in the database; do not use the backend's built-in auth, because the Hostinger deployment has no private server key for admin actions.
- The session cookie stores only the user id; role and approval status are re-read from the database on every request so suspensions apply immediately.
- Keep the size-chart catalogue in one browser-safe data module and render a category directory plus a parameterized detail route; this keeps measurements and portfolio references replaceable without duplicating pages.
- Resolve externalized catalogue photos against the Lovable published asset origin so their URLs also work on Hostinger.

- Team role changes use the token-gated role RPC after verifying the current Admin session; serialize changes in the database and preserve an approved Admin to avoid lockout.
