import type { APIRoute } from 'astro';
import { env } from '../../lib/env';

export const prerender = false;

const LABELS: Record<string, string> = {
  commission: 'New study request',
  'data-request': 'New data request',
  partner: 'New partnership enquiry',
  general: 'New enquiry',
  newsletter: 'New newsletter sign-up',
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Receives every form on the site and emails it to the team via Resend (resend.com).
 * Needs RESEND_API_KEY and CONTACT_TO; optional CONTACT_FROM (a sender on a domain verified in Resend).
 * Without them, submissions are logged in Vercel's function logs instead.
 */
export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  if (String(form.get('company_website') ?? '').trim()) return redirect('/contact/thank-you/', 303); // bot trap

  const type = String(form.get('formType') ?? 'general');
  const email = String(form.get('email') ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response('Please go back and enter a valid email address.', { status: 400 });

  const fields = [...form.entries()]
    .filter(([k, v]) => !['formType', 'company_website', 'consent'].includes(k) && typeof v === 'string' && v.trim())
    .map(([k, v]) => [k, String(v).slice(0, 5000)] as const);
  const subject = `${LABELS[type] ?? 'New enquiry'} — ${email}`;
  const html = `<h2>${esc(LABELS[type] ?? 'New enquiry')}</h2><table>${fields.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;vertical-align:top"><b>${esc(k)}</b></td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`;

  const key = env('RESEND_API_KEY');
  const to = env('CONTACT_TO');
  if (key && to) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env('CONTACT_FROM') ?? 'Afri Prime Poll website <onboarding@resend.dev>', to: to.split(',').map((s) => s.trim()), reply_to: email, subject, html }),
    });
    if (!res.ok) {
      console.error('Resend error', res.status, await res.text());
      return new Response('Sorry, your message could not be sent. Please email us directly.', { status: 502 });
    }
  } else {
    console.log('[form submission — email not configured]', subject, Object.fromEntries(fields));
  }
  return redirect(type === 'newsletter' ? '/contact/thank-you/?newsletter=1' : '/contact/thank-you/', 303);
};
