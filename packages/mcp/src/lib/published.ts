import { gunzipSync } from 'node:zlib';
import { AVAILABLE_COMPONENTS } from '@ng-elemental/cli';
import { mcpPackageVersion } from './package-info';

/** What `npx @ng-elemental/cli` installs today: its version and the components in its registry. */
export interface PublishedCli {
  version: string;
  components: ReadonlySet<string>;
}

/** This server's catalog compared with the published CLI. */
export interface CatalogStatus {
  /** Version of this server, and of the catalog it answers from. */
  version: string;
  /** Version of the published CLI, when the registry could be reached. */
  publishedVersion?: string;
  /** Catalog entries the published CLI does not have yet. */
  unpublished: string[];
  /** True when this catalog is newer than the published CLI. */
  ahead: boolean;
}

export type PublishedCliLookup = () => Promise<PublishedCli | null>;

const REGISTRY = 'https://registry.npmjs.org';
const OK_TTL_MS = 60 * 60 * 1000;
const FAIL_TTL_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 5000;

/** Only the hosted server looks the published CLI up; the npm package answers for its own version. */
const noLookup: PublishedCliLookup = async () => null;
let lookup: PublishedCliLookup = noLookup;
let cached: { at: number; value: PublishedCli | null } | undefined;

/** Replaces how the published CLI is found (tests pass their own) and clears the cache. */
export function setPublishedCliLookup(
  next: PublishedCliLookup | undefined,
): void {
  lookup = next ?? noLookup;
  cached = undefined;
}

/**
 * Compares the catalog with the published CLI. The hosted server is deployed
 * from master, so it can list components that `npx @ng-elemental/cli add`
 * cannot install yet. When the registry cannot be reached, `publishedVersion`
 * is left out and nothing is marked.
 */
export async function catalogStatus(now = Date.now()): Promise<CatalogStatus> {
  const version = mcpPackageVersion();
  const ttl = cached?.value ? OK_TTL_MS : FAIL_TTL_MS;
  if (!cached || now - cached.at > ttl) {
    let value: PublishedCli | null = null;
    try {
      value = await lookup();
    } catch {
      value = null;
    }
    cached = { at: now, value };
  }
  const published = cached.value;
  if (!published) {
    // Not looked up (the npm package) or npm could not be reached.
    return { version, unpublished: [], ahead: false };
  }
  const unpublished = AVAILABLE_COMPONENTS.filter(
    (name) => !published.components.has(name),
  );
  return {
    version,
    publishedVersion: published.version,
    unpublished: [...unpublished],
    ahead:
      unpublished.length > 0 || compareVersions(version, published.version) > 0,
  };
}

/** One line for the end of every answer. */
export function formatCatalogStatus(
  status: CatalogStatus,
  names?: readonly string[],
): string {
  if (!status.publishedVersion) {
    return `Catalog ${status.version}.`;
  }
  if (!status.ahead) {
    return `Catalog ${status.version}, the same as the published CLI (${status.publishedVersion}).`;
  }
  const relevant = names
    ? status.unpublished.filter((name) => names.includes(name))
    : status.unpublished;
  const lines = [
    `Catalog ${status.version} with changes that are not published yet. The published CLI is ${status.publishedVersion}.`,
  ];
  if (relevant.length > 0) {
    lines.push(
      `Warning: ${listNames(relevant)} ${relevant.length === 1 ? 'is' : 'are'} not in the published CLI. \`npx @ng-elemental/cli add ${relevant[0]}\` fails until the next release; tell the user instead of copying files by hand.`,
    );
  }
  return lines.join('\n');
}

/** `-1`, `0` or `1`, comparing `major.minor.patch`; a pre-release sorts before its release. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => {
    const [core, pre] = v.split('-', 2);
    return {
      parts: core.split('.').map((n) => Number.parseInt(n, 10) || 0),
      pre,
    };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) {
    const d = (x.parts[i] ?? 0) - (y.parts[i] ?? 0);
    if (d !== 0) return Math.sign(d);
  }
  if (x.pre === y.pre) return 0;
  if (!x.pre) return 1;
  if (!y.pre) return -1;
  return x.pre < y.pre ? -1 : 1;
}

/** Reads the `latest` CLI from npm and lists the `registry/<name>/` folders in its tarball. */
export async function fetchPublishedCli(
  fetchImpl: typeof fetch = fetch,
): Promise<PublishedCli | null> {
  const meta = (await getJson(
    fetchImpl,
    `${REGISTRY}/@ng-elemental/cli/latest`,
  )) as {
    version?: string;
    dist?: { tarball?: string };
  } | null;
  if (!meta?.version || !meta.dist?.tarball) {
    return null;
  }
  const response = await fetchWithTimeout(fetchImpl, meta.dist.tarball);
  if (!response.ok) {
    return null;
  }
  const tar = gunzipSync(Buffer.from(await response.arrayBuffer()));
  return { version: meta.version, components: registryFolders(tar) };
}

/** Names of the folders under `package/registry/` in an npm tarball (ustar). */
export function registryFolders(tar: Buffer): Set<string> {
  const names = new Set<string>();
  let offset = 0;
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);
    const name = readString(header, 0, 100);
    if (!name) {
      break;
    }
    const prefix = readString(header, 345, 155);
    const path = prefix ? `${prefix}/${name}` : name;
    const size = Number.parseInt(readString(header, 124, 12).trim() || '0', 8);
    // Blocks sit one level deeper: registry/block/<name>/.
    const match = /^[^/]+\/registry\/(block\/[^/]+|[^/]+)\//.exec(path);
    if (match) {
      names.add(match[1]);
    }
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return names;
}

function readString(buffer: Buffer, start: number, length: number): string {
  const slice = buffer.subarray(start, start + length);
  const end = slice.indexOf(0);
  return slice.subarray(0, end === -1 ? slice.length : end).toString('utf8');
}

async function getJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const response = await fetchWithTimeout(fetchImpl, url, {
    accept: 'application/json',
  });
  return response.ok ? response.json() : null;
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  headers: Record<string, string> = {},
): Promise<Response> {
  return fetchImpl(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

function listNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  if (names.length <= 4)
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;
}
