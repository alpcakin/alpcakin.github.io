import type { ImageMetadata } from "astro";
import odeshHome from "@/assets/images/odesh/01-home.png";
import odeshExpense from "@/assets/images/odesh/02-add-expense.png";
import odeshGroup from "@/assets/images/odesh/04-groups.png";
import odeshLedger from "@/assets/images/odesh/05-offline-contacts.png";
import insightsHome from "@/assets/images/fin-insights/01-home.png";
import insightsNews from "@/assets/images/fin-insights/02-news.png";
import insightsAnalysis from "@/assets/images/fin-insights/03-analysis.png";
import insightsProfile from "@/assets/images/fin-insights/04-profile.png";
import { ODESH_APP_STORE } from "@/data/profile";

/*
 * Projects shown on the homepage, in order: a two-column grid of equal cards
 * (ProjectGrid.astro), read left to right, top to bottom. With an odd count
 * the last one spans the row, its preview beside its text.
 *
 * Keep each one short: a line of context, two sentences, three or four tools.
 * The preview (`media`) does the showing; it is optional and picks how the
 * 5:3 well above the text renders:
 *   - "video":   a looping screen recording (put files under public/media/<slug>/)
 *   - "gallery": a centred row of whole phone screenshots (import
 *                them from src/assets so Astro optimises them)
 * Without media the project is text only. Experience (BayerPOS) and the thesis
 * live in src/data/profile.ts.
 */

export interface ProjectLink {
  label: string;
  href: string;
}

export interface GalleryShot {
  image: ImageMetadata;
  caption: string;
  alt: string;
}

export type ProjectMedia =
  | {
      type: "video";
      sources: { src: string; type: string }[];
      poster: string;
      width: number;
      height: number;
      /** Describes what the recording shows, for screen readers. */
      label: string;
    }
  | { type: "gallery"; shots: GalleryShot[] };

export interface Project {
  /** URL-safe id; the project is deep-linkable as `/#work-<slug>`. */
  slug: string;
  title: string;
  /** One line next to the title, e.g. "Open source · Rust CLI". */
  meta: string;
  description: string;
  /** A handful of tools, not the full stack. */
  tags: string[];
  links: ProjectLink[];
  media?: ProjectMedia;
}

export const projects: Project[] = [
  {
    slug: "financial-insights",
    title: "Financial Insights",
    meta: "Bachelor's thesis · 2026 – 2027",
    description:
      "A mobile app that reads financial news, groups reports of the same event and has GPT, Gemini and Claude analyze each story for its impact on the assets you hold, then alerts you about what matters. I built the FastAPI backend, the analysis pipeline and the Flutter app; users can also bring their own feeds and API keys.",
    tags: ["FastAPI", "Supabase", "Flutter", "LLM APIs"],
    links: [],
    media: {
      type: "gallery",
      shots: [
        {
          image: insightsHome,
          caption: "portfolio at a glance",
          alt: "Financial Insights home screen with the portfolio value and its last 30 days, today's change, holdings and a watchlist",
        },
        {
          image: insightsNews,
          caption: "news, analyzed",
          alt: "News feed where each story shows its sentiment, importance, its impact on the user's holdings and the model that analyzed it",
        },
        {
          image: insightsAnalysis,
          caption: "comparing GPT, Gemini and Claude",
          alt: "A news story's analysis with a switch to compare the GPT, Gemini and Claude results and the impact on Nvidia",
        },
        {
          image: insightsProfile,
          caption: "your own feeds and API keys",
          alt: "Profile screen choosing between the app's news package and the user's own sources read with their own API keys",
        },
      ],
    },
  },
  {
    slug: "contra",
    title: "Contra",
    meta: "AI research tool · live",
    description:
      "Give it a paper, an article or a podcast transcript: Contra finds the claims, reads up to 160 related arXiv papers in one 2.5-million-token request and shows the quotes that contradict, limit or support each claim. Every quote is checked against its paper, and it all runs in the browser with your own key.",
    tags: ["SubQ Savant", "OpenAlex", "arXiv", "JavaScript"],
    links: [
      { label: "contra.alpcakin.com", href: "https://contra.alpcakin.com" },
      { label: "GitHub", href: "https://github.com/alpcakin/contra" },
    ],
    media: {
      type: "video",
      sources: [
        { src: "/media/contra/demo.webm", type: "video/webm" },
        { src: "/media/contra/demo.mp4", type: "video/mp4" },
      ],
      poster: "/media/contra/poster.webp",
      width: 1200,
      height: 720,
      label:
        "Contra demo: a podcast transcript goes in, eight claims are found, 159 papers are downloaded and read in one request, the quotes are checked, and the results show the papers that contradict each claim with their quotes.",
    },
  },
  {
    slug: "odesh",
    title: "odesh",
    meta: "Mobile app · live on the App Store",
    description:
      "Tracks shared debts and expenses between friends and groups, and suggests how to settle up. I designed the PostgreSQL schema, the settlement logic and the Supabase backend; it now runs with real users.",
    tags: ["Supabase", "PostgreSQL", "React Native"],
    links: [
      { label: "App Store", href: ODESH_APP_STORE },
      { label: "odesh.app", href: "https://odesh.app" },
    ],
    media: {
      type: "gallery",
      shots: [
        {
          image: odeshHome,
          caption: "who owes whom",
          alt: "odesh home screen showing what friends owe you and what you owe them",
        },
        {
          image: odeshExpense,
          caption: "adding an expense",
          alt: "odesh screen for entering a new expense amount",
        },
        {
          image: odeshGroup,
          caption: "group expenses",
          alt: "odesh group screen listing shared expenses and your share of each",
        },
        {
          image: odeshLedger,
          caption: "friends without the app",
          alt: "odesh ledger for a friend who does not use the app, with open debts and a settle-up button",
        },
      ],
    },
  },
  {
    slug: "lore",
    title: "lore",
    meta: "Open source · Rust CLI",
    description:
      "A command palette for your shell. Press ctrl+g, type a few words of what you're trying to do, and the finished command lands on your prompt. Published on crates.io as cmdlore.",
    tags: ["Rust", "ratatui", "SQLite"],
    links: [
      { label: "GitHub", href: "https://github.com/alpcakin/lore" },
      { label: "Docs", href: "https://lore.alpcakin.com" },
      { label: "crates.io", href: "https://crates.io/crates/cmdlore" },
    ],
    media: {
      type: "video",
      sources: [
        { src: "/media/lore/demo.webm", type: "video/webm" },
        { src: "/media/lore/demo.mp4", type: "video/mp4" },
      ],
      poster: "/media/lore/poster.webp",
      width: 1200,
      height: 720,
      label:
        "lore demo: ctrl+g opens the picker under the prompt, searching “deleted” finds git log -S, and the command lands on the prompt with its placeholder ready to fill in.",
    },
  },
  {
    slug: "plainfold",
    title: "plainfold",
    meta: "Open source · desktop app",
    description:
      "Reads a codebase without running it and draws what happens when a screen opens, a button is pressed or a request arrives, as sequence diagrams that lead down to the exact lines. I wrote the Rust core that drives the language servers and reads TypeScript, Python and Dart.",
    tags: ["Rust", "Tauri", "TypeScript", "LSP"],
    links: [
      { label: "GitHub", href: "https://github.com/alpcakin/plainfold" },
      { label: "Live demo", href: "https://www.alpcakin.com/plainfold/" },
    ],
    media: {
      type: "video",
      sources: [
        { src: "/media/plainfold/demo.webm", type: "video/webm" },
        { src: "/media/plainfold/demo.mp4", type: "video/mp4" },
      ],
      poster: "/media/plainfold/poster.webp",
      width: 1200,
      height: 720,
      label:
        "plainfold demo: a form's Save story beside the app's list of screens and controls, the same story with the code of the selected step, a Next.js checkout opened step by step, and a Flutter booking flow with its branches.",
    },
  },
];
