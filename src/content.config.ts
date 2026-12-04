import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    id: z.string(),
    moduleId: z.string(),
    order: z.number(),
    title: z.string(),
    subtitle: z.string(),
    duration: z.string(),
    summary: z.string(),
    behringerFocus: z.string().optional(),
    simulatorIds: z.array(z.string()).default([]),
    learningGoals: z.array(z.string()).default([]),
  }),
});

export const collections = { lessons };
