import type { PropDefinition } from '../nav';

export const SCHEDULER_INPUTS: PropDefinition[] = [
  {
    name: 'events',
    type: 'readonly ElSchedulerEvent[]',
    default: '[]',
    description:
      'The events to show. The scheduler never changes this list: apply eventChange and eventCreate to it.',
  },
  {
    name: 'date',
    type: 'Date',
    default: 'today',
    description:
      'Two-way. A day in the range shown; Previous, Today and Next change it.',
  },
  {
    name: 'view',
    type: "'day' | 'week'",
    default: "'week'",
    description: 'Two-way. The Day and Week buttons change it.',
  },
  {
    name: 'step',
    type: 'number',
    default: '15',
    description:
      'Minutes every move, resize and new event snaps to, and the size of one arrow-key step.',
  },
  {
    name: 'startHour / endHour',
    type: 'number',
    default: '0 / 24',
    description:
      'The hours on the grid. Events outside them are cut at the edge.',
  },
  {
    name: 'scrollToHour',
    type: 'number',
    default: '8',
    description: 'The hour the grid scrolls to when it first shows.',
  },
  {
    name: 'locale',
    type: 'string',
    default: 'browser',
    description: 'Day names, the title, times and the first day of the week.',
  },
  {
    name: 'weekStartsOn',
    type: 'number',
    default: 'locale',
    description: 'First day of the week: 0 for Sunday to 6 for Saturday.',
  },
  {
    name: 'hourCycle',
    type: "'h12' | 'h23'",
    default: 'locale',
    description: 'A 12-hour or 24-hour clock.',
  },
  {
    name: 'editable',
    type: 'boolean',
    default: 'true',
    description:
      'Events can be moved and resized. One event opts out with editable: false.',
  },
  {
    name: 'creatable',
    type: 'boolean',
    default: 'true',
    description: 'Dragging on empty space draws a new event (mouse and pen).',
  },
  {
    name: 'ariaLabel',
    type: 'string',
    default: "'Schedule'",
    description: 'Names the grid; the range shown is added to it.',
  },
];

export const SCHEDULER_OUTPUTS: PropDefinition[] = [
  {
    name: 'eventChange',
    type: "{ event, start: Date, end: Date, kind: 'move' | 'resize' }",
    default: '',
    description: 'An event was dropped at a new time, by pointer or keyboard.',
  },
  {
    name: 'eventCreate',
    type: '{ start: Date, end: Date }',
    default: '',
    description:
      'A range was drawn on empty space. Add an event there, or open a form first.',
  },
  {
    name: 'eventClick',
    type: 'ElSchedulerEvent',
    default: '',
    description: 'An event was clicked, or Space was pressed on it.',
  },
];

export const SCHEDULER_EVENT_FIELDS: PropDefinition[] = [
  {
    name: 'id',
    type: 'string',
    default: '',
    description:
      'Unique. A recurring event passes each occurrence with its own id.',
  },
  {
    name: 'title',
    type: 'string',
    default: '',
    description: 'Shown on the event and read out with its times.',
  },
  {
    name: 'start / end',
    type: 'Date',
    default: '',
    description:
      'Local times. An event that crosses midnight shows in each day it covers.',
  },
  {
    name: 'color',
    type: "'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'error' | 'info'",
    default: "'primary'",
    description: "The role's container colour fills the event.",
  },
  {
    name: 'editable',
    type: 'boolean',
    default: 'true',
    description: 'false keeps this event in place.',
  },
];
