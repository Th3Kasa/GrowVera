import { SERVICES, SERVICES_HUB } from "./services";
import { SITE } from "./site";

/**
 * Header and footer navigation, shared by the Navbar and the Footer so the two cannot drift.
 * Primary nav (plan 2026-12-19): Services (menu) | Who We Service (menu) | About | Blogs | Talk to Basem.
 * How It Works and SEO vs AI moved to the footer.
 */
export interface NavLink { label: string; href: string }

export type NavItem =
  | { kind: "menu"; id: string; label: string; href?: string; links: readonly NavLink[] }
  | { kind: "link"; id: string; label: string; href: string };

/** The button label and target. The same link the site already uses for booking a call with Basem. */
export const CTA_LABEL = `Talk to ${SITE.founderFirstName}`;
export const CTA_HREF = SITE.bookPath;

export const SERVICE_LINKS: readonly NavLink[] = SERVICES.map((service) => ({ label: service.label, href: service.path }));

export const WHO_LINKS: readonly NavLink[] = [
  { label: "Solar & Battery", href: "/solar-and-battery" },
  { label: "HVAC", href: "/hvac" },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { kind: "menu", id: "services", label: SERVICES_HUB.label, href: SERVICES_HUB.path, links: SERVICE_LINKS },
  { kind: "menu", id: "who", label: "Who We Service", links: WHO_LINKS },
  { kind: "link", id: "about", label: "About", href: "/about" },
  { kind: "link", id: "blogs", label: "Blogs", href: "/blog" },
];

/** Every href the header must carry in the server HTML. Checked by scripts/seo-html-check.mjs. */
export const NAV_HREFS: readonly string[] = [
  SERVICES_HUB.path,
  ...SERVICE_LINKS.map((link) => link.href),
  ...WHO_LINKS.map((link) => link.href),
  "/about",
  "/blog",
  CTA_HREF,
];
