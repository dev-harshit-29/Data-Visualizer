import { Settings2 } from "lucide-react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Input } from "./ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";

export interface ChartCustomizationOptions {
  barWidth: number;
  barColor: string;
  lineColor: string;
  lineWidth: number;
  areaOpacity: number;
  gridOpacity: number;
  showGrid: boolean;
  animationDuration: number;
  pieInnerRadius: number;
  pieOuterRadius: number;
}

interface ChartCustomizationProps {
  options: ChartCustomizationOptions;
  onChange: (options: ChartCustomizationOptions) => void;
  chartType: string;
}

export function ChartCustomization({
  options,
  onChange,
  chartType,
}: ChartCustomizationProps) {
  const updateOption = (key: keyof ChartCustomizationOptions, value: any) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings2 className="w-4 h-4" />
          Customize Chart
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Chart Customization</SheetTitle>
          <SheetDescription>
            Customize the appearance of your {chartType} chart
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6 pr-4">
          <div className="space-y-6">
            {/* Bar Chart Options */}
            {chartType === "bar" && (
              <>
                <div className="space-y-3">
                  <Label>Bar Width</Label>
                  <Slider
                    value={[options.barWidth]}
                    onValueChange={([value]) => updateOption("barWidth", value)}
                    min={10}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{options.barWidth}px</p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Bar Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={options.barColor}
                      onChange={(e) => updateOption("barColor", e.target.value)}
                      className="w-20 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={options.barColor}
                      onChange={(e) => updateOption("barColor", e.target.value)}
                      className="flex-1"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Line Chart Options */}
            {chartType === "line" && (
              <>
                <div className="space-y-3">
                  <Label>Line Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="w-20 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="flex-1"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Line Width</Label>
                  <Slider
                    value={[options.lineWidth]}
                    onValueChange={([value]) => updateOption("lineWidth", value)}
                    min={1}
                    max={10}
                    step={0.5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{options.lineWidth}px</p>
                </div>
              </>
            )}

            {/* Area Chart Options */}
            {chartType === "area" && (
              <>
                <div className="space-y-3">
                  <Label>Area Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="w-20 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="flex-1"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Area Opacity</Label>
                  <Slider
                    value={[options.areaOpacity * 100]}
                    onValueChange={([value]) => updateOption("areaOpacity", value / 100)}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{Math.round(options.areaOpacity * 100)}%</p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Line Width</Label>
                  <Slider
                    value={[options.lineWidth]}
                    onValueChange={([value]) => updateOption("lineWidth", value)}
                    min={1}
                    max={10}
                    step={0.5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{options.lineWidth}px</p>
                </div>
              </>
            )}

            {/* Pie Chart Options */}
            {chartType === "pie" && (
              <>
                <div className="space-y-3">
                  <Label>Inner Radius</Label>
                  <Slider
                    value={[options.pieInnerRadius]}
                    onValueChange={([value]) => updateOption("pieInnerRadius", value)}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{options.pieInnerRadius}px (0 = full pie)</p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Outer Radius</Label>
                  <Slider
                    value={[options.pieOuterRadius]}
                    onValueChange={([value]) => updateOption("pieOuterRadius", value)}
                    min={60}
                    max={200}
                    step={10}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{options.pieOuterRadius}px</p>
                </div>
              </>
            )}

            {/* Radar Chart Options */}
            {chartType === "radar" && (
              <>
                <div className="space-y-3">
                  <Label>Fill Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="w-20 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={options.lineColor}
                      onChange={(e) => updateOption("lineColor", e.target.value)}
                      className="flex-1"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Fill Opacity</Label>
                  <Slider
                    value={[options.areaOpacity * 100]}
                    onValueChange={([value]) => updateOption("areaOpacity", value / 100)}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{Math.round(options.areaOpacity * 100)}%</p>
                </div>
              </>
            )}

            {/* Common Options */}
            {chartType !== "pie" && (
              <>
                <Separator />

                <div className="space-y-3">
                  <Label>Grid Opacity</Label>
                  <Slider
                    value={[options.gridOpacity * 100]}
                    onValueChange={([value]) => updateOption("gridOpacity", value / 100)}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-muted-foreground">{Math.round(options.gridOpacity * 100)}%</p>
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-3">
              <Label>Animation Duration</Label>
              <Slider
                value={[options.animationDuration]}
                onValueChange={([value]) => updateOption("animationDuration", value)}
                min={0}
                max={3000}
                step={100}
                className="w-full"
              />
              <p className="text-muted-foreground">{options.animationDuration}ms</p>
            </div>

            <Separator />

            <div className="pt-4">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  const theme = document.documentElement.className || "dark";
                  const defaultColor = theme === "pro" ? "#fbbf24" : "#3b82f6";
                  const defaultOptions: ChartCustomizationOptions = {
                    barWidth: 40,
                    barColor: defaultColor,
                    lineColor: defaultColor,
                    lineWidth: 2,
                    areaOpacity: 0.3,
                    gridOpacity: 0.1,
                    showGrid: true,
                    animationDuration: 1000,
                    pieInnerRadius: 0,
                    pieOuterRadius: 120,
                  };
                  onChange(defaultOptions);
                }}
              >
                Reset to Defaults
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
