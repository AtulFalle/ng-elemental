import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, min } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import { elIconHeart, elIconHeartFilled } from '@ng-elemental/ui/icon/icons';
import { ElRating } from '@ng-elemental/ui/rating/rating';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-rating-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    ElButton,
    ElField,
    ElRating,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './rating-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class RatingDocPage {
  protected readonly installTab = signal('cli');

  protected readonly stars = signal(4);
  protected readonly halfStars = signal(3.5);
  protected readonly heart = elIconHeart;
  protected readonly heartFilled = elIconHeartFilled;
  protected readonly enjoyed = signal(8);

  private readonly reviewModel = signal({ stars: 0 });
  protected readonly review = form(this.reviewModel, (path) => {
    min(path.stars, 1, { message: 'Pick from 1 to 5 stars.' });
  });
  protected readonly sent = signal('');

  protected send(event: Event): void {
    event.preventDefault();
    this.review().markAsTouched();
    if (this.review().valid()) {
      this.sent.set(`Thanks, ${this.reviewModel().stars} of 5 sent.`);
    } else {
      this.sent.set('');
      this.review().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="How was your order?">
  <el-rating [(value)]="stars" />
</el-field>`;

  protected readonly addCode = `npx @ng-elemental/cli add rating`;

  protected readonly manualFilesCode = `ui/rating/rating.ts
ui/rating/rating.html
ui/rating/rating.scss`;

  protected readonly importSnippet = `import { ElRating } from './ui/rating/rating';`;

  protected readonly usageSnippet = `<el-rating ariaLabel="Your rating" [(value)]="stars" />`;

  protected readonly readOnlyCode = `<div class="product-score">
  <el-rating readOnly showValue [value]="4.3" />
  <span>1,284 reviews</span>
</div>`;

  protected readonly halfCode = `<el-field label="Rate the delivery">
  <el-rating allowHalf showValue [(value)]="halfStars" />
</el-field>`;

  protected readonly iconCode = `<el-field label="How much did you enjoy the course?">
  <el-rating [icon]="heart" [iconFilled]="heartFilled" max="10" size="sm" [(value)]="enjoyed" />
</el-field>

// import { elIconHeart, elIconHeartFilled } from './ui/icon/icons';`;

  protected readonly otherFormsCode = `<!-- Reactive forms: stars = new FormControl(0, { nonNullable: true, validators: Validators.min(1) }) -->
<el-rating ariaLabel="Delivery" [formControl]="stars" />

<!-- Template-driven forms -->
<el-rating ariaLabel="Delivery" name="stars" [(ngModel)]="stars" />`;

  protected readonly formCode = `<form novalidate (submit)="send($event)">
  <el-field label="How was your stay?">
    <el-rating [formField]="review.stars" />
  </el-field>
  <el-button type="submit">Send review</el-button>
</form>

// review = form(this.reviewModel, (path) => {
//   min(path.stars, 1, { message: 'Pick from 1 to 5 stars.' });
// });`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'number (model)',
      default: '0',
      description:
        'The score. 0 means none yet. Editable, it is rounded to a whole or half step; read-only, it is shown as it is.',
    },
    {
      name: 'max',
      type: 'number',
      default: '5',
      description: 'Number of icons, from 1 to 10.',
    },
    {
      name: 'allowHalf',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a radio for each half step. The start half of an icon picks .5.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      default: 'true',
      description:
        'Clicking the picked value again, or Space on it, sets the score back to 0.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the score as one image named with it, with fractions such as 4.3 filled in.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      default: 'false',
      description: 'Shows the score as text after the icons.',
    },
    {
      name: 'icon, iconFilled',
      type: 'ElIconSource',
      default: 'star, star-filled',
      description:
        'Icons for an empty and a filled step. Use an outline and a filled form, so the steps differ in shape and not only in colour.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Icons of 16, 24 or 32 px.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Rating'",
      description: 'Name of the group when there is no el-field label.',
    },
    {
      name: 'itemLabel, readOnlyLabel',
      type: 'string',
      default: "'{value} out of {max}', 'Rated {value} out of {max}'",
      description:
        'What screen readers hear for each radio and for the read-only image. Change them to translate the rating.',
    },
    {
      name: 'disabled, required, error',
      type: 'boolean',
      default: 'false',
      description: 'As on the other form controls.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the rating is invalid and was left.',
    },
    {
      name: 'name, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Name of the radio buttons and ids for the group. Inside el-field they come from the field.',
    },
  ];
}
