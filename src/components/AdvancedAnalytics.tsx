import { useMemo } from "react";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { TrendingUp, Activity, AlertCircle, BarChart3 } from "lucide-react";

interface AdvancedAnalyticsProps {
  data: any[];
  columns: string[];
}

export function AdvancedAnalytics({ data, columns }: AdvancedAnalyticsProps) {
  // Get numeric columns
  const numericColumns = useMemo(() => {
    return columns.filter((col) =>
      data.some((row) => typeof row[col] === "number")
    );
  }, [data, columns]);

  // Calculate correlation matrix
  const correlationMatrix = useMemo(() => {
    if (numericColumns.length < 2) return [];

    const matrix: any[] = [];
    
    numericColumns.forEach((col1) => {
      const row: any = { column: col1 };
      
      numericColumns.forEach((col2) => {
        const values1 = data.map((r) => Number(r[col1]) || 0);
        const values2 = data.map((r) => Number(r[col2]) || 0);
        
        const correlation = calculateCorrelation(values1, values2);
        row[col2] = correlation;
      });
      
      matrix.push(row);
    });

    return matrix;
  }, [data, numericColumns]);

  // Detect outliers using IQR method
  const outliers = useMemo(() => {
    const result: any[] = [];

    numericColumns.forEach((col) => {
      const values = data
        .map((row) => Number(row[col]))
        .filter((v) => !isNaN(v))
        .sort((a, b) => a - b);

      if (values.length === 0) return;

      const q1Index = Math.floor(values.length * 0.25);
      const q3Index = Math.floor(values.length * 0.75);
      const q1 = values[q1Index];
      const q3 = values[q3Index];
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;

      const columnOutliers = data.filter((row) => {
        const value = Number(row[col]);
        return !isNaN(value) && (value < lowerBound || value > upperBound);
      });

      if (columnOutliers.length > 0) {
        result.push({
          column: col,
          count: columnOutliers.length,
          lowerBound: lowerBound.toFixed(2),
          upperBound: upperBound.toFixed(2),
        });
      }
    });

    return result;
  }, [data, numericColumns]);

  // Calculate trend analysis (simple linear regression)
  const trends = useMemo(() => {
    return numericColumns.map((col) => {
      const values = data.map((row, idx) => ({
        x: idx,
        y: Number(row[col]) || 0,
      }));

      const n = values.length;
      const sumX = values.reduce((sum, p) => sum + p.x, 0);
      const sumY = values.reduce((sum, p) => sum + p.y, 0);
      const sumXY = values.reduce((sum, p) => sum + p.x * p.y, 0);
      const sumX2 = values.reduce((sum, p) => sum + p.x * p.x, 0);

      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;

      const prediction = slope * n + intercept;
      const direction = slope > 0 ? "Increasing" : slope < 0 ? "Decreasing" : "Stable";
      const strength = Math.abs(slope);

      return {
        column: col,
        direction,
        slope: slope.toFixed(4),
        prediction: prediction.toFixed(2),
        strength: strength.toFixed(4),
      };
    });
  }, [data, numericColumns]);

  // Calculate moving averages
  const movingAverages = useMemo(() => {
    const window = 5; // 5-period moving average
    return numericColumns.map((col) => {
      const values = data.map((row) => Number(row[col]) || 0);
      const ma = [];

      for (let i = 0; i < values.length; i++) {
        if (i < window - 1) {
          ma.push(null);
        } else {
          const sum = values.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
          ma.push((sum / window).toFixed(2));
        }
      }

      const currentValue = values[values.length - 1];
      const lastMA = ma[ma.length - 1];

      return {
        column: col,
        currentValue: currentValue.toFixed(2),
        movingAverage: lastMA,
        difference: lastMA ? (currentValue - parseFloat(lastMA)).toFixed(2) : "N/A",
      };
    });
  }, [data, numericColumns]);

  return (
    <Card className="p-6">
      <h3 className="text-foreground mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5" />
        Advanced Analytics
      </h3>

      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="correlation">Correlation</TabsTrigger>
          <TabsTrigger value="outliers">Outliers</TabsTrigger>
          <TabsTrigger value="moving-avg">Moving Avg</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="mt-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">Column</th>
                  <th className="text-left py-3 px-4 text-muted-foreground">Direction</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Slope</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Prediction</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Strength</th>
                </tr>
              </thead>
              <tbody>
                {trends.map((trend, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="py-3 px-4 text-foreground">{trend.column}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          trend.direction === "Increasing"
                            ? "text-green-500"
                            : trend.direction === "Decreasing"
                            ? "text-red-500"
                            : "text-yellow-500"
                        }`}
                      >
                        <TrendingUp
                          className={`w-4 h-4 ${
                            trend.direction === "Decreasing" ? "rotate-180" : ""
                          }`}
                        />
                        {trend.direction}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-foreground">{trend.slope}</td>
                    <td className="py-3 px-4 text-right text-foreground">{trend.prediction}</td>
                    <td className="py-3 px-4 text-right text-foreground">{trend.strength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="correlation" className="mt-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">Column</th>
                  {numericColumns.map((col) => (
                    <th key={col} className="text-center py-3 px-4 text-muted-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlationMatrix.map((row, idx) => (
                  <tr key={idx} className="border-b border-border/50">
                    <td className="py-3 px-4 text-foreground">{row.column}</td>
                    {numericColumns.map((col) => {
                      const value = row[col];
                      const intensity = Math.abs(value);
                      const color =
                        value > 0.7
                          ? "bg-green-500/20 text-green-500"
                          : value < -0.7
                          ? "bg-red-500/20 text-red-500"
                          : value > 0.3
                          ? "bg-blue-500/20 text-blue-500"
                          : "bg-secondary/50 text-muted-foreground";

                      return (
                        <td
                          key={col}
                          className={`py-3 px-4 text-center ${color}`}
                        >
                          {value.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground mt-4">
            💡 Values close to 1 or -1 indicate strong correlation. Values near 0 indicate weak correlation.
          </p>
        </TabsContent>

        <TabsContent value="outliers" className="mt-4">
          {outliers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No outliers detected in the dataset</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-muted-foreground">Column</th>
                    <th className="text-right py-3 px-4 text-muted-foreground">Outliers Count</th>
                    <th className="text-right py-3 px-4 text-muted-foreground">Lower Bound</th>
                    <th className="text-right py-3 px-4 text-muted-foreground">Upper Bound</th>
                  </tr>
                </thead>
                <tbody>
                  {outliers.map((outlier, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="py-3 px-4 text-foreground">{outlier.column}</td>
                      <td className="py-3 px-4 text-right text-foreground">
                        <span className="inline-flex items-center gap-1 text-orange-500">
                          <AlertCircle className="w-4 h-4" />
                          {outlier.count}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-foreground">{outlier.lowerBound}</td>
                      <td className="py-3 px-4 text-right text-foreground">{outlier.upperBound}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="moving-avg" className="mt-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">Column</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Current Value</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">5-Period MA</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Difference</th>
                </tr>
              </thead>
              <tbody>
                {movingAverages.map((ma, idx) => {
                  const diff = parseFloat(ma.difference);
                  const diffColor = isNaN(diff)
                    ? ""
                    : diff > 0
                    ? "text-green-500"
                    : diff < 0
                    ? "text-red-500"
                    : "";

                  return (
                    <tr key={idx} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="py-3 px-4 text-foreground">{ma.column}</td>
                      <td className="py-3 px-4 text-right text-foreground">{ma.currentValue}</td>
                      <td className="py-3 px-4 text-right text-foreground">{ma.movingAverage}</td>
                      <td className={`py-3 px-4 text-right ${diffColor}`}>
                        {ma.difference}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground mt-4">
            💡 Moving average smooths out short-term fluctuations to highlight longer-term trends.
          </p>
        </TabsContent>
      </Tabs>
    </Card>
  );
}

// Helper function to calculate Pearson correlation
function calculateCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  if (n === 0) return 0;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;
  return numerator / denominator;
}
