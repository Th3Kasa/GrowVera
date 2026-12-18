import { SERVICES, SERVICES_HUB } from "./services";

/**
 * Header navigation, shared by the Navbar and the Footer so the two cannot drift.
 * Primary nav (PR #129): Services (menu) | Who We Help (menu) | About | Blogs | Book a Growth Call.
 * Everything else (Contact, Calculator, FAQ, How we check, Pricing, legal) lives in the footer.
 */
export interface NavLink { label: string; href: string }

export type NavItem =
  | { kind: "menu"; id: string; label: string; links: readonly NavLink[] }
  | { kind: "link"; id: string; label: string; href: string };

export const CTA_LABEL = "Book a Growth Call";
export const CTA_HREF = "/book";

export const SERVICE_LINKS: readonly NavLink[] = [
  ...SERVICES.map((s) => ({ label: s.label, href: s.path })),
  { label: "All services", href: SERVICES_HUB.path },
];

export const WHO_LINKS: readonly NavLink[] = [
  { label: "Solar & Battery installers", href: "/solar-and-battery" },
  { label: "HVAC installers", href: "/hvac" },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { kind: "menu", id: "services", label: "Services", links: SERVICE_LINKS },
  { kind: "menu", id: "who", label: "Who We Help", links: WHO_LINKS },
  { kind: "link", id: "about", label: "About", href: "/about" },
  { kind: "link", id: "blogs", label: "Blogs", href: "/blog" },
];
