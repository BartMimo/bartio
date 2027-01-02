import { MetadataRoute } from "next";
import { gidsen } from "@/data/gids";
import { werk } from "@/data/portfolio";

const BASIS = "https://www.bartio.nl", BIJGEWERKT = "2027-01-02";

export default function sitemap(): MetadataRoute.Sitemap {
  const paden = ["", "/diensten", ...gidsen.map((g) => g.pad), "/over", "/portfolio", "/bouwen", ...werk.map((w) => `/portfolio/${w.slug}`)];
  return paden.map((pad) => ({ url: BASIS + pad, lastModified: BIJGEWERKT }));
}
