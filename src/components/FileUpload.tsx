import { Upload, FileSpreadsheet } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

export function FileUpload({ onFileUpload }: FileUploadProps) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <Card
      className="w-full p-12 border-2 border-dashed border-border hover:border-primary/50 transition-colors backdrop-blur-sm"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="p-6 bg-primary/10 rounded-full">
            <FileSpreadsheet className="w-16 h-16 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-foreground">Upload Your Excel File</h2>
            <p className="text-muted-foreground">
              Drag and drop your Excel file here, or click to browse
            </p>
          </div>

          <div className="flex flex-col items-center space-y-3">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
            <label htmlFor="file-upload">
              <Button className="cursor-pointer" asChild>
                <span className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Choose File
                </span>
              </Button>
            </label>
            <p className="text-muted-foreground">Supported formats: .xlsx, .xls, .csv</p>
          </div>
        </div>
      </Card>
  );
}
