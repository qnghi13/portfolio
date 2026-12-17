import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
    // ids are '<lang>/<slug>'; front-matter 'slug' would otherwise collide across languages
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.enum(['da-agent', 'vietnorm', 'medical-rag', 'legal-rag', 'fall-detection']),
      lang: z.enum(['en', 'vi']),
      order: z.number(),
      featured: z.boolean().default(false),
      // older work, not on the current CV: listed under 'Other projects'
      other: z.boolean().default(false),
      status: z.enum(['done', 'in-progress']),
      summary: z.string(),
      metrics: z.array(z.object({ label: z.string(), value: z.string() })),
      tech: z.array(z.string()),
      github: z.url().optional(),
      demo: z.url().optional(),
      // shown as a tag, e.g. 'Team of 4'
      team: z.string().optional(),
      images: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      video: z.boolean().default(false),
      chart: z
        .array(
          z.object({
            model: z.string(),
            params: z.string(),
            latencyMs: z.number(),
            map50: z.number(),
            fallRecall: z.number(),
          }),
        )
        .optional(),
    }),
});

export const collections = { projects };
