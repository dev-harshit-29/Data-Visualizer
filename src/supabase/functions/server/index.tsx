import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { connectToMySQL, getTables, getTableData, MySQLCredentials } from "./mysql_helper.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-5e26909b/health", (c) => {
  return c.json({ status: "ok" });
});

// MySQL connection test endpoint
app.post("/make-server-5e26909b/mysql/connect", async (c) => {
  try {
    const body = await c.req.json();
    const { host, port, database, username, password } = body;

    if (!host || !database || !username || !password) {
      return c.json({ success: false, error: "Missing required credentials" }, 400);
    }

    const credentials: MySQLCredentials = {
      host,
      port: parseInt(port) || 3306,
      database,
      username,
      password,
    };

    console.log(`Attempting MySQL connection to ${credentials.host}:${credentials.port}/${credentials.database}...`);

    // Test connection
    const client = await connectToMySQL(credentials);
    
    // Get list of tables
    const tables = await getTables(client);
    
    await client.close();

    console.log(`MySQL connection successful to database: ${database}, found ${tables.length} tables`);
    
    return c.json({ 
      success: true, 
      tables,
      message: `Connected to ${database} successfully` 
    });
  } catch (error: any) {
    console.error("MySQL connection error details:", error);
    
    let errorMessage = error.message || "Failed to connect to MySQL database";
    let troubleshooting = [];
    
    // Provide specific troubleshooting based on error type
    if (errorMessage.includes("Connection refused") || errorMessage.includes("os error 111")) {
      errorMessage = "Cannot connect to MySQL server (Connection refused)";
      troubleshooting = [
        "MySQL server may not be running",
        "Host address might be incorrect (don't use 'localhost' - use public IP or domain)",
        "MySQL server may not accept remote connections",
        "Firewall may be blocking port 3306",
        "Try using a cloud MySQL service (AWS RDS, Google Cloud SQL, PlanetScale, etc.)"
      ];
    } else if (errorMessage.includes("Access denied")) {
      errorMessage = "MySQL authentication failed";
      troubleshooting = [
        "Username or password is incorrect",
        "User doesn't have permission to access this database",
        "Check if MySQL user is allowed to connect from remote hosts"
      ];
    } else if (errorMessage.includes("Unknown database")) {
      errorMessage = "Database does not exist";
      troubleshooting = [
        "Database name is incorrect",
        "Database may not exist on this server"
      ];
    } else if (errorMessage.includes("timeout") || errorMessage.includes("timed out")) {
      errorMessage = "Connection timeout";
      troubleshooting = [
        "MySQL server is not reachable from the internet",
        "Network/firewall is blocking the connection",
        "Host address might be incorrect"
      ];
    }
    
    return c.json({ 
      success: false, 
      error: errorMessage,
      troubleshooting,
      originalError: error.message
    }, 500);
  }
});

// Get data from a specific table
app.post("/make-server-5e26909b/mysql/table-data", async (c) => {
  try {
    const body = await c.req.json();
    const { host, port, database, username, password, tableName } = body;

    if (!host || !database || !username || !password || !tableName) {
      return c.json({ success: false, error: "Missing required parameters" }, 400);
    }

    const credentials: MySQLCredentials = {
      host,
      port: parseInt(port) || 3306,
      database,
      username,
      password,
    };

    // Connect to database
    const client = await connectToMySQL(credentials);
    
    // Get table data
    const data = await getTableData(client, tableName);
    
    await client.close();

    console.log(`Successfully fetched ${data.length} rows from table: ${tableName}`);
    
    return c.json({ 
      success: true, 
      data,
      tableName,
      rowCount: data.length 
    });
  } catch (error: any) {
    console.error("Error fetching table data:", error);
    return c.json({ 
      success: false, 
      error: error.message || "Failed to fetch table data" 
    }, 500);
  }
});

// Execute custom SQL query
app.post("/make-server-5e26909b/mysql/execute-query", async (c) => {
  try {
    const body = await c.req.json();
    const { host, port, database, username, password, query } = body;

    if (!host || !database || !username || !password || !query) {
      return c.json({ success: false, error: "Missing required parameters" }, 400);
    }

    const credentials: MySQLCredentials = {
      host,
      port: parseInt(port) || 3306,
      database,
      username,
      password,
    };

    console.log(`Executing custom SQL query on ${database}...`);

    // Connect to database
    const client = await connectToMySQL(credentials);
    
    // Execute the query
    const result = await client.execute(query);
    const data = result.rows || [];
    
    await client.close();

    console.log(`Query executed successfully, ${data.length} rows returned`);
    
    return c.json({ 
      success: true, 
      data,
      rowCount: data.length 
    });
  } catch (error: any) {
    console.error("Error executing SQL query:", error);
    return c.json({ 
      success: false, 
      error: error.message || "Failed to execute query" 
    }, 500);
  }
});

// Save dashboard configuration
app.post("/make-server-5e26909b/dashboards/save", async (c) => {
  try {
    const body = await c.req.json();
    const { dashboard } = body;

    if (!dashboard || !dashboard.name) {
      return c.json({ success: false, error: "Dashboard name is required" }, 400);
    }

    const key = `dashboard:${dashboard.name}`;
    await kv.set(key, dashboard);

    console.log(`Dashboard saved: ${dashboard.name}`);
    
    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error saving dashboard:", error);
    return c.json({ 
      success: false, 
      error: error.message || "Failed to save dashboard" 
    }, 500);
  }
});

// Load all saved dashboards
app.get("/make-server-5e26909b/dashboards/list", async (c) => {
  try {
    const dashboards = await kv.getByPrefix("dashboard:");
    
    return c.json({ 
      success: true, 
      dashboards 
    });
  } catch (error: any) {
    console.error("Error loading dashboards:", error);
    return c.json({ 
      success: false, 
      error: error.message || "Failed to load dashboards" 
    }, 500);
  }
});

// Delete dashboard
app.post("/make-server-5e26909b/dashboards/delete", async (c) => {
  try {
    const body = await c.req.json();
    const { name } = body;

    if (!name) {
      return c.json({ success: false, error: "Dashboard name is required" }, 400);
    }

    const key = `dashboard:${name}`;
    await kv.del(key);

    console.log(`Dashboard deleted: ${name}`);
    
    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting dashboard:", error);
    return c.json({ 
      success: false, 
      error: error.message || "Failed to delete dashboard" 
    }, 500);
  }
});

Deno.serve(app.fetch);