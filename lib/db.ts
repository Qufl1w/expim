import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import path from "node:path";
export const [view, query] = readFileSync(
  path.join(process.cwd(), "docs/reporting.sql"),
  "utf8",
).split("-- Report");
export type DB = Database.Database;
export function seed(db: DB) {
  db.exec(`DELETE FROM sales; DELETE FROM receipts;
 INSERT INTO receipts VALUES (1,'2026-12-01','Товар А',1,80000),(2,'2026-12-03','Товар А',3,100000),(3,'2026-12-04','Товар Б',5,60000);
 INSERT INTO sales VALUES (1,'2026-12-05','Товар А',2,150000,'Ozon',30000,10000,15000),(2,'2026-12-06','Товар А',1,150000,'WB',15000,5000,10000),(3,'2026-12-07','Товар Б',2,120000,'Ozon',24000,12000,8000);`);
}
export function open(file = "expim.sqlite") {
  const db = new Database(file);
  db.transaction(() => {
    db.exec(`CREATE TABLE IF NOT EXISTS receipts(id INTEGER PRIMARY KEY,date TEXT,product TEXT,qty INTEGER,price INTEGER);
 CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY,date TEXT,product TEXT,qty INTEGER,price INTEGER,market TEXT,commission INTEGER,logistics INTEGER,ads INTEGER);`);
    if (
      !db
        .prepare(
          "SELECT id FROM receipts UNION ALL SELECT id FROM sales LIMIT 1",
        )
        .get()
    )
      seed(db);
  }).immediate();
  db.exec(view);
  return db;
}
let connection: DB | undefined;
export function database() {
  return (connection ??= open());
}
