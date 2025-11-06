import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Database, Lock, Server, User, Eye, EyeOff, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { ScrollArea } from "./ui/scroll-area";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface DatabaseConnectProps {
  onDataReceived: (data: any[], tableName: string, credentials: any) => void;
}

interface DbCredentials {
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
}

export function DatabaseConnect({ onDataReceived }: DatabaseConnectProps) {
  const [credentials, setCredentials] = useState<DbCredentials>({
    host: "",
    port: "3306",
    database: "",
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [tables, setTables] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [tableCounts, setTableCounts] = useState<{ [key: string]: number }>({});
  const [connectionError, setConnectionError] = useState<{
    message: string;
    troubleshooting?: string[];
  } | null>(null);

  const handleConnect = async () => {
    // Validate credentials
    if (!credentials.host || !credentials.database || !credentials.username || !credentials.password) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setConnectionError(null);
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/mysql/connect`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(credentials),
        }
      );

      const result = await response.json();

      if (result.success) {
        setIsConnected(true);
        setTables(result.tables);
        setConnectionError(null);
        toast.success(result.message || "Successfully connected to database!");
        console.log("Connected to MySQL, found tables:", result.tables);
      } else {
        const errorInfo = {
          message: result.error || "Failed to connect to database",
          troubleshooting: result.troubleshooting || []
        };
        setConnectionError(errorInfo);
        toast.error(errorInfo.message);
        console.error("Connection error:", result.originalError || result.error);
      }
    } catch (error: any) {
      console.error("Error connecting to database:", error);
      setConnectionError({
        message: "Network error while connecting to database",
        troubleshooting: ["Check your internet connection", "Ensure the backend server is running"]
      });
      toast.error("Network error while connecting to database");
    } finally {
      setLoading(false);
    }
  };

  const handleTableSelect = async (tableName: string) => {
    setLoading(true);
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/mysql/table-data`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            ...credentials,
            tableName,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        onDataReceived(result.data, tableName, credentials);
        toast.success(`Loaded ${result.rowCount} rows from ${tableName}`);
        console.log(`Loaded data from ${tableName}:`, result.data);
      } else {
        toast.error(result.error || "Failed to fetch table data");
        console.error("Error fetching table data:", result.error);
      }
    } catch (error: any) {
      console.error("Error fetching table data:", error);
      toast.error("Network error while fetching table data");
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setTables([]);
    setTableCounts({});
    setCredentials({
      host: "",
      port: "3306",
      database: "",
      username: "",
      password: "",
    });
    toast.info("Disconnected from database");
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card className="p-6 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary/10 rounded-lg">
            <Database className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-foreground">MySQL Database Connection</h2>
            <p className="text-muted-foreground">Connect to your MySQL database to visualize data</p>
          </div>
        </div>

        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Your credentials are securely transmitted to the backend and not stored. The connection is used only for fetching data.
          </AlertDescription>
        </Alert>

        {!isConnected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="host">Host</Label>
                <div className="relative">
                  <Server className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="host"
                    placeholder="localhost or IP address"
                    value={credentials.host}
                    onChange={(e) => setCredentials({ ...credentials, host: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  placeholder="3306"
                  value={credentials.port}
                  onChange={(e) => setCredentials({ ...credentials, port: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="database">Database Name</Label>
              <div className="relative">
                <Database className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="database"
                  placeholder="my_database"
                  value={credentials.database}
                  onChange={(e) => setCredentials({ ...credentials, database: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="root"
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button 
              className="w-full" 
              onClick={handleConnect}
              disabled={loading}
            >
              {loading ? "Connecting..." : "Connect to Database"}
            </Button>

            {connectionError && (
              <Alert variant="destructive" className="mt-4">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Connection Failed</AlertTitle>
                <AlertDescription>
                  <p className="mb-2">{connectionError.message}</p>
                  {connectionError.troubleshooting && connectionError.troubleshooting.length > 0 && (
                    <div className="mt-3">
                      <p className="font-medium mb-2">Troubleshooting steps:</p>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        {connectionError.troubleshooting.map((tip, index) => (
                          <li key={index}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {!connectionError && (
              <Alert className="mt-4">
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Connection Requirements</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>MySQL server must be publicly accessible (not localhost)</li>
                    <li>Use a cloud MySQL service or configure your firewall</li>
                    <li>Recommended: AWS RDS, Google Cloud SQL, PlanetScale, or DigitalOcean</li>
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-green-700 dark:text-green-400">Connected to {credentials.database}</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleDisconnect}>
                Disconnect
              </Button>
            </div>

            <div>
              <h3 className="text-foreground mb-3">Available Tables</h3>
              <ScrollArea className="h-[300px] border rounded-lg p-2">
                <div className="space-y-2">
                  {tables.map((table) => (
                    <button
                      key={table}
                      onClick={() => handleTableSelect(table)}
                      disabled={loading}
                      className="w-full p-4 text-left border rounded-lg hover:bg-accent hover:border-primary transition-all flex items-center justify-between group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                        <div>
                          <p className="text-foreground">{table}</p>
                          <p className="text-muted-foreground">
                            Click to load data
                          </p>
                        </div>
                      </div>
                      <div className="text-muted-foreground group-hover:text-primary">
                        {loading ? "Loading..." : "Click to visualize →"}
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}