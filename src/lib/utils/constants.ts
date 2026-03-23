export const TEAM_MEMBERS = [
  { name: "Dan Edwards", email: "dan@unodigital.com.au", colour: "dan" },
  { name: "Ethan Prestidge", email: "ethan@unodigital.com.au", colour: "ethan" },
  { name: "Bailey Paties", email: "bailey@unodigital.com.au", colour: "bailey" },
] as const;

export const MEMBER_COLOURS: Record<string, string> = {
  "Dan Edwards": "#93c5fd",
  "Ethan Prestidge": "#c4b5fd",
  "Bailey Paties": "#f9a8d4",
};

export const RATE_COLOURS: Record<string, string> = {
  healthy: "#34d399",
  watch: "#f59e0b",
  underwater: "#ef4444",
};

export const SYNC_SOURCES = ["clickup", "gsc", "ga4", "google_ads", "whatconverts"] as const;
export type SyncSource = (typeof SYNC_SOURCES)[number];
