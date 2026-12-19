import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { h3, muted } from "@/components/home/ui";
import type { Service } from "@/lib/services";

/** One service as a card link. Used by the /services hub and the home page grid, so the six always match. */
export default function ServiceCard({ service, headingLevel = 3 }: { service: Pick<Service, "path" | "label" | "blurb">; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <a
      href={service.path}
      className="gv-card gv-lift"
      style={{ display: "flex", flexDirection: "column", height: "100%", padding: "clamp(1.1rem, 2vw, 1.5rem)", textDecoration: "none", color: "inherit" }}
      data-service-card={service.path}
    >
      <Heading style={{ ...h3, margin: 0 }}>{service.label}</Heading>
      <span style={{ ...muted, display: "block", margin: "0.5rem 0 1rem", flexGrow: 1 }}>{service.blurb}</span>
      <span className="gv-link" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}>
        Learn more <ArrowRight size={16} aria-hidden="true" />
      </span>
    </a>
  );
}
