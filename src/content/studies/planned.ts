/** Studies announced but not yet run. A planned study page shows "Data pending" and no numbers, and is always noindex. */
export interface PlannedStudy { slug: string; title: string; area: string; trade: "solar" | "hvac" | "both"; plannedWindow: string; measures: string[]; method: string; limits: string[] }

export const PLANNED_STUDIES: PlannedStudy[] = [
  {
    slug: "sydney-installers-on-a-phone",
    title: "100 Sydney solar, battery and HVAC installers, checked on a phone",
    area: "Sydney",
    trade: "both",
    plannedWindow: "January 2027",
    measures: [
      "Share of installer home pages with no tap-to-call link",
      "Share with no enquiry form or online booking link on the home page",
      "Median Google review count",
      "How often AI assistant answers named any installer at all",
    ],
    method:
      "Up to 100 installer websites will be found with a Google Places API search for solar, battery and air conditioning installers across Sydney. Each home page will be loaded once as static HTML, with no logins and no forms submitted. Review counts come from the public Google Business Profile. AI answers come from a fixed set of homeowner questions asked once per engine. Results will be published as totals only: no business is named, and any figure based on fewer than 5 sites is not shown.",
    limits: [
      "Static HTML only: links that JavaScript adds after the page loads are not seen.",
      "Home page only.",
      "One load per site. Sites change after they are checked.",
      "AI answers vary between askings; one asking per question is a snapshot, not a ranking.",
    ],
  },
];
