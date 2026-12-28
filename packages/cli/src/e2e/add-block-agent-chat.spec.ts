import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/agent-chat e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the agent chat block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/agent-chat');

      const ts = await readFile(
        componentUiPath(tmp, 'block/agent-chat', 'agent-chat.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-agent-chat-block'");
      expect(ts).toContain('export class ElAgentChatBlock');
      expect(ts).toContain("from '../../tool-call/tool-call'");

      for (const [name, file] of [
        ['chat', 'chat-input.ts'],
        ['chat', 'chat-marker.ts'],
        ['markdown', 'markdown.ts'],
        ['citation', 'citation.ts'],
        ['sources', 'sources.ts'],
        ['reasoning', 'reasoning.ts'],
        ['trace', 'trace.ts'],
        ['tool-call', 'tool-call.ts'],
        ['code-block', 'code-block.ts'],
      ] as const) {
        expect(existsSync(componentUiPath(tmp, name, file)), name).toBe(true);
      }
      expect(
        existsSync(
          componentUiPath(tmp, 'block/agent-chat', 'agent-chat.stories.ts'),
        ),
      ).toBe(false);
      expect(
        existsSync(
          componentUiPath(tmp, 'block/agent-chat', 'agent-chat.demo.ts'),
        ),
      ).toBe(false);
    });
  });
});
