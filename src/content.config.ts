import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/*
 * The content model. Every page on the site is built from these collections.
 * To publish something new, add a Markdown file to the matching folder under
 * src/content/ (or use the editing dashboard at /admin, which does the same).
 *
 * `sample: true` marks placeholder entries. They show a "Sample" badge on the
 * site — delete them once real content is in.
 */

const researchAreaId = reference('researchAreas');

/** The five practice areas. Each gets its own page under /research/. */
const researchAreas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research-areas' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(99),
    summary: z.string(),
    icon: z.enum(['chart', 'radio', 'clipboard', 'nodes', 'bolt']).default('chart'),
    accent: z.enum(['ochre', 'growth', 'pulse']).default('ochre'),
    image: z.string(),
    imageAlt: z.string().default(''),
    methods: z.array(z.string()).default([]),
    deliverables: z.array(z.string()).default([]),
  }),
});

/** Short articles and findings. Listed at /insights/. */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string(),
    summary: z.string(),
    image: z.string().optional(),
    imageAlt: z.string().default(''),
    researchArea: researchAreaId,
    countries: z.array(z.string()).default([]),
    topics: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    dataset: reference('datasets').optional(),
    /** The methodology box shown beside the article. */
    sampleSize: z.string().optional(),
    fieldwork: z.string().optional(),
    marginOfError: z.string().optional(),
    mode: z.string().optional(),
    sample: z.boolean().default(false),
  }),
});

/** Long-form publications with a PDF. Listed at /reports/. */
const reports = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reports' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    cover: z.string().optional(),
    coverAlt: z.string().default(''),
    pdf: z.string(),
    pages: z.number().optional(),
    researchArea: researchAreaId,
    countries: z.array(z.string()).default([]),
    topics: z.array(z.string()).default([]),
    keyFindings: z.array(z.string()).default([]),
    dataset: reference('datasets').optional(),
    sample: z.boolean().default(false),
  }),
});

/** Datasets people can request. Listed at /data/. */
const datasets = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/datasets' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    summary: z.string(),
    researchArea: researchAreaId,
    countries: z.array(z.string()).default([]),
    sampleSize: z.string(),
    fieldwork: z.string(),
    mode: z.string(),
    formats: z.array(z.string()).default(['CSV']),
    access: z.enum(['On request', 'Open']).default('On request'),
    sample: z.boolean().default(false),
  }),
});

/** Methodology notes. Listed at /methodology/. */
const methodology = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/methodology' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(99),
    summary: z.string(),
  }),
});

/** People shown on /about/team/. */
const team = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/team' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    order: z.number().default(99),
    photo: z.string().optional(),
    sample: z.boolean().default(false),
  }),
});

export const collections = { researchAreas, insights, reports, datasets, methodology, team };
