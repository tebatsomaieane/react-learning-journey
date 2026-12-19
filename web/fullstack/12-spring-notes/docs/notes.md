# Build notes

- Verified on Java 17.0.18 with the Maven Wrapper (Maven 3.9.9 downloaded automatically).
- `.\mvnw.cmd test` passes 3 MockMvc integration tests.
- `.\mvnw.cmd package -DskipTests` produces `target/spring-notes-0.0.1-SNAPSHOT.jar`.
- Client build (`npm run build`) passes TypeScript checking and Vite production bundling.
- The default JWT secret is clearly a development placeholder; set `APP_JWT_SECRET` to a long random value outside local development.
- The H2 database is in memory, so restarting the API resets users and notes.
- The generated `.cmd` wrapper from the subagent had a UTF-8 BOM and failed under PowerShell; it was replaced with a small wrapper that invokes the bundled `maven-wrapper.jar` directly.
- Hibernate logs one honest pagination warning for the collection fetch; see `docs/concepts.md` for why it is acceptable here and what to do at scale.
