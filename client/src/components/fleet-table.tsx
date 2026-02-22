import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Aircraft } from "@shared/schema";

function getStatusBadge(status: string) {
  switch (status) {
    case "Operational":
      return <Badge className="no-default-active-elevate bg-emerald-500/15 text-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-400 border-0" data-testid="badge-status-operational">Operational</Badge>;
    case "Warning":
      return <Badge className="no-default-active-elevate bg-amber-500/15 text-amber-400 dark:bg-amber-500/15 dark:text-amber-400 border-0" data-testid="badge-status-warning">Warning</Badge>;
    case "Critical":
      return <Badge className="no-default-active-elevate bg-red-500/15 text-red-400 dark:bg-red-500/15 dark:text-red-400 border-0" data-testid="badge-status-critical">Critical</Badge>;
    default:
      return <Badge className="no-default-active-elevate" data-testid="badge-status-unknown">{status}</Badge>;
  }
}

interface FleetTableProps {
  aircraft: Aircraft[];
  isLoading: boolean;
}

export function FleetTable({ aircraft, isLoading }: FleetTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <h2 className="text-base font-semibold">Fleet Status</h2>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-3 p-6 pt-0">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 rounded bg-muted animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="fleet-table">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <h2 className="text-base font-semibold">Fleet Status</h2>
        <span className="text-sm text-muted-foreground">{aircraft.length} aircraft</span>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-muted-foreground">Tail Number</TableHead>
                <TableHead className="text-muted-foreground">Aircraft Type</TableHead>
                <TableHead className="text-muted-foreground text-right">Flight Hours</TableHead>
                <TableHead className="text-muted-foreground">Last Inspection</TableHead>
                <TableHead className="text-muted-foreground">Next Maintenance</TableHead>
                <TableHead className="text-muted-foreground">Health Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {aircraft.map((ac) => (
                <TableRow key={ac.id} className="border-border" data-testid={`row-aircraft-${ac.tailNumber}`}>
                  <TableCell>
                    <Link
                      href={`/aircraft/${ac.tailNumber}`}
                      className="font-mono font-medium text-[#4A6FA5] underline-offset-4 hover:underline cursor-pointer"
                      data-testid={`link-aircraft-${ac.tailNumber}`}
                    >
                      {ac.tailNumber}
                    </Link>
                  </TableCell>
                  <TableCell>{ac.aircraftType}</TableCell>
                  <TableCell className="text-right font-mono">{ac.flightHours.toLocaleString()}</TableCell>
                  <TableCell>{ac.lastInspection}</TableCell>
                  <TableCell>{ac.nextMaintenance}</TableCell>
                  <TableCell>{getStatusBadge(ac.healthStatus)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
