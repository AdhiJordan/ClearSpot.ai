"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";

interface ServerToClientEvents {
  "capacity-update": (payload: {
    id: string;
    capacity: number;
    timestamp: number;
  }) => void;
}

interface ClientToServerEvents {}

interface UseSitesSocketResult {
  data: { id: string; capacity: number; timestamp: number } | null;
  isConnected: boolean;
}

export function useSitesSocket(): UseSitesSocketResult {
  const [data, setData] = useState<{
    id: string;
    capacity: number;
    timestamp: number;
  } | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io("/", {
      path: "/api/socket.io",
    });

    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    socket.on("capacity-update", (payload) => {
      setData(payload); // ✅ payload is fully typed now
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { data, isConnected };
}
