import { useState, useRef, useMemo, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  TrendingUp,
  Database,
  FileSpreadsheet,
  Download,
  AreaChart as AreaChartIcon,
  Activity,
  Image as ImageIcon,
  RefreshCw,
  Maximize2,
  Grid3x3,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { ChartCustomization, ChartCustomizationOptions } from "./ChartCustomization";
import { DataFilter, FilterRule } from "./DataFilter";
import { DataTable } from "./DataTable";
import { ExportOptions } from "./ExportOptions";
import { AdvancedAnalytics } from "./AdvancedAnalytics";
import { DataTransform } from "./DataTransform";
import { SaveLoadDashboard, DashboardConfig } from "./SaveLoadDashboard";
import { MoreCharts } from "./MoreCharts";
import { Dialog, DialogContent } from "./ui/dialog";

interface DashboardProps {
  data: any[];
  fileName: string;
  onReset: () => void;
  dbCredentials?: any;
  onDataRefresh?: () => void;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f43f5e"];
const PRO_COLORS = ["#fbbf24", "#a78bfa", "#fb923c", "#f472b6", "#2dd4bf", "#4ade80", "#f87171"];

export function EnhancedDashboard({ data: initialData, fileName: initialFileName, onReset, dbCredentials, onDataRefresh }: DashboardProps) {
  const theme = document.documentElement.className || "dark";
  const [data, setData] = useState(initialData);
  const [fileName, setFileName] = useState(initialFileName);
  const [chartType, setChartType] = useState<string>("bar");
  const [selectedXAxis, setSelectedXAxis] = useState<string>("");
  const [selectedYAxis, setSelectedYAxis] = useState<string>("");
  const [filters, setFilters] = useState<FilterRule[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fullscreenChart, setFullscreenChart] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const [customization, setCustomization] = useState<ChartCustomizationOptions>({
    barWidth: 40,
    barColor: theme === "pro" ? "#fbbf24" : "#3b82f6",
    lineColor: theme === "pro" ? "#fbbf24" : "#3b82f6",
    lineWidth: 2,
    areaOpacity: 0.3,
    gridOpacity: 0.1,
    showGrid: true,
    animationDuration: 1000,
    pieInnerRadius: 0,
    pieOuterRadius: 120,
  });

  // Update data when props change
  useEffect(() => {
    setData(initialData);
    setFileName(initialFileName);
  }, [initialData, initialFileName]);

  // Get all column names from the data
  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  // Set default axes if not set
  if (!selectedXAxis && columns.length > 0) {
    setSelectedXAxis(columns[0]);
  }
  if (!selectedYAxis && columns.length > 1) {
    setSelectedYAxis(columns[1]);
  }

  // Apply filters and search
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search
    if (searchTerm) {
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply filters
    filters.forEach((filter) => {
      if (!filter.value) return;

      result = result.filter((row) => {
        const cellValue = String(row[filter.column]).toLowerCase();
        const filterValue = filter.value.toLowerCase();

        switch (filter.operator) {
          case "equals":
            return cellValue === filterValue;
          case "notEquals":
            return cellValue !== filterValue;
          case "contains":
            return cellValue.includes(filterValue);
          case "notContains":
            return !cellValue.includes(filterValue);
          case "greaterThan":
            return Number(row[filter.column]) > Number(filter.value);
          case "lessThan":
            return Number(row[filter.column]) < Number(filter.value);
          case "greaterOrEqual":
            return Number(row[filter.column]) >= Number(filter.value);
          case "lessOrEqual":
            return Number(row[filter.column]) <= Number(filter.value);
          default:
            return true;
        }
      });
    });

    return result;
  }, [data, filters, searchTerm]);

  // Calculate summary statistics
  const calculateStats = () => {
    const numericColumns = columns.filter((col) => {
      return filteredData.some((row) => typeof row[col] === "number");
    });

    return numericColumns.map((col) => {
      const values = filteredData.map((row) => row[col]).filter((val) => typeof val === "number");
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      const max = Math.max(...values);
      const min = Math.min(...values);

      return { column: col, sum, avg, max, min, count: values.length };
    });
  };

  const stats = calculateStats();

  // Prepare chart data
  const chartData = filteredData.slice(0, 50).map((row) => ({
    name: String(row[selectedXAxis] || ""),
    value: Number(row[selectedYAxis]) || 0,
  }));

  const chartColors = theme === "pro" ? PRO_COLORS : COLORS;
  const tooltipBg = theme === "light" ? "#ffffff" : theme === "pro" ? "#1a1a24" : "#192637";

  const renderChart = () => {
    const gridStroke = `rgba(226, 232, 240, ${customization.gridOpacity})`;
    
    // Check if this is a new chart type
    if (["scatter", "composed", "funnel", "treemap", "heatmap"].includes(chartType)) {
      return (
        <MoreCharts
          data={filteredData}
          selectedXAxis={selectedXAxis}
          selectedYAxis={selectedYAxis}
          chartType={chartType}
          colors={chartColors}
          tooltipBg={tooltipBg}
          customization={customization}
        />
      );
    }

    switch (chartType) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              {customization.showGrid && (
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              )}
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: "1px solid rgba(226, 232, 240, 0.1)" }}
              />
              <Legend />
              <Bar 
                dataKey="value" 
                fill={customization.barColor} 
                name={selectedYAxis}
                barSize={customization.barWidth}
                animationDuration={customization.animationDuration}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              {customization.showGrid && (
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              )}
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: "1px solid rgba(226, 232, 240, 0.1)" }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={customization.lineColor} 
                strokeWidth={customization.lineWidth} 
                name={selectedYAxis}
                animationDuration={customization.animationDuration}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case "area":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              {customization.showGrid && (
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              )}
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: "1px solid rgba(226, 232, 240, 0.1)" }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={customization.lineColor} 
                fill={customization.lineColor} 
                fillOpacity={customization.areaOpacity} 
                name={selectedYAxis}
                strokeWidth={customization.lineWidth}
                animationDuration={customization.animationDuration}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => entry.name}
                innerRadius={customization.pieInnerRadius}
                outerRadius={customization.pieOuterRadius}
                fill={customization.barColor}
                dataKey="value"
                animationDuration={customization.animationDuration}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: "1px solid rgba(226, 232, 240, 0.1)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case "radar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={chartData.slice(0, 10)}>
              <PolarGrid stroke={gridStroke} />
              <PolarAngleAxis dataKey="name" stroke="#94a3b8" />
              <PolarRadiusAxis stroke="#94a3b8" />
              <Radar 
                name={selectedYAxis} 
                dataKey="value" 
                stroke={customization.lineColor} 
                fill={customization.lineColor} 
                fillOpacity={customization.areaOpacity}
                animationDuration={customization.animationDuration}
              />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: "1px solid rgba(226, 232, 240, 0.1)" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const handleLoadDashboard = (config: DashboardConfig) => {
    setData(config.data);
    setFileName(config.fileName);
    setChartType(config.chartType);
    setSelectedXAxis(config.selectedXAxis);
    setSelectedYAxis(config.selectedYAxis);
    setCustomization(config.customization);
  };

  const currentConfig = {
    data: filteredData,
    fileName,
    chartType,
    selectedXAxis,
    selectedYAxis,
    customization,
  };

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Database className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-foreground">Data Analytics Dashboard</h1>
              <p className="text-muted-foreground">
                {fileName} • {filteredData.length} rows
                {filteredData.length !== data.length && ` (filtered from ${data.length})`}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <SaveLoadDashboard currentConfig={currentConfig} onLoad={handleLoadDashboard} />
            <ExportOptions
              data={filteredData}
              fileName={fileName}
              columns={columns}
              stats={stats}
              chartRef={chartRef}
            />
            {onDataRefresh && (
              <Button variant="outline" size="sm" onClick={onDataRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onReset}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              New File
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground">Total Rows</p>
              <Database className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-foreground">{filteredData.length.toLocaleString()}</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground">Total Columns</p>
              <BarChart3 className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-foreground">{columns.length}</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground">Numeric Columns</p>
              <TrendingUp className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-foreground">{stats.length}</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground">File Size</p>
              <Activity className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-foreground">{(JSON.stringify(filteredData).length / 1024).toFixed(2)} KB</p>
          </Card>
        </div>

        {/* Charts Section */}
        <Card className="p-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-foreground">Data Visualization</h3>
              <div className="flex gap-2 flex-wrap">
                <DataFilter
                  columns={columns}
                  onFilterChange={setFilters}
                  onSearchChange={setSearchTerm}
                />
                <DataTransform
                  data={data}
                  columns={columns}
                  onDataTransform={setData}
                />
                <Button variant="outline" size="sm" onClick={() => setFullscreenChart(true)}>
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Fullscreen
                </Button>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4 mb-4">
              <div className="flex-1 min-w-[200px]">
                <label className="text-muted-foreground mb-2 block">X-Axis</label>
                <Select value={selectedXAxis} onValueChange={setSelectedXAxis}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select X-Axis" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((col) => (
                      <SelectItem key={col} value={col}>
                        {col}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="text-muted-foreground mb-2 block">Y-Axis</label>
                <Select value={selectedYAxis} onValueChange={setSelectedYAxis}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Y-Axis" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((col) => (
                      <SelectItem key={col} value={col}>
                        {col}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-muted-foreground mb-2 block">Chart Type</label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={chartType === "bar" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("bar")}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Bar
                </Button>
                <Button
                  variant={chartType === "line" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("line")}
                >
                  <LineChartIcon className="w-4 h-4 mr-2" />
                  Line
                </Button>
                <Button
                  variant={chartType === "area" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("area")}
                >
                  <AreaChartIcon className="w-4 h-4 mr-2" />
                  Area
                </Button>
                <Button
                  variant={chartType === "pie" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("pie")}
                >
                  <PieChartIcon className="w-4 h-4 mr-2" />
                  Pie
                </Button>
                <Button
                  variant={chartType === "radar" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("radar")}
                >
                  <Activity className="w-4 h-4 mr-2" />
                  Radar
                </Button>
                <Button
                  variant={chartType === "scatter" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("scatter")}
                >
                  <Grid3x3 className="w-4 h-4 mr-2" />
                  Scatter
                </Button>
                <Button
                  variant={chartType === "composed" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("composed")}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Composed
                </Button>
                <Button
                  variant={chartType === "funnel" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("funnel")}
                >
                  Funnel
                </Button>
                <Button
                  variant={chartType === "treemap" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType("treemap")}
                >
                  Treemap
                </Button>
              </div>
            </div>

            <ChartCustomization
              options={customization}
              onChange={setCustomization}
              chartType={chartType}
            />
          </div>

          <div ref={chartRef} className="bg-secondary/30 rounded-lg p-4">
            {renderChart()}
          </div>
        </Card>

        {/* Advanced Analytics */}
        <AdvancedAnalytics data={filteredData} columns={columns} />

        {/* Statistics Table */}
        <Card className="p-6">
          <h3 className="text-foreground mb-4">Statistical Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">Column</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Count</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Sum</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Average</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Min</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Max</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((stat, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="py-3 px-4 text-foreground">{stat.column}</td>
                    <td className="py-3 px-4 text-right text-foreground">{stat.count}</td>
                    <td className="py-3 px-4 text-right text-foreground">{stat.sum.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-foreground">{stat.avg.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-foreground">{stat.min.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right text-foreground">{stat.max.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Interactive Data Table */}
        <DataTable
          data={filteredData}
          columns={columns}
          editable={false}
          onDataChange={setData}
        />
      </div>

      {/* Fullscreen Chart Dialog */}
      <Dialog open={fullscreenChart} onOpenChange={setFullscreenChart}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-6">
          <div className="h-[85vh]">
            {renderChart()}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
