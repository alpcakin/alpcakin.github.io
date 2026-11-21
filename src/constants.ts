import { SITE } from "@/config";

/**
 * Links in the card's top bar. `match` marks the link as current on paths
 * starting with one of the prefixes.
 */
export interface NavItem {
  label: string;
  href: string;
  match?: string[];
}

export const NAV: NavItem[] = [
  { label: "Work", href: "/#work" },
  { label: "Writing", href: "/posts/", match: ["/posts", "/tags"] },
  { label: "Contact", href: "/#contact" },
];

export interface Social {
  name: string;
  handle: string;
  href: string;
  linkTitle: string;
}

export const SOCIALS: Social[] = [
  {
    name: "github",
    handle: "github.com/alpcakin",
    href: "https://github.com/alpcakin",
    linkTitle: `${SITE.author} on GitHub`,
  },
  {
    name: "linkedin",
    handle: "in/alp-cakin",
    href: "https://www.linkedin.com/in/alp-cakin",
    linkTitle: `${SITE.author} on LinkedIn`,
  },
  {
    name: "substack",
    handle: "@alpcakin",
    href: "https://substack.com/@alpcakin",
    linkTitle: `${SITE.author} on Substack`,
  },
  {
    name: "instagram",
    handle: "@alp.cakin",
    href: "https://www.instagram.com/alp.cakin/",
    linkTitle: `${SITE.author} on Instagram`,
  },
];

export const EMAIL = "alpcakin16@gmail.com";

/** Share targets for posts; the post URL is appended to `href`. */
export const SHARE_LINKS = [
  {
    name: "x",
    href: "https://x.com/intent/post?url=",
    linkTitle: "Share this post on X",
  },
  {
    name: "linkedin",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=",
    linkTitle: "Share this post on LinkedIn",
  },
] as const;
