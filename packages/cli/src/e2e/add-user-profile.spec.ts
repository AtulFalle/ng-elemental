import { existsSync } from 'node:fs';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add user-profile', () => {
  it('copies the profile and its avatar dependencies without stories', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'user-profile');
      for (const name of ['user-profile', 'avatar', 'icon', 'initials']) {
        expect(existsSync(componentUiPath(tmp, name, name + '.ts'))).toBe(true);
      }
      for (const ext of ['html', 'scss']) {
        expect(
          existsSync(
            componentUiPath(tmp, 'user-profile', 'user-profile.' + ext),
          ),
        ).toBe(true);
      }
      expect(
        existsSync(
          componentUiPath(tmp, 'user-profile', 'user-profile.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});

it('lists and installs the initials pipe independently', async () => {
  await withCliConsumer(async ({ tmp, runCli }) => {
    expect(runCli('list', '--kind', 'pipe')).toContain('initials');
    runCli('add', 'initials');
    expect(existsSync(componentUiPath(tmp, 'initials', 'initials.ts'))).toBe(true);
    expect(existsSync(componentUiPath(tmp, 'user-profile', 'user-profile.ts'))).toBe(false);
  });
});
