// src/hooks/useSitesSocket.ts - ✅ PROPER SOCKET.IO HOOK
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";

export const useSitesSocket = (path = "/api/socket.io") => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const socketRef = useRef<Socket | null>(null);
  const [alarms, setAlarms] = useState([]);

  useEffect(() => {
    // Connect Socket.IO
    const socket = io({
      path,
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("🔌 Socket.IO Connected");
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // ✅ LISTEN FOR YOUR SERVER EVENTS
    socket.on("alarm.created", (data) => {
      console.log("🚨 ALARM:", data);
      setLastMessage({ event: "alarm.created", data });
      setAlarms((prev) => [data, ...prev.slice(0, 9)]);
    });

    socket.on("capacity-update", (data) => {
      console.log("📊 Sites:", data);
      setLastMessage({ event: "capacity-update", data });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = useCallback((message) => {
    socketRef.current?.emit("message", message);
  }, []);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    alarms,
  };
};
