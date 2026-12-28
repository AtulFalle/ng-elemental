import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add chat e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElChatList, ElChatMessage, ElChatInput, ElChatModelPicker and ElChatMarker', async () => {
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

      const inputTs = await readFile(
        componentUiPath(tmp, 'chat', 'chat-input.ts'),
        'utf8',
      );
      expect(inputTs).toContain("selector: 'el-chat-input'");
      expect(inputTs).toContain('export class ElChatInput');
      expect(inputTs).toContain('event.isComposing');
      for (const ext of ['html', 'scss']) {
        expect(
          existsSync(componentUiPath(tmp, 'chat', `chat-input.${ext}`)),
        ).toBe(true);
      }

      expect(inputTs).toContain('export class ElChatInputModel');
      expect(inputTs).toContain("from '../command/command'");
      const inputHtml = await readFile(
        componentUiPath(tmp, 'chat', 'chat-input.html'),
        'utf8',
      );
      expect(inputHtml).toContain('role="listbox"');
      expect(inputHtml).toContain('role="meter"');

      const pickerTs = await readFile(
        componentUiPath(tmp, 'chat', 'chat-model-picker.ts'),
        'utf8',
      );
      expect(pickerTs).toContain("selector: 'el-chat-model-picker'");
      expect(pickerTs).toContain("from '../select/select'");
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'chat-model-picker.scss')),
      ).toBe(true);

      const markerTs = await readFile(
        componentUiPath(tmp, 'chat', 'chat-marker.ts'),
        'utf8',
      );
      expect(markerTs).toContain("selector: 'el-chat-marker'");
      expect(markerTs).toContain("from '../loader/loader'");
      const markerHtml = await readFile(
        componentUiPath(tmp, 'chat', 'chat-marker.html'),
        'utf8',
      );
      expect(markerHtml).toContain('<time');
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'chat-marker.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'loader', 'loader.ts'))).toBe(true);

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
        ['select', 'select.ts'],
        ['badge', 'badge.ts'],
        ['tooltip', 'tooltip.ts'],
        ['command', 'command.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }

      expect(existsSync(componentUiPath(tmp, 'chat', 'chat.stories.ts'))).toBe(
        false,
      );
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'chat.story-host.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'chat-input.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'chat', 'prompt-input.stories.ts')),
      ).toBe(false);
    });
  });
});
