import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BLOCK_PAGES } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';

/** /docs/blocks: what a block is and the list of them. */
@Component({
  selector: 'app-blocks-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CodeBlock, DocsPager, DocsSnippet],
  template: `
    <article class="docs-page">
      <header class="docs-page__header">
        <div class="docs-page__header-row">
          <h1>Blocks</h1>
          <div class="docs-page__header-actions">
            <app-docs-pager [compact]="true" />
          </div>
        </div>
        <p class="docs-lead">
          A block is a finished page or page part built from the components, such as a
          not found page. You add it with the same command, then change it like any file
          of yours.
        </p>
      </header>

      <section>
        <h2 id="add-a-block">Add a block</h2>
        <p class="docs-page__section-lead">
          Prefix the name with <code>block/</code>. The CLI copies the block to
          <code>ui/block/&lt;name&gt;</code> and adds the components it uses that you
          don't have yet.
        </p>
        <app-docs-snippet [code]="addCode" />
        <app-code-block [code]="treeCode" language="text" />
        <p class="docs-page__section-lead docs-blocks-note">
          <code>list --kind block</code> lists them. <code>update</code> and
          <code>verify</code> treat a block like any other component.
        </p>
      </section>

      <section>
        <h2 id="how-they-differ">How a block differs from a component</h2>
        <ul>
          <li>It is a whole screen or section, with copy and example data you are meant to replace.</li>
          <li>It has few inputs. To change the layout or the text, edit your copy.</li>
          <li>
            It lays out by the width it is given, with container queries, so it fits
            next to a sidebar as well as on a full page.
          </li>
          <li>It uses only the library's components and <code>--el-*</code> tokens.</li>
        </ul>
      </section>

      <section>
        <h2 id="all-blocks">All blocks</h2>
        <ul class="docs-blocks">
          @for (block of blocks; track block.path) {
            <li class="docs-blocks__item">
              <a class="docs-blocks__link" [routerLink]="block.path">{{ block.label }}</a>
              <span class="docs-blocks__description">{{ block.description }}</span>
            </li>
          }
        </ul>
      </section>
    </article>
  `,
  styleUrls: ['../page.scss', './blocks.scss'],
})
export class BlocksPage {
  protected readonly blocks = BLOCK_PAGES;

  protected readonly addCode = 'npx @ng-elemental/cli add block/not-found';

  protected readonly treeCode = `src/app/ui/
  block/
    not-found/
      not-found.ts
      not-found.html
      not-found.scss
  button/
  icon/`;
}
