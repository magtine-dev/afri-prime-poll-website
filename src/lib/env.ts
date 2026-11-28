/** Read a server-side environment variable (set them in Vercel → Project → Settings → Environment Variables). */
export function env(name: string): string | undefined {
  return (typeof process !== 'undefined' ? process.env?.[name] : undefined) ?? (import.meta.env as Record<string, string | undefined>)[name];
}
