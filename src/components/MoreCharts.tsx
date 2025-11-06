import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  FunnelChart,
  Funnel,
  LabelList,
  Treemap,
} from "recharts";

interface MoreChartsProps {
  data: any[];
  selectedXAxis: string;
  selectedYAxis: string;
  chartType: string;
  colors: string[];
  tooltipBg: string;
  customization: any;
}

export function MoreCharts({
  data,
  selectedXAxis,
  selectedYAxis,
  chartType,
  colors,
  tooltipBg,
  customization,
}: MoreChartsProps) {
  const chartData = data.slice(0, 20).map((row, index) => ({
    name: String(row[selectedXAxis] || ""),
    value: Number(row[selectedYAxis]) || 0,
    x: Number(row[selectedXAxis]) || index,
    y: Number(row[selectedYAxis]) || 0,
    fill: colors[index % colors.length],
  }));

  const gridStroke = `rgba(226, 232, 240, ${customization.gridOpacity})`;

  switch (chartType) {
    case "scatter":
      return (
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            {customization.showGrid && (
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            )}
            <XAxis dataKey="x" stroke="#94a3b8" />
            <YAxis dataKey="y" stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "1px solid rgba(226, 232, 240, 0.1)",
              }}
            />
            <Legend />
            <Scatter
              name={`${selectedXAxis} vs ${selectedYAxis}`}
              data={chartData}
              fill={customization.barColor}
              animationDuration={customization.animationDuration}
            />
          </ScatterChart>
        </ResponsiveContainer>
      );

    case "composed":
      return (
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={chartData}>
            {customization.showGrid && (
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            )}
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "1px solid rgba(226, 232, 240, 0.1)",
              }}
            />
            <Legend />
            <Bar
              dataKey="value"
              fill={customization.barColor}
              barSize={customization.barWidth}
              name={`${selectedYAxis} (Bar)`}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={customization.lineColor}
              strokeWidth={customization.lineWidth}
              name={`${selectedYAxis} (Line)`}
            />
          </ComposedChart>
        </ResponsiveContainer>
      );

    case "funnel":
      return (
        <ResponsiveContainer width="100%" height={400}>
          <FunnelChart>
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "1px solid rgba(226, 232, 240, 0.1)",
              }}
            />
            <Funnel
              dataKey="value"
              data={chartData.slice(0, 6)}
              isAnimationActive
              animationDuration={customization.animationDuration}
            >
              <LabelList position="right" fill="#fff" stroke="none" dataKey="name" />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      );

    case "treemap":
      return (
        <ResponsiveContainer width="100%" height={400}>
          <Treemap
            data={chartData}
            dataKey="value"
            aspectRatio={4 / 3}
            stroke="#fff"
            fill={customization.barColor}
            animationDuration={customization.animationDuration}
          >
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "1px solid rgba(226, 232, 240, 0.1)",
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      );

    case "heatmap":
      // Simple heatmap using composed chart
      const heatmapData = data.slice(0, 10).map((row, index) => {
        const cols = Object.keys(row).filter(
          (key) => typeof row[key] === "number"
        );
        return cols.map((col) => ({
          x: index,
          y: col,
          value: Number(row[col]) || 0,
        }));
      }).flat();

      return (
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis dataKey="x" stroke="#94a3b8" />
            <YAxis dataKey="y" stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: "1px solid rgba(226, 232, 240, 0.1)",
              }}
            />
            <Scatter data={heatmapData} fill={customization.barColor} />
          </ScatterChart>
        </ResponsiveContainer>
      );

    default:
      return null;
  }
}
