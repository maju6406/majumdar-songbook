import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const CATEGORIES = ["Carols", "Traditional", "Classics", "Pop", "Novelty", "Hanukkah"];

const youtube = z
  .string()
  .regex(/^https:\/\/(www\.youtube\.com|youtu\.be|music\.youtube\.com)\//, "must be a YouTube URL")
  .or(z.literal(""));

const songs = defineCollection({
  loader: glob({ pattern: "*.md", base: "./songs" }),
  schema: z.object({
    title: z.string().min(1),
    category: z.enum(CATEGORIES).default("Classics"),
    video: youtube.default(""),
    sheetMusic: z.url({ protocol: /^https$/ }).optional(),
    melody: z.string().optional(),
    lyricsBy: z.string().optional(),
    aliases: z.array(z.string()).default([]),
  }),
});

export const collections = { songs };
