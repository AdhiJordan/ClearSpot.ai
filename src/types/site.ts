// src/types/site.ts
export interface Site {
  id: string;
  name: string;
  url: string;
  status: "online" | "offline" | "unknown";
  lastCheckedAt?: string;
}

export type SiteSocketEvent =
  | { type: "site_created"; site: Site }
  | { type: "site_updated"; site: Site }
  | { type: "site_deleted"; id: string };
