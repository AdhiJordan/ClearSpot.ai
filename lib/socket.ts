// lib/socket.ts - COMPLETE WITH ALARM MONITORING ✅
import { Server, Socket } from "socket.io";

// Types for AlarmMonitor integration
interface ServerToClientEvents {
  "capacity-update": (payload: { sites: any[]; timestamp: number }) => void;
  "alarm.created": (payload: {
    id: string;
    siteId: string;
    severity: "low" | "medium" | "high";
    message: string;
    timestamp: number;
  }) => void;
  "alarm.acknowledged": (payload: { id: string }) => void;
}

interface ClientToServerEvents {
  "alarm.acknowledge": (payload: { id: string }) => void;
  ping: (payload: string) => void;
}

declare global {
  var io: Server<ClientToServerEvents, ServerToClientEvents> | undefined;
}

export function initSocket(
  server: any
): Server<ClientToServerEvents, ServerToClientEvents> {
  if (!global.io) {
    global.io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
      path: "/api/socket.io",
      cors: {
        origin:
          process.env.NODE_ENV === "development"
            ? "*"
            : "https://yourdomain.com",
        methods: ["GET", "POST"],
      },
    });

    console.log("🚀 Socket.IO server initialized");

    global.io.on(
      "connection",
      (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
        console.log("✅ Client connected:", socket.id);

        // Simulate LIVE Tiruppur factory data + alarms every 10s
        const interval = setInterval(() => {
          const liveSites = getLiveSites();
          const alarms = checkAlarms(liveSites);

          // Emit sites update (for SiteList component)
          socket.emit("capacity-update", {
            sites: liveSites,
            timestamp: Date.now(),
          });

          // Emit alarms (for AlarmMonitor component)
          alarms.forEach((alarm) => {
            const alarmPayload = {
              id: `alarm-${Date.now()}-${alarm.siteId}`,
              siteId: alarm.siteId,
              severity: alarm.severity.toLowerCase() as
                | "low"
                | "medium"
                | "high",
              message: `${alarm.type} ALERT at ${alarm.siteName}: ${alarm.currentValue}/${alarm.threshold}`,
              timestamp: Date.now(),
            };

            socket.emit("alarm.created", alarmPayload);
            console.log("🚨 ALARM EMITTED:", alarmPayload);
          });

          // Broadcast to ALL connected clients
          global.io?.emit("capacity-update", { sites: liveSites });
        }, 10000);

        // Handle client acknowledgements
        socket.on("alarm.acknowledge", (data: { id: string }) => {
          console.log("✅ Alarm acknowledged:", data.id);
          socket.emit("alarm.acknowledged", data);
        });

        socket.on("ping", (data: string) => {
          socket.emit("pong", { message: data, timestamp: Date.now() });
        });

        socket.on("disconnect", () => {
          clearInterval(interval);
          console.log("❌ Client disconnected:", socket.id);
        });
      }
    );
  }

  return global.io!;
}

// LIVE Tiruppur factory data (matches your API)
function getLiveSites() {
  const baseSites = [
    { id: "1", name: "Powerknit Factory", maxCapacity: 250, status: "online" },
    { id: "2", name: "Shiva Texfab", maxCapacity: 180, status: "online" },
    {
      id: "3",
      name: "Tiruppur Spinners",
      maxCapacity: 320,
      status: "maintenance",
    },
    { id: "4", name: "Vijay Tex", maxCapacity: 150, status: "online" },
    { id: "5", name: "KPR Mill", maxCapacity: 500, status: "online" },
  ];

  return baseSites.map((site) => ({
    ...site,
    capacity: Math.floor(site.maxCapacity * (0.6 + Math.random() * 0.6)), // 60-100% random
    status: Math.random() > 0.95 ? "offline" : site.status, // 5% offline chance
    timestamp: Date.now(),
  }));
}

// Alarm logic (used by both socket + API)
interface AlarmCheck {
  siteId: string;
  siteName: string;
  type: string;
  severity: "low" | "medium" | "high";
  currentValue: number;
  threshold: number;
}

export function checkAlarms(sites: any[]): AlarmCheck[] {
  const alarms: AlarmCheck[] = [];

  sites.forEach((site) => {
    // High capacity (>90%)
    if (site.capacity > site.maxCapacity * 0.9) {
      alarms.push({
        siteId: site.id,
        siteName: site.name,
        type: "HIGH_CAPACITY",
        severity: "high",
        currentValue: site.capacity,
        threshold: site.maxCapacity * 0.9,
      });
    }

    // Offline
    if (site.status === "offline") {
      alarms.push({
        siteId: site.id,
        siteName: site.name,
        type: "OFFLINE",
        severity: "high",
        currentValue: 0,
        threshold: 0,
      });
    }

    // Maintenance
    if (site.status === "maintenance") {
      alarms.push({
        siteId: site.id,
        siteName: site.name,
        type: "MAINTENANCE",
        severity: "medium",
        currentValue: site.capacity,
        threshold: 0,
      });
    }
  });

  return alarms;
}
