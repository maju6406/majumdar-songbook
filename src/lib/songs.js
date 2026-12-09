import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import slugify from "./slugify.js";
import categories from "../../songs/categories.json";

export const DEFAULT_CATEGORY = "Classics";

const dir = join(process.cwd(), "songs");
const files = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith(".txt"))
    .map((f) => [f, readFileSync(join(dir, f), "utf8")])
);

const categoryOf = {};
for (const [category, names] of Object.entries(categories)) {
  for (const name of names) categoryOf[name] = category;
}

function parse(path, content) {
  const file = path.replace(/\.txt$/, "");
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const [name = "", melody = "", lyricsBy = "", ...rest] = lines;
  while (rest.length && rest[0].trim() === "") rest.shift();
  while (rest.length && rest[rest.length - 1].trim() === "") rest.pop();
  const title = name.trim();
  return {
    file,
    title,
    slug: slugify(title),
    melody: melody.trim(),
    lyricsBy: lyricsBy.trim(),
    lyrics: rest.join("\n"),
    category: categoryOf[file] ?? DEFAULT_CATEGORY,
  };
}

export const songs = Object.entries(files)
  .map(([path, content]) => parse(path, content))
  .sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));

export const categoryNames = [
  ...new Set([...Object.keys(categories), ...songs.map((s) => s.category)]),
];
