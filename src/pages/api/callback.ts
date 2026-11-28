import type { APIRoute } from 'astro';
import { env } from '../../lib/env';

export const prerender = false;

/** Step 2: GitHub sends the editor back here; we swap the code for a token and hand it to the dashboard window. */
export const GET: APIRoute = async ({ url, request }) => {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = /decap_oauth_state=([^;]+)/.exec(request.headers.get('cookie') ?? '')?.[1];
  let status: 'success' | 'error' = 'error';
  let content: Record<string, string> = { error: 'Login failed' };

  if (code && state && state === cookieState) {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: env('OAUTH_GITHUB_CLIENT_ID'), client_secret: env('OAUTH_GITHUB_CLIENT_SECRET'), code, redirect_uri: `${url.origin}/api/callback` }),
    });
    const data = (await res.json()) as { access_token?: string; error_description?: string };
    if (data.access_token) { status = 'success'; content = { token: data.access_token, provider: 'github' }; }
    else content = { error: data.error_description ?? 'No token returned' };
  }

  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const origin = JSON.stringify(url.origin);
  const html = `<!doctype html><html><body><p>Signing you in…</p><script>
  (function () {
    function receive(e) {
      if (e.origin !== ${origin}) return;
      window.opener.postMessage(${message}, e.origin);
      window.removeEventListener('message', receive, false);
    }
    window.addEventListener('message', receive, false);
    window.opener.postMessage('authorizing:github', ${origin});
  })();
  </script></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'decap_oauth_state=; Path=/api; Max-Age=0' } });
};
