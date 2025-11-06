import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Card } from "./ui/card";
import { Play, Save, Trash2, Loader2, Database } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface SQLQueryEditorProps {
  credentials: {
    host: string;
    port: string;
    database: string;
    username: string;
    password: string;
  } | null;
  onDataReceived: (data: any[], queryName: string) => void;
}

interface SavedQuery {
  name: string;
  query: string;
}

export function SQLQueryEditor({ credentials, onDataReceived }: SQLQueryEditorProps) {
  const [query, setQuery] = useState("SELECT * FROM table_name LIMIT 100");
  const [executing, setExecuting] = useState(false);
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([
    { name: "All Rows", query: "SELECT * FROM table_name LIMIT 100" },
    { name: "Count", query: "SELECT COUNT(*) as total FROM table_name" },
    { name: "Grouped", query: "SELECT column_name, COUNT(*) FROM table_name GROUP BY column_name" },
  ]);
  const [selectedQuery, setSelectedQuery] = useState("");

  const executeQuery = async () => {
    if (!credentials) {
      toast.error("Please connect to database first");
      return;
    }

    if (!query.trim()) {
      toast.error("Please enter a SQL query");
      return;
    }

    setExecuting(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/mysql/execute-query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            ...credentials,
            query: query.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to execute query");
      }

      toast.success(`Query executed successfully! ${result.rowCount} rows returned.`);
      onDataReceived(result.data, "SQL Query Result");
    } catch (error: any) {
      console.error("SQL query execution error:", error);
      toast.error(error.message || "Failed to execute query");
    } finally {
      setExecuting(false);
    }
  };

  const saveQuery = () => {
    const name = prompt("Enter a name for this query:");
    if (name && name.trim()) {
      setSavedQueries([...savedQueries, { name: name.trim(), query }]);
      toast.success("Query saved successfully!");
    }
  };

  const loadQuery = (queryName: string) => {
    const saved = savedQueries.find((q) => q.name === queryName);
    if (saved) {
      setQuery(saved.query);
      setSelectedQuery(queryName);
    }
  };

  const deleteQuery = (queryName: string) => {
    setSavedQueries(savedQueries.filter((q) => q.name !== queryName));
    if (selectedQuery === queryName) {
      setSelectedQuery("");
    }
    toast.success("Query deleted successfully!");
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Database className="w-5 h-5 text-primary" />
        <h3 className="text-foreground">Custom SQL Query Editor</h3>
      </div>

      {!credentials && (
        <Alert className="mb-4">
          <AlertDescription>
            Please connect to a MySQL database first to execute queries.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-muted-foreground mb-2 block">Saved Queries</label>
          <div className="flex gap-2">
            <Select value={selectedQuery} onValueChange={loadQuery}>
              <SelectTrigger>
                <SelectValue placeholder="Select a saved query..." />
              </SelectTrigger>
              <SelectContent>
                {savedQueries.map((sq) => (
                  <SelectItem key={sq.name} value={sq.name}>
                    {sq.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedQuery && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this query?")) {
                    deleteQuery(selectedQuery);
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <div>
          <label className="text-muted-foreground mb-2 block">SQL Query</label>
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter your SQL query here..."
            className="font-mono min-h-[200px]"
            disabled={!credentials}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={executeQuery}
            disabled={!credentials || executing}
            className="flex-1"
          >
            {executing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Executing...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Execute Query
              </>
            )}
          </Button>
          <Button variant="outline" onClick={saveQuery} disabled={!query.trim()}>
            <Save className="w-4 h-4 mr-2" />
            Save Query
          </Button>
        </div>

        <Alert>
          <AlertDescription>
            <strong>Tips:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Use LIMIT clause to restrict the number of rows returned</li>
              <li>Only SELECT queries are recommended for safety</li>
              <li>Table and column names are case-sensitive</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </Card>
  );
}
