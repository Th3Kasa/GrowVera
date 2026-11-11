"use client";

import { useEffect } from "react";
import { recordFirstTouch, touchFromLocation } from "@/lib/attribution";

/** Records the first-touch attribution on a visitor's first page view. Renders nothing. */
export default function AttributionCapture() {
  useEffect(() => {
    try {
      recordFirstTouch(window.localStorage, touchFromLocation(window.location.search, document.referrer, window.location.pathname));
    } catch {
      /* storage blocked */
    }
  }, []);
  return null;
}
