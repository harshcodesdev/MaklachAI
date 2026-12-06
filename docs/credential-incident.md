# Committed credential exposure

The tracked Docker Compose configuration contained Ultravox, Stripe, Google OAuth, and authentication secret literals. The environment example also contained a hosted PostgreSQL connection credential. Some other sample values resemble keys; treat every previously committed credential as exposed until its provider confirms otherwise.

The working-tree patch removes these values, makes Compose read `.env`, excludes secrets from Docker context and Git, disables authentication debug output, and removes diagnostic logging of user records, prompts, transcripts, and call join URLs. This does not revoke credentials, modify Git history, or change the remote repository until the patch is committed and pushed.

## Account-owner actions

1. In GitGuardian, inspect the incident’s provider, file, commit, and validity status. Do not paste the secret into a public issue. This workspace cannot read your alert email.
2. Revoke/rotate the exposed Ultravox API key, Stripe secret API key, Stripe webhook signing secret, Google OAuth client secret, and hosted PostgreSQL password. Rotate both auth/session secrets as well. OAuth client IDs and Stripe price IDs are identifiers, not secret credentials.
3. Update local `.env` and deployment secret stores with replacement values. Use one fresh `AUTH_SECRET`; do not reuse the old `NEXTAUTH_SECRET`. Restart/redeploy to load them. Rotating the session secret invalidates existing sessions.
4. Review provider activity, billing, OAuth usage, and database access since the earliest exposed commit. The patch cannot establish whether someone used the keys.
5. Commit and push the reviewed patch. Enable GitHub secret scanning and push protection where available. Resolve GitGuardian incidents after revocation is confirmed, not merely after deleting the strings.

History still contains the original values. Rotation is the first response because clones and caches may retain them. History cleanup is a separate coordinated operation that changes commit IDs and typically requires a force push and fresh clones. No history rewrite has been performed by this patch.

## Prevention

Keep `.env` untracked; `.env.example` must contain empty provider values. Runtime secrets must not be Docker build arguments or `NEXT_PUBLIC_*` variables. Run `python3 scripts/check-secrets.py` before committing. The CI credential check reports locations and categories only, never values. Provider-aware scanning remains necessary for formats this lightweight check cannot recognize.
