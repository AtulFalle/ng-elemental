import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElQuestionnaire,
  type ElQuestion,
  type ElQuestionnaireAnswerEvent,
  type ElQuestionnaireValue,
} from '@ng-elemental/ui/questionnaire/questionnaire';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** An agent asks before it refunds a duplicate charge. Sample data. */
const STEPS: readonly ElQuestion[] = [
  {
    id: 'charges',
    question: 'Which charges should we refund?',
    type: 'single',
    required: true,
    options: [
      { value: 'second', label: 'The second charge only' },
      { value: 'both', label: 'Both charges' },
      { value: 'other', label: 'Something else' },
    ],
  },
  {
    id: 'channels',
    question: 'How should we tell the customer?',
    type: 'multiple',
    description: 'Pick any. Skip it to use their usual channel.',
    options: [
      { value: 'email', label: 'Email' },
      { value: 'sms', label: 'Text message' },
      { value: 'portal', label: 'Customer portal' },
    ],
  },
  {
    id: 'message',
    question: 'What should we tell the customer?',
    type: 'text',
    required: true,
    placeholder: 'A short message',
    requiredText: 'Write a short message, or go back and pick another option.',
  },
];

@Component({
  selector: 'app-questionnaire-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    ElQuestionnaire,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './questionnaire-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss', './questionnaire-doc.scss'],
})
export class QuestionnaireDocPage {
  protected readonly installTab = signal('cli');
  protected readonly steps = STEPS;
  protected readonly answers = signal<ElQuestionnaireValue>({});
  protected readonly last = signal('No answers yet');
  protected readonly inlineAnswers = signal<ElQuestionnaireValue>({});
  protected readonly dialogOpen = signal(false);
  protected readonly firstStep = STEPS.slice(0, 1);

  protected onAnswer(event: ElQuestionnaireAnswerEvent): void {
    this.last.set(
      event.skipped
        ? `Skipped ${event.id}`
        : `${event.id}: ${JSON.stringify(event.value)}`,
    );
  }

  protected onComplete(value: ElQuestionnaireValue): void {
    this.last.set(`Complete: ${JSON.stringify(value)}`);
  }

  protected readonly heroCode = `<el-questionnaire
  [steps]="steps"
  [(value)]="answers"
  (answer)="onAnswer($event)"
  (complete)="save($event)"
/>

// component
steps: ElQuestion[] = [
  {
    id: 'charges',
    question: 'Which charges should we refund?',
    type: 'single',
    required: true,
    options: [
      { value: 'second', label: 'The second charge only' },
      { value: 'both', label: 'Both charges' },
    ],
  },
  { id: 'channels', question: 'How should we tell the customer?', type: 'multiple', options: […] },
  { id: 'message', question: 'What should we tell the customer?', type: 'text', required: true },
];
answers = signal<ElQuestionnaireValue>({});`;

  protected readonly addCode = `npx @ng-elemental/cli add questionnaire`;

  protected readonly manualFilesCode = `ui/questionnaire/questionnaire.ts
ui/questionnaire/questionnaire.html
ui/questionnaire/questionnaire.scss
ui/button, ui/dialog, ui/icon and ui/progress (and what they need: ui/motion, ui/loader, ui/overlay)`;

  protected readonly importSnippet = `import { ElQuestionnaire, type ElQuestion } from './ui/questionnaire/questionnaire';`;

  protected readonly usageSnippet = `<el-questionnaire [steps]="steps" [(value)]="answers" (complete)="save($event)" />`;

  protected readonly layoutCode = `<!-- in the page, without a box -->
<el-questionnaire layout="inline" [steps]="steps" />

<!-- in a dialog the app opens -->
<el-button (click)="open.set(true)">Answer 3 questions</el-button>
<el-questionnaire layout="dialog" dialogTitle="Refund follow-up" [steps]="steps" [(open)]="open" />`;

  protected readonly formsCode = `// signal forms: the answers are one field
model = signal({ answers: {} as ElQuestionnaireValue });
survey = form(this.model, (path) => required(path.answers));
<el-questionnaire [steps]="steps" [formField]="survey.answers" />

// reactive forms
answers = new FormControl<ElQuestionnaireValue | null>({});
<el-questionnaire [steps]="steps" [formControl]="answers" />

// template-driven
<el-questionnaire name="followUp" [steps]="steps" [(ngModel)]="answers" />`;

  protected readonly translateCode = `<el-questionnaire
  [steps]="steps"
  progressLabel="Frage {current} von {total}"
  nextLabel="Weiter"
  backLabel="Zurück"
  skipLabel="Überspringen"
  finishLabel="Fertig"
  requiredText="Bitte wählen Sie eine Antwort."
  keysHint=""
/>`;

  protected readonly questionProps: PropDefinition[] = [
    {
      name: 'id',
      type: 'string',
      default: '—',
      description: 'Key of the answer in value. Required.',
    },
    {
      name: 'question',
      type: 'string',
      default: '—',
      description: "The step's legend. Required.",
    },
    {
      name: 'type',
      type: "'single' | 'multiple' | 'text'",
      default: '—',
      description: 'One option, any number of options, or free text. Required.',
    },
    {
      name: 'options',
      type: '{ value, label }[]',
      default: '—',
      description:
        'Choices of a single or multiple question. Keys 1 to 9 pick the first nine.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description:
        'No Skip button; Next shows requiredText until there is an answer.',
    },
    {
      name: 'description',
      type: 'string',
      default: '—',
      description: 'A line under the question, linked to the fieldset.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: '—',
      description: 'Placeholder of a text question.',
    },
    {
      name: 'requiredText',
      type: 'string',
      default: "the questionnaire's",
      description: 'Message for this question when it has no answer.',
    },
    {
      name: 'multiline',
      type: 'boolean',
      default: 'false',
      description:
        'Text question with line breaks: Enter adds a line, Ctrl or Cmd + Enter goes on.',
    },
  ];

  protected readonly props: PropDefinition[] = [
    {
      name: 'steps',
      type: 'ElQuestion[]',
      default: '[]',
      description: 'The questions, in order.',
    },
    {
      name: 'value',
      type: 'ElQuestionnaireValue (model)',
      default: '{}',
      description:
        'Answers by question id: an option value, a list of values, the text, or null when skipped.',
    },
    {
      name: 'step',
      type: 'number (model)',
      default: '0',
      description: 'The question shown, from 0. Two-way with [(step)].',
    },
    {
      name: 'layout',
      type: "'inline' | 'card' | 'dialog'",
      default: "'card'",
      description: 'In the page, in a bordered box, or in an el-dialog.',
    },
    {
      name: 'open',
      type: 'boolean (model)',
      default: 'false',
      description: 'With layout="dialog": the dialog is open.',
    },
    {
      name: 'dialogTitle',
      type: 'string',
      default: "'A few questions'",
      description: 'With layout="dialog": its title.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns every control off. Set by forms on disable().',
    },
    {
      name: 'progressLabel',
      type: 'string',
      default: "'Question {current} of {total}'",
      description: 'The line above the bar.',
    },
    {
      name: 'nextLabel, backLabel, skipLabel, finishLabel',
      type: 'string',
      default: "'Next', 'Back', 'Skip', 'Finish'",
      description: 'Button labels. Finish replaces Next on the last question.',
    },
    {
      name: 'requiredText',
      type: 'string',
      default: "'Choose an answer to go on.'",
      description:
        'Message when a required single or multiple question has no answer.',
    },
    {
      name: 'textRequiredText',
      type: 'string',
      default: "'Write an answer to go on.'",
      description: 'Message when a required text question is empty.',
    },
    {
      name: 'keysHint',
      type: 'string',
      default: "'1–{count} pick · Enter next · Shift+Enter back'",
      description:
        'Shown beside Next on devices with a fine pointer. Empty hides it.',
    },
    {
      name: 'doneText, reviewLabel',
      type: 'string',
      default: "'Thanks, that is everything.', 'Change answers'",
      description:
        'The screen after the last question, and its button back to the first.',
    },
  ];
}
