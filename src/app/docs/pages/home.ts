import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHART_PAGES, COMPONENT_GROUPS, COMPONENT_PAGES, type DocNavItem } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsSnippet } from '../ui/docs-snippet';
import { ScrollFocus } from '../ui/scroll-focus';

interface ComponentGroupLinks {
  title: string;
  pages: readonly DocNavItem[];
}

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, DocsSnippet, RouterLink, ScrollFocus],
  templateUrl: './home.html',
  styleUrls: ['./page.scss', './page-demos.scss', './guide.scss'],
})
export class HomePage {
  /** Read from the same list as the sidebar, so a new page shows up here without an edit. */
  protected readonly groups: ComponentGroupLinks[] = COMPONENT_GROUPS.map(
    (title) => ({
      title,
      pages: COMPONENT_PAGES.filter((page) => page.group === title)
        .slice()
        .sort((a, b) => a.label.localeCompare(b.label)),
    }),
  )
    .filter((group) => group.pages.length > 0)
    // Charts are their own module, listed where the sidebar has them: before Motion.
    .flatMap((group) =>
      group.title === 'Motion' ? [{ title: 'Charts', pages: CHART_PAGES }, group] : [group],
    );

  protected readonly componentCount = COMPONENT_PAGES.length + CHART_PAGES.length;

  protected readonly initCode = `npx @ng-elemental/cli init`;

  protected readonly addCode = `npx @ng-elemental/cli add button`;

  protected readonly usageCode = `import { Component } from '@angular/core';
import { ElButton } from './ui/button/button';

@Component({
  selector: 'app-invoice-actions',
  imports: [ElButton],
  template: \`<el-button variant="primary">Send invoice</el-button>\`,
})
export class InvoiceActions {}`;
}
