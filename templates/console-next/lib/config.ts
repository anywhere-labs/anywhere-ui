/**
 * Business Swap #1: Application identity and feature flags.
 *
 * Update these values (or wire them to environment variables) to rebrand the
 * console — then customize `components/brand-wordmark.tsx` with your product's
 * own bespoke wordmark.
 */
export const APP_CONFIG = {
  /** Displayed in the sidebar wordmark slot, sign-in header, and browser tab title. */
  brandName: "Anywhere Studio",
  /** Meta description for the application. */
  description: "Anywhere UI console, workbench, and component gallery starter.",
  /** Fallback locale before client browser detection runs. */
  defaultLocale: "en" as "en" | "zh-CN",
  /** Show the Admin console switcher destination for users with role === "admin". */
  enableAdminConsole: true,
} as const
