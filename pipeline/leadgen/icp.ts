/**
 * Ideal customer profile for the installer lead system. The rules are written
 * up in ops/icp.md; keep the two in step.
 *
 * The owner edits `excludedBrands` below. Add a national brand or franchise
 * network there and it is skipped before any scoring. Remove an entry only
 * when the owner decides it no longer applies.
 */

export const ICP = {
  trades: {
    solar: {
      query: "solar installer",
      // Trade words a site must show (case-insensitive). Used by the own-site check.
      words: ["solar", "battery", "solar panel", "solar battery", "inverter", "PV"],
    },
    hvac: {
      query: "ducted air conditioning installer",
      words: ["air conditioning", "air-conditioning", "aircon", "ducted", "HVAC", "reverse cycle", "climate control"],
    },
  },
  corridors: {
    penrith: {
      label: "Penrith",
      searchArea: "Penrith NSW",
      suburbs: ["Penrith", "Kingswood", "Cranebrook", "St Marys", "Emu Plains"],
    },
    blacktown: {
      label: "Blacktown",
      searchArea: "Blacktown NSW",
      suburbs: ["Blacktown", "Marsden Park", "Rouse Hill", "Schofields", "Doonside"],
    },
    campbelltown: {
      label: "Campbelltown",
      searchArea: "Campbelltown NSW",
      suburbs: ["Campbelltown", "Ingleburn", "Leumeah", "Minto", "Macquarie Fields"],
    },
    hills: {
      label: "The Hills",
      searchArea: "Castle Hill NSW",
      suburbs: ["Castle Hill", "Baulkham Hills", "Kellyville", "Bella Vista", "Norwest"],
    },
    // Added by the owner, 10 Dec 2026, with surrounding suburbs.
    liverpool: {
      label: "Liverpool",
      searchArea: "Liverpool NSW",
      suburbs: ["Liverpool", "Casula", "Prestons", "Moorebank", "Hoxton Park"],
    },
    fairfield: {
      label: "Cabramatta and Fairfield",
      searchArea: "Fairfield NSW",
      suburbs: ["Fairfield", "Cabramatta", "Canley Vale", "Bonnyrigg", "Smithfield"],
    },
    centralcoast: {
      label: "Gosford and the Central Coast",
      searchArea: "Gosford NSW",
      suburbs: ["Gosford", "Erina", "Terrigal", "Wyong", "Tuggerah"],
    },
    illawarra: {
      label: "Wollongong and the Illawarra",
      searchArea: "Wollongong NSW",
      suburbs: ["Wollongong", "Shellharbour", "Corrimal", "Dapto", "Thirroul"],
    },
  },
  reviews: {
    /** Fewer than this many reviews disqualifies. Scoring only: never stored or quoted (Google Maps Platform Terms 3.2.3). */
    min: 10,
    /** Reviews in this range fit the profile. Scoring only. */
    fitMin: 15,
    fitMax: 120,
  },
  /**
   * National brands and franchise networks. Editable by the owner.
   * Matched as whole words, case-insensitive.
   */
  excludedBrands: [
    "Origin Energy",
    "AGL",
    "EnergyAustralia",
    "Harvey Norman",
    "Bunnings",
    "Jim's",
    "Tesla",
    "Solar Choice",
  ],
} as const;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True if `name` contains an excluded brand as a whole word (case-insensitive). */
export function isExcludedBrand(name: string): boolean {
  return ICP.excludedBrands.some((brand) => new RegExp(`(?<![a-z0-9])${escapeRe(brand)}(?![a-z0-9])`, "i").test(name));
}
