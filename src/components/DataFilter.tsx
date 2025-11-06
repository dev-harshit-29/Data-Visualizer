import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card } from "./ui/card";
import { X, Plus, Filter } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";

export interface FilterRule {
  id: string;
  column: string;
  operator: string;
  value: string;
}

interface DataFilterProps {
  columns: string[];
  onFilterChange: (filters: FilterRule[]) => void;
  onSearchChange: (search: string) => void;
}

export function DataFilter({ columns, onFilterChange, onSearchChange }: DataFilterProps) {
  const [filters, setFilters] = useState<FilterRule[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const operators = [
    { value: "equals", label: "Equals" },
    { value: "notEquals", label: "Not Equals" },
    { value: "contains", label: "Contains" },
    { value: "notContains", label: "Not Contains" },
    { value: "greaterThan", label: "Greater Than" },
    { value: "lessThan", label: "Less Than" },
    { value: "greaterOrEqual", label: "Greater or Equal" },
    { value: "lessOrEqual", label: "Less or Equal" },
  ];

  const addFilter = () => {
    const newFilter: FilterRule = {
      id: Math.random().toString(36).substr(2, 9),
      column: columns[0] || "",
      operator: "equals",
      value: "",
    };
    const updatedFilters = [...filters, newFilter];
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const removeFilter = (id: string) => {
    const updatedFilters = filters.filter((f) => f.id !== id);
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const updateFilter = (id: string, field: keyof FilterRule, value: string) => {
    const updatedFilters = filters.map((f) =>
      f.id === id ? { ...f, [field]: value } : f
    );
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const clearFilters = () => {
    setFilters([]);
    onFilterChange([]);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onSearchChange(value);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filters {filters.length > 0 && `(${filters.length})`}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filter & Search Data</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Global Search */}
          <div>
            <label className="text-muted-foreground mb-2 block">Global Search</label>
            <Input
              placeholder="Search across all columns..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Advanced Filters */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-muted-foreground">Advanced Filters</label>
              <div className="flex gap-2">
                {filters.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear All
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={addFilter}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Filter
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {filters.map((filter) => (
                <Card key={filter.id} className="p-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-muted-foreground">Column</label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFilter(filter.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <Select
                      value={filter.column}
                      onValueChange={(value) => updateFilter(filter.id, "column", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {columns.map((col) => (
                          <SelectItem key={col} value={col}>
                            {col}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <label className="text-muted-foreground">Operator</label>
                    <Select
                      value={filter.operator}
                      onValueChange={(value) => updateFilter(filter.id, "operator", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {operators.map((op) => (
                          <SelectItem key={op.value} value={op.value}>
                            {op.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <label className="text-muted-foreground">Value</label>
                    <Input
                      placeholder="Enter value..."
                      value={filter.value}
                      onChange={(e) => updateFilter(filter.id, "value", e.target.value)}
                    />
                  </div>
                </Card>
              ))}

              {filters.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No filters applied. Click "Add Filter" to create one.
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
