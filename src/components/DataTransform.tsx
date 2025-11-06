import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Wand2, Trash2, Plus } from "lucide-react";
import { toast } from "sonner@2.0.3";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "./ui/dialog";

interface DataTransformProps {
  data: any[];
  columns: string[];
  onDataTransform: (newData: any[]) => void;
}

export function DataTransform({ data, columns, onDataTransform }: DataTransformProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const removeDuplicates = () => {
    const uniqueData = Array.from(
      new Map(data.map((item) => [JSON.stringify(item), item])).values()
    );
    const removed = data.length - uniqueData.length;
    onDataTransform(uniqueData);
    toast.success(`Removed ${removed} duplicate rows`);
    setDialogOpen(false);
  };

  const handleMissingValues = (action: "remove" | "zero" | "mean") => {
    let transformedData = [...data];

    if (action === "remove") {
      transformedData = data.filter((row) => {
        return columns.every((col) => row[col] !== null && row[col] !== undefined && row[col] !== "");
      });
      toast.success(`Removed ${data.length - transformedData.length} rows with missing values`);
    } else if (action === "zero") {
      transformedData = data.map((row) => {
        const newRow = { ...row };
        columns.forEach((col) => {
          if (newRow[col] === null || newRow[col] === undefined || newRow[col] === "") {
            newRow[col] = typeof row[col] === "number" ? 0 : "";
          }
        });
        return newRow;
      });
      toast.success("Filled missing values with zeros/empty strings");
    } else if (action === "mean") {
      const numericColumns = columns.filter((col) =>
        data.some((row) => typeof row[col] === "number")
      );

      const means: Record<string, number> = {};
      numericColumns.forEach((col) => {
        const values = data
          .map((row) => row[col])
          .filter((val) => typeof val === "number" && !isNaN(val));
        means[col] = values.length > 0
          ? values.reduce((a, b) => a + b, 0) / values.length
          : 0;
      });

      transformedData = data.map((row) => {
        const newRow = { ...row };
        numericColumns.forEach((col) => {
          if (newRow[col] === null || newRow[col] === undefined || isNaN(newRow[col])) {
            newRow[col] = means[col];
          }
        });
        return newRow;
      });
      toast.success("Filled missing numeric values with column means");
    }

    onDataTransform(transformedData);
    setDialogOpen(false);
  };

  const sortData = (column: string, direction: "asc" | "desc") => {
    const sorted = [...data].sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];

      if (typeof aVal === "number" && typeof bVal === "number") {
        return direction === "asc" ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      return direction === "asc"
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr);
    });

    onDataTransform(sorted);
    toast.success(`Data sorted by ${column} (${direction})`);
    setDialogOpen(false);
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Wand2 className="w-4 h-4 mr-2" />
          Transform Data
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Data Transformation Tools</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Remove Duplicates */}
          <Card className="p-4">
            <h4 className="text-foreground mb-2">Remove Duplicates</h4>
            <p className="text-muted-foreground mb-3">
              Remove duplicate rows from the dataset
            </p>
            <Button onClick={removeDuplicates} variant="outline" size="sm">
              <Trash2 className="w-4 h-4 mr-2" />
              Remove Duplicates
            </Button>
          </Card>

          {/* Handle Missing Values */}
          <Card className="p-4">
            <h4 className="text-foreground mb-2">Handle Missing Values</h4>
            <p className="text-muted-foreground mb-3">
              Choose how to handle missing or null values
            </p>
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => handleMissingValues("remove")}
                variant="outline"
                size="sm"
              >
                Remove Rows
              </Button>
              <Button
                onClick={() => handleMissingValues("zero")}
                variant="outline"
                size="sm"
              >
                Fill with Zero
              </Button>
              <Button
                onClick={() => handleMissingValues("mean")}
                variant="outline"
                size="sm"
              >
                Fill with Mean
              </Button>
            </div>
          </Card>

          {/* Sort Data */}
          <Card className="p-4">
            <h4 className="text-foreground mb-2">Sort Data</h4>
            <p className="text-muted-foreground mb-3">
              Sort the entire dataset by a column
            </p>
            <div className="grid grid-cols-2 gap-3">
              {columns.slice(0, 4).map((col) => (
                <div key={col} className="space-y-2">
                  <p className="text-foreground">{col}</p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => sortData(col, "asc")}
                      variant="outline"
                      size="sm"
                    >
                      ↑ Asc
                    </Button>
                    <Button
                      onClick={() => sortData(col, "desc")}
                      variant="outline"
                      size="sm"
                    >
                      ↓ Desc
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
