# Database (`club` schema)

The admin panel stores everything in the Postgres schema `club`.

- **Development:** the schema lives inside the existing Supabase project `bluchia-dev`
  (shared, disposable test environment). Never touch other schemas there and use test
  data only.
- **Production (later):** a dedicated Supabase project; apply the same files in order.

`migrations/` holds plain SQL files, applied **in order** with the SQL editor or the
Supabase MCP `execute_sql` tool. They are deliberately *not* applied with
`supabase db push` / `apply_migration`, so they don't pollute the host project's
migration history.

Seeds (e.g. the first owner invitation) are not migrations: run them by hand.

```sql
-- First owner: they sign in at /admin/login with this email and the invitation is claimed.
insert into club.invitations (email, roles) values ('someone@example.com', '{owner}');
```

## Project settings the app needs

1. **Expose `club` in the Data API.** In bluchia-dev this is done in-database (it overrides
   the dashboard list, so keep the list complete if Bluchia ever changes it):
   ```sql
   alter role authenticator set pgrst.db_schemas = 'public, graphql_public, club';
   notify pgrst, 'reload config';
   -- undo: alter role authenticator reset pgrst.db_schemas; notify pgrst, 'reload config';
   ```
   In a dedicated project, use Settings → Data API → Exposed schemas instead.
2. **Authentication → Providers:** Email on; **Google off**. Sign-in is email + password
   only (`0013`). In production also turn **"Allow new users to sign up" off**: accounts
   are created only by the app's invite flow (service-role key).
3. **Authentication → Email → "Confirm email"** must stay on. Invitations are claimed
   from the emailed-link session (amr `otp`) and the claim wipes any earlier password
   (`0007`, `0012`, `0013`); the portal requires a confirmed email. Keep **anonymous
   sign-ins** and **phone OTP** off: an anonymous user can set an email that auto-confirm
   marks as verified, and phone OTP also reports `amr = otp`.
4. **Authentication → Email → Email OTP expiration:** 86400 s (24 h, the maximum) is
   recommended, so invitation links last a day. Supabase's own email templates are not
   used: the app sends its emails through Resend.
5. **Env vars:** `ADMIN_ORIGIN` (the panel's public origin; account links are built from
   it), `PORTAL_ORIGIN` (member portal, falls back to `ADMIN_ORIGIN`), `SUPABASE_SECRET_KEY`
   (creates accounts and links), `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain
   verified in Resend). Without `RESEND_API_KEY`, development prints emails to the server
   console (`[email:dev]`) and production refuses to send.

## Tests

`tests/` has one file per migration; each runs in a transaction and rolls back, so it is
safe against dev. They expect every migration to be applied. To run them on a throwaway
local Postgres, stub the bits of Supabase they touch (`auth.users`, `auth.uid()`,
`auth.jwt()`, `storage.buckets`, `storage.objects`, roles `anon`, `authenticated`,
`service_role`), apply `migrations/` in order and run each test file with psql.
