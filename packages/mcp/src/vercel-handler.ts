import { createMcpHandler } from '@modelcontextprotocol/server';
import { fetchPublishedCli, setPublishedCliLookup } from './lib/published';
import { createNgElementalServer } from './lib/server';

// Deployed from master, so the catalog can be ahead of the published CLI.
setPublishedCliLookup(() => fetchPublishedCli());

/**
 * ESM HTTP handler bundled to api/mcp.mjs for Vercel.
 * Node always treats .mjs as ESM, which avoids the CJS `import` crash.
 */
const mcp = createMcpHandler(
  () => createNgElementalServer(),
  { legacy: 'stateless' },
);

export default {
  fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return mcp.fetch(request);
  },
};
