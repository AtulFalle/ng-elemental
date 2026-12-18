import { existsSync } from 'node:fs';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add user-profile', () => {
  it('copies the profile and its avatar dependencies without stories', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'user-profile');
      for (const name of ['user-profile', 'avatar', 'icon']) {
        expect(existsSync(componentUiPath(tmp, name, name + '.ts'))).toBe(true);
      }
      for (const ext of ['html', 'scss']) {
        expect(existsSync(componentUiPath(tmp, 'user-profile', 'user-profile.' + ext))).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'user-profile', 'user-profile.stories.ts'))).toBe(false);
    });
  });
});
