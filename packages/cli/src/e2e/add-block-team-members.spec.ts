import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/team-members e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the team-members block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/team-members');

      const ts = await readFile(componentUiPath(tmp, 'block/team-members', 'team-members.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-team-members-block'");
      expect(ts).toContain('export class ElTeamMembersBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../avatar/avatar'");

      for (const dep of ['alert', 'avatar', 'button', 'field', 'input', 'select']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/team-members', 'team-members.stories.ts'))).toBe(false);
    });
  });
});
