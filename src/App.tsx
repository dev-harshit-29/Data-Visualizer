import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { FileUpload } from "./components/FileUpload";
import { EnhancedDashboard } from "./components/EnhancedDashboard";
import { Navbar } from "./components/Navbar";
import { DatabaseConnect } from "./components/DatabaseConnect";
import { Footer } from "./components/Footer";
import { SQLQueryEditor } from "./components/SQLQueryEditor";
import { toast } from "sonner@2.0.3";
import { Toaster } from "./components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

export default function App() {
  const [data, setData] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [theme, setTheme] = useState<string>("dark");
  const [dbCredentials, setDbCredentials] = useState<any>(null);

  // Load theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.className = savedTheme;
  }, []);

  // Update theme
  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.className = newTheme;
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result;
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        
        // Get the first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData.length === 0) {
          toast.error("No data found in the Excel file");
          return;
        }

        setData(jsonData);
        setFileName(file.name);
        toast.success(`Successfully loaded ${jsonData.length} rows from ${file.name}`);
      } catch (error) {
        console.error("Error reading file:", error);
        toast.error("Failed to read the file. Please make sure it's a valid Excel file.");
      }
    };

    reader.onerror = () => {
      toast.error("Error reading file");
    };

    reader.readAsArrayBuffer(file);
  };

  const handleReset = () => {
    setData([]);
    setFileName("");
    setDbCredentials(null);
  };

  const handleDatabaseData = (dbData: any[], tableName: string, credentials: any) => {
    setData(dbData);
    setFileName(tableName);
    setDbCredentials(credentials);
  };

  const handleSQLData = (sqlData: any[], queryName: string) => {
    setData(sqlData);
    setFileName(queryName);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster />
      <Navbar theme={theme} setTheme={handleThemeChange} />
      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-4xl space-y-6">
            <Tabs defaultValue="file" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="file">Upload Excel File</TabsTrigger>
                <TabsTrigger value="database">Connect to MySQL</TabsTrigger>
                <TabsTrigger value="sql">SQL Query</TabsTrigger>
              </TabsList>
              <TabsContent value="file">
                <FileUpload onFileUpload={handleFileUpload} />
              </TabsContent>
              <TabsContent value="database">
                <DatabaseConnect onDataReceived={handleDatabaseData} />
              </TabsContent>
              <TabsContent value="sql">
                <SQLQueryEditor credentials={dbCredentials} onDataReceived={handleSQLData} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      ) : (
        <EnhancedDashboard 
          data={data} 
          fileName={fileName} 
          onReset={handleReset}
          dbCredentials={dbCredentials}
        />
      )}
      <Footer />
    </div>
  );
}