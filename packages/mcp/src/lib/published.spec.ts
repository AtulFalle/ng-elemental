import { gzipSync } from 'node:zlib';
import { AVAILABLE_COMPONENTS } from '@ng-elemental/cli';
import { mcpPackageVersion } from './package-info';
import {
  catalogStatus,
  compareVersions,
  fetchPublishedCli,
  formatCatalogStatus,
  registryFolders,
  setPublishedCliLookup,
} from './published';

/** A minimal ustar archive with one entry per path. */
function tarOf(files: Record<string, string>): Buffer {
  const blocks: Buffer[] = [];
  for (const [path, content] of Object.entries(files)) {
    const header = Buffer.alloc(512);
    header.write(path, 0, 100, 'utf8');
    header.write('0000644\0', 100);
    header.write(
      `${Buffer.byteLength(content).toString(8).padStart(11, '0')}\0`,
      124,
    );
    header.write('ustar\0', 257);
    blocks.push(header);
    const body = Buffer.alloc(
      Math.ceil(Buffer.byteLength(content) / 512) * 512,
    );
    body.write(content);
    blocks.push(body);
  }
  blocks.push(Buffer.alloc(1024));
  return Buffer.concat(blocks);
}

const allButLast = AVAILABLE_COMPONENTS.slice(0, -1);
const last = AVAILABLE_COMPONENTS[AVAILABLE_COMPONENTS.length - 1];

afterEach(() => setPublishedCliLookup(undefined));

describe('registryFolders', () => {
  it('lists the folders under package/registry, files of 0 bytes and more than 512 included', () => {
    const tar = tarOf({
      'package/package.json': '{}',
      'package/registry/button/button.ts': 'x'.repeat(1300),
      'package/registry/button/button.scss': '',
      'package/registry/chip/chip.ts': 'export {}',
      'package/README.md': '# cli',
    });
    expect([...registryFolders(tar)].sort()).toEqual(['button', 'chip']);
  });

  it('names a block by its folder under registry/block', () => {
    const tar = tarOf({
      'package/registry/block/not-found/not-found.ts': 'export {}',
      'package/registry/button/button.ts': 'export {}',
    });
    expect([...registryFolders(tar)].sort()).toEqual(['block/not-found', 'button']);
  });
});

describe('fetchPublishedCli', () => {
  it('reads the latest version and the components in its tarball', async () => {
    const tgz = gzipSync(
      tarOf({
        'package/registry/button/button.ts': '',
        'package/registry/theme/tokens.scss': '',
      }),
    );
    const urls: string[] = [];
    const fake = (async (url: string) => {
      urls.push(url);
      if (url.endsWith('/latest')) {
        return new Response(
          JSON.stringify({
            version: '1.4.0',
            dist: { tarball: 'https://registry.example/cli-1.4.0.tgz' },
          }),
        );
      }
      return new Response(tgz);
    }) as typeof fetch;

    const published = await fetchPublishedCli(fake);
    expect(published?.version).toBe('1.4.0');
    expect([...(published?.components ?? [])].sort()).toEqual([
      'button',
      'theme',
    ]);
    expect(urls).toEqual([
      'https://registry.npmjs.org/@ng-elemental/cli/latest',
      'https://registry.example/cli-1.4.0.tgz',
    ]);
  });

  it('gives null when npm answers with an error', async () => {
    const fake = (async () =>
      new Response('not found', { status: 404 })) as unknown as typeof fetch;
    expect(await fetchPublishedCli(fake)).toBeNull();
  });
});

describe('catalogStatus', () => {
  it('does not look anything up by default (the npm package answers for its own version)', async () => {
    const status = await catalogStatus();
    expect(status).toEqual({
      version: mcpPackageVersion(),
      unpublished: [],
      ahead: false,
    });
    expect(formatCatalogStatus(status)).toBe(`Catalog ${mcpPackageVersion()}.`);
  });

  it('marks components the published CLI does not have', async () => {
    setPublishedCliLookup(async () => ({
      version: mcpPackageVersion(),
      components: new Set(allButLast),
    }));
    const status = await catalogStatus();
    expect(status.unpublished).toEqual([last]);
    expect(status.ahead).toBe(true);

    const text = formatCatalogStatus(status, [last, 'button']);
    expect(text).toContain('with changes that are not published yet');
    expect(text).toContain(`Warning: ${last} is not in the published CLI.`);
    expect(text).toContain(
      `npx @ng-elemental/cli add ${last}\` fails until the next release`,
    );
    expect(formatCatalogStatus(status, ['button'])).not.toContain('Warning');
  });

  it('is ahead when this version is newer, even with the same components', async () => {
    setPublishedCliLookup(async () => ({
      version: '0.9.0',
      components: new Set(AVAILABLE_COMPONENTS),
    }));
    const status = await catalogStatus();
    expect(status).toMatchObject({
      publishedVersion: '0.9.0',
      unpublished: [],
      ahead: true,
    });
  });

  it('says the catalog matches when nothing is ahead', async () => {
    setPublishedCliLookup(async () => ({
      version: mcpPackageVersion(),
      components: new Set(AVAILABLE_COMPONENTS),
    }));
    expect(formatCatalogStatus(await catalogStatus())).toBe(
      `Catalog ${mcpPackageVersion()}, the same as the published CLI (${mcpPackageVersion()}).`,
    );
  });

  it('caches the lookup for an hour, and a failure for five minutes', async () => {
    let calls = 0;
    setPublishedCliLookup(async () => {
      calls++;
      if (calls === 1) throw new Error('offline');
      return {
        version: mcpPackageVersion(),
        components: new Set(AVAILABLE_COMPONENTS),
      };
    });
    const t0 = 1_000_000;
    expect((await catalogStatus(t0)).publishedVersion).toBeUndefined();
    await catalogStatus(t0 + 60_000);
    expect(calls).toBe(1);
    expect((await catalogStatus(t0 + 6 * 60_000)).publishedVersion).toBe(
      mcpPackageVersion(),
    );
    await catalogStatus(t0 + 50 * 60_000);
    expect(calls).toBe(2);
  });
});

describe('compareVersions', () => {
  it('orders major, minor, patch and pre-releases', () => {
    expect(compareVersions('1.4.0', '1.4.0')).toBe(0);
    expect(compareVersions('1.5.0', '1.4.9')).toBe(1);
    expect(compareVersions('1.4.0', '1.10.0')).toBe(-1);
    expect(compareVersions('2.0.0-rc.1', '2.0.0')).toBe(-1);
    expect(compareVersions('2.0.0', '2.0.0-rc.1')).toBe(1);
  });
});
