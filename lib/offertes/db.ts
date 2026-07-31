import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "offertes.sqlite");

export function getDbPath() {
  return process.env.OFFERTES_DB_PATH || DEFAULT_DB_PATH;
}

export function openOffertesDb(dbPath = getDbPath()) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  const schema = fs.readFileSync(
    path.join(process.cwd(), "lib/offertes/schema.sql"),
    "utf8",
  );
  db.exec(schema);
  return db;
}

export type OffertesDb = ReturnType<typeof openOffertesDb>;
