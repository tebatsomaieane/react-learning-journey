# Meralo

> **Stage 6** · A quotation system for small businesses in Lesotho, built with
> Next.js 14, TypeScript, Tailwind CSS, MySQL, and server-generated PDFs.

Meralo ("plans" or "designs" in Sesotho) helps a plumber, builder, mechanic or
caterer create a professional quotation in under two minutes, download it as a
PDF, and send it to a customer on WhatsApp. Prices are in Maloti (M), phone
numbers are treated as Lesotho numbers, and the interface and PDFs work in
English or Sesotho.

The owner signs in. Customers never need an account: they receive a PDF and a
WhatsApp message.

---

## Run

Requires **Node.js 20+**, **MySQL 8**, and npm.

```bash
npm install
cp .env.example .env.local
# edit .env.local: set JWT_SECRET, DB_PASSWORD and DB_ADMIN_PASSWORD
npm run db:setup   # creates the database + least-privilege app user, applies schema
npm run db:seed    # optional demo business, customers and quotations
npm run dev        # http://localhost:3000
```

The demo account created by the seed:

```text
demo@meralo.ls / demo1234
```

`db:setup` connects as `DB_ADMIN_USER` (usually `root`) only to create the
database and the `meralo` app user. The running app always uses the app user.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`next lint`) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run the Vitest unit suite |
| `npm run check` | Lint, typecheck, and test in one pass |
| `npm run db:setup` | Create DB/user, apply `sql/schema.sql` |
| `npm run db:seed` | Insert idempotent demo data |

### Configuration

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | HS256 signing key for session cookies. Required in production; at least 32 characters. |
| `DB_HOST`, `DB_PORT` | MySQL address (default `127.0.0.1:3306`) |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | App database user and schema |
| `DB_ADMIN_USER`, `DB_ADMIN_PASSWORD` | Used only by `db:setup` |

The language choice is stored twice on purpose: `meralo_lang` is a cookie used
for immediate UI rendering, and `users.language` is the persisted default. Each
quotation also stores the language it was written in, so its PDF does not change
when the owner switches UI language later.

---

## What it does

- **Dashboard** - totals for quotations, this month, accepted value, pending
  quotations and customers, plus the latest quotations.
- **Quotations** - create, edit, duplicate, delete, search by reference or
  customer, and filter by status (including derived `expired`).
- **Quotation editor** - saved-customer autofill, dynamic line items, live
  subtotal/discount/total, validity dates, terms, and a PDF language choice.
  The server recalculates every total; the client only previews it.
- **PDF** - A4 document with a brand band, business monogram, customer details,
  items table, totals, terms and page footers. Available inline or as a download,
  in English or Sesotho.
- **WhatsApp sharing** - opens `wa.me` with a pre-filled message containing the
  business name, reference, total, valid-until date, and a note that the PDF
  follows. The owner downloads the PDF and attaches it in WhatsApp.
- **Customers** - save repeat customers with quotation counts and total value.
- **Business profile** - name, phone, email, address and optional logo URL; the
  monogram is derived from the business name.
- **Settings** - switch UI language, see the signed-in account, log out.

Out of scope by design: payments, inventory, payroll, accounting, customer
portals, analytics, and automated email/SMS.

---

## Architecture

```text
06-meralo/
├── sql/schema.sql             MySQL tables, foreign keys, indexes
├── scripts/
│   ├── setup-db.mjs           Admin connection -> create DB/user -> apply schema
│   └── seed.mjs               Idempotent demo data
├── src/
│   ├── middleware.ts          JWT route protection + auth-page redirects
│   ├── app/
│   │   ├── (auth)/            login, register
│   │   ├── (app)/             dashboard, quotations, customers, business, settings
│   │   ├── api/               REST route handlers
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/            AppShell, forms, editors, actions, badges
│   └── lib/
│       ├── services/          auth, business, customer, quotation, dashboard
│       ├── auth.ts            bcrypt + JWT session helpers
│       ├── db.ts              mysql2 pool
│       ├── money.ts           rounding, line totals, Maloti formatting
│       ├── status.ts          dates + derived expiry
│       ├── whatsapp.ts        number normalisation + share text
│       ├── i18n.ts            English and Sesotho dictionaries
│       ├── validation.ts      Zod schemas
│       ├── rows.ts            row interfaces + mappers
│       └── pdf.ts             PDFKit document builder
└── tests/                     Vitest unit tests
```

The app uses plain Next.js features: route groups, server components for
authenticated pages, client components for forms, route handlers for the API,
and middleware for edge route protection. There is no ORM and no UI kit.

### Data model

```text
users (id, name, email UNIQUE, password_hash, language)
  └─1:1─ businesses (id, user_id -> users.id, name, phone, email, address,
                     logo_url, next_quote_number)
           ├─1:N─ customers (id, business_id -> businesses.id, name, phone,
           │                 email, address, UNIQUE(business_id, phone))
           └─1:N─ quotations (id, business_id, customer_id -> customers.id,
                              reference, status, issue_date, valid_until,
                              description, terms, discount, subtotal, total,
                              language, UNIQUE(business_id, reference))
                    └─1:N─ quotation_items (id, quotation_id, description,
                                            quantity, unit_price, line_total,
                                            sort_order)
```

Deleting a business cascades to customers, quotations and items. A customer with
quotations cannot be deleted (`ON DELETE RESTRICT`), so history stays intact.

---

## API

All `/api` routes except auth require the session httpOnly cookie
(`meralo_session` in development, `__Host-meralo_session` in production).
Errors return `{ "error": "..." }` with an appropriate status code.

| Method | Path | Body / query | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | `{ name, businessName, phone, email, password }` | `201 { ok: true }` |
| `POST` | `/api/auth/login` | `{ email, password }` | `200 { ok: true }` |
| `POST` | `/api/auth/logout` | - | `200 { ok: true }` |
| `GET` | `/api/business` | - | `200 Business` |
| `PUT` | `/api/business` | `{ name, phone, email?, address?, logoUrl? }` | `200 Business` |
| `GET` | `/api/customers` | - | `200 CustomerWithStats[]` |
| `POST` | `/api/customers` | `{ name, phone, email?, address? }` | `201 Customer` |
| `PUT` | `/api/customers/:id` | customer fields | `200 Customer` |
| `DELETE` | `/api/customers/:id` | - | `200 { ok: true }` |
| `GET` | `/api/quotations` | `?status=draft\|sent\|accepted\|rejected\|expired\|all&q=` | `200 QuotationSummary[]` |
| `POST` | `/api/quotations` | quotation input (below) | `201 { id, reference }` |
| `GET` | `/api/quotations/:id` | - | `200 QuotationDetail` |
| `PUT` | `/api/quotations/:id` | quotation input | `200 { id, reference }` |
| `DELETE` | `/api/quotations/:id` | - | `200 { ok: true }` |
| `PATCH` | `/api/quotations/:id/status` | `{ status }` | `200 { ok: true }` |
| `POST` | `/api/quotations/:id/duplicate` | - | `201 { id, reference }` |
| `GET` | `/api/quotations/:id/pdf` | `?lang=en\|st&download=1` | `application/pdf` |
| `PATCH` | `/api/settings/language` | `{ language: "en" \| "st" }` | `200 { ok, language }` |

Quotation input:

```json
{
  "customerId": null,
  "customer": { "name": "John M.", "phone": "+266 5811 2044" },
  "issueDate": "2026-12-01",
  "validUntil": "2026-12-15",
  "description": "Repair work",
  "terms": "Payment within 7 days",
  "discount": 0,
  "language": "en",
  "items": [{ "description": "Labour", "quantity": 1, "unitPrice": 300 }]
}
```

Pass an existing `customerId` to attach a saved customer; the `customer` object
is still required and is used to create or update the customer record.

---

## Design decisions

- **Custom auth, not an auth library.** Passwords are hashed with bcrypt; an
  8-hour HS256 JWT is stored in an httpOnly, `SameSite=Strict` cookie.
  Middleware verifies the token at the edge, so protected pages never render
  for anonymous users.
- **MySQL with `mysql2`, no ORM.** The schema is explicit SQL, queries are
  parameterised, and the pool uses `decimalNumbers: true` so money arrives as
  numbers rather than strings.
- **Server-owned money.** `computeTotals` runs on the server when creating or
  updating a quotation. The editor shows the same calculation live, but the
  stored subtotal and total never depend on client trust.
- **Reference numbers are allocated transactionally.** `nextReference` locks the
  business row with `SELECT ... FOR UPDATE`, increments `next_quote_number`, and
  returns `QT-0001`. A unique index on `(business_id, reference)` is the backstop.
- **Expiry is derived, not stored.** `effectiveStatus` turns a `draft` or `sent`
  quotation into `expired` when `valid_until` has passed. Accepted and rejected
  quotations keep their status. No background job is needed.
- **PDFKit instead of a headless browser.** The PDF is generated in Node from
  the same data the UI uses, with no Chromium download and no HTML-to-PDF
  service. The PDF route is explicitly Node runtime.
- **Language is data.** UI strings live in typed `en`/`st` dictionaries; the PDF
  language is chosen per quotation. The cookie keeps rendering instant, the
  database keeps the choice durable.
- **Plain platform features.** Route groups, server components, route handlers,
  cookies, and middleware do the work. Dependencies are limited to things the
  problem genuinely needs.

---

## Testing

```bash
npm test
```

35 Vitest tests cover the pure logic, the PDF builder, and the guards:

| Area | What is tested |
| --- | --- |
| Money | rounding, line totals, subtotal/discount clamping, Maloti formatting |
| Status | date helpers, expiry on/after the validity date, terminal statuses |
| WhatsApp | Lesotho number normalisation, English/Sesotho messages, `wa.me` URLs |
| Validation | registration, login, real calendar dates, items, discount default |
| Safety | dictionary key parity, non-empty copy, safe post-login redirects |
| PDF | valid `%PDF` output in both languages, discounts, multi-page tables |

`npm run check` runs ESLint, `tsc --noEmit`, and the unit suite; `npm run build`
also passes. The database-backed flow was smoke-tested against MySQL 8: login,
quotation list/detail, create with a discount (M650 - M50 = M600), duplicate,
status update, language switch, cleanup, and PDF download in both languages.

### Bilingual note

The English dictionary is the source of truth. The Sesotho translations in
`src/lib/i18n.ts` are a careful first pass and should be reviewed by a native
speaker before real-world use, especially quotation terms and status labels.

---

## What this stage proves

An end-to-end product slice: authenticated multi-tenant data, server-validated
business rules, SQL schema and transactions, PDF generation, WhatsApp
integration, bilingual UI, responsive layout, and a tested core - built with
Next.js and TypeScript rather than assembling a stack of abstractions.

---

## Next steps

- Native-speaker review of the Sesotho copy.
- Deployment guide and a hosted MySQL instance (see
  [`DEPLOYMENT.md`](./DEPLOYMENT.md)).
- Optional: logo uploads, quote templates, and email delivery. Payments,
  inventory, payroll and accounting stay out of scope.

---

## Notes

- [`docs/notes.md`](./docs/notes.md) - concise takeaways for this stage.
- Back to the [repository overview](../../../README.md) or the [roadmap](../../../ROADMAP.md).
