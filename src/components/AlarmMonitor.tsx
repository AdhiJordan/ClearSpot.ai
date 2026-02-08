// src/components/AlarmMonitor.tsx - COMPLETE ✅ WORKS WITH SOCKET.IO
"use client";

import React, { useState, useEffect } from "react";
import { useSitesSocket } from "../hooks/useSitesSocket"; // Your new Socket.IO hook

interface Alarm {
  id: string;
  siteId: string;
  severity: "low" | "medium" | "high";
  message: string;
  timestamp: number;
  status: "active" | "acknowledged" | "resolved";
}

const AlarmMonitor: React.FC = () => {
  const [localAlarms, setLocalAlarms] = useState<Alarm[]>([]);
  const {
    isConnected,
    lastMessage,
    sendMessage,
    alarms: socketAlarms,
  } = useSitesSocket();

  // Sync socket alarms to local state
  useEffect(() => {
    if (lastMessage?.event === "alarm.created") {
      const newAlarm: Alarm = {
        ...lastMessage.data,
        status: "active" as const,
      };
      setLocalAlarms((prev) => [newAlarm, ...prev.slice(0, 9)]); // Top 10
    }
  }, [lastMessage]);

  const acknowledgeAlarm = (id: string) => {
    sendMessage({ event: "alarm.acknowledge", data: { id } });
    setLocalAlarms((prev) =>
      prev.map((alarm) =>
        alarm.id === id ? { ...alarm, status: "acknowledged" as const } : alarm
      )
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "#dc3545";
      case "medium":
        return "#ffc107";
      default:
        return "#28a745";
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      {/* Connection Status */}
      <div
        style={{
          padding: "12px",
          background: isConnected ? "#d4edda" : "#f8d7da",
          border: `2px solid ${isConnected ? "#28a745" : "#dc3545"}`,
          borderRadius: "8px",
          marginBottom: "20px",
          textAlign: "center",
          color: "#000",
        }}
      >
        <strong style={{ fontSize: "16px" }}>
          {isConnected ? "🟢 LIVE" : "🔴 DISCONNECTED"}
        </strong>
        <br />
        <small>Alarms: {localAlarms.length}</small>
      </div>

      <h2 style={{ textAlign: "center", color: "#fff", marginBottom: "20px" }}>
        🚨 Real-time Factory Alarms
      </h2>

      {/* Alarms List */}
      {localAlarms.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            color: "#666",
            padding: "40px",
            background: "#f8f9fa",
            borderRadius: "8px",
          }}
        >
          <p>✅ No active alarms</p>
          <p style={{ fontSize: "14px" }}>
            Waiting for factory events... (5s intervals)
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {localAlarms.map((alarm) => (
            <div
              key={alarm.id}
              style={{
                padding: "16px",
                border: "1px solid #dee2e6",
                borderRadius: "8px",
                background:
                  alarm.status === "active"
                    ? "#fff3cd"
                    : alarm.status === "acknowledged"
                    ? "#d4edda"
                    : "#f8f9fa",
                boxShadow:
                  alarm.status === "active"
                    ? "0 4px 12px rgba(255,193,7,0.4)"
                    : "none",
                borderLeft: `5px solid ${getSeverityColor(alarm.severity)}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "8px",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    color: getSeverityColor(alarm.severity),
                    fontSize: "18px",
                    fontWeight: "bold",
                  }}
                >
                  {alarm.severity.toUpperCase()} ⚠️ {alarm.siteId}
                </h3>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#666",
                    background: "#e9ecef",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                >
                  {new Date(alarm.timestamp).toLocaleTimeString()}
                </span>
              </div>

              <p
                style={{
                  margin: "0 0 12px 0",
                  fontWeight: 500,
                  color: "#495057",
                }}
              >
                {alarm.message}
              </p>

              <div
                style={{ display: "flex", gap: "10px", alignItems: "center" }}
              >
                <span
                  style={{
                    padding: "4px 10px",
                    background:
                      alarm.status === "active"
                        ? "#ffc107"
                        : alarm.status === "acknowledged"
                        ? "#28a745"
                        : "#6c757d",
                    color: "white",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  {alarm.status.toUpperCase()}
                </span>

                {alarm.status === "active" && (
                  <button
                    onClick={() => acknowledgeAlarm(alarm.id)}
                    style={{
                      padding: "8px 16px",
                      background: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: 500,
                      boxShadow: "0 2px 4px rgba(0,123,255,0.3)",
                    }}
                    onMouseOver={(e) => (e.target.style.background = "#0056b3")}
                    onMouseOut={(e) => (e.target.style.background = "#007bff")}
                  >
                    ✅ Acknowledge
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Test Controls */}
      <div
        style={{
          marginTop: "30px",
          padding: "20px",
          background: "#f1f3f4",
          borderRadius: "10px",
          border: "2px dashed #ddd",
        }}
      >
        <h4 style={{ margin: "0 0 15px 0", color: "#555" }}>
          🧪 Test Controls
        </h4>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            onClick={() =>
              sendMessage({
                event: "alarm.test",
                data: {
                  id: `test-${Date.now()}`,
                  siteId: "TEST-99",
                  severity: "high",
                  message: "Manual test alarm triggered",
                },
              })
            }
            style={{
              padding: "10px 20px",
              background: "#ff6b35",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            🚨 Send Test Alarm
          </button>
          <button
            onClick={() => sendMessage({ event: "ping", data: "heartbeat" })}
            style={{
              padding: "10px 20px",
              background: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            📡 Ping Server
          </button>
          <button
            onClick={() => setLocalAlarms([])}
            style={{
              padding: "10px 20px",
              background: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            🗑️ Clear Alarms
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlarmMonitor;
