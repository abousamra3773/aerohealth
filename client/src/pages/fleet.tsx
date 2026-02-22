import { useQuery } from "@tanstack/react-query";
import { Plane } from "lucide-react";
import { TopNav } from "@/components/top-nav";
import { FleetTable } from "@/components/fleet-table";
import type { Aircraft } from "@shared/schema";

export default function FleetPage() {
  const { data: aircraft, isLoading: aircraftLoading } = useQuery<Aircraft[]>({
    queryKey: ["/api/aircraft"],
  });

  return (
    <div className="flex flex-col h-full">
      <TopNav title="Fleet Overview" icon={Plane} />
      <main className="flex-1 overflow-auto p-6 space-y-6 bg-background" data-testid="fleet-page">
        <FleetTable
          aircraft={aircraft ?? []}
          isLoading={aircraftLoading}
        />
      </main>
    </div>
  );
}
