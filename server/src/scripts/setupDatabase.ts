import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import { env } from "../config/env.js";

// Creates the database, then runs schema.sql and seed.sql.
// Running it again resets everything back to the sample data.
const url = new URL(env.DATABASE_URL);
const database = url.pathname.slice(1);
url.pathname = "/";

const connection = await mysql.createConnection({ uri: url.toString(), multipleStatements: true });

try {
  await connection.query("CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4", [database]);
  await connection.query("USE ??", [database]);
  await connection.query("SET time_zone = '+00:00'");
  for (const file of ["schema.sql", "seed.sql"]) {
    const sql = await readFile(new URL(`../../database/${file}`, import.meta.url), "utf8");
    await connection.query(sql);
    console.log(`Ran ${file}`);
  }
  console.log(`Database "${database}" is ready.`);
} finally {
  await connection.end();
}
