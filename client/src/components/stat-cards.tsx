import { Plane, CheckCircle, Wrench, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { FleetStats } from "@shared/schema";

interface StatCardProps {
  title: string;
  value: number;
  icon: typeof Plane;
  accentColor: string;
  iconBgColor: string;
}

function StatCard({ title, value, icon: Icon, accentColor, iconBgColor }: StatCardProps) {
  return (
    <Card className="hover-elevate" data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className={`text-3xl font-bold mt-1 ${accentColor}`}>{value}</p>
          </div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-md ${iconBgColor}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface StatCardsProps {
  stats: FleetStats;
  isLoading: boolean;
}

export function StatCards({ stats, isLoading }: StatCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="h-4 w-24 rounded bg-muted animate-pulse" />
                  <div className="h-8 w-12 rounded bg-muted animate-pulse mt-2" />
                </div>
                <div className="h-12 w-12 rounded-md bg-muted animate-pulse" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards: StatCardProps[] = [
    {
      title: "Total Aircraft",
      value: stats.totalAircraft,
      icon: Plane,
      accentColor: "text-[#4A6FA5]",
      iconBgColor: "bg-[#4A6FA5]",
    },
    {
      title: "In Service",
      value: stats.inService,
      icon: CheckCircle,
      accentColor: "text-emerald-400",
      iconBgColor: "bg-emerald-500 dark:bg-emerald-600",
    },
    {
      title: "Maintenance Required",
      value: stats.maintenanceRequired,
      icon: Wrench,
      accentColor: "text-amber-400",
      iconBgColor: "bg-amber-500 dark:bg-amber-600",
    },
    {
      title: "Active Alerts",
      value: stats.activeAlerts,
      icon: AlertTriangle,
      accentColor: "text-red-400",
      iconBgColor: "bg-red-500 dark:bg-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="stat-cards">
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </div>
  );
}
