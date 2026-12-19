import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  uri: env.DATABASE_URL,
  connectionLimit: 10,
  // DECIMAL fees arrive as numbers, and DATE columns as plain "YYYY-MM-DD" text
  decimalNumbers: true,
  dateStrings: ["DATE"],
  // Read and write every TIMESTAMP in UTC; the browser shows it in local time
  timezone: "Z",
});

pool.on("connection", (connection) => {
  connection.query("SET time_zone = '+00:00'");
});
