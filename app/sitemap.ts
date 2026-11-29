import type { MetadataRoute } from "next";

const BASE = "https://www.rafiq-egypt.co";

const PAGES = [
  "",
  "/hosts",
  "/pets",
  "/register",
  "/new-pet",
  "/become-host",
  "/bookings",
  "/guarantees",
  "/about",
  "/faq",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.8,
  }));
}
