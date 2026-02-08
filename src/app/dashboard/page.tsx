// app/dashboard/page.tsx
import AlarmMonitor from "@/components/AlarmMonitor";
// import SiteList if you have it

export default function Dashboard() {
  return (
    <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto" }}>
      <h1 style={{ textAlign: "center", color: "#fff" }}>
        🏭 Tiruppur Factory Dashboard
      </h1>

      <div
        style={{
          display: "grid",
          gap: "2rem",
          gridTemplateColumns: "1fr",
          marginTop: "2rem",
        }}
      >
        <AlarmMonitor />
        {/* <SiteList /> */}
      </div>
    </div>
  );
}
