/*
 * Profile facts for the homepage and the site OG image. Keep it short — the
 * site is not the CV. The intro paragraphs live in src/pages/index.astro.
 */

/* Türkiye storefront on purpose: the id-only link opens the US storefront on
   desktop, where odesh isn't sold, and 404s. (Same choice as odesh-web.) */
export const ODESH_APP_STORE =
  "https://apps.apple.com/tr/app/odesh/id6802964428";

export const jobTitle = "Software engineer";
export const place = "Pécs, Hungary";
export const role = `${jobTitle} · ${place}`;

export const tagline =
  "I build software end to end — AI tools, backend services, mobile apps and CLIs.";

/** Shown under the intro with the green status dot. */
export const status =
  "Open to software engineering roles — full-time or contract";

export interface Position {
  role: string;
  org: string;
  period: string;
  /** One sentence. */
  summary: string;
}

/** Newest first. */
export const experience: Position[] = [
  {
    role: "Software Engineering Intern",
    org: "Doğuş Teknoloji",
    period: "Jul – Sep 2026",
    summary:
      "Docker images, Kubernetes manifests and an OpenTelemetry pipeline for backend services, in Istanbul.",
  },
  {
    role: "Team project",
    org: "BayerPOS",
    period: "2026",
    summary:
      "Offline-first POS and inventory software for retail shops. I built the PostgreSQL database, the web scrapers and an AI invoice OCR pipeline.",
  },
];

export const education = {
  degree: "B.Sc. Computer Science Engineering",
  school: "University of Pécs",
  period: "Expected Jan 2027",
  note: "Thesis: Financial Insights, an AI news analysis and alert app for investors (in Projects above).",
};
