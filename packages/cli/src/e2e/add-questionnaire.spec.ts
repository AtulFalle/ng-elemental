import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add questionnaire e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElQuestionnaire', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'questionnaire');

      const ts = await readFile(
        componentUiPath(tmp, 'questionnaire', 'questionnaire.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-questionnaire'");
      expect(ts).toContain('export class ElQuestionnaire');
      expect(ts).toContain('readonly value = model<ElQuestionnaireValue>');
      expect(ts).toContain("from '../dialog/dialog'");

      const html = await readFile(
        componentUiPath(tmp, 'questionnaire', 'questionnaire.html'),
        'utf8',
      );
      expect(html).toContain('<fieldset');
      expect(html).toContain('<legend');
      expect(html).toContain('aria-describedby');

      for (const [name, file] of [
        ['questionnaire', 'questionnaire.scss'],
        ['button', 'button.ts'],
        ['dialog', 'dialog.ts'],
        ['progress', 'progress.ts'],
        ['icon', 'icon.ts'],
      ] as const) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }
      expect(
        existsSync(
          componentUiPath(tmp, 'questionnaire', 'questionnaire.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
