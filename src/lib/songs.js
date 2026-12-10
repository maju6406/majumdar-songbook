import { getCollection } from "astro:content";
import { CATEGORIES } from "../content.config.js";
import slugify from "./slugify.js";

export { CATEGORIES };

export const CATEGORY_EMOJI = {
  Carols: "⭐",
  Traditional: "🔔",
  Classics: "🎄",
  Pop: "❄️",
  Novelty: "🎁",
  Hanukkah: "🕎",
};

export async function getSongs() {
  const entries = await getCollection("songs");
  return entries
    .map(({ data, body = "" }) => ({ ...data, slug: slugify(data.title), lyrics: body.trim() }))
    .sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
}
