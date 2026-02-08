// lib/AlarmMonitor.ts - Threshold-based factory monitoring
export interface Alarm {
  siteId: string;
  name: string;
  type: "HIGH_CAPACITY" | "LOW_CAPACITY" | "OFFLINE" | "MAINTENANCE";
  severity: "LOW" | "MEDIUM" | "HIGH";
  current: number;
  threshold: number;
  timestamp: number;
}

export function checkAlarms(sites: any[]): Alarm[] {
  const alarms: Alarm[] = [];

  sites.forEach((site) => {
    // Capacity > 90% = HIGH alert (overloaded factory)
    if (site.capacity > site.maxCapacity * 0.9) {
      alarms.push({
        siteId: site.id,
        name: site.name,
        type: "HIGH_CAPACITY",
        severity: "HIGH",
        current: site.capacity,
        threshold: site.maxCapacity * 0.9,
        timestamp: Date.now(),
      });
    }

    // Offline status
    if (site.status === "offline") {
      alarms.push({
        siteId: site.id,
        name: site.name,
        type: "OFFLINE",
        severity: "HIGH",
        current: 0,
        threshold: 0,
        timestamp: Date.now(),
      });
    }

    // Maintenance warning
    if (site.status === "maintenance") {
      alarms.push({
        siteId: site.id,
        name: site.name,
        type: "MAINTENANCE",
        severity: "MEDIUM",
        current: site.capacity,
        threshold: 0,
        timestamp: Date.now(),
      });
    }
  });

  return alarms;
}
