import Database from "better-sqlite3";
import { mkdirSync, writeFileSync } from "node:fs";

const SKIP_TABLES = [
  "CustomerCustomerDemo", "CustomerDemographics",
  "Regions", "Territories", "EmployeeTerritories", "sqlite_sequence",
];
const SKIP_COLUMNS = ["Picture", "Photo", "PhotoPath"];

const db = new Database("data/northwind.db", { readonly: true, fileMustExist: true });

const tableNames = (
  db.prepare("select name from sqlite_master where type='table' order by name").all() as { name: string }[]
)
  .map((t) => t.name)
  .filter((n) => !SKIP_TABLES.includes(n));

const schema = tableNames.map((name) => {
  const cols = db.prepare(`pragma table_info("${name}")`).all() as any[];
  const fks = db.prepare(`pragma foreign_key_list("${name}")`).all() as any[];
  return {
    table: name,
    columns: cols
      .filter((c) => !SKIP_COLUMNS.includes(c.name))
      .map((c) => ({ name: c.name, type: c.type, pk: c.pk > 0 })),
    foreignKeys: fks.map((f) => ({ from: f.from, toTable: f.table, to: f.to })),
  };
});

mkdirSync("meta", { recursive: true });
writeFileSync("meta/schema.json", JSON.stringify(schema, null, 2), "utf8");

console.log(`Kész: ${schema.length} tábla -> meta/schema.json`);
for (const t of schema) console.log(`- ${t.table} (${t.columns.length} oszlop)`);