import { Client } from "https://deno.land/x/mysql@v2.12.1/mod.ts";

export interface MySQLCredentials {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export async function connectToMySQL(credentials: MySQLCredentials): Promise<Client> {
  const client = await new Client().connect({
    hostname: credentials.host,
    port: credentials.port,
    username: credentials.username,
    password: credentials.password,
    db: credentials.database,
  });
  
  return client;
}

export async function getTables(client: Client): Promise<string[]> {
  const result = await client.query("SHOW TABLES");
  const tables = result.map((row: any) => Object.values(row)[0] as string);
  return tables;
}

export async function getTableData(client: Client, tableName: string): Promise<any[]> {
  // Sanitize table name to prevent SQL injection
  const sanitizedTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '');
  const result = await client.query(`SELECT * FROM \`${sanitizedTableName}\` LIMIT 1000`);
  return result;
}
