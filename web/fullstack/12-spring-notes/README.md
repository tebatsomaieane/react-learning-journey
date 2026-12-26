# Spring Notes - Full Stack

A modern full-stack learning project built with **Spring Boot 3.3** and a light **React** client. It demonstrates JVM/backend ideas that are deliberately different from the Express, NestJS, and Django projects: dependency injection, Spring Security filters, JPA/Hibernate, Bean Validation, AOP, application events, SSE, and Actuator.

## Stack

| Layer | Tech |
| --- | --- |
| API | Spring Boot 3.3.5, Spring MVC, Spring Security, Spring Data JPA, Hibernate, JJWT |
| DB | H2 in-memory (PostgreSQL-compatible mode) |
| Client | React 19, Vite, TypeScript |
| Build | Maven Wrapper 3.9.9, Java 17 |

## Run (two terminals)

Requires **Java 17+**. Maven itself is downloaded by the wrapper, so no global Maven install is needed.

```bash
# API - http://localhost:8081 (docs at /api/docs/)
cd web/fullstack/12-spring-notes/api
.\mvnw.cmd spring-boot:run          # Windows
# ./mvnw spring-boot:run            # macOS/Linux
```

```bash
# Client - http://localhost:5173 (proxies /api to :8081)
cd web/fullstack/12-spring-notes/client
npm install
npm run dev
```

Register a user in the UI or call `POST /api/auth/register`. No seed data is required.

## Verify

```bash
cd web/fullstack/12-spring-notes/api
.\mvnw.cmd test
.\mvnw.cmd package -DskipTests

cd ../client
npm run build
```

## Structure

```text
12-spring-notes/
├── api/
│   ├── pom.xml                              Spring Boot starters + JWT + OpenAPI
│   ├── .env.example                         Example JWT secret
│   ├── .mvn/wrapper/                        Maven Wrapper files
│   └── src/main/
│       ├── resources/application.properties  Port 8081, H2, JWT, springdoc
│       └── java/com/example/springnotes/
│           ├── SpringNotesApplication.java
│           ├── aop/                         Method timing aspect
│           ├── config/                      Security, CORS, interceptors, OpenAPI
│           ├── domain/                      JPA entities and enums
│           ├── dto/                         Validated request/response records
│           ├── event/                       NoteChangedEvent
│           ├── exception/                   Domain exceptions
│           ├── mapper/                      Entity -> DTO mapping
│           ├── repository/                  Spring Data JPA repositories
│           ├── security/                    UserDetails, JWT filter
│           ├── service/                     Auth, notes, token rotation, SSE bus
│           └── web/                         Controllers, exception advice, timing
├── client/src/App.tsx                       Auth, CRUD, filters, SSE updates
└── docs/concepts.md                         Concepts explained
```

## What it demonstrates

- Inversion of control / constructor dependency injection
- Spring Boot auto-configuration and starter dependencies
- MVC flow: filter -> interceptor -> controller -> service -> repository
- Spring Security filter chain, stateless JWT, BCrypt, CORS, refresh-token rotation
- Bean Validation with record DTOs and consistent JSON error responses
- JPA entities, relationships, lazy loading, `@EntityGraph`, indexes, optimistic locking
- `@Transactional` service boundaries
- AOP method timing and MVC request timing header
- Application events and Server-Sent Events
- Pagination/filtering/search, OpenAPI/Swagger, Actuator health
- MockMvc integration tests with H2

See [docs/concepts.md](./docs/concepts.md).
