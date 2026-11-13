import Database from "better-sqlite3";

// csak olvasás: nem lehet írni az adatbázisba
export const db = new Database("data/northwind.db", {
  readonly: true,
  fileMustExist: true,
});