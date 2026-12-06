import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const paths = [
  "",
  "/about",
  "/services",
  "/contact",
  "/privacy",
  "/terms",
  "/sms-consent",
  "/sms-evidence",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${site.updatedIso}T00:00:00.000Z`);
  return paths.map((path) => ({
    url: `${site.url}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
