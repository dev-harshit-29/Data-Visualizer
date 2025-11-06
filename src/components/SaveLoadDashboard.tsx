import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Save, FolderOpen, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "./ui/dialog";

export interface DashboardConfig {
  name: string;
  data: any[];
  fileName: string;
  chartType: string;
  selectedXAxis: string;
  selectedYAxis: string;
  customization: any;
  savedAt: string;
}

interface SaveLoadDashboardProps {
  currentConfig: Omit<DashboardConfig, "name" | "savedAt">;
  onLoad: (config: DashboardConfig) => void;
}

export function SaveLoadDashboard({ currentConfig, onLoad }: SaveLoadDashboardProps) {
  const [savedDashboards, setSavedDashboards] = useState<DashboardConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [dashboardName, setDashboardName] = useState("");

  useEffect(() => {
    loadSavedDashboards();
  }, []);

  const loadSavedDashboards = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/dashboards/list`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const result = await response.json();
      if (result.success) {
        setSavedDashboards(result.dashboards || []);
      }
    } catch (error) {
      console.error("Error loading dashboards:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveDashboard = async () => {
    if (!dashboardName.trim()) {
      toast.error("Please enter a dashboard name");
      return;
    }

    setLoading(true);
    try {
      const dashboardConfig: DashboardConfig = {
        ...currentConfig,
        name: dashboardName.trim(),
        savedAt: new Date().toISOString(),
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/dashboards/save`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ dashboard: dashboardConfig }),
        }
      );

      const result = await response.json();
      if (result.success) {
        toast.success("Dashboard saved successfully!");
        setSaveDialogOpen(false);
        setDashboardName("");
        loadSavedDashboards();
      } else {
        throw new Error(result.error || "Failed to save dashboard");
      }
    } catch (error: any) {
      console.error("Error saving dashboard:", error);
      toast.error(error.message || "Failed to save dashboard");
    } finally {
      setLoading(false);
    }
  };

  const loadDashboard = (config: DashboardConfig) => {
    onLoad(config);
    setLoadDialogOpen(false);
    toast.success(`Loaded dashboard: ${config.name}`);
  };

  const deleteDashboard = async (name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5e26909b/dashboards/delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ name }),
        }
      );

      const result = await response.json();
      if (result.success) {
        toast.success("Dashboard deleted successfully!");
        loadSavedDashboards();
      } else {
        throw new Error(result.error || "Failed to delete dashboard");
      }
    } catch (error: any) {
      console.error("Error deleting dashboard:", error);
      toast.error(error.message || "Failed to delete dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Save className="w-4 h-4 mr-2" />
            Save Dashboard
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Dashboard</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-muted-foreground mb-2 block">Dashboard Name</label>
              <Input
                placeholder="Enter dashboard name..."
                value={dashboardName}
                onChange={(e) => setDashboardName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveDashboard()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveDashboard} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <FolderOpen className="w-4 h-4 mr-2" />
            Load Dashboard
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Load Dashboard</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : savedDashboards.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No saved dashboards found. Save your current dashboard to get started.
              </div>
            ) : (
              savedDashboards.map((dashboard) => (
                <Card key={dashboard.name} className="p-4 hover:bg-secondary/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-foreground mb-1">{dashboard.name}</h4>
                      <p className="text-muted-foreground">
                        {dashboard.fileName} • {dashboard.data.length} rows
                      </p>
                      <p className="text-muted-foreground">
                        Saved: {new Date(dashboard.savedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadDashboard(dashboard)}
                      >
                        <FolderOpen className="w-4 h-4 mr-2" />
                        Load
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteDashboard(dashboard.name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
