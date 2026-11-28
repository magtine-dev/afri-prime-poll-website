// Runs automatically before `npm run dev` and `npm run build`.
// 1. Copies the stock photos from /afri-prime-poll-stock into public/images/stock.
// 2. Creates placeholder PDFs for the sample reports if they are missing.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const stockSrc = 'afri-prime-poll-stock';
const stockDest = join('public', 'images', 'stock');
mkdirSync(stockDest, { recursive: true });
if (existsSync(stockSrc)) {
  for (const f of readdirSync(stockSrc).filter((n) => /\.(jpe?g|png|webp)$/i.test(n))) copyFileSync(join(stockSrc, f), join(stockDest, f));
}

function simplePdf(title) {
  const text = (s) => s.replace(/[()\\]/g, '\\$&');
  const stream = `0.05 0.055 0.086 rg 0 0 595 842 re f\n0.784 0.588 0.18 rg BT /F2 28 Tf 56 640 Td (${text(title)}) Tj ET\n0.98 0.976 0.965 rg BT /F1 14 Tf 56 605 Td (Afri Prime Poll) Tj ET\nBT /F1 11 Tf 56 120 Td (SAMPLE PLACEHOLDER - replace with the real report PDF.) Tj ET`;
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let out = '%PDF-1.4\n';
  const offsets = objs.map((o, i) => { const at = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return out;
}
mkdirSync(join('public', 'reports'), { recursive: true });
for (const [file, title] of [['sample-state-of-the-pulse-2025.pdf', 'State of the Pulse 2025'], ['sample-media-landscape-2025.pdf', 'The West Africa Media Landscape 2025']]) {
  const p = join('public', 'reports', file);
  if (!existsSync(p)) writeFileSync(p, simplePdf(title), 'latin1');
}
