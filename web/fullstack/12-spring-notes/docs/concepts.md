# Spring Boot backend concepts

This project is the JVM comparison point for the other full stacks.

## 1. Inversion of control and dependency injection

Spring creates objects ("beans") and injects them into constructors. `NoteService` does not call `new NoteRepository()`; Spring supplies the repository because the constructor asks for it. That makes dependencies explicit and easily replaceable in tests.

## 2. Spring Boot starters and auto-configuration

`spring-boot-starter-web`, `-data-jpa`, `-security`, `-validation`, `-actuator`, and `-aop` are curated dependency sets. Spring Boot also configures HikariCP, Hibernate, DispatcherServlet, Jackson, and security defaults unless we override them. This is convention over configuration: less wiring, but you must still understand what is being configured.

## 3. MVC request flow

A request travels through:

1. **Filters** - `OncePerRequestFilter` reads the JWT and populates `SecurityContext`.
2. **Interceptors** - `RequestTimingInterceptor` records the start time and adds `X-Request-Duration-ms`.
3. **Controller** - binds path/query/body values to typed arguments.
4. **Service** - owns business rules inside a transaction.
5. **Repository** - translates method/query calls into SQL.
6. **Exception advice** - `@RestControllerAdvice` turns known exceptions into JSON errors.

Filters run before Spring MVC; interceptors run inside MVC and can inspect the handler. That distinction matters.

## 4. Security: authentication, authorization, CORS, CSRF

`SecurityConfig` defines a `SecurityFilterChain`. Public routes are registration, login, refresh, Swagger, Actuator health, and the H2 console; everything else requires authentication.

- Passwords are hashed with BCrypt; plaintext is never stored.
- Access tokens are signed JWTs; the API is stateless (`SessionCreationPolicy.STATELESS`).
- Refresh tokens are random, stored only as SHA-256 hashes, expire, and rotate on use. Reusing a spent refresh token returns 401.
- CORS allows the Vite dev origin and exposes the timing header.
- CSRF is disabled because the API authenticates with a bearer header, not ambient cookies. For cookie-based auth, CSRF protection must stay on.

`UserDetailsService` loads users for both login and JWT filter authentication. `UserPrincipal` is the authenticated principal injected into controllers with `@AuthenticationPrincipal`.

## 5. Validation and error responses

DTOs are Java records annotated with Bean Validation constraints. `@Valid` on `@RequestBody` rejects bad JSON before service code runs. `@Min`/`@Max` query parameters are checked with `@Validated` on the controller. `GlobalExceptionHandler` maps errors to 400/401/403/404/409/500 with a consistent `ApiError` body, including a field-error map.

## 6. JPA and Hibernate

Entities (`User`, `Note`, `NoteActivity`, `RefreshToken`) map classes to tables. `@ManyToOne` models ownership; `@OneToMany` models activity history. Hibernate generates DDL from the entities here (`create-drop`) - fine for in-memory H2/learning, not for production schema management.

Important details:

- `FetchType.LAZY` avoids loading related rows until needed.
- `@EntityGraph` on repository methods fetches activities and actors in the same query to avoid N+1 reads.
- Indexes on `(owner_id, status)` and `(owner_id, updated_at)` match the list query.
- `@Version` gives optimistic locking: concurrent updates produce a conflict instead of silently overwriting.
- `@Transactional(readOnly = true)` tells Spring the transaction does not write; write service methods commit at method exit.

One honest limitation: applying pagination to a collection fetch can make Hibernate paginate in memory (`HHH90003004`). For large datasets, prefer a DTO projection or a separate count/ids query. The warning is left visible rather than hidden.

## 7. AOP

`ServiceTimingAspect` uses `@Around("execution(* com.example.springnotes.service..*(..))")` to log how long service calls take. Cross-cutting concerns like timing, metrics, and retries can be declared once instead of scattered through every service. AOP is powerful but implicit; overuse makes control flow harder to follow.

## 8. Application events and SSE

Note changes publish `NoteChangedEvent` through Spring's `ApplicationEventPublisher`. `NoteEventBus` listens and sends SSE frames to connected clients. `/api/events/notes` returns `text/event-stream`; the client uses authenticated `fetch` streaming (not `EventSource`, because `EventSource` cannot set an Authorization header).

SSE is server-to-client only and each emitter consumes a connection. This in-memory bus is correct for one learning process, not for a scaled multi-instance deployment; a production system would use Redis/Kafka/WebSocket infrastructure.

## 9. REST design

- `POST /api/auth/register|login|refresh|logout`
- `GET /api/auth/me`
- `GET /api/notes?status=TODO&q=first&page=0&size=20`
- `GET /api/notes/{id}`
- `POST /api/notes`
- `PATCH /api/notes/{id}`
- `DELETE /api/notes/{id}`
- `GET /api/events/notes` (SSE)

Ownership is enforced by querying `where id = :id and owner.id = :ownerId`; another user's note returns 404, not 403, so IDs do not leak existence.

## 10. OpenAPI and Actuator

`springdoc-openapi` derives `/v3/api-docs` from the controllers and serves Swagger at `/api/docs/`. The bearer scheme is declared in `OpenApiConfig` so "Authorize" works in the UI. Actuator exposes `/actuator/health` for a simple liveness signal.

## 11. Tests

`SpringNotesApplicationTests` uses `@SpringBootTest` plus `MockMvc` for real HTTP flow through security, validation, services, and H2. `@Transactional` rolls each test back. The suite covers register/login, JWT me, CRUD, filtering, pagination, validation, refresh rotation/reuse rejection, and owner isolation.

## 12. Honest trade-offs

- H2 in-memory is ideal for zero-setup learning; PostgreSQL would be the production upgrade.
- JWT logout only revokes the refresh token; access tokens remain valid until expiry.
- Roles exist in the model but there is no admin UI or role-specific endpoint yet.
- The SSE bus is process-local: it already isolates streams per user id, but multiple API instances would need external fan-out (e.g. Redis pub/sub) so events reach every replica.
- The wrapper on Windows was simplified to invoke the bundled Maven Wrapper jar directly because the generated `.cmd` had a UTF-8 BOM that PowerShell could not run.

