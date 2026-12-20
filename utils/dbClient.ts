import mysql from "mysql2/promise";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export async function executeQuery<
  T extends RowDataPacket[] | ResultSetHeader = RowDataPacket[],
>(sql: string, params?: any[]) {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    return await connection.execute<T>(sql, params);
  } finally {
    await connection.end();
  }
}
