import { defineConfig } from "astro/config";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const base = "/majumdar-songbook";

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
  );
  return files.flat();
}

// Injects the list of built files into dist/sw.js so the whole songbook works offline.
const precache = {
  name: "precache",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const files = (await walk(root))
        .map((f) => relative(root, f).split("\\").join("/"))
        .filter((f) => f !== "sw.js" && !f.endsWith(".map"))
        .map((f) => `${base}/${f.replace(/(^|\/)index\.html$/, "$1")}`);
      const swPath = join(root, "sw.js");
      const sw = await readFile(swPath, "utf8");
      const version = Date.now().toString(36);
      await writeFile(
        swPath,
        sw.replace("self.__PRECACHE__", JSON.stringify(files)).replace("__VERSION__", version)
      );
    },
  },
};

export default defineConfig({
  site: "https://maju6406.github.io",
  base,
  trailingSlash: "always",
  build: { inlineStylesheets: "always" },
  integrations: [precache],
});
