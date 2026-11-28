import type { APIRoute } from 'astro';
import { env } from '../../lib/env';

export const prerender = false;

/*
 * Configuration for the editing dashboard at /admin (Decap CMS).
 * Served on demand so the login works on whatever domain the site runs on.
 * Each "collection" below matches a folder in src/content/ and the schema in src/content.config.ts —
 * if you add a field to one, add it to the other.
 */
const REPO = env('CMS_REPO') ?? 'magtine-dev/afri-prime-poll-website';
const BRANCH = env('CMS_BRANCH') ?? 'main';

const area = `{ label: "Research area", name: "researchArea", widget: relation, collection: "researchAreas", search_fields: ["title"], value_field: "{{slug}}", display_fields: ["title"] }`;
const dataset = `{ label: "Source dataset", name: "dataset", widget: relation, collection: "datasets", search_fields: ["title"], value_field: "{{slug}}", display_fields: ["title"], required: false }`;
const q = (s: string) => `'${s.replace(/'/g, "''")}'`; // YAML single-quoted string
const list = (label: string, name: string, hint = '') => `{ label: ${q(label)}, name: "${name}", widget: list, required: false, default: []${hint ? `, hint: ${q(hint)}` : ''} }`;
const sampleFlag = `{ label: ${q("Sample content (shows a 'Sample' badge — untick for real content)")}, name: "sample", widget: boolean, default: false, required: false }`;
const date = `{ label: "Date", name: "date", widget: datetime, format: "YYYY-MM-DD", date_format: "D MMM YYYY", time_format: false }`;

const config = (origin: string) => `
backend:
  name: github
  repo: ${REPO}
  branch: ${BRANCH}
  base_url: ${origin}
  auth_endpoint: api/auth
# Drafts are saved for review before they go live (Workflow tab).
publish_mode: editorial_workflow
site_url: ${origin}
display_url: ${origin}
logo_url: ${origin}/favicon.svg
media_folder: public/images/uploads
public_folder: /images/uploads

collections:
  - name: insights
    label: Insights (articles)
    label_singular: Insight
    description: Short articles and findings. Listed at /insights/.
    folder: src/content/insights
    create: true
    slug: "{{slug}}"
    preview_path: insights/{{slug}}
    sortable_fields: [date, title]
    summary: "{{title}} — {{date | date('D MMM YYYY')}}"
    fields:
      - { label: "Title", name: "title", widget: string }
      - ${date}
      - { label: "Author", name: "author", widget: string, default: "Afri Prime Poll Research Team" }
      - { label: "Summary (1–2 sentences, shown on cards)", name: "summary", widget: text }
      - { label: "Main image", name: "image", widget: image, required: false }
      - { label: "Image description (for screen readers)", name: "imageAlt", widget: string, required: false }
      - ${area}
      - ${list('Countries', 'countries', 'e.g. Nigeria')}
      - ${list('Topics', 'topics', 'e.g. Employment')}
      - { label: "Feature at the top of the Insights page", name: "featured", widget: boolean, default: false, required: false }
      - ${dataset}
      - { label: "Sample size", name: "sampleSize", widget: string, required: false, hint: "e.g. n = 1,500 adults" }
      - { label: "Fieldwork dates", name: "fieldwork", widget: string, required: false }
      - { label: "Margin of error", name: "marginOfError", widget: string, required: false, hint: "e.g. ±2.5 points at 95% confidence" }
      - { label: "Mode", name: "mode", widget: string, required: false, hint: "e.g. Face-to-face (CAPI)" }
      - ${sampleFlag}
      - { label: "Article", name: "body", widget: markdown }

  - name: reports
    label: Reports (PDF publications)
    label_singular: Report
    description: Long-form publications with a PDF download. Listed at /reports/.
    folder: src/content/reports
    create: true
    slug: "{{slug}}"
    preview_path: reports/{{slug}}
    sortable_fields: [date, title]
    fields:
      - { label: "Title", name: "title", widget: string }
      - ${date}
      - { label: "Summary", name: "summary", widget: text }
      - { label: "PDF file", name: "pdf", widget: file, media_folder: "/public/reports", public_folder: "/reports" }
      - { label: "Number of pages", name: "pages", widget: number, value_type: int, required: false }
      - { label: "Cover image", name: "cover", widget: image, required: false }
      - { label: "Cover description", name: "coverAlt", widget: string, required: false }
      - ${area}
      - ${list('Countries', 'countries')}
      - ${list('Topics', 'topics')}
      - ${list('Key findings', 'keyFindings', 'One finding per item')}
      - ${dataset}
      - ${sampleFlag}
      - { label: "Description", name: "body", widget: markdown }

  - name: datasets
    label: Datasets
    label_singular: Dataset
    description: Datasets people can request. Listed at /data/.
    folder: src/content/datasets
    create: true
    slug: "{{slug}}"
    preview_path: data/{{slug}}
    fields:
      - { label: "Title", name: "title", widget: string }
      - { label: "Year", name: "year", widget: number, value_type: int }
      - { label: "Summary", name: "summary", widget: text }
      - ${area}
      - ${list('Countries', 'countries')}
      - { label: "Sample size", name: "sampleSize", widget: string }
      - { label: "Fieldwork dates", name: "fieldwork", widget: string }
      - { label: "Mode", name: "mode", widget: string }
      - { label: "Formats", name: "formats", widget: select, multiple: true, options: ["CSV", "SPSS", "Stata", "Excel", "R"], default: ["CSV"] }
      - { label: "Access", name: "access", widget: select, options: ["On request", "Open"], default: "On request" }
      - ${sampleFlag}
      - { label: "Description", name: "body", widget: markdown }

  - name: methodology
    label: Methodology notes
    label_singular: Methodology note
    folder: src/content/methodology
    create: true
    slug: "{{slug}}"
    preview_path: methodology/{{slug}}
    fields:
      - { label: "Title", name: "title", widget: string }
      - { label: "Order (1 = first)", name: "order", widget: number, value_type: int, default: 99 }
      - { label: "Summary", name: "summary", widget: text }
      - { label: "Body", name: "body", widget: markdown }

  - name: researchAreas
    label: Research areas
    label_singular: Research area
    folder: src/content/research-areas
    create: true
    slug: "{{slug}}"
    preview_path: research/{{slug}}
    fields:
      - { label: "Title", name: "title", widget: string }
      - { label: "Order", name: "order", widget: number, value_type: int, default: 99 }
      - { label: "Summary", name: "summary", widget: text }
      - { label: "Icon", name: "icon", widget: select, options: ["chart", "radio", "clipboard", "nodes", "bolt"], default: "chart" }
      - { label: "Accent colour", name: "accent", widget: select, options: ["ochre", "growth", "pulse"], default: "ochre" }
      - { label: "Image", name: "image", widget: image }
      - { label: "Image description", name: "imageAlt", widget: string, required: false }
      - ${list('Methods ("How we do it")', 'methods')}
      - ${list('Deliverables ("What you get")', 'deliverables')}
      - { label: "Body", name: "body", widget: markdown }

  - name: team
    label: Team
    label_singular: Team member
    folder: src/content/team
    create: true
    slug: "{{name}}"
    identifier_field: name
    fields:
      - { label: "Name", name: "name", widget: string }
      - { label: "Role", name: "role", widget: string }
      - { label: "Order", name: "order", widget: number, value_type: int, default: 99 }
      - { label: "Photo", name: "photo", widget: image, required: false }
      - ${sampleFlag}
      - { label: "Short bio", name: "body", widget: markdown }

  - name: settings
    label: Site settings
    files:
      - name: site
        label: Contact details & headline numbers
        file: src/data/site.json
        fields:
          - { label: "Email", name: "email", widget: string }
          - { label: "Phone", name: "phone", widget: string }
          - { label: "Address", name: "address", widget: string }
          - { label: "Office hours", name: "hours", widget: string }
          - label: "Headline numbers"
            name: stats
            widget: list
            fields:
              - { label: "Number", name: "n", widget: string }
              - { label: "Label", name: "label", widget: string }
              - { label: "Icon", name: "icon", widget: select, options: ["globe", "voice", "doc", "people", "chart", "database"] }
`;

export const GET: APIRoute = ({ url }) =>
  new Response(config(url.origin), { headers: { 'Content-Type': 'text/yaml; charset=utf-8', 'Cache-Control': 'no-store' } });
