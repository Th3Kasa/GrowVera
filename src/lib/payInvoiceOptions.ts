/** Choices on the instalment form. Kept apart from payInvoice.ts so the browser doesn't load server code. */
export const MONTH_OPTIONS = ["2 months", "3 months", "4 months", "5 months", "6 months", "Not sure yet"] as const;
export const UPFRONT_OPTIONS = ["No, pay in equal instalments", "Yes, I'd like to pay some up front"] as const;
