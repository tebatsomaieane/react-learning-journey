import dotenv from "dotenv";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

dotenv.config({ path: [".env.local", ".env"] });

const DEMO_EMAIL = "demo@meralo.ls";
const DEMO_PASSWORD = "demo1234";

const host = process.env.DB_HOST ?? "127.0.0.1";
const local = host === "localhost" || host === "127.0.0.1" || host === "::1";

const config = {
  host,
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "meralo",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "meralo",
  decimalNumbers: true,
  dateStrings: true,
  multipleStatements: true,
  allowPublicKeyRetrieval: local,
};

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function totals(items, discount = 0) {
  const subtotal = round2(items.reduce((sum, item) => sum + round2(item.quantity * item.unitPrice), 0));
  const applied = Math.min(Math.max(discount, 0), subtotal);
  return { subtotal, discount: round2(applied), total: round2(subtotal - applied) };
}

function today(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

async function insertCustomer(connection, businessId, customer) {
  const [result] = await connection.query(
    "INSERT INTO customers (business_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)",
    [businessId, customer.name, customer.phone, customer.email ?? null, customer.address ?? null]
  );
  return result.insertId;
}

async function insertQuotation(connection, businessId, customerId, quote) {
  const computed = totals(quote.items, quote.discount);
  const [result] = await connection.query(
    `INSERT INTO quotations
      (business_id, customer_id, reference, status, issue_date, valid_until, description, terms, discount, subtotal, total, language)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      businessId,
      customerId,
      quote.reference,
      quote.status,
      quote.issueDate,
      quote.validUntil,
      quote.description,
      quote.terms,
      computed.discount,
      computed.subtotal,
      computed.total,
      quote.language ?? "en",
    ]
  );
  const quotationId = result.insertId;
  for (const [index, item] of quote.items.entries()) {
    await connection.query(
      "INSERT INTO quotation_items (quotation_id, description, quantity, unit_price, line_total, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [quotationId, item.description, item.quantity, item.unitPrice, round2(item.quantity * item.unitPrice), index]
    );
  }
  return quotationId;
}

async function main() {
  const connection = await mysql.createConnection(config);
  try {
    const [existing] = await connection.query("SELECT id FROM users WHERE email = ? LIMIT 1", [DEMO_EMAIL]);
    if (existing.length > 0) {
      console.log(`[db:seed] demo account already exists: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const [userResult] = await connection.query(
      "INSERT INTO users (name, email, password_hash, language) VALUES (?, ?, ?, ?)",
      ["Thabo Mokoena", DEMO_EMAIL, passwordHash, "en"]
    );
    const userId = userResult.insertId;

    const [businessResult] = await connection.query(
      `INSERT INTO businesses (user_id, name, phone, email, address, next_quote_number)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        "Thabo Plumbing & Repairs",
        "+266 5800 1234",
        "thabo@meralo.ls",
        "Main Street, Hlotse, Leribe, Lesotho",
        4,
      ]
    );
    const businessId = businessResult.insertId;

    const john = await insertCustomer(connection, businessId, {
      name: "John M.",
      phone: "+266 5811 2044",
      email: "john.m@example.ls",
      address: "Ha Hlalele, Leribe",
    });
    const peter = await insertCustomer(connection, businessId, {
      name: "Peter K.",
      phone: "+266 6290 7781",
      email: null,
      address: "Hlotse, Leribe",
    });
    const sarah = await insertCustomer(connection, businessId, {
      name: "Sarah T.",
      phone: "+266 5744 0192",
      email: "sarah.t@example.ls",
      address: "Maputsoe, Leribe",
    });

    const terms =
      "Prices include materials and labour as listed. Payment terms to be agreed. This quotation is not a tax invoice.";

    await insertQuotation(connection, businessId, john, {
      reference: "QT-0001",
      status: "sent",
      issueDate: today(-6),
      validUntil: today(8),
      description: "Repair of bathroom plumbing, including replacement of damaged fittings.",
      terms,
      items: [
        { description: "Plumbing materials", quantity: 1, unitPrice: 450 },
        { description: "Labour", quantity: 1, unitPrice: 300 },
        { description: "Transport", quantity: 1, unitPrice: 100 },
      ],
    });

    await insertQuotation(connection, businessId, peter, {
      reference: "QT-0002",
      status: "accepted",
      issueDate: today(-18),
      validUntil: today(-4),
      description: "Supply and installation of a geyser and pipework.",
      terms,
      items: [
        { description: "Geyser (150L)", quantity: 1, unitPrice: 1850 },
        { description: "Copper pipes and fittings", quantity: 1, unitPrice: 350 },
        { description: "Installation labour", quantity: 1, unitPrice: 200 },
      ],
    });

    await insertQuotation(connection, businessId, sarah, {
      reference: "QT-0003",
      status: "draft",
      issueDate: today(-2),
      validUntil: today(12),
      description: "Kitchen sink installation and tap replacement.",
      terms,
      items: [
        { description: "Kitchen sink", quantity: 1, unitPrice: 850 },
        { description: "Mixer tap", quantity: 1, unitPrice: 250 },
        { description: "Labour", quantity: 1, unitPrice: 100 },
      ],
    });

    console.log("[db:seed] demo data created");
    console.log(`[db:seed] login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(`[db:seed] failed: ${error.message}`);
  process.exitCode = 1;
});
