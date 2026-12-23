import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add chat e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElChatList and ElChatMessage', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'chat');

      const listTs = await readFile(
        componentUiPath(tmp, 'chat', 'chat-list.ts'),
        'utf8',
      );
      expect(listTs).toContain("selector: 'el-chat-list'");
      expect(listTs).toContain('export class ElChatList');
      expect(listTs).toContain("from '../skeleton/skeleton'");

      const listHtml = await readFile(
        componentUiPath(tmp, 'chat', 'chat-list.html'),
        'utf8',
      );
      expect(listHtml).toContain('role="log"');
      expect(listHtml).toContain('aria-live="polite"');

      const messageTs = await readFile(
        componentUiPath(tmp, 'chat', 'chat-message.ts'),
        'utf8',
      );
      expect(messageTs).toContain("selector: 'el-chat-message'");
      expect(messageTs).toContain('export class ElChatMessage');
      expect(messageTs).toContain('export class ElChatMessageActions');

      const messageScss = await readFile(
        componentUiPath(tmp, 'chat', 'chat-message.scss'),
        'utf8',
      );
      expect(messageScss).toContain('.el-chat-message');
      expect(messageScss).toContain('--el-color-primary');

      const token = await readFile(
        componentUiPath(tmp, 'chat', 'chat.token.ts'),
        'utf8',
      );
      expect(token).toContain('export const EL_CHAT_LIST');

      // Copied with it, because the list and the message import them.
      for (const [name, file] of [
        ['button', 'button.ts'],
        ['icon', 'icon.ts'],
        ['skeleton', 'skeleton.ts'],
        ['motion', 'motion.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }

      expect(existsSync(componentUiPath(tmp, 'chat', 'chat.stories.ts'))).toBe(
        false,
      );
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'chat.story-host.ts')),
      ).toBe(false);
    });
  });
});
