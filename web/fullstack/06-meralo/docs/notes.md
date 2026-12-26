# Stage 6 notes - Meralo

Concise takeaways from building the quotation system. The README explains what
exists; these notes explain the choices worth remembering.

---

## 1. The product slice

One owner account owns one business. That business owns customers and
quotations. A quotation owns line items. Everything is scoped by `business_id`,
and every service takes the business id from the session - never from the
client. There is no customer login and no cross-business lookup.

The flow that matters:

```text
register -> business profile -> customer + items -> quotation -> PDF -> WhatsApp
```

The editor is deliberately one page: saved customer, dates, line items, live
totals, terms, PDF language. The target is a quote in under two minutes, not a
settings screen.

---

## 2. Auth without a framework

- `register` creates the user and business in one transaction, hashes the
  password with bcrypt, and starts a session.
- `createSession` signs an HS256 JWT with `jose` and writes it to
  `meralo_session` (`__Host-meralo_session` in production): `httpOnly`,
  `sameSite: "strict"`, `secure` in production, 8 hours.
- `middleware.ts` verifies the token for `/dashboard`, `/quotations`,
  `/customers`, `/business`, `/settings`, and bounces signed-in users away from
  `/login` and `/register`. It runs on the edge before a page renders.
- Server components call `getCurrentUser`, which reads the cookie, verifies the
  JWT, and loads the user + business in one join. `react.cache` dedupes the call
  within a request.
- All API routes call `requireUser`. Ownership is enforced by always filtering on
  `user.business.id`.

Why not an auth library: the requirements are small and the mechanics are the
lesson. The tradeoff is that rate limiting, password reset and email verification
are not included.

---

## 3. Money

Money is `DECIMAL(12, 2)` in MySQL and is read as a number because the pool sets
`decimalNumbers: true`. Never store totals as strings in application state.

`money.ts` is the single source of truth:

- `round2` avoids binary floating-point artefacts.
- `lineTotal(quantity, unitPrice)` rounds each line.
- `computeTotals(items, discount)` sums rounded lines, clamps the discount to
  `[0, subtotal]`, and returns `{ subtotal, discount, total }`.
- `formatMoney` renders `M850.00` and `M2,400.00` with `en-LS`.

The server recomputes totals on create and update. The editor's live total is a
preview of the same rules, not the value that gets stored.

---

## 4. Status and expiry

Stored statuses are `draft`, `sent`, `accepted`, `rejected`, `expired`.

`expired` is the odd one: it is derived, not written by a job. `effectiveStatus`
returns `expired` when the stored status is `draft` or `sent` and
`validUntil < today`. Accepted and rejected stay terminal. Lists, badges and the
dashboard all use the effective value, so the data cannot drift out of date.

Dates are handled as `YYYY-MM-DD` strings. This avoids timezone shifts at
midnight: a quotation valid until `2026-12-15` is valid through that local date.

---

## 5. Reference numbers

`QT-0001`, `QT-0002`, ... are allocated inside the create transaction:

1. `SELECT next_quote_number ... FOR UPDATE` locks the business row.
2. The number is incremented.
3. The quotation is inserted with the formatted reference.

The unique key `(business_id, reference)` is the safety net. Duplicate and manual
creation both go through the same allocator, so two requests cannot receive the
same number.

---

## 6. Quotation writes

`createQuotation` and `updateQuotation` are transaction-shaped:

- Resolve or create the customer with `upsertCustomer`. A saved `customerId` is
  checked against the business; otherwise the customer is matched by phone.
- Compute totals from the submitted items and discount.
- Insert/update the quotation row.
- Replace all items (`delete` + `insertMany`) on update. Items are small, so this
  is simpler and safer than diffing.

`duplicateQuotation` copies the customer, dates, terms and items into a new
`draft` with a new reference. It does not copy the old status or totals blindly;
the totals are recomputed.

---

## 7. PDF

`buildQuotationPdf` receives plain objects: business, quotation, customer, items,
and language. It returns a `Buffer` whose first bytes are `%PDF-`.

Layout decisions:

- A4, 50pt margins, a dark brand band, and a monogram from the business initials.
- A fixed table header; page breaks are manual when the next row would cross the
  content limit.
- Every new page gets a footer via the `pageAdded` event. The footer must stay
  inside the bottom margin - drawing below it makes PDFKit add another page and
  recurse.
- Totals and terms are drawn on the last page only.
- Language comes from `?lang=` when present, otherwise the quotation's stored
  language.

The route sets `Content-Type: application/pdf`,
`Content-Disposition: inline|attachment`, `Cache-Control: no-store`, and
`runtime = "nodejs"`.

---

## 8. Bilingual UI

`i18n.ts` holds two typed dictionaries. `getDictionary(lang)` returns the right
one; `t(dict, key)` is a thin helper. Keys are grouped by area (`nav.*`,
`quote.*`, `status.*`, `settings.*`, ...).

Two layers of language:

- UI language: `meralo_lang` cookie for instant rendering, `users.language` for
  persistence. `PATCH /api/settings/language` updates both.
- Document language: `quotations.language`, chosen in the editor, used by the
  PDF unless overridden.

The Sesotho copy is a careful first pass, not a certified translation. It needs a
native speaker before real customers see it, especially terms, status labels and
the WhatsApp message.

---

## 9. WhatsApp and phone numbers

`toWhatsAppNumber` strips spaces and punctuation. A Lesotho number may arrive as
`+266 5811 2044`, `58112044`, or `058112044`; all become `26658112044`. Other
numbers are left as digits.

`buildShareMessage` is bilingual and includes the business name, reference,
customer name, total and valid-until date. `whatsappShareUrl` returns a `wa.me`
link with the encoded text. WhatsApp's click-to-chat URL cannot attach a file, so
the message says the PDF follows and the owner attaches the downloaded PDF in the
chat. Building a public expiring PDF link would need a share token and is
deliberately out of scope; the app stays owner-only, not a customer portal.

---

## 10. Validation and errors

Zod parses at the boundary: registration, login, business, customer, quotation,
status and language. Quotation validation also enforces `validUntil >= issueDate`,
at least one item, positive quantities and non-negative prices.

`readJson` converts a Zod failure into a 400 with a readable message.
`ApiError` carries a status; `errorResponse` maps `ApiError` to the same JSON
shape and everything else to a 500. Services throw `ApiError` for ownership or
not-found cases, so route handlers stay thin.

---

## 11. Testing and build

Vitest covers what is cheap to get wrong:

- rounding, line totals and discount clamping;
- expiry derivation and date arithmetic;
- Lesotho number normalisation and share messages;
- Zod schemas, including real calendar dates, date order, and the discount default;
- safe post-login redirects and dictionary key parity;
- PDF output (`%PDF` signature, both languages, multi-page items with a discount).

The test suite does not touch MySQL. That keeps it fast and deterministic; the
tradeoff is that database integration is verified by the setup/seed scripts and
manual smoke tests.

`next build` passes without a database because every authenticated page and API
route is dynamic (`cookies` + `force-dynamic`). The build compiles and typechecks
without connecting to MySQL.

---

## 12. Lessons

- Derive expiry instead of scheduling it. One pure function beats a cron job.
- Put money rules in one module and run them on the server. The UI can mirror
  them; it cannot own them.
- Allocate human-facing references transactionally, then let a unique index back
  you up.
- Keep PDF layout explicit. Automatic flow is convenient until a footer lands
  outside the page margin.
- Store the document language with the document. UI preferences should not
  rewrite history.
- A typed dictionary makes bilingual UI a data problem, not a conditional soup.

---

## 13. Honest gaps

- Sesotho copy needs native review.
- Login has no rate limiting, password reset or email verification.
- The PDF link assumes the recipient can reach the app; there is no public
  expiring share link.
- Logo is a URL, not an upload.
- No automated database integration tests.
- Deployment guide is written, but no hosted environment is included here.

Payments, inventory, payroll, accounting, customer portals, analytics and
automated messaging remain out of scope for this stage.
