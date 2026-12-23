# Web Backend

Standalone web API projects. These do not ship a browser UI; they are meant to be consumed by a client, tests, or API tools.

## Projects

| Stage | Project | Stack | What it demonstrates |
| --- | --- | --- | --- |
| 5 | [`05-express-and-apis/`](./05-express-and-apis/) | Node.js, Express 4, SQLite (`node:sqlite`), JWT, bcrypt, Zod, Vitest + Supertest | Layered REST API, auth, validation, ownership rules, pagination/filtering, automated tests |

## How to run

```bash
cd 05-express-and-apis
npm install
npm run dev      # http://localhost:4000
npm test
```

Requires Node.js 22.5+ (built-in `node:sqlite`). See the project README for environment variables and API details.

Back to the [web overview](../README.md).
