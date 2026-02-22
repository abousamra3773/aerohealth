import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Link } from "wouter";
import { ArrowLeft, Clock, Calendar, Wrench, Activity, AlertTriangle, CheckCircle, XCircle, Info } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TopNav } from "@/components/top-nav";
import type { AircraftDetail } from "@shared/schema";

function getStatusBadge(status: string) {
  switch (status) {
    case "Operational":
      return <Badge className="no-default-active-elevate bg-emerald-500/15 text-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-400 border-0">Operational</Badge>;
    case "Warning":
      return <Badge className="no-default-active-elevate bg-amber-500/15 text-amber-400 dark:bg-amber-500/15 dark:text-amber-400 border-0">Warning</Badge>;
    case "Critical":
      return <Badge className="no-default-active-elevate bg-red-500/15 text-red-400 dark:bg-red-500/15 dark:text-red-400 border-0">Critical</Badge>;
    default:
      return <Badge className="no-default-active-elevate">{status}</Badge>;
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "High":
      return <Badge className="no-default-active-elevate bg-red-500/15 text-red-400 dark:bg-red-500/15 dark:text-red-400 border-0" data-testid="badge-severity-high">High</Badge>;
    case "Medium":
      return <Badge className="no-default-active-elevate bg-amber-500/15 text-amber-400 dark:bg-amber-500/15 dark:text-amber-400 border-0" data-testid="badge-severity-medium">Medium</Badge>;
    case "Low":
      return <Badge className="no-default-active-elevate bg-blue-500/15 text-blue-400 dark:bg-blue-500/15 dark:text-blue-400 border-0" data-testid="badge-severity-low">Low</Badge>;
    default:
      return <Badge className="no-default-active-elevate">{severity}</Badge>;
  }
}

function getEngineProgressColor(percent: number) {
  if (percent >= 70) return "bg-emerald-500";
  if (percent >= 40) return "bg-amber-500";
  return "bg-red-500";
}

function getMaintenanceIcon(type: string) {
  switch (type) {
    case "inspection":
      return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    case "repair":
      return <Wrench className="h-4 w-4 text-amber-400" />;
    case "overhaul":
      return <Activity className="h-4 w-4 text-[#4A6FA5]" />;
    default:
      return <Info className="h-4 w-4 text-muted-foreground" />;
  }
}

export default function AircraftDetailPage() {
  const [, params] = useRoute("/aircraft/:tailNumber");
  const tailNumber = params?.tailNumber ?? "";

  const { data, isLoading } = useQuery<AircraftDetail>({
    queryKey: ["/api/aircraft", tailNumber],
    enabled: !!tailNumber,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        <TopNav />
        <main className="flex-1 overflow-auto p-6 bg-background">
          <div className="space-y-6">
            <div className="h-8 w-48 bg-muted rounded animate-pulse" />
            <div className="h-24 bg-muted rounded animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-40 bg-muted rounded animate-pulse" />
              <div className="h-40 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col h-full">
        <TopNav />
        <main className="flex-1 overflow-auto p-6 bg-background">
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <XCircle className="h-12 w-12 text-muted-foreground" />
            <p className="text-lg text-muted-foreground">Aircraft not found</p>
            <Button asChild variant="secondary">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Fleet Overview
              </Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const { aircraft: ac, totalCycles, engines, alerts, maintenanceHistory } = data;

  const isMaintenanceOverdue = ac.nextMaintenance === "Feb 22, 2026";

  return (
    <div className="flex flex-col h-full">
      <TopNav />
      <main className="flex-1 overflow-auto p-6 bg-background" data-testid="aircraft-detail">
        <div className="space-y-6 max-w-6xl">

          <div className="flex items-center gap-3 flex-wrap">
            <Button asChild variant="ghost" data-testid="button-back">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Fleet Overview
              </Link>
            </Button>
          </div>

          <Card data-testid="aircraft-header">
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#4A6FA5]/15">
                    <Activity className="h-6 w-6 text-[#4A6FA5]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-xl font-bold font-mono text-[#4A6FA5]" data-testid="text-tail-number">{ac.tailNumber}</h1>
                      {getStatusBadge(ac.healthStatus)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-aircraft-type">{ac.aircraftType}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="engine-cards">
            {engines.map((engine) => (
              <Card key={engine.id} className="hover-elevate" data-testid={`card-engine-${engine.engineName.toLowerCase().replace(/\s+/g, "-")}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[#4A6FA5]" />
                      <h3 className="text-sm font-semibold">{engine.engineName}</h3>
                    </div>
                    <span className={`text-2xl font-bold font-mono ${
                      engine.healthPercent >= 70 ? "text-emerald-400" :
                      engine.healthPercent >= 40 ? "text-amber-400" : "text-red-400"
                    }`} data-testid={`text-engine-percent-${engine.engineName.toLowerCase().replace(/\s+/g, "-")}`}>
                      {engine.healthPercent}%
                    </span>
                  </div>
                  <div className="relative h-3 w-full rounded-full bg-muted">
                    <div
                      className={`absolute inset-y-0 left-0 rounded-full transition-all ${getEngineProgressColor(engine.healthPercent)}`}
                      style={{ width: `${engine.healthPercent}%` }}
                      data-testid={`progress-engine-${engine.engineName.toLowerCase().replace(/\s+/g, "-")}`}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{engine.status}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="key-metrics">
            <Card className="hover-elevate" data-testid="card-metric-flight-hours">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Total Flight Hours</span>
                </div>
                <p className="text-xl font-bold font-mono" data-testid="text-flight-hours">{ac.flightHours.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="hover-elevate" data-testid="card-metric-total-cycles">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Total Cycles</span>
                </div>
                <p className="text-xl font-bold font-mono" data-testid="text-total-cycles">{totalCycles.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="hover-elevate" data-testid="card-metric-last-inspection">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Last Inspection</span>
                </div>
                <p className="text-xl font-bold" data-testid="text-last-inspection">{ac.lastInspection}</p>
              </CardContent>
            </Card>
            <Card className="hover-elevate" data-testid="card-metric-next-maintenance">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Next Maintenance</span>
                </div>
                <p className={`text-xl font-bold ${isMaintenanceOverdue ? "text-red-400" : ""}`} data-testid="text-next-maintenance">{ac.nextMaintenance}</p>
                {isMaintenanceOverdue && (
                  <span className="text-xs text-red-400 mt-1 block" data-testid="text-maintenance-due">Due today</span>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card data-testid="alerts-list">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <h2 className="text-base font-semibold">Recent Alerts</h2>
                </div>
                <span className="text-sm text-muted-foreground">{alerts.length} alerts</span>
              </CardHeader>
              <CardContent className="p-0 pb-2">
                <div className="space-y-0">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-3 px-6 py-3 border-b border-border last:border-0"
                      data-testid={`alert-item-${alert.id}`}
                    >
                      <div className="mt-0.5">
                        <AlertTriangle className={`h-4 w-4 ${
                          alert.severity === "High" ? "text-red-400" :
                          alert.severity === "Medium" ? "text-amber-400" : "text-blue-400"
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-sm font-medium" data-testid={`text-alert-title-${alert.id}`}>{alert.title}</span>
                          {getSeverityBadge(alert.severity)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{alert.description}</p>
                        <span className="text-xs text-muted-foreground mt-1 block">{alert.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="maintenance-timeline">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#4A6FA5]" />
                  <h2 className="text-base font-semibold">Maintenance History</h2>
                </div>
                <span className="text-sm text-muted-foreground">{maintenanceHistory.length} events</span>
              </CardHeader>
              <CardContent className="p-0 pb-2">
                <div className="relative">
                  {maintenanceHistory.map((event, index) => (
                    <div
                      key={event.id}
                      className="relative flex items-start gap-3 px-6 py-3"
                      data-testid={`maintenance-event-${event.id}`}
                    >
                      <div className="relative flex flex-col items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border z-10">
                          {getMaintenanceIcon(event.type)}
                        </div>
                        {index < maintenanceHistory.length - 1 && (
                          <div className="absolute top-8 w-px h-full bg-border" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pb-2">
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>
                        <span className="text-xs text-muted-foreground mt-1 block">{event.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
}
