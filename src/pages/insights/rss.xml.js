import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const items = (await getCollection('insights')).sort((a, b) => b.data.date - a.data.date);
  return rss({
    title: 'Afri Prime Poll — Insights',
    description: 'Short articles and findings from Afri Prime Poll research across Africa.',
    site: context.site,
    items: items.map((i) => ({ title: i.data.title, pubDate: i.data.date, description: i.data.summary, link: `/insights/${i.id}/` })),
  });
}
