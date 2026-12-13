# Notes: Express & Production APIs

- **Layers exist to isolate change.** Controllers change when HTTP changes;
  services change when rules change; repositories change when storage changes.
  Keeping them apart means each change stays small.
- **Composition root > hidden singletons.** Building repositories, services, and
  controllers in `createApp({ db, config })` makes the dependency graph explicit
  and lets tests inject an in-memory database.
- **Validate at the edge.** Parse and coerce `body`, `params`, and `query` once
  with Zod; everything downstream can trust the data.
- **Auth lives on the server.** Hash passwords (bcrypt), sign short-lived tokens,
  and never return the hash. Use one generic login error to avoid revealing which
  emails exist.
- **Ownership is a business rule.** "Not yours" returns 404, not 403, so ids
  cannot be enumerated across accounts.
- **Foreign keys are off by default in SQLite.** Enable `PRAGMA foreign_keys = ON`
  per connection or `ON DELETE CASCADE` silently does nothing.
- **Never interpolate user input into SQL.** Dynamic sort/filter values come from
  fixed allow-lists; values go through prepared-statement placeholders.
- **Test through HTTP.** Supertest + an in-memory DB exercises the real
  middleware, routing, validation, and SQL without mocking the framework.
