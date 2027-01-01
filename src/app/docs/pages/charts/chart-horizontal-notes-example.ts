import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElChart,
  type ElChartAnnotation,
  type ElChartDatum,
  type ElChartSeries,
} from '@ng-elemental/ui/charts/chart/chart';

const euroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

/** Code shown under the example. */
export const horizontalNotesCode = `<el-chart
  label="Revenue per region, 2026"
  [data]="regions"
  [series]="[{ key: 'revenue', label: 'Revenue' }]"
  xKey="region"
  xLabel="Region"
  orientation="horizontal"
  [valueFormat]="euro"
  [annotations]="notes()"
  annotationsEditable
  (annotationEdit)="openEditor($event.annotation)"
  (annotationDelete)="deleteNote($event.index)"
  axisLabelButtons
  (axisLabelClick)="filterBy($event.x)"
/>

notes = signal<ElChartAnnotation[]>([
  { at: 'Nordics', title: 'New office', text: 'Stockholm opened in March.' },
  { at: 'Southern Europe and the Mediterranean', title: 'Partner change', text: 'Resellers moved to direct billing.' },
]);`;

/** The live example of notes and category buttons on horizontal bars, for the chart page. */
@Component({
  selector: 'app-chart-horizontal-notes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElChart],
  template: `
    <el-chart
      label="Revenue per region, 2026"
      [data]="regions"
      [series]="revenue"
      xKey="region"
      xLabel="Region"
      orientation="horizontal"
      [height]="240"
      [valueFormat]="euro"
      [annotations]="notes()"
      annotationsEditable
      (annotationEdit)="
        status.set(
          'Edit asked for &quot;' + $event.annotation.title + '&quot;.'
        )
      "
      (annotationDelete)="deleteNote($event.index)"
      axisLabelButtons
      (axisLabelClick)="status.set('Filter by ' + $event.x + '.')"
    />
    <p class="status">
      @if (status()) {
        {{ status() }}
      } @else {
        Press a pin or a region name.
      }
    </p>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .status {
      margin: 0 0 0.25rem;
      color: var(--docs-muted);
    }
  `,
})
export class ChartHorizontalNotesExample {
  protected readonly euro = (value: number) => euroFormat.format(value);

  protected readonly regions: ElChartDatum[] = [
    { region: 'Nordics', revenue: 42000 },
    { region: 'DACH', revenue: 35000 },
    { region: 'Benelux', revenue: 28000 },
    { region: 'United Kingdom and Ireland', revenue: 22000 },
    { region: 'Southern Europe and the Mediterranean', revenue: 14000 },
  ];

  protected readonly revenue: ElChartSeries[] = [
    { key: 'revenue', label: 'Revenue' },
  ];

  protected readonly notes = signal<readonly ElChartAnnotation[]>([
    { at: 'Nordics', title: 'New office', text: 'Stockholm opened in March.' },
    {
      at: 'Southern Europe and the Mediterranean',
      title: 'Partner change',
      text: 'Resellers moved to direct billing.',
    },
  ]);

  /** What the last Edit, Delete or name press asked for, for the line under the example. */
  protected readonly status = signal('');

  protected deleteNote(index: number): void {
    const note = this.notes()[index];
    this.notes.update((notes) => notes.filter((_, i) => i !== index));
    this.status.set(note ? `Deleted "${note.title}".` : '');
  }
}
