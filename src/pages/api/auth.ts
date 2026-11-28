import type { APIRoute } from 'astro';
import { env } from '../../lib/env';

export const prerender = false;

/** Step 1 of the editing-dashboard login: send the editor to GitHub to sign in. */
export const GET: APIRoute = ({ url, redirect }) => {
  const clientId = env('OAUTH_GITHUB_CLIENT_ID');
  if (!clientId) return new Response('OAUTH_GITHUB_CLIENT_ID is not set. See README → "Editing dashboard".', { status: 500 });
  const state = crypto.randomUUID();
  const params = new URLSearchParams({ client_id: clientId, redirect_uri: `${url.origin}/api/callback`, scope: 'repo,user', state });
  const res = redirect(`https://github.com/login/oauth/authorize?${params}`, 302);
  res.headers.append('Set-Cookie', `decap_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  return res;
};
