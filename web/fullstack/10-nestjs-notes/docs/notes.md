# Notes

- Chose SQL.js over better-sqlite3 because native compilation failed on this Windows/Node setup. It still demonstrates TypeORM entities and repositories without a database server.
- The global `TransformInterceptor` proves interceptor ordering: it runs after guards/pipes and before the exception filter.
- Ownership is checked in the service, not only the controller, so any caller of the service gets the same rule.
- The e2e test uses an in-memory DB so tests are repeatable and never touch the dev database file.

