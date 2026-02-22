import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, AlertTriangle, Wrench } from "lucide-react";
import { Link } from "wouter";
import { TopNav } from "@/components/top-nav";
import { StatCards } from "@/components/stat-cards";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Aircraft, FleetStats } from "@shared/schema";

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

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<FleetStats>({
    queryKey: ["/api/fleet/stats"],
  });

  const { data: aircraft, isLoading: aircraftLoading } = useQuery<Aircraft[]>({
    queryKey: ["/api/aircraft"],
  });

  const attentionAircraft = (aircraft ?? []).filter(
    (ac) => ac.healthStatus === "Critical" || ac.healthStatus === "Warning"
  );

  return (
    <div className="flex flex-col h-full">
      <TopNav title="Dashboard" icon={LayoutDashboard} />
      <main className="flex-1 overflow-auto p-6 space-y-6 bg-background" data-testid="dashboard-page">
        <StatCards
          stats={stats ?? { totalAircraft: 0, inService: 0, maintenanceRequired: 0, activeAlerts: 0 }}
          isLoading={statsLoading}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="card-attention-required">
            <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              <h2 className="text-base font-semibold">Requires Attention</h2>
              <span className="text-sm text-muted-foreground ml-auto">{attentionAircraft.length} aircraft</span>
            </CardHeader>
            <CardContent className="space-y-3">
              {aircraftLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="h-14 rounded bg-muted animate-pulse" />
                ))
              ) : attentionAircraft.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">All aircraft are operational</p>
              ) : (
                attentionAircraft.map((ac) => (
                  <Link
                    key={ac.id}
                    href={`/aircraft/${ac.tailNumber}`}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                    data-testid={`attention-aircraft-${ac.tailNumber}`}
                  >
                    <div>
                      <p className="font-mono font-medium text-[#4A6FA5]" data-testid={`text-attention-tail-${ac.tailNumber}`}>{ac.tailNumber}</p>
                      <p className="text-sm text-muted-foreground">{ac.aircraftType}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground hidden sm:block">{ac.flightHours.toLocaleString()} hrs</span>
                      {getStatusBadge(ac.healthStatus)}
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-upcoming-maintenance">
            <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
              <Wrench className="h-5 w-5 text-[#4A6FA5]" />
              <h2 className="text-base font-semibold">Upcoming Maintenance</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {aircraftLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="h-14 rounded bg-muted animate-pulse" />
                ))
              ) : (
                (aircraft ?? [])
                  .slice()
                  .sort((a, b) => {
                    const dateA = new Date(a.nextMaintenance);
                    const dateB = new Date(b.nextMaintenance);
                    return dateA.getTime() - dateB.getTime();
                  })
                  .slice(0, 5)
                  .map((ac) => {
                    const maintenanceDate = new Date(ac.nextMaintenance);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    maintenanceDate.setHours(0, 0, 0, 0);
                    const daysUntil = Math.ceil((maintenanceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    const isOverdue = daysUntil <= 0;
                    const isUrgent = daysUntil <= 7;

                    return (
                      <Link
                        key={ac.id}
                        href={`/aircraft/${ac.tailNumber}`}
                        className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                        data-testid={`maintenance-aircraft-${ac.tailNumber}`}
                      >
                        <div>
                          <p className="font-mono font-medium text-[#4A6FA5]">{ac.tailNumber}</p>
                          <p className="text-sm text-muted-foreground">{ac.aircraftType}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${isOverdue ? "text-red-400" : isUrgent ? "text-amber-400" : "text-muted-foreground"}`}>
                            {ac.nextMaintenance}
                          </p>
                          <p className={`text-xs ${isOverdue ? "text-red-400" : isUrgent ? "text-amber-400" : "text-muted-foreground"}`}>
                            {isOverdue ? "Overdue" : daysUntil === 0 ? "Due today" : `${daysUntil} days`}
                          </p>
                        </div>
                      </Link>
                    );
                  })
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
