import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Every page of the site is written to HTML at build time. Addresses that match no page are
 * rendered in the browser from `index.csr.html`, which `vercel.json` serves for them.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];
