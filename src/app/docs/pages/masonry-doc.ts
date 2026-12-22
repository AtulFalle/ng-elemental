import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElMasonry } from '@ng-elemental/ui/masonry/masonry';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface Note {
  id: number;
  author: string;
  text: string;
}

interface Recipe {
  id: number;
  title: string;
  minutes: number;
  steps: string[];
}

@Component({
  selector: 'app-masonry-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElMasonry,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './masonry-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-masonry-demo__note {
      margin: 0;
      padding: 1rem;
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface);
    }

    .docs-masonry-demo__quote {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.375rem;
    }

    .docs-masonry-demo__note .docs-masonry-demo__author {
      margin: 0.5rem 0 0;
      font-size: 0.75rem;
      line-height: 1.25rem;
      color: var(--el-color-on-surface-variant);
    }

    .docs-masonry-demo__recipe {
      padding: 0.875rem 1rem;
      border-radius: var(--el-radius-md);
      background: var(--el-color-surface-container);
      font-size: 0.875rem;
    }

    .docs-masonry-demo__recipe h3 {
      margin: 0 0 0.25rem;
      font-size: 0.9375rem;
    }

    .docs-masonry-demo__recipe ol {
      margin: 0.5rem 0 0;
      padding-left: 1.25rem;
    }

    .docs-masonry-demo__minutes {
      font-size: 0.75rem;
      color: var(--el-color-on-surface-variant);
    }
  `,
})
export class MasonryDocPage {
  protected readonly installTab = signal('cli');

  protected readonly notes: Note[] = [
    {
      id: 1,
      author: 'Dana, operations lead',
      text: 'Exports finally match the bank statement. We closed November two days early.',
    },
    {
      id: 2,
      author: 'Kofi',
      text: 'The new filters are exactly what I wanted.',
    },
    {
      id: 3,
      author: 'Mira, finance',
      text: 'Could the payout CSV include the fee per transaction? Right now we rebuild it by hand from three reports every Friday, which takes most of the afternoon.',
    },
    { id: 4, author: 'Sam', text: 'Receipts are hard to read in dark mode.' },
    {
      id: 5,
      author: 'Ines, support',
      text: 'Agents can see refund reasons now, so we stopped chasing finance for them.',
    },
    { id: 6, author: 'Leo', text: 'Please add search by invoice number.' },
    {
      id: 7,
      author: 'Priya, CTO',
      text: 'Webhook retries got us through the outage on the 4th without losing an order.',
    },
    {
      id: 8,
      author: 'Tomás',
      text: 'Two-factor on the payout screen is a good call. Took ten seconds to set up.',
    },
  ];

  protected readonly recipes = signal<Recipe[]>([
    {
      id: 1,
      title: 'Shakshuka',
      minutes: 25,
      steps: [
        'Soften onion and pepper',
        'Add tomatoes and cumin',
        'Crack in eggs, cover 6 min',
      ],
    },
    {
      id: 2,
      title: 'Overnight oats',
      minutes: 5,
      steps: ['Mix oats, milk, yoghurt', 'Chill overnight'],
    },
    {
      id: 3,
      title: 'Dal tadka',
      minutes: 40,
      steps: [
        'Rinse lentils',
        'Simmer with turmeric 25 min',
        'Fry garlic, chilli, cumin in ghee',
        'Pour over the dal',
      ],
    },
    { id: 4, title: 'Greek salad', minutes: 10, steps: ['Chop and toss'] },
    {
      id: 5,
      title: 'Miso soup',
      minutes: 15,
      steps: [
        'Warm dashi',
        'Whisk in miso off the heat',
        'Add tofu and spring onion',
      ],
    },
    {
      id: 6,
      title: 'Banana bread',
      minutes: 70,
      steps: ['Mash bananas', 'Fold into batter', 'Bake 55 min at 175 °C'],
    },
  ]);

  protected readonly addCode = 'npx @ng-elemental/cli add masonry';

  protected readonly manualFilesCode = `ui/masonry/masonry.ts
ui/masonry/masonry.html
ui/masonry/masonry.scss`;

  protected readonly importSnippet = `import { ElMasonry } from './ui/masonry/masonry';`;

  protected readonly usageSnippet = `<el-masonry minColumnWidth="16rem" gap="4">
  @for (note of notes; track note.id) {
    <figure class="note">…</figure>
  }
</el-masonry>`;

  protected readonly heroCode = `<el-masonry minColumnWidth="14rem" gap="3" role="list" aria-label="Customer feedback">
  @for (note of notes; track note.id) {
    <div class="note" role="listitem">
      <blockquote>{{ note.text }}</blockquote>
      <p>{{ note.author }}</p>
    </div>
  }
</el-masonry>`;

  protected readonly columnsCode = `<el-masonry [columns]="2" gap="3">
  @for (recipe of recipes(); track recipe.id) {
    <article class="recipe">
      <h3>{{ recipe.title }}</h3>
      <span>{{ recipe.minutes }} min</span>
      <ol>
        @for (step of recipe.steps; track step) { <li>{{ step }}</li> }
      </ol>
    </article>
  }
</el-masonry>`;

  protected readonly relayoutCode = `masonry = viewChild.required(ElMasonry);

// Item size changes (images loading, text wrapping, content edits) are picked
// up automatically. Call relayout() only after changing the gap through CSS.
this.masonry().relayout();`;

  protected readonly scopedTokensCode = `.feedback-wall {
  --el-space-3: 1rem; /* gap="3" now means 16px in this wrapper */
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'columns',
      type: 'number',
      default: '3',
      description:
        'Fixed number of equal columns. Ignored when minColumnWidth is set.',
    },
    {
      name: 'minColumnWidth',
      type: 'string',
      default: '—',
      description:
        "Fit as many columns of at least this width as the container allows, e.g. '14rem'. Never wider than the container.",
    },
    {
      name: 'gap',
      type: "'0' | '1' | '2' | '3' | '4' | '5' | '6' | '8'",
      default: "'4'",
      description:
        'Space between items in both directions, as an --el-space-* step.',
    },
  ];

  protected readonly methods: PropDefinition[] = [
    {
      name: 'relayout()',
      type: 'void',
      default: '—',
      description:
        'Re-measures every item. Only needed when something the browser cannot observe changes the gap.',
    },
  ];
}
