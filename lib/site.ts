export const site = {
  name: "SafeBridge Transit LLC",
  shortName: "SafeBridge Transit",
  url: "https://safebridgetransit.com",
  email: "info@safebridgetransit.com",
  location: "Philadelphia, Pennsylvania, United States",
  locality: "Philadelphia",
  region: "Pennsylvania",
  regionCode: "PA",
  country: "United States",
  countryCode: "US",
  description:
    "SafeBridge Transit LLC in Philadelphia builds software for student transportation management and non-emergency medical transportation management.",
  updated: "November 28, 2026",
  updatedIso: "2026-11-28",
} as const;

export const primaryNav = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

export const supportNav = [
  { href: "/sms-consent", label: "SMS Notification Preferences" },
] as const;

export const policyNav = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms and Conditions" },
] as const;

export const footerNav = [
  { href: "/", label: "Home" },
  ...primaryNav,
] as const;
