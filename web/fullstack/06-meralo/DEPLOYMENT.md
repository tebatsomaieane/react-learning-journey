# Deployment

Meralo is a standard Next.js 14 app with a server-side PDF route and a MySQL
database. It needs a Node.js host (not a static host) and a reachable MySQL 8
server.

---

## 1. Requirements

- Node.js 20 or newer
- MySQL 8.0 or newer
- A TLS-terminating reverse proxy (Caddy, Nginx, or a platform load balancer)

The PDF route uses PDFKit in Node, so it cannot run on the Edge runtime. Keep the
default Node runtime for `/api/quotations/[id]/pdf`.

---

## 2. Production environment

Set these in the hosting panel or a `.env.local` file on the server:

```bash
APP_URL=https://quotes.example.ls
JWT_SECRET=<at least 32 random characters>
DB_HOST=<mysql host>
DB_PORT=3306
DB_USER=meralo
DB_PASSWORD=<strong app password>
DB_NAME=meralo
```

Generate a secret:

```bash
openssl rand -base64 48
```

`JWT_SECRET` must be at least 32 characters when `NODE_ENV=production`; the app
refuses to sign or verify sessions without it. Cookies are marked `secure` in
production, so the site must be served over HTTPS.

Do **not** ship `DB_ADMIN_USER` / `DB_ADMIN_PASSWORD` to the running app. They
are only needed while provisioning.

---

## 3. Provision the database

Option A - use the setup script once from a trusted machine with admin access:

```bash
# .env.local on that machine
DB_ADMIN_USER=root
DB_ADMIN_PASSWORD=<root password>
DB_USER=meralo
DB_PASSWORD=<strong app password>
DB_NAME=meralo

npm ci
npm run db:setup
```

Option B - create the database and user manually:

```sql
CREATE DATABASE meralo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'meralo'@'%' IDENTIFIED BY '<strong app password>';
GRANT ALL PRIVILEGES ON meralo.* TO 'meralo'@'%';
FLUSH PRIVILEGES;
```

Then apply the schema as the app user:

```bash
mysql -h <host> -u meralo -p meralo < sql/schema.sql
```

`db:setup` is idempotent (`CREATE ... IF NOT EXISTS`). Do **not** run
`npm run db:seed` against production; it creates a demo account.

---

## 4. Build and start

```bash
npm ci
npm run build
npm start
```

`next start` listens on `PORT` (default 3000). Put a process manager or the
hosting platform's supervisor in front of it. Run the build as part of the deploy
so TypeScript, ESLint and route data are checked.

A quick pre-deploy checklist:

```bash
npm run check
npm run build
```

---

## 5. Reverse proxy

Terminate TLS at the proxy and forward to the Node process. Example Caddyfile:

```text
quotes.example.ls {
  reverse_proxy 127.0.0.1:3000
}
```

Set `X-Forwarded-Proto` (Caddy does this automatically). Secure cookies depend on
the request being seen as HTTPS.

---

## 6. Verification after deploy

1. Register a fresh account and confirm the business profile saves.
2. Create a quotation with two items and a discount; check the live total.
3. Open the PDF inline, download it, and switch the PDF language to Sesotho.
4. Use Share on WhatsApp and confirm the message and link are correct.
5. Mark a quotation accepted, then check the dashboard totals.
6. Confirm login redirects to `/dashboard` and logout clears the session.

---

## 7. Operations and security

- **Least privilege:** the app user only needs DML/DDL on the `meralo` schema.
  The admin account is for provisioning only.
- **Backups:** schedule `mysqldump` or use the managed MySQL backup feature.
  Quotations and customer records are the business's history.
- **Sessions:** JWTs are stateless for 7 days and verified with the `meralo`
  issuer and `meralo-app` audience. `JWT_SECRET` must be at least 32 characters;
  rotating it signs everyone out. There is no server-side session table.
- **Headers and indexing:** responses set CSP, HSTS, `X-Content-Type-Options`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, and `Permissions-Policy`.
  The app also sends `noindex` and `robots.txt` disallows all crawlers.
- **Request limits:** JSON API bodies are capped at 1 MB. Keep the proxy's own
  body limit at or below that value.
- **Rate limiting:** login is protected by bcrypt and generic errors, but there is
  no rate limiter in the app. Add one at the proxy or platform layer.
- **MySQL authentication:** `allowPublicKeyRetrieval` is enabled only for
  `localhost`/`127.0.0.1` connections so MySQL 8's `caching_sha2_password` works
  in local development. For a remote database, connect over TLS (pass `ssl` to
  `mysql2`) instead of enabling public-key retrieval over the network.
- **Migrations:** `sql/schema.sql` is idempotent for a fresh database. For future
  column changes, add ordered migration files; do not edit the schema in place on
  a live database.
- **Logs:** Next.js writes request errors to stdout/stderr; collect them with the
  platform. The PDF route sets `Cache-Control: no-store`.

---

## 8. Scaling notes

The app is stateless apart from MySQL, so multiple Node instances behind the load
balancer are safe. PDF generation is CPU-bound per request; if it becomes hot,
move `buildQuotationPdf` into a queue or a separate worker without changing the
API contract.
