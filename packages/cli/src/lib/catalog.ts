import {
  AVAILABLE_COMPONENTS,
  type AvailableComponent,
} from './component-registry';

export type ComponentKind = 'component' | 'directive' | 'pipe' | 'service' | 'theme' | 'block';
export type ComponentCategory = 'layout' | 'components' | 'charts' | 'theming' | 'motion' | 'blocks';

export interface CatalogEntry {
  readonly name: AvailableComponent;
  readonly kind: ComponentKind;
  readonly title: string;
  readonly description: string;
  readonly keywords: readonly string[];
  readonly selectors: readonly string[];
  readonly classNames: readonly string[];
  readonly usage: string;
  readonly registryDependencies: readonly AvailableComponent[];
  readonly npmDependencies: readonly string[];
  readonly docsPath: string;
  readonly category: ComponentCategory;
}

export interface CatalogQuery {
  readonly kind?: ComponentKind;
  readonly category?: ComponentCategory;
}

export const COMPONENT_CATALOG: readonly CatalogEntry[] = [
  {
    name: 'icon',
    kind: 'component',
    title: 'Icon',
    description: 
      'Draws an icon as inline SVG in the text colour, from an icon object or by registered name. 151 icons of its own in icons.ts; elIconFromSvg() adds icons of any other set.',
    keywords: ['icon', 'svg', 'glyph', 'chevron', 'check', 'close'],
    selectors: ['el-icon'],
    classNames: ['ElIcon'],
    usage: '<el-icon name="check" />',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/icon',
    category: 'components',
  },
  {
    name: 'button',
    kind: 'component',
    title: 'Button',
    description:
      'Action button with primary, secondary, outline, ghost, destructive, and icon variants plus optional icons. loading shows a spinner and loadingLabel (loadingStyle="inline", the default) or closes the button into a round el-loader that keeps its place in the layout and its focus (loadingStyle="morph"); success shows a check and successLabel until the app clears it. Loading and success are announced in a status region, and presses are ignored while busy or done.',
    keywords: [
      'button',
      'action',
      'cta',
      'submit',
      'outline',
      'destructive',
      'loading button',
      'success state',
    ],
    selectors: ['el-button'],
    classNames: ['ElButton'],
    usage: '<el-button variant="primary" iconStart="plus">Add item</el-button>',
    registryDependencies: ['icon', 'motion', 'loader'],
    npmDependencies: [],
    docsPath: '/components/button',
    category: 'components',
  },
  {
    name: 'button-group',
    kind: 'component',
    title: 'Button Group',
    description:
      'Joins buttons, toggles and a menu trigger into one shape: a split button (Save with a menu of other ways to save) or a set of related actions. With toolbar it is one tab stop and the arrow keys move between its buttons, also into groups inside it; horizontal or vertical, right-to-left aware.',
    keywords: ['button group', 'split button', 'toolbar', 'joined buttons', 'action group'],
    selectors: ['el-button-group'],
    classNames: ['ElButtonGroup'],
    usage:
      '<el-button-group ariaLabel="Pages"><el-button variant="outline">Previous</el-button><el-button variant="outline">Next</el-button></el-button-group>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/button-group',
    category: 'components',
  },
  {
    name: 'toggle',
    kind: 'component',
    title: 'Toggle',
    description:
      'A button that stays pressed until it is clicked again, such as Bold in an editor toolbar, with aria-pressed. el-toggle-group shares one value between toggles: one choice at most, or several with multiple. Ghost and outline, three sizes, icon only with an ariaLabel.',
    keywords: ['toggle', 'toggle button', 'pressed', 'toggle group', 'bold italic', 'editor toolbar'],
    selectors: ['el-toggle', 'el-toggle-group'],
    classNames: ['ElToggle', 'ElToggleGroup'],
    usage:
      '<el-toggle-group multiple ariaLabel="Text style" [(value)]="styles"><el-toggle value="bold" icon="bold" ariaLabel="Bold" /></el-toggle-group>',
    registryDependencies: ['icon', 'button-group'],
    npmDependencies: [],
    docsPath: '/components/toggle',
    category: 'components',
  },
  {
    name: 'label',
    kind: 'component',
    title: 'Label',
    description: 'Accessible form label. Pair with a control via htmlFor / inputId.',
    keywords: ['label', 'form', 'htmlFor'],
    selectors: ['el-label'],
    classNames: ['ElLabel'],
    usage: '<el-label htmlFor="email" variant="default">Email</el-label>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/label',
    category: 'components',
  },
  {
    name: 'form-error',
    kind: 'component',
    title: 'Form Error',
    description: 'Presentational validation message for form fields.',
    keywords: ['error', 'validation', 'invalid', 'form'],
    selectors: ['el-form-error'],
    classNames: ['ElFormError'],
    usage: `<el-label htmlFor="email" required>Email</el-label>
<el-input inputId="email" [(value)]="email" [error]="invalid" />
@if (invalid) {
  <el-form-error id="email-err">Email is required</el-form-error>
}`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/form-error',
    category: 'components',
  },
  {
    name: 'field',
    kind: 'component',
    title: 'Field',
    description:
      'Label, description, error and required mark around one form control, wired without ids. Includes el-fieldset for groups.',
    keywords: ['field', 'form field', 'label', 'hint', 'error', 'fieldset', 'validation'],
    selectors: ['el-field', 'el-fieldset'],
    classNames: ['ElField', 'ElFieldset'],
    usage: `<el-field label="Work email" description="We send the invoice here.">
  <el-input [formField]="form.email" type="email" />
</el-field>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/field',
    category: 'components',
  },
  {
    name: 'input',
    kind: 'component',
    title: 'Input',
    description: 'Text field with types, prefix/suffix slots, error state, and optional mask.',
    keywords: ['input', 'text field', 'textbox', 'email', 'password'],
    selectors: ['el-input'],
    classNames: ['ElInput'],
    usage:
      '<el-input [(value)]="email" type="email" placeholder="you@example.com" inputId="email" />',
    registryDependencies: ['field'],
    npmDependencies: [],
    docsPath: '/components/input',
    category: 'components',
  },
  {
    name: 'inline-edit',
    kind: 'component',
    title: 'Inline Edit',
    description:
      'Text that turns into an input when clicked, for renaming a title, a project or a list item in place. The text is a button named "Edit <label>"; Enter or Save keeps the change, Escape or Cancel drops it, and focus returns to the button. Blur saves by default (or cancels, or does nothing). A validate function keeps the editor open and announces its message. Display and editor templates replace the text and the default el-input.',
    keywords: ['inline edit', 'edit in place', 'editable', 'rename', 'click to edit', 'title', 'inline'],
    selectors: ['el-inline-edit'],
    classNames: ['ElInlineEdit', 'ElInlineEditDisplay', 'ElInlineEditEditor'],
    usage: `<el-inline-edit [(value)]="title" label="title" (saved)="rename($event)" />
<el-inline-edit [(value)]="name" label="project name" [validate]="required" buttons />`,
    registryDependencies: ['button', 'icon', 'input'],
    npmDependencies: [],
    docsPath: '/components/inline-edit',
    category: 'components',
  },
  {
    name: 'input-group',
    kind: 'component',
    title: 'Input Group',
    description:
      'One border around an input and the text, icons, buttons or select beside it, with one focus ring and error state.',
    keywords: ['input group', 'addon', 'prefix', 'suffix', 'currency', 'unit', 'copy button', 'search button'],
    selectors: ['el-input-group'],
    classNames: ['ElInputGroup', 'ElInputGroupAddon'],
    usage:
      '<el-input-group><span elInputGroupStart>$</span><el-input [(value)]="price" ariaLabel="Price" /></el-input-group>',
    registryDependencies: ['input'],
    npmDependencies: [],
    docsPath: '/components/input-group',
    category: 'components',
  },  {
    name: 'number-input',
    kind: 'component',
    title: 'Number Input',
    description:
      'A text field for quantities, prices and percentages: value is number | null, min, max, step and precision, arrow keys, Page Up/Down and Home/End, optional − and + buttons. Formats for the locale with Intl.NumberFormat (currency, units) when it loses focus and reads the locale decimal sign; the mouse wheel never changes it. role spinbutton; works with signal, reactive and template-driven forms.',
    keywords: ['number input', 'numeric', 'spinbutton', 'stepper', 'quantity', 'price', 'currency', 'amount', 'percentage', 'counter'],
    selectors: ['el-number-input'],
    classNames: ['ElNumberInput'],
    usage:
      '<el-number-input ariaLabel="Seats" [min]="1" [max]="50" [(value)]="seats" />',
    registryDependencies: ['field', 'icon'],
    npmDependencies: [],
    docsPath: '/components/number-input',
    category: 'components',
  },
  {
    name: 'otp-input',
    kind: 'component',
    title: 'One-time Code',
    description:
      'Boxes for a one-time code from SMS or an authenticator app, with one real input behind them so paste, autocomplete="one-time-code" autofill on iOS and Android, and screen readers see one field. length, digits or alphanumeric, an optional dash between groups and a completed output. Works with signal, reactive and template-driven forms.',
    keywords: ['otp', 'one-time code', 'one time password', 'verification code', '2fa', 'two-factor', 'pin', 'sms code', 'authenticator'],
    selectors: ['el-otp-input'],
    classNames: ['ElOtpInput'],
    usage:
      '<el-otp-input [separatorAfter]="3" (completed)="verify($event)" />',
    registryDependencies: ['field'],
    npmDependencies: [],
    docsPath: '/components/otp-input',
    category: 'components',
  },
  {
    name: 'password-input',
    kind: 'component',
    title: 'Password Input',
    description:
      'Password field for sign-in and sign-up: a show/hide button (aria-pressed) that keeps the caret and the same input element, autocomplete current-password or new-password for password managers, an optional Caps Lock hint and an optional strength meter fed a 0–4 score by your app (no scoring library). Works with signal, reactive and template-driven forms.',
    keywords: ['password', 'password input', 'show password', 'reveal', 'sign in', 'sign up', 'login', 'strength', 'caps lock', 'new password'],
    selectors: ['el-password-input'],
    classNames: ['ElPasswordInput'],
    usage:
      '<el-password-input autocomplete="new-password" [strength]="score()" [(value)]="password" />',
    registryDependencies: ['field', 'icon'],
    npmDependencies: [],
    docsPath: '/components/password-input',
    category: 'components',
  },

  {
    name: 'textarea',
    kind: 'component',
    title: 'Textarea',
    description:
      'Multi-line text field with autosize between min/max rows, character counter, and error state.',
    keywords: ['textarea', 'multiline', 'text area', 'comment', 'message', 'notes', 'autosize'],
    selectors: ['el-textarea'],
    classNames: ['ElTextarea'],
    usage:
      '<el-textarea [(value)]="notes" inputId="notes" autosize rows="3" maxRows="8" maxLength="500" showCount />',
    registryDependencies: ['field'],
    npmDependencies: [],
    docsPath: '/components/textarea',
    category: 'components',
  },
  {
    name: 'mentions',
    kind: 'component',
    title: 'Mentions',
    description:
      'Wraps a textarea or el-chat-input: typing @ (or any trigger) opens a suggestion list from options or a search function, inserts the pick as plain text, and keeps a list of mentioned ids.',
    keywords: ['mentions', 'mention', 'at mention', 'tag people', 'hashtag', 'autocomplete', 'textarea', 'comment'],
    selectors: ['el-mentions'],
    classNames: ['ElMentions'],
    usage: `<el-mentions [options]="people" [(mentions)]="mentionedIds">
  <el-textarea [(value)]="comment" ariaLabel="Comment" />
</el-mentions>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/mentions',
    category: 'components',
  },
  {
    name: 'tag-input',
    kind: 'component',
    title: 'Tag Input',
    description:
      'Several short values in one field, such as email recipients, labels or skills, shown as chips. Enter, a comma or paste adds tags and Backspace removes the last; the arrow keys move between tags and Delete removes one. max, allowDuplicates, a validate function and optional suggestions; added and removed tags are read out. Works with signal, reactive and template-driven forms.',
    keywords: ['tag input', 'tags', 'chips input', 'multi value', 'recipients', 'labels', 'skills', 'token field', 'multiple emails'],
    selectors: ['el-tag-input'],
    classNames: ['ElTagInput'],
    usage:
      '<el-tag-input [(value)]="labels" [suggestions]="allLabels" max="5" placeholder="Add a label" />',
    registryDependencies: ['chip', 'field'],
    npmDependencies: [],
    docsPath: '/components/tag-input',
    category: 'components',
  },
  {
    name: 'checkbox',
    kind: 'component',
    title: 'Checkbox',
    description: 'Labeled checkbox with checked, indeterminate, and required states.',
    keywords: ['checkbox', 'tick', 'boolean', 'agree'],
    selectors: ['el-checkbox'],
    classNames: ['ElCheckbox'],
    usage: `<el-checkbox [(checked)]="accepted" inputId="terms">
  Accept terms and conditions
</el-checkbox>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/checkbox',
    category: 'components',
  },
  {
    name: 'slide-toggle',
    kind: 'component',
    title: 'Slide Toggle',
    description: 'On/off switch with size, label position, and optional track/thumb icons.',
    keywords: ['switch', 'toggle', 'on off', 'settings'],
    selectors: ['el-slide-toggle'],
    classNames: ['ElSlideToggle'],
    usage: `<el-slide-toggle [(checked)]="enabled" inputId="notifications">
  Notifications
</el-slide-toggle>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/slide-toggle',
    category: 'components',
  },
  {
    name: 'tour',
    kind: 'component',
    title: 'Tour',
    description:
      'Points out parts of a page step by step, for onboarding and new features. Steps attach to any element with elTourTarget; the target is highlighted and scrolled into view, and the card is placed with the popover logic. Next, Back, Skip and Escape; finished and skipped outputs so the app can remember who has seen it. Missing targets are skipped.',
    keywords: ['tour', 'onboarding', 'walkthrough', 'coach marks', 'product tour', 'guide', 'steps'],
    selectors: ['el-tour', 'el-tour-step', '[elTourTarget]'],
    classNames: ['ElTour', 'ElTourStep', 'ElTourTarget'],
    usage: `<button elTourTarget="export">Export</button>
<el-tour #tour ariaLabel="Reports tour" (finished)="markSeen()">
  <el-tour-step target="export" title="Export a report">CSV or PDF, for the dates you picked.</el-tour-step>
</el-tour>`,
    registryDependencies: ['button', 'popover', 'motion'],
    npmDependencies: [],
    docsPath: '/components/tour',
    category: 'components',
  },
  {
    name: 'rating',
    kind: 'component',
    title: 'Rating',
    description:
      'Stars, or any pair of icons, to read a score or to set one, for product reviews and feedback forms. Editable it is a radio group with a label for each value and optional half steps; read-only it is one image named with the score and shows fractions such as 4.3. max, allowHalf, clearable, showValue, own icon, three sizes. Works with signal, reactive and template-driven forms.',
    keywords: ['rating', 'stars', 'star rating', 'review', 'score', 'feedback', 'hearts'],
    selectors: ['el-rating'],
    classNames: ['ElRating'],
    usage: '<el-rating ariaLabel="Your rating" [(value)]="stars" allowHalf />',
    registryDependencies: ['icon', 'field'],
    npmDependencies: [],
    docsPath: '/components/rating',
    category: 'components',
  },
  {
    name: 'questionnaire',
    kind: 'component',
    title: 'Questionnaire',
    description:
      'Asks one question at a time, for agents and onboarding: steps as data with single choice, several choices or free text, required questions with a message linked by aria-describedby, Skip for optional ones, Back, and a progress bar. Each step is a fieldset with a legend, and focus moves to the next legend. Number keys pick options, Enter goes on and Shift+Enter goes back. Layouts inline, card or in a dialog. Emits answer per step and complete with every answer; value is a model() keyed by question id, so it works with signal, reactive and template-driven forms.',
    keywords: ['questionnaire', 'survey', 'wizard', 'quiz', 'onboarding', 'question', 'multi-step', 'form', 'agent', 'clarifying questions'],
    selectors: ['el-questionnaire', '[elQuestionnaireDone]'],
    classNames: ['ElQuestionnaire'],
    usage: '<el-questionnaire [steps]="steps" [(value)]="answers" (complete)="save($event)" />',
    registryDependencies: ['button', 'dialog', 'icon', 'progress'],
    npmDependencies: [],
    docsPath: '/components/questionnaire',
    category: 'components',
  },
  {
    name: 'radio',
    kind: 'component',
    title: 'Radio',
    description: 'Single-choice radio group with labeled options.',
    keywords: ['radio', 'choice', 'option group'],
    selectors: ['el-radio', 'el-radio-group'],
    classNames: ['ElRadio', 'ElRadioGroup'],
    usage: `<el-radio-group [(value)]="contact" ariaLabel="Contact method">
  <el-radio value="email" inputId="contact-email">Email</el-radio>
  <el-radio value="phone" inputId="contact-phone">Phone</el-radio>
</el-radio-group>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/radio',
    category: 'components',
  },
  {
    name: 'select',
    kind: 'component',
    title: 'Select',
    description: 'Combobox with custom items, groups, and optional multi-select.',
    keywords: ['select', 'dropdown', 'combobox', 'picker', 'listbox'],
    selectors: ['el-select', 'el-select-item', 'el-select-group'],
    classNames: ['ElSelect', 'ElSelectItem', 'ElSelectGroup'],
    usage: `<el-select [(value)]="city" placeholder="Choose a city" ariaLabel="City">
  <el-select-item value="pune" label="Pune">Pune</el-select-item>
  <el-select-item value="mumbai" label="Mumbai">Mumbai</el-select-item>
</el-select>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/select',
    category: 'components',
  },
  {
    name: 'native-select',
    kind: 'component',
    title: 'Native Select',
    description:
      'A real <select> styled like the other inputs, with our chevron, sizes, error and disabled states, option groups, el-field integration and forms support. Keyboard and screen reader behaviour are the browser\'s.',
    keywords: ['native select', 'select', 'dropdown', 'html select', 'optgroup', 'form', 'mobile picker'],
    selectors: ['el-native-select'],
    classNames: ['ElNativeSelect'],
    usage: `<el-native-select [options]="shipping" [(value)]="method" placeholder="Choose shipping" ariaLabel="Shipping" />`,
    registryDependencies: ['icon', 'field'],
    npmDependencies: [],
    docsPath: '/components/native-select',
    category: 'components',
  },
  {
    name: 'autocomplete',
    kind: 'component',
    title: 'Autocomplete',
    description:
      'Editable combobox with filtered suggestions, keyboard navigation, and separate query vs value.',
    keywords: [
      'autocomplete',
      'combobox',
      'typeahead',
      'search',
      'filter',
      'suggest',
    ],
    selectors: ['el-autocomplete', 'el-autocomplete-item'],
    classNames: ['ElAutocomplete', 'ElAutocompleteItem'],
    usage: `<el-autocomplete [(value)]="country" placeholder="Search…" ariaLabel="Country">
  <el-autocomplete-item value="in" label="India">India</el-autocomplete-item>
  <el-autocomplete-item value="jp" label="Japan">Japan</el-autocomplete-item>
</el-autocomplete>`,
    registryDependencies: ['input', 'icon'],
    npmDependencies: [],
    docsPath: '/components/autocomplete',
    category: 'components',
  },
  {
    name: 'chip',
    kind: 'component',
    title: 'Chip',
    description: 'Assist, filter, and suggestion chips with optional color and icons.',
    keywords: ['chip', 'tag', 'filter'],
    selectors: ['el-chip'],
    classNames: ['ElChip'],
    usage: '<el-chip type="filter" [(selected)]="active">Filter</el-chip>',
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/chip',
    category: 'components',
  },
  {
    name: 'filter-bar',
    kind: 'component',
    title: 'Filter Bar',
    description:
      'Row of filter controls (select, autocomplete, input) with removable chips for applied filters, Clear all, and an announced result summary.',
    keywords: ['filter', 'filter bar', 'facets', 'refine', 'active filters', 'chips', 'toolbar', 'search filters'],
    selectors: ['el-filter-bar'],
    classNames: ['ElFilterBar'],
    usage: `<el-filter-bar ariaLabel="Order filters" [(filters)]="filters" summary="24 of 312 orders" (filterRemoved)="onRemoved($event)">
  <el-select [(value)]="status" ariaLabel="Status">…</el-select>
</el-filter-bar>`,
    registryDependencies: ['icon', 'button'],
    npmDependencies: [],
    docsPath: '/components/filter-bar',
    category: 'components',
  },
  {
    name: 'badge',
    kind: 'component',
    title: 'Badge',
    description:
      'Notification overlay or inline count pill for unread marks, NEW labels, and filter counts. Not a chip.',
    keywords: [
      'badge',
      'count',
      'notification',
      'dot',
      'unread',
      'pill',
      'indicator',
    ],
    selectors: ['el-badge'],
    classNames: ['ElBadge'],
    usage: `<el-badge [count]="8">
  <el-button variant="icon" iconStart="bell" ariaLabel="Notifications, 8 unread" />
</el-badge>
<el-button variant="outline">
  More filters
  <el-badge [count]="3" />
</el-button>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/badge',
    category: 'components',
  },
  {
    name: 'progress',
    kind: 'component',
    title: 'Progress',
    description: 'Line and circle progress indicators with determinate and indeterminate modes. The circle has a ring look and a liquid look that fills up to the value with a slow wave; reduced motion gives a flat surface.',
    keywords: ['progress', 'spinner', 'loading', 'percent', 'circle'],
    selectors: ['el-progress', 'el-progress-circle'],
    classNames: ['ElProgress', 'ElProgressCircle'],
    usage: `<el-progress [value]="42" showValue />
<el-progress-circle [value]="72" showValue />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/progress',
    category: 'components',
  },
  {
    name: 'slider',
    kind: 'component',
    title: 'Slider',
    description: 'Horizontal single or range value picker with step, ticks, and labels.',
    keywords: ['slider', 'range', 'volume', 'input range'],
    selectors: ['el-slider'],
    classNames: ['ElSlider'],
    usage: `<el-slider [(value)]="volume" [min]="0" [max]="100" showValue />
<el-slider range [(start)]="minPrice" [(end)]="maxPrice" [step]="5" showTicks showValue />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/slider',
    category: 'components',
  },
  {
    name: 'carousel',
    kind: 'component',
    title: 'Carousel',
    description: 'Slide carousel with prev/next, dots, loop, autoplay, peek, and drag.',
    keywords: ['carousel', 'slideshow', 'gallery', 'swiper'],
    selectors: ['el-carousel', 'el-carousel-slide'],
    classNames: ['ElCarousel', 'ElCarouselSlide'],
    usage: `<el-carousel [(index)]="i" loop ariaLabel="Screenshots">
  <el-carousel-slide>One</el-carousel-slide>
  <el-carousel-slide>Two</el-carousel-slide>
</el-carousel>`,
    registryDependencies: ['icon', 'button', 'motion'],
    npmDependencies: [],
    docsPath: '/components/carousel',
    category: 'components',
  },
  {
    name: 'avatar',
    kind: 'component',
    title: 'Avatar',
    description: 'Circular image, initials, or icon mark for people and accounts.',
    keywords: ['avatar', 'profile', 'user', 'initials', 'photo'],
    selectors: ['el-avatar'],
    classNames: ['ElAvatar'],
    usage: `<el-avatar src="/avatar.jpg" alt="Jane Doe" />
<el-avatar initials="JD" alt="Jane Doe" />
<el-avatar icon="user" alt="Account" />`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/avatar',
    category: 'components',
  },
  {
    name: 'initials',
    kind: 'pipe',
    title: 'Initials',
    description: 'Uppercase initials from the first and last words of a name.',
    keywords: ['initials', 'name', 'avatar'],
    selectors: ['elInitials'],
    classNames: ['ElInitialsPipe'],
    usage: `{{ name | elInitials }}`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/user-profile',
    category: 'components',
  },
  {
    name: 'user-profile',
    kind: 'component',
    title: 'User Profile',
    description: 'User identity with an avatar, name, optional details and projected actions.',
    keywords: ['user', 'profile', 'avatar', 'identity', 'contact'],
    selectors: ['el-user-profile'],
    classNames: ['ElUserProfile'],
    usage: `<el-user-profile name="Mara Okafor" subtitle="Engineering manager" email="mara@example.com" />`,
    registryDependencies: ['avatar', 'initials'],
    npmDependencies: [],
    docsPath: '/components/user-profile',
    category: 'components',
  },
  {
    name: 'key-value',
    kind: 'component',
    title: 'Key-Value',
    description:
      'Read-only list of labelled values (order details, settings, resource metadata) with horizontal or stacked layout and an optional copy button per value.',
    keywords: ['key value', 'description list', 'details', 'metadata', 'properties', 'dl', 'copy'],
    selectors: ['el-key-value', 'el-key-value-item'],
    classNames: ['ElKeyValue', 'ElKeyValueItem'],
    usage: `<el-key-value ariaLabel="Order details" divided>
  <el-key-value-item label="Order">#10482</el-key-value-item>
  <el-key-value-item label="Placed">12 Dec 2026, 14:05</el-key-value-item>
  <el-key-value-item label="Tracking number" copyable mono>1Z999AA10123456784</el-key-value-item>
</el-key-value>`,
    registryDependencies: ['button', 'icon'],
    npmDependencies: [],
    docsPath: '/components/key-value',
    category: 'components',
  },
  {
    name: 'code-block',
    kind: 'component',
    title: 'Code Block',
    description:
      'Code on the page with a copy button that copies exactly the code. Optional file name bar, line numbers that are not copied or read out, and marked lines such as "2,4-6". No highlighter inside: pass a highlighter function that returns tokens to colour the code. Long lines scroll inside the block, which then takes keyboard focus.',
    keywords: ['code', 'code block', 'snippet', 'pre', 'syntax', 'copy', 'line numbers', 'highlight'],
    selectors: ['el-code-block'],
    classNames: ['ElCodeBlock'],
    usage: '<el-code-block filename="app.config.ts" [code]="code" lineNumbers highlightLines="6" />',
    registryDependencies: ['button', 'icon'],
    npmDependencies: [],
    docsPath: '/components/code-block',
    category: 'components',
  },
  {
    name: 'diff',
    kind: 'component',
    title: 'Diff',
    description:
      'Shows what changed between two texts, or a unified diff from git: a line diff written from scratch (Myers) with word-level highlights inside changed lines, unified or split view, long unchanged runs folded and not rendered, + and − signs with screen reader labels, and the el-code-block highlighter for colours.',
    keywords: ['diff', 'compare', 'changes', 'patch', 'unified diff', 'side by side', 'code review', 'git'],
    selectors: ['el-diff'],
    classNames: ['ElDiff'],
    usage: '<el-diff [before]="oldConfig" [after]="newConfig" view="split" filename="settings.ts" />',
    registryDependencies: ['code-block'],
    npmDependencies: [],
    docsPath: '/components/diff',
    category: 'components',
  },
  {
    name: 'markdown',
    kind: 'component',
    title: 'Markdown',
    description:
      'Renders markdown as safe HTML, for model replies and text people write. Its own parser, no package: headings, paragraphs, emphasis, strikethrough, inline code, links, nested and task lists, quotes, fenced code (el-code-block) and tables. Raw HTML shows as text; links keep only http, https, mailto and relative URLs and get rel="noopener noreferrer". streaming keeps finished blocks in place as text arrives and hides an open ** or a half-written table. With sources, [^1]-style references become el-citation chips. Renders on the server.',
    keywords: ['markdown', 'md', 'commonmark', 'gfm', 'rich text', 'chat reply', 'llm', 'agent', 'streaming', 'render'],
    selectors: ['el-markdown'],
    classNames: ['ElMarkdown'],
    usage: '<el-markdown [source]="reply().text" [streaming]="reply().streaming" [sources]="reply().sources" />',
    registryDependencies: ['code-block', 'citation'],
    npmDependencies: [],
    docsPath: '/components/markdown',
    category: 'components',
  },
  {
    name: 'json-viewer',
    kind: 'component',
    title: 'JSON Viewer',
    description:
      'A folding tree of a JSON value, for API responses, tool output and settings: types in colour, nesting opened to expandDepth, long strings cut with a control to show the rest, and objects or arrays with more than pageSize children (100 by default) split into pages that render only when opened. Each row copies its value or its path ($.user.roles[0]) with a button or the C and P keys. Follows the ARIA tree pattern: one tab stop, arrow keys move and fold, Home, End and * for siblings.',
    keywords: ['json', 'json viewer', 'tree', 'inspector', 'api response', 'object', 'payload', 'tool output', 'debug'],
    selectors: ['el-json-viewer'],
    classNames: ['ElJsonViewer'],
    usage: '<el-json-viewer [value]="response()" rootLabel="response" [expandDepth]="2" />',
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/json-viewer',
    category: 'components',
  },
  {
    name: 'rich-text',
    kind: 'component',
    title: 'Rich Text',
    description:
      'A small rich text editor written from scratch on contenteditable with its own document model: paragraphs, bold, italic, bulleted and numbered lists and links, a toolbar with arrow-key navigation and shortcuts, undo and redo, and paste that keeps only that formatting. value is sanitised HTML or markdown.',
    keywords: ['rich text', 'editor', 'wysiwyg', 'contenteditable', 'markdown', 'html', 'formatting', 'toolbar', 'form'],
    selectors: ['el-rich-text'],
    classNames: ['ElRichText'],
    usage: '<el-rich-text [(value)]="notes" ariaLabel="Release notes" placeholder="Write the release notes" />',
    registryDependencies: ['markdown', 'icon'],
    npmDependencies: [],
    docsPath: '/components/rich-text',
    category: 'components',
  },
  {
    name: 'citation',
    kind: 'component',
    title: 'Citation',
    description:
      'A numbered citation inside an answer. It is a link to the source (a button when there is no URL) named "Source 2: Refund policy", and on hover or keyboard focus opens a hover card with the site, title and snippet; Escape closes it. The site comes from site or the host name of url; favicon or an elSourceIcon template replaces the globe. The label is a template for translation. el-markdown uses it for [^1] references.',
    keywords: ['citation', 'source', 'reference', 'footnote', 'ai', 'agent', 'llm', 'answer', 'hover card'],
    selectors: ['el-citation', 'ng-template[elSourceIcon]'],
    classNames: ['ElCitation', 'ElSourceIcon'],
    usage: 'Refunds take 5 to 10 days <el-citation [index]="2" [source]="sources[1]" />.',
    registryDependencies: ['hover-card', 'icon'],
    npmDependencies: [],
    docsPath: '/components/sources',
    category: 'components',
  },
  {
    name: 'sources',
    kind: 'component',
    title: 'Sources',
    description:
      'The sources an answer used, folded under one line ("Used 5 sources") built on el-collapsible. Each item has the number its citations show, a link that opens in a new tab (plain text without a URL) and its site. Same ElSource objects as el-citation. Labels are inputs for translation.',
    keywords: ['sources', 'citations', 'references', 'ai', 'agent', 'llm', 'answer', 'collapsible', 'links'],
    selectors: ['el-sources'],
    classNames: ['ElSources'],
    usage: '<el-sources [sources]="sources" />',
    registryDependencies: ['citation', 'collapsible', 'icon'],
    npmDependencies: [],
    docsPath: '/components/sources',
    category: 'components',
  },
  {
    name: 'reasoning',
    kind: 'component',
    title: 'Reasoning',
    description:
      'Shows the model\'s reasoning while it streams, then folds away so the answer stays in front. Open with a shimmering "Thinking" title while streaming; when streaming turns false it folds once to "Thought for 12 s", unless the reader opened or closed it on purpose. Built on el-collapsible, so the reader can open it again. Titles are inputs for translation. Screen readers hear the title and state, not each streamed word.',
    keywords: ['reasoning', 'thinking', 'thoughts', 'chain of thought', 'ai', 'agent', 'llm', 'collapsible', 'streaming'],
    selectors: ['el-reasoning'],
    classNames: ['ElReasoning'],
    usage: `<el-reasoning [streaming]="thinking()" [duration]="seconds()">
  <el-markdown [source]="reasoning()" [streaming]="thinking()" />
</el-reasoning>`,
    registryDependencies: ['collapsible', 'icon', 'shiny-text', 'motion'],
    npmDependencies: [],
    docsPath: '/components/reasoning',
    category: 'components',
  },
  {
    name: 'card',
    kind: 'component',
    title: 'Card',
    description: 'Presentational card with media, header, content, and footer slots.',
    keywords: ['card', 'panel', 'tile', 'surface'],
    selectors: ['el-card'],
    classNames: ['ElCard'],
    usage: `<el-card appearance="outlined">
  <div elCardHeader>
    <div elCardTitle>Title</div>
    <div elCardDescription>Optional description</div>
  </div>
  <div elCardContent>Body</div>
  <div elCardFooter>Actions</div>
</el-card>
<el-card size="compact">
  <el-icon elCardMedia name="file-lines" />
  <div elCardHeader>report.pdf</div>
  <div elCardContent>2.4 MB</div>
  <div elCardFooter>…</div>
</el-card>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/card',
    category: 'components',
  },
  {
    name: 'stat',
    kind: 'component',
    title: 'Stat',
    description:
      'Single metric with label, value, signed delta coloured by whether the change is good, and slots for a sparkline and an action.',
    keywords: ['stat', 'stats', 'metric', 'kpi', 'dashboard', 'delta', 'trend', 'sparkline'],
    selectors: ['el-stat'],
    classNames: ['ElStat'],
    usage: `<el-stat label="Monthly revenue" value="$48,210" delta="+12.4%" deltaLabel="vs November" />
<el-stat label="p95 latency" value="182 ms" delta="-38 ms" invertTrend appearance="outlined" />`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/stat',
    category: 'components',
  },
  {
    name: 'charts/core',
    kind: 'component',
    title: 'Charts core',
    description:
      'What every chart shares: scale.ts with the scale, tick, path, stack, time-axis and colour functions (chartColor reads --el-color-chart-1 to -8), el-chart-legend, el-chart-tooltip and el-chart-table, the table every chart writes its data into for screen readers. chart-export.ts saves any chart as an SVG (text as text, theme colours written in) or a PNG at 2x and copies its data as CSV, behind exportSvg(), exportPng() and copyData() on every chart; el-chart-toolbar is an optional toolbar with a download menu, copy data, the table view and zoom reset. Each chart lists it as a dependency, so it is copied once. chart-sync.ts holds the syncId groups (ElChartSync), and the elChartHighlight directive links a table row, list item or card to them: hovering or focusing it moves the crosshair of those charts, and it gets el-chart-highlight--active while a chart points at its row. Use it on its own to build a chart of yours.',
    keywords: ['chart', 'charts', 'scale', 'ticks', 'legend', 'tooltip', 'data table', 'axis', 'svg path', 'data visualization', 'export', 'png', 'svg', 'csv', 'toolbar', 'synced charts', 'linked highlight'],
    selectors: ['el-chart-legend', 'el-chart-tooltip', 'el-chart-table', 'el-chart-toolbar', '[elChartHighlight]'],
    classNames: ['ElChartLegend', 'ElChartTooltip', 'ElChartTable', 'ElChartToolbar', 'ElChartSync', 'ElChartHighlight'],
    usage: `import { linearScale, niceTicks, linePath } from './ui/charts/core/scale';

<el-chart-legend [items]="[{ label: 'Paid', color: 'var(--el-color-chart-1)' }]" />`,
    registryDependencies: ['theme'],
    npmDependencies: [],
    docsPath: '/charts',
    category: 'charts',
  },
  {
    name: 'charts/chart',
    kind: 'component',
    title: 'Chart',
    description:
      'Bar, line or area chart over categories or dates, drawn in SVG with no chart library. Series side by side, stacked, or stacked to 100% (stacked="expand", percent axis); a time axis with round dates; stays smooth with 1,000 points. Bars run up or sideways (orientation="horizontal", wrapping long category names), go below an emphasised zero line, take barRadius for rounded outer ends, valueLabels inside or outside (stack totals outside) and activeIndex to dim all but one row. Each series can set its own type (bars with a line), and a series with axis set to right gets a second y axis with y2Min, y2Max and y2Format; axis titles (xTitle, yTitle, y2Title), yTicks and yScale="log". Pressing a legend item (aria-pressed) switches its series off (hiddenSeries, a model, with legendClick) and the axes rescale; hovering a series or legend item dims the others; pointClick on click, tap or Enter; Up and Down pick a series with the keyboard. references draws target lines, bands between two values (behind the series) and event markers at a category or date, in colour roles, dashed or solid, listed in the data table and the description. range (a model: dates on a time axis, row indexes on categories) sets the part of the x axis on screen, for a 7, 30 or 90 day select; zoom adds zoom out, zoom in and reset controls above the plot, the + and - keys, Ctrl or Cmd with the wheel, pinch, drag to pan and double-click to reset; el-chart-brush is an overview under the chart whose window, with two slider thumbs, shares range. drillable makes a click or Enter on a category emit drillDown; el-chart-drill keeps the path of opened categories as an el-breadcrumb that goes back up, moves focus to the new level and back to the category it came from, and zooms in or out between levels (at once under reduced motion). annotations pins numbered notes to points or dates; a pin opens the note, annotationsEditable adds Edit and Delete (annotationEdit, annotationDelete), and the notes are listed in the data table and the description. axisLabelButtons makes the category labels pressable, one tab stop with the arrow keys between them, emitting axisLabelClick. Charts with the same syncId share the crosshair, tooltip and zoomed range (ElChartSync in charts/core), and only the chart with keyboard focus announces its values. Bars grow, lines draw and areas fill in once, the first time the chart scrolls into view, and after that new data moves the marks and axes from the old values to the new ones, starting from where they are if data changes mid-way (animate, off under reduced motion); tooltipIndicator (square, dot, line, dashed), tooltipHideLabel, tooltipHideIndicator and tooltipTemplate for custom tooltip content. Lines and areas take curve (linear, monotone without overshoot, step, step-before, step-after), dots (hover, all, last, none), pointLabels that leave out labels that would overlap, fill (solid, gradient, none) and gaps (gap or connect). Axes with round ticks, grid, legend and a tooltip that follows the pointer or the arrow keys; the data is also a table for screen readers. Series colours come from --el-color-chart-1 to -8.',
    keywords: ['chart', 'charts', 'graph', 'bar chart', 'horizontal bar chart', 'line chart', 'area chart', 'stacked bar', '100% stacked', 'combo chart', 'dual axis', 'log scale', 'reference line', 'target line', 'event marker', 'zoom', 'pan', 'brush', 'time range', 'drill down', 'drill-down', 'breadcrumb', 'annotation', 'chart notes', 'clickable axis labels', 'synced charts', 'shared crosshair', 'chart animation', 'custom tooltip', 'smooth line', 'step chart', 'time series', 'axis', 'tooltip', 'legend', 'dashboard', 'data visualization', 'svg'],
    selectors: ['el-chart', 'el-chart-brush', 'el-chart-drill'],
    classNames: ['ElChart', 'ElChartBrush', 'ElChartDrill'],
    usage: `<el-chart
  label="Invoices paid per month"
  [data]="months"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  xLabel="Month"
/>`,
    registryDependencies: ['charts/core', 'motion', 'breadcrumb'],
    npmDependencies: [],
    docsPath: '/charts/chart',
    category: 'charts',
  },
  {
    name: 'charts/sparkline',
    kind: 'component',
    title: 'Sparkline',
    description:
      'A small line, area or bar trend with no axes, as wide as its container, for the slot of el-stat. Screen readers hear one sentence: the label, the first and last value, the low and the high.',
    keywords: ['sparkline', 'trend', 'mini chart', 'stat', 'kpi', 'chart'],
    selectors: ['el-sparkline'],
    classNames: ['ElSparkline'],
    usage: '<el-sparkline label="Daily sign-ups, last 14 days" [data]="[61, 58, 70, 74, 69, 81, 88]" />',
    registryDependencies: ['charts/core'],
    npmDependencies: [],
    docsPath: '/charts/sparkline',
    category: 'charts',
  },
  {
    name: 'charts/donut',
    kind: 'component',
    title: 'Donut Chart',
    description:
      'Shares of a total as slices of a ring or a pie (hole 0), with the total in the middle, optional outside labels with leader lines, small slices folded into Other, and every label, value and percentage written out in its legend, which goes right of the ring (wrapping under it), top, bottom or out of sight (legendPosition), can list only the first rows with the rest behind a + N more popover (legendMax), and takes a row template (legendTemplate). The slices sweep in clockwise the first time the chart is seen and move to their new size when the data changes (animate, off under reduced motion). Arrow keys pull out one slice at a time.',
    keywords: ['donut chart', 'pie chart', 'share', 'proportion', 'ring', 'chart'],
    selectors: ['el-donut-chart'],
    classNames: ['ElDonutChart'],
    usage: `<el-donut-chart
  label="Payments by method, March"
  totalLabel="payments"
  [data]="[{ label: 'Card', value: 1240 }, { label: 'Bank transfer', value: 460 }]"
/>`,
    registryDependencies: ['charts/core', 'motion'],
    npmDependencies: [],
    docsPath: '/charts/donut',
    category: 'charts',
  },
  {
    name: 'charts/gauge',
    kind: 'component',
    title: 'Gauge',
    description:
      'One value against a range as a half ring, with the value in the middle and the ends of the range below. role="meter" with the formatted value as aria-valuetext.',
    keywords: ['gauge', 'meter', 'dial', 'usage', 'quota', 'chart'],
    selectors: ['el-gauge'],
    classNames: ['ElGauge'],
    usage: '<el-gauge label="Storage used" [value]="72" />',
    registryDependencies: ['charts/core'],
    npmDependencies: [],
    docsPath: '/charts/gauge',
    category: 'charts',
  },
  {
    name: 'charts/radial-bar',
    kind: 'component',
    title: 'Radial Bar Chart',
    description:
      'A few values against one maximum as concentric bars, with the first value in the middle and every value written out in the legend. The bars sweep in the first time the chart is seen and move to their new length when the data changes (animate, off under reduced motion). Arrow keys step through the bars.',
    keywords: ['radial bar chart', 'radial chart', 'progress ring', 'goal', 'quota', 'chart'],
    selectors: ['el-radial-bar-chart'],
    classNames: ['ElRadialBarChart'],
    usage: `<el-radial-bar-chart
  label="Quarter targets"
  centreLabel="of goal"
  [data]="[{ label: 'Revenue', value: 82 }, { label: 'New accounts', value: 64 }]"
/>`,
    registryDependencies: ['charts/core', 'motion'],
    npmDependencies: [],
    docsPath: '/charts/radial-bar',
    category: 'charts',
  },
  {
    name: 'charts/scatter',
    kind: 'component',
    title: 'Scatter Chart',
    description:
      'Points on two value axes, in one or more series; a size per point draws bubbles. Tooltip on the nearest point, arrow keys step through the points, and the data is also a table. Stays smooth with 1,000 points.',
    keywords: ['scatter chart', 'scatter plot', 'bubble chart', 'correlation', 'x y chart', 'chart'],
    selectors: ['el-scatter-chart'],
    classNames: ['ElScatterChart'],
    usage: `<el-scatter-chart
  label="Price against rating"
  xLabel="Price"
  yLabel="Rating"
  [series]="[{ label: 'Products', points: [{ x: 12, y: 4.1 }, { x: 30, y: 4.6 }] }]"
/>`,
    registryDependencies: ['charts/core'],
    npmDependencies: [],
    docsPath: '/charts/scatter',
    category: 'charts',
  },
  {
    name: 'charts/radar',
    kind: 'component',
    title: 'Radar Chart',
    description:
      'Several measures of one or more things on axes around a centre, each series a closed shape. Tooltip per axis, arrow keys step through the axes, and the data is also a table.',
    keywords: ['radar chart', 'spider chart', 'web chart', 'polar chart', 'skills', 'chart'],
    selectors: ['el-radar-chart'],
    classNames: ['ElRadarChart'],
    usage: `<el-radar-chart
  label="Skills by team"
  [axes]="['Design', 'Frontend', 'Backend', 'Testing', 'Ops']"
  [series]="[{ label: 'Team A', values: [4, 5, 3, 4, 2] }]"
/>`,
    registryDependencies: ['charts/core'],
    npmDependencies: [],
    docsPath: '/charts/radar',
    category: 'charts',
  },
  {
    name: 'charts/heatmap',
    kind: 'component',
    title: 'Heatmap',
    description:
      'Values on a grid of rows and columns as colour steps from light to dark (levels, color), such as sign-ups by weekday and hour, with optional values in the cells. Given days ({ date, value }), it draws a contribution calendar: one column per week, Monday or Sunday first. Tooltip, arrow keys between cells with announcements, a Less to More key, and the data as a table.',
    keywords: ['heatmap', 'heat map', 'contribution calendar', 'calendar heatmap', 'matrix', 'grid', 'activity', 'chart'],
    selectors: ['el-heatmap'],
    classNames: ['ElHeatmap'],
    usage: `<el-heatmap
  label="Sign-ups by weekday and time"
  [rows]="['Mon', 'Tue']"
  [columns]="['00:00', '12:00']"
  [values]="[[2, 34], [1, 38]]"
/>`,
    registryDependencies: ['charts/core'],
    npmDependencies: [],
    docsPath: '/charts/heatmap',
    category: 'charts',
  },
  {
    name: 'container',
    kind: 'component',
    title: 'Container',
    description: 'Centered layout container with a max width.',
    keywords: ['container', 'layout', 'page width', 'wrapper'],
    selectors: ['el-container'],
    classNames: ['ElContainer'],
    usage: '<el-container size="lg">Page content</el-container>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/container',
    category: 'layout',
  },
  {
    name: 'stack',
    kind: 'component',
    title: 'Stack',
    description: 'Vertical or horizontal stack with gap tokens.',
    keywords: ['stack', 'flex', 'layout', 'column', 'row', 'gap'],
    selectors: ['el-stack'],
    classNames: ['ElStack'],
    usage: `<el-stack gap="4">
  <div>One</div>
  <div>Two</div>
</el-stack>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/stack',
    category: 'layout',
  },
  {
    name: 'grid',
    kind: 'component',
    title: 'Grid',
    description: 'Responsive CSS grid with column and gap controls.',
    keywords: ['grid', 'layout', 'columns', 'tiles'],
    selectors: ['el-grid'],
    classNames: ['ElGrid'],
    usage: `<el-grid [columns]="3" gap="4">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</el-grid>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/grid',
    category: 'layout',
  },
  {
    name: 'masonry',
    kind: 'component',
    title: 'Masonry',
    description:
      'Columns of uneven-height items packed without gaps (cards, notes, image tiles). Keeps DOM order, re-packs when items resize, fixed columns or minColumnWidth.',
    keywords: ['masonry', 'pinterest', 'waterfall', 'layout', 'columns', 'cards', 'tiles', 'gallery'],
    selectors: ['el-masonry'],
    classNames: ['ElMasonry'],
    usage: `<el-masonry minColumnWidth="16rem" gap="4">
  @for (note of notes; track note.id) {
    <el-card>{{ note.text }}</el-card>
  }
</el-masonry>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/masonry',
    category: 'layout',
  },
  {
    name: 'aspect-ratio',
    kind: 'component',
    title: 'Aspect Ratio',
    description: 'Locks child content to a width/height ratio.',
    keywords: ['aspect ratio', '16/9', 'media', 'layout'],
    selectors: ['el-aspect-ratio'],
    classNames: ['ElAspectRatio'],
    usage: `<el-aspect-ratio ratio="16/9">
  <img src="/cover.jpg" alt="" style="width: 100%; height: 100%; object-fit: cover" />
</el-aspect-ratio>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/aspect-ratio',
    category: 'layout',
  },
  {
    name: 'image',
    kind: 'component',
    title: 'Image',
    description:
      'Image with lazy loading, fixed aspect ratio, a loading placeholder, and a fallback source or icon when loading fails.',
    keywords: ['image', 'img', 'picture', 'photo', 'lazy', 'fallback', 'thumbnail'],
    selectors: ['el-image'],
    classNames: ['ElImage'],
    usage: `<el-image src="/photos/lake.jpg" alt="Lake with hills at sunrise" ratio="16/9" />
<el-image [src]="product.photo" fallbackSrc="/img/no-photo.svg" alt="Product photo" ratio="1" fit="contain" />`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/image',
    category: 'components',
  },
  {
    name: 'qr-code',
    kind: 'component',
    title: 'QR Code',
    description:
      'A QR code drawn as one SVG path from a string, with an optional image in the middle. The encoder is included and has no dependencies: byte mode (UTF-8), versions 1 to 40 chosen by length, error correction L, M, Q or H (H by default when there is an image), Reed-Solomon and mask scoring. Dark modules use a colour role on a light tile, also in dark mode unless tone is theme. The SVG has role="img" and is named after the encoded text or a label.',
    keywords: ['qr', 'qr code', 'barcode', '2d code', 'scan', 'share link', 'wifi', 'ticket', 'svg'],
    selectors: ['el-qr-code'],
    classNames: ['ElQrCode'],
    usage: `<el-qr-code value="https://example.com/tickets/2049" />
<el-qr-code [value]="shareUrl()" [size]="200" image="/logo.svg" label="Scan to open this page on your phone" />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/qr-code',
    category: 'components',
  },
  {
    name: 'gallery',
    kind: 'component',
    title: 'Gallery',
    description:
      'A grid of thumbnails that opens each picture in a full-screen lightbox with previous and next buttons, zoom, a caption and a strip of thumbnails. The lightbox is a modal dialog: focus stays inside, arrow keys (flipped in right to left), Home and End move, a touch swipe turns the picture, + and - zoom, and Escape closes it and puts focus back on the thumbnail. Loop, zoom scale and the thumbnail ratio are inputs; open and index are two-way models. Under reduced motion pictures change without a slide.',
    keywords: ['gallery', 'lightbox', 'image gallery', 'photo gallery', 'thumbnails', 'zoom', 'slideshow'],
    selectors: ['el-gallery'],
    classNames: ['ElGallery'],
    usage: `<el-gallery
  label="Photos of the flat"
  [items]="[
    { src: '/photos/kitchen.jpg', thumb: '/photos/kitchen-small.jpg', alt: 'Kitchen with a window over the sink', caption: 'Kitchen' },
    { src: '/photos/bedroom.jpg', thumb: '/photos/bedroom-small.jpg', alt: 'Bedroom with a double bed' }
  ]"
/>`,
    registryDependencies: ['image', 'icon', 'button', 'motion', 'overlay'],
    npmDependencies: [],
    docsPath: '/components/gallery',
    category: 'components',
  },
  {
    name: 'image-compare',
    kind: 'component',
    title: 'Image Compare',
    description:
      'Two images on top of each other with a draggable divider, for before and after edits, redesigns or restorations. Horizontal (before on the inline-start side) or vertical (before on top). The divider is a labelled slider: drag it or press anywhere on the picture, or use the arrow keys, Page Up and Page Down, Home and End. Position is a two-way model in percent; right to left pages put before on the right.',
    keywords: ['image compare', 'before after', 'comparison slider', 'compare', 'divider', 'photo edit', 'juxtapose'],
    selectors: ['el-image-compare'],
    classNames: ['ElImageCompare'],
    usage: '<el-image-compare before="/photos/raw.jpg" after="/photos/graded.jpg" beforeAlt="Unedited photo of the harbour" afterAlt="Colour graded photo of the harbour" ratio="16 / 9" />',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/image-compare',
    category: 'components',
  },
  {
    name: 'scroll-area',
    kind: 'component',
    title: 'Scroll Area',
    description: 'Accessible scrollable region for overflow content.',
    keywords: ['scroll', 'overflow', 'panel'],
    selectors: ['el-scroll-area'],
    classNames: ['ElScrollArea'],
    usage: `<el-scroll-area ariaLabel="Notes" style="height: 12rem">
  Long content…
</el-scroll-area>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/scroll-area',
    category: 'layout',
  },
  {
    name: 'separator',
    kind: 'component',
    title: 'Separator',
    description: 'Horizontal or vertical rule for grouping content.',
    keywords: ['separator', 'divider', 'hr', 'rule'],
    selectors: ['el-separator'],
    classNames: ['ElSeparator'],
    usage: `<el-separator />
<el-separator orientation="vertical" />`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/separator',
    category: 'layout',
  },
  {
    name: 'resizable',
    kind: 'component',
    title: 'Resizable',
    description: 'Draggable accessible split panels. Nest groups for split-pane layouts (sidebar | editor / terminal).',
    keywords: ['resizable', 'split', 'pane', 'split pane', 'splitter', 'split view', 'layout', 'handle'],
    selectors: ['el-resizable', 'el-resizable-panel', 'el-resizable-handle'],
    classNames: ['ElResizable', 'ElResizablePanel', 'ElResizableHandle'],
    usage: `<el-resizable>
  <el-resizable-panel [defaultSize]="30" [min]="15">A</el-resizable-panel>
  <el-resizable-handle />
  <el-resizable-panel [min]="20">B</el-resizable-panel>
</el-resizable>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/resizable',
    category: 'layout',
  },
  {
    name: 'list',
    kind: 'component',
    title: 'List',
    description: 'Stacked rows with leading, title, description, and trailing slots. Optional virtual window.',
    keywords: ['list', 'rows', 'inbox', 'virtual'],
    selectors: ['el-list', 'el-list-item'],
    classNames: ['ElList', 'ElListItem', 'ElListItemDef'],
    usage: `<el-list ariaLabel="Inbox">
  <el-list-item>
    <el-avatar elListLeading initials="AL" alt="Ada Lovelace" />
    <span elListTitle>Ada Lovelace</span>
    <span elListDescription>Analytical Engine notes</span>
    <span elListTrailing>09:12</span>
  </el-list-item>
</el-list>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/list',
    category: 'components',
  },
  {
    name: 'item',
    kind: 'component',
    title: 'Item',
    description:
      'One row with media (icon, avatar or image), a title, a description and trailing actions: the building block of settings lists, pickers and search results. Variants plain, outline and muted; sizes sm and md. Put the title on an <a> or a <button> and the whole row clicks it, while buttons in elItemActions stay separately reachable and named. el-item-group makes a list with lines between the rows.',
    keywords: ['item', 'row', 'list row', 'settings row', 'media object', 'search result', 'picker row', 'list item'],
    selectors: ['el-item', 'el-item-group', '[elItemMedia]', '[elItemTitle]', '[elItemDescription]', '[elItemActions]'],
    classNames: ['ElItem', 'ElItemGroup', 'ElItemMedia', 'ElItemTitle', 'ElItemDescription', 'ElItemActions'],
    usage: `<el-item-group>
  <el-item>
    <el-icon elItemMedia [icon]="keyIcon" />
    <span elItemTitle>Two-factor sign-in</span>
    <span elItemDescription>Authenticator app added 3 Dec</span>
    <div elItemActions><el-button variant="outline" size="sm">Manage</el-button></div>
  </el-item>
</el-item-group>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/item',
    category: 'components',
  },
  {
    name: 'tree',
    kind: 'component',
    title: 'Tree',
    description: 'File-manager tree with expand, cascade checkboxes, row actions, and optional virtual rows.',
    keywords: ['tree', 'hierarchy', 'files', 'nested', 'folder', 'file manager'],
    selectors: ['el-tree', 'el-tree-item'],
    classNames: ['ElTree', 'ElTreeItem', 'ElTreeNodeDef'],
    usage: `<el-tree [(expanded)]="open" ariaLabel="Project files">
  <el-tree-item value="src" label="src">
    <el-icon elTreeLeading name="folder" />
    <el-tree-item value="app-ts" label="app.ts">
      <el-icon elTreeLeading name="file-code" />
    </el-tree-item>
  </el-tree-item>
</el-tree>`,
    registryDependencies: ['icon', 'checkbox', 'button'],
    npmDependencies: [],
    docsPath: '/components/tree',
    category: 'components',
  },
  {
    name: 'tree-select',
    kind: 'component',
    title: 'Tree Select',
    description: 'Select whose options are a tree: search that opens the path to each match, single or multiple choice with cascading checkboxes and chips, and children loaded on demand.',
    keywords: ['tree select', 'tree', 'select', 'hierarchy', 'cascading', 'nested options', 'multi-select', 'form'],
    selectors: ['el-tree-select'],
    classNames: ['ElTreeSelect'],
    usage: `<el-tree-select
  [nodes]="regions"
  [(value)]="picked"
  multiple
  ariaLabel="Regions"
  placeholder="Choose regions"
/>`,
    registryDependencies: ['tree', 'chip', 'icon'],
    npmDependencies: [],
    docsPath: '/components/tree-select',
    category: 'components',
  },
  {
    name: 'cascader',
    kind: 'component',
    title: 'Cascader',
    description: 'Pick a path through nested options, such as country, region and city: columns that open as you pick, search that lists full paths, single or multiple picks, children loaded on demand, and one list with a Back button when narrow.',
    keywords: ['cascader', 'cascade', 'nested select', 'path', 'columns', 'hierarchy', 'multi-select', 'form'],
    selectors: ['el-cascader'],
    classNames: ['ElCascader'],
    usage: `<el-cascader
  [options]="areas"
  [(value)]="area"
  ariaLabel="Delivery area"
  placeholder="Choose an area"
/>`,
    registryDependencies: ['chip', 'icon'],
    npmDependencies: [],
    docsPath: '/components/cascader',
    category: 'components',
  },
  {
    name: 'sortable-list',
    kind: 'component',
    title: 'Sortable List',
    description: 'Reorderable list with a drag handle per row: pointer drag, keyboard pick-up/move/drop, and screen reader announcements. Wrap lists in [elSortableGroup] to move rows between them.',
    keywords: ['sortable', 'drag and drop', 'drag', 'drop', 'reorder', 'dnd', 'priority', 'order', 'connected lists', 'transfer'],
    selectors: ['el-sortable-list', '[elSortableGroup]'],
    classNames: ['ElSortableList', 'ElSortableItem', 'ElSortableGroup'],
    usage: `<el-sortable-list [(items)]="steps" ariaLabel="Release checklist" (reorder)="save($event)">
  <ng-template elSortableItem let-step>{{ step.label }}</ng-template>
</el-sortable-list>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/sortable-list',
    category: 'components',
  },
  {
    name: 'transfer',
    kind: 'component',
    title: 'Transfer',
    description:
      'Two lists with checkboxes and move buttons named by count ("Move 3 to Selected"), search per list, and optional keyboard and pointer reorder of the target. The value is the target ids, in order.',
    keywords: ['transfer', 'transfer list', 'dual list', 'shuttle', 'pick list', 'columns', 'move items', 'form'],
    selectors: ['el-transfer'],
    classNames: ['ElTransfer'],
    usage: `<el-transfer [items]="columns" [(value)]="shown" targetTitle="Shown columns" reorderable />`,
    registryDependencies: ['button', 'checkbox', 'icon', 'sortable-list'],
    npmDependencies: [],
    docsPath: '/components/transfer',
    category: 'components',
  },
  {
    name: 'kanban',
    kind: 'component',
    title: 'Kanban',
    description:
      'Board of columns whose cards move within and between columns by pointer drag or keyboard (Space, arrows, Left/Right), with WIP limits (optionally enforced), locked and collapsible columns, columns you can reorder (buttons or drag), rename and remove, swimlanes (rows across the columns, cards change lane by drag or keyboard), and an empty state. Built on sortable-list.',
    keywords: ['kanban', 'board', 'columns', 'cards', 'drag and drop', 'task board', 'workflow', 'wip limit', 'collapse column', 'reorder columns', 'remove column', 'swimlanes', 'lanes', 'rows'],
    selectors: ['el-kanban'],
    classNames: ['ElKanban', 'ElKanbanCard'],
    usage: `<el-kanban [(columns)]="columns" ariaLabel="Payments sprint" (cardMove)="save($event)">
  <ng-template elKanbanCard let-card>{{ card.title }}</ng-template>
</el-kanban>`,
    registryDependencies: ['sortable-list'],
    npmDependencies: [],
    docsPath: '/components/kanban',
    category: 'components',
  },
  {
    name: 'timeline',
    kind: 'component',
    title: 'Timeline',
    description:
      'Vertical list of dated events (order history, audit log, releases) with dot, icon, or custom markers and a connecting line.',
    keywords: ['timeline', 'history', 'activity', 'audit log', 'events', 'feed', 'changelog'],
    selectors: ['el-timeline', 'el-timeline-item'],
    classNames: ['ElTimeline', 'ElTimelineItem', 'ElTimelineMarker'],
    usage: `<el-timeline ariaLabel="Order history">
  <el-timeline-item title="Order placed" time="12 Dec, 14:05" datetime="2026-12-12T14:05">
    Paid with Visa ending 4242.
  </el-timeline-item>
  <el-timeline-item title="Shipped" time="13 Dec, 16:22" icon="truck" tone="success" />
</el-timeline>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/timeline',
    category: 'components',
  },
  {
    name: 'trace',
    kind: 'component',
    title: 'Trace',
    description:
      'The steps an agent takes, as a list: status marker (pending, running, done, error), label, optional icon, description and duration. A running step shimmers with el-shiny-text. A step with an elTraceStepDetail template opens with Enter or Space to show text, code, markdown or nested steps, rendered only while open. summary folds the whole list behind a line such as "Ran 6 steps in 14 s". Status changes are read out once in one polite live region.',
    keywords: ['trace', 'agent steps', 'steps', 'tool calls', 'chain of thought', 'activity', 'log', 'ai', 'agent', 'progress'],
    selectors: ['el-trace', 'el-trace-step'],
    classNames: ['ElTrace', 'ElTraceStep', 'ElTraceStepDetail'],
    usage: `<el-trace summary="Ran 3 steps in 4 s">
  <el-trace-step label="Read ticket #4821" [duration]="420" />
  <el-trace-step label="Search charges" status="running" />
  <el-trace-step label="Refund the charge" status="pending" />
</el-trace>`,
    registryDependencies: ['icon', 'loader', 'shiny-text', 'motion'],
    npmDependencies: [],
    docsPath: '/components/trace',
    category: 'components',
  },
  {
    name: 'tool-call',
    kind: 'component',
    title: 'Tool Call',
    description:
      'A card for a tool an agent calls: name, state badge (pending, awaiting-approval, running, done, error, denied), duration, and projected input and output, usually el-code-block with JSON. In awaiting-approval it shows Approve and Deny buttons named after the tool ("Approve run_sql"), with an optional reason field, and emits approve or deny with the reason. Afterwards focus moves to the card header. Open while in progress, folds once when done. State changes are read out once.',
    keywords: ['tool call', 'function call', 'approval', 'approve', 'deny', 'human in the loop', 'agent', 'ai', 'mcp', 'tool use'],
    selectors: ['el-tool-call'],
    classNames: ['ElToolCall', 'ElToolCallInput', 'ElToolCallOutput'],
    usage: `<el-tool-call name="run_sql" [state]="state()" (approve)="run()" (deny)="cancel()">
  <el-code-block elToolCallInput language="json" [code]="args" />
  <el-code-block elToolCallOutput language="json" [code]="result" />
</el-tool-call>`,
    registryDependencies: ['badge', 'button', 'icon', 'loader', 'trace', 'motion'],
    npmDependencies: [],
    docsPath: '/components/tool-call',
    category: 'components',
  },
  {
    name: 'infinite-scroll',
    kind: 'directive',
    title: 'Infinite Scroll',
    description: 'Attribute directive that emits loadMore when the user scrolls near the end.',
    keywords: ['infinite', 'scroll', 'pagination', 'load more', 'lazy'],
    selectors: ['[elInfiniteScroll]'],
    classNames: ['ElInfiniteScroll'],
    usage: `<div
  elInfiniteScroll
  [disabled]="loading()"
  [complete]="done()"
  (loadMore)="loadPage()"
>
  <el-list>
    @for (item of items(); track item.id) {
      <el-list-item>{{ item.title }}</el-list-item>
    }
  </el-list>
</div>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/infinite-scroll',
    category: 'components',
  },
  {
    name: 'attachment',
    kind: 'component',
    title: 'Attachment',
    description: 'File or image attachment card with upload states and actions.',
    keywords: ['attachment', 'file card', 'upload preview'],
    selectors: [
      'el-attachment',
      'el-attachment-media',
      'el-attachment-content',
      'el-attachment-title',
      'el-attachment-description',
      'el-attachment-actions',
      'el-attachment-action',
      'el-attachment-group',
    ],
    classNames: [
      'ElAttachment',
      'ElAttachmentMedia',
      'ElAttachmentContent',
      'ElAttachmentTitle',
      'ElAttachmentDescription',
      'ElAttachmentActions',
      'ElAttachmentAction',
      'ElAttachmentGroup',
    ],
    usage: `<el-attachment state="done">
  <el-attachment-media>
    <el-icon name="file-lines" />
  </el-attachment-media>
  <el-attachment-content>
    <el-attachment-title>sales-dashboard.pdf</el-attachment-title>
    <el-attachment-description>PDF · 2.4 MB</el-attachment-description>
  </el-attachment-content>
  <el-attachment-actions>
    <el-attachment-action ariaLabel="Remove sales-dashboard.pdf" />
  </el-attachment-actions>
</el-attachment>`,
    registryDependencies: ['icon', 'button'],
    npmDependencies: [],
    docsPath: '/components/attachment',
    category: 'components',
  },
  {
    name: 'file-upload',
    kind: 'component',
    title: 'File Upload',
    description: 'Dropzone that accepts files and renders attachments automatically.',
    keywords: ['upload', 'dropzone', 'files', 'drag drop'],
    selectors: ['el-file-upload'],
    classNames: ['ElFileUpload'],
    usage: `<el-file-upload [(value)]="files" multiple accept="image/*,.pdf">
  PNG, JPG, or PDF up to 5 MB
</el-file-upload>`,
    registryDependencies: ['attachment', 'button', 'icon', 'form-error'],
    npmDependencies: [],
    docsPath: '/components/file-upload',
    category: 'components',
  },
  {
    name: 'chat',
    kind: 'component',
    title: 'Chat',
    description:
      'Message list and message bubbles for support chats and assistants: sender, time, delivery status, streaming text, failed messages with Retry. Stays at the newest message until the reader scrolls up, and announces new messages once. el-chat-input is the box under the chat: grows with the text, Enter sends and Shift+Enter adds a line (never while an input method is composing), attach button, dropped and pasted files, a Stop button while a reply is coming, suggestion chips that fill or send a prompt, slash commands that open a filtered list when the text starts with /, a slot for el-chat-model-picker (an el-select of models with a description and badge), a context meter that shows the share of tokens used, and el-chat-marker for date breaks (a <time> with datetime, optionally sticky), events such as "Agent joined the conversation" and tool activity with a small loader, read out once when they arrive.',
    keywords: ['chat', 'messages', 'conversation', 'bubble', 'support', 'assistant', 'streaming', 'message list', 'chat input', 'prompt', 'composer', 'message box', 'send', 'stop generating', 'slash commands', 'suggestions', 'model picker', 'context window', 'tokens', 'agent', 'date separator', 'system message', 'marker'],
    selectors: ['el-chat-list', 'el-chat-message', '[elChatMessageAvatar]', '[elChatMessageActions]', 'el-chat-input', '[elChatInputAttachments]', '[elChatInputActions]', '[elChatInputModel]', 'el-chat-model-picker', 'el-chat-marker'],
    classNames: ['ElChatList', 'ElChatMessage', 'ElChatMessageAvatar', 'ElChatMessageActions', 'ElChatInput', 'ElChatInputAttachments', 'ElChatInputActions', 'ElChatInputModel', 'ElChatModelPicker', 'ElChatMarker'],
    usage: `<el-chat-list ariaLabel="Ticket #4821" style="height: 24rem">
  @for (message of messages(); track message.id) {
    <el-chat-message
      [sender]="message.sender"
      [outgoing]="message.mine"
      [time]="message.time"
      [status]="message.status"
      [streaming]="message.streaming"
      (retry)="resend(message)"
    >
      {{ message.text }}
    </el-chat-message>
  }
</el-chat-list>
<el-chat-input [busy]="replying()" (send)="write($event)" (stop)="cancelReply()" />`,
    registryDependencies: ['badge', 'button', 'command', 'icon', 'loader', 'motion', 'select', 'skeleton', 'tooltip'],
    npmDependencies: [],
    docsPath: '/components/chat',
    category: 'components',
  },
  {
    name: 'table',
    kind: 'component',
    title: 'Table',
    description:
      'Data table with columns, sort, filters, pinned columns, resizable and reorderable columns with a saved layout, sticky header, expand rows, row selection with bulk actions, and optional virtualization.',
    keywords: ['table', 'datagrid', 'rows', 'columns', 'sort', 'filter', 'pinned columns', 'selection', 'bulk actions', 'resize columns', 'reorder columns', 'column layout'],
    selectors: ['el-table', 'el-table-column'],
    classNames: ['ElTable', 'ElTableColumn', 'ElTableHeader', 'ElTableCell', 'ElTableExpand', 'ElTableFilter'],
    usage: `<el-table [data]="users">
  <el-table-column name="name" label="Name" sortable />
  <el-table-column name="status" label="Status">
    <ng-template elTableCell let-user>
      <el-chip>{{ user.status }}</el-chip>
    </ng-template>
  </el-table-column>
</el-table>`,
    registryDependencies: ['icon', 'empty-state', 'progress', 'checkbox', 'button', 'menu'],
    npmDependencies: [],
    docsPath: '/components/table',
    category: 'components',
  },
  {
    name: 'column-selector',
    kind: 'component',
    title: 'Column Selector',
    description:
      'Popover checklist that shows or hides el-table columns; locked columns stay visible.',
    keywords: ['column selector', 'columns', 'column picker', 'show hide columns', 'table settings', 'visibility'],
    selectors: ['el-column-selector'],
    classNames: ['ElColumnSelector'],
    usage: `<el-column-selector [columns]="columns" [(hidden)]="hidden" />
<el-table [data]="orders" [hiddenColumns]="hidden()">
  <el-table-column name="id" label="Order" />
  <el-table-column name="customer" label="Customer" />
</el-table>`,
    registryDependencies: ['popover', 'checkbox', 'icon'],
    npmDependencies: [],
    docsPath: '/components/column-selector',
    category: 'components',
  },
  {
    name: 'pagination',
    kind: 'component',
    title: 'Pagination',
    description: 'Page window with ellipsis and optional page-size select.',
    keywords: ['pagination', 'pager', 'pages'],
    selectors: ['el-pagination'],
    classNames: ['ElPagination'],
    usage: '<el-pagination [(page)]="page" [total]="100" [pageSize]="10" />',
    registryDependencies: ['icon', 'button', 'select'],
    npmDependencies: [],
    docsPath: '/components/pagination',
    category: 'components',
  },
  {
    name: 'skeleton',
    kind: 'component',
    title: 'Skeleton',
    description:
      'Text, circular, and rectangular placeholders, plus [elSkeleton] to cover a host. el-skeleton-group wraps the skeletons of one surface so a single light band sweeps across all of them in step (sweep, on by default), measured again on resize and reversed in right-to-left layouts; flat under reduced motion.',
    keywords: ['skeleton', 'placeholder', 'loading', 'shimmer', 'sweep', 'skeleton group'],
    selectors: ['el-skeleton', '[elSkeleton]', 'el-skeleton-group'],
    classNames: ['ElSkeleton', 'ElSkeletonDirective', 'ElSkeletonGroup'],
    usage: `<el-skeleton [lines]="3" />
<button [elSkeleton]="loading">Save</button>
<input [elSkeleton]="loading" />
<el-skeleton-group>
  <el-skeleton variant="circular" />
  <el-skeleton [lines]="2" />
</el-skeleton-group>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/skeleton',
    category: 'components',
  },
  {
    name: 'anchor',
    kind: 'component',
    title: 'Anchor',
    description:
      'A table of contents that follows the scroll, for long pages and settings screens. Takes items, or reads headings (h2, h3 by default) from a container and gives them ids from their text. The link of the section in view has aria-current="location"; tracking uses IntersectionObserver in the browser only. A click scrolls smoothly (at once under reduced motion) to below an offset for sticky headers, focuses the section and updates the hash. Works with the page or a scrolling element.',
    keywords: ['anchor', 'table of contents', 'toc', 'scroll spy', 'scrollspy', 'on this page', 'sections', 'navigation'],
    selectors: ['el-anchor'],
    classNames: ['ElAnchor'],
    usage: `<el-anchor [container]="article" [offset]="64" />
<el-anchor [items]="sections" ariaLabel="Settings sections" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/anchor',
    category: 'components',
  },
  {
    name: 'breadcrumb',
    kind: 'component',
    title: 'Breadcrumb',
    description: 'Navigation trail for the current page location.',
    keywords: ['breadcrumb', 'navigation', 'path', 'crumbs'],
    selectors: ['el-breadcrumb', 'el-breadcrumb-item'],
    classNames: ['ElBreadcrumb', 'ElBreadcrumbItem'],
    usage: `<el-breadcrumb ariaLabel="Breadcrumb">
  <el-breadcrumb-item href="/">Home</el-breadcrumb-item>
  <el-breadcrumb-item href="/docs">Components</el-breadcrumb-item>
  <el-breadcrumb-item current>Chip</el-breadcrumb-item>
</el-breadcrumb>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/breadcrumb',
    category: 'components',
  },
  {
    name: 'navigation',
    kind: 'component',
    title: 'Navigation',
    description:
      'Sidebar navigation with rail or soft appearance, expandable parents, and rich item slots.',
    keywords: [
      'navigation',
      'nav',
      'sidebar',
      'sidenav',
      'toc',
      'menu',
      'disclosure',
    ],
    selectors: ['el-nav', 'el-nav-item', 'el-nav-heading'],
    classNames: ['ElNav', 'ElNavItem', 'ElNavHeading'],
    usage: `<el-nav appearance="rail" [(value)]="active" [(expanded)]="open" ariaLabel="Docs">
  <el-nav-heading>Getting started</el-nav-heading>
  <el-nav-item value="intro" href="/docs" label="Introduction" />
  <el-nav-item value="components">
    <el-icon elNavLeading name="cubes" />
    <span elNavLabel>Components</span>
    <el-nav-item value="button" href="/docs/components/button" label="Button" />
  </el-nav-item>
</el-nav>`,
    registryDependencies: ['icon', 'motion'],
    npmDependencies: [],
    docsPath: '/components/navigation',
    category: 'components',
  },
  {
    name: 'sidebar',
    kind: 'component',
    title: 'Sidebar',
    description:
      'App shell with a sidebar next to the content: header, footer, groups, nested sections and items on your own links or buttons. Closes to a strip of icons with tooltips or goes off-screen, and is a modal sheet on phones. Trigger button and Ctrl/Cmd+B. Start or end side, docked or floating.',
    keywords: [
      'sidebar',
      'app shell',
      'sidenav',
      'side navigation',
      'collapsible sidebar',
      'icon rail',
      'offcanvas',
      'layout',
      'dashboard',
      'main menu',
    ],
    selectors: [
      'el-sidebar-layout',
      'el-sidebar',
      'el-sidebar-group',
      'el-sidebar-section',
      '[elSidebarItem]',
      'el-sidebar-trigger',
    ],
    classNames: [
      'ElSidebarLayout',
      'ElSidebar',
      'ElSidebarGroup',
      'ElSidebarSection',
      'ElSidebarItem',
      'ElSidebarLeading',
      'ElSidebarTrigger',
    ],
    usage: `<el-sidebar-layout>
  <el-sidebar ariaLabel="Main menu">
    <el-sidebar-group label="Billing">
      <a elSidebarItem icon="file-invoice" routerLink="/invoices" routerLinkActive ariaCurrentWhenActive="page">
        Invoices <span elSidebarBadge>12</span>
      </a>
      <el-sidebar-section label="Reports" icon="chart-line">
        <a elSidebarItem routerLink="/reports/revenue">Revenue</a>
      </el-sidebar-section>
    </el-sidebar-group>
  </el-sidebar>

  <el-sidebar-trigger />
  <router-outlet />
</el-sidebar-layout>`,
    registryDependencies: ['icon', 'button', 'motion', 'sheet', 'tooltip'],
    npmDependencies: [],
    docsPath: '/components/sidebar',
    category: 'components',
  },
  {
    name: 'tooltip',
    kind: 'directive',
    title: 'Tooltip',
    description: 'Hover and focus tooltip with an arrow toward the trigger.',
    keywords: ['tooltip', 'hint', 'hover', 'title'],
    selectors: ['[elTooltip]'],
    classNames: ['ElTooltip'],
    usage: '<el-button elTooltip="Save file">Save</el-button>',
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/tooltip',
    category: 'components',
  },
  {
    name: 'kbd',
    kind: 'component',
    title: 'Kbd',
    description:
      'A keyboard shortcut such as keys="mod+k": ⌘ K on a Mac and Ctrl K elsewhere. Screen readers hear key names ("Command K"), not symbols. The server and the first browser render match; set EL_KBD_PLATFORM to fix the platform. Keys in boxes or plain text, two sizes. Used by el-menu-item shortcut.',
    keywords: ['kbd', 'keyboard', 'shortcut', 'hotkey', 'keys', 'command key'],
    selectors: ['el-kbd'],
    classNames: ['ElKbd'],
    usage: '<el-kbd keys="mod+k" />',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/kbd',
    category: 'components',
  },
  {
    name: 'menu',
    kind: 'component',
    title: 'Menu',
    description: 'Dropdown menu with nested submenus and a click or context-menu trigger.',
    keywords: ['menu', 'dropdown menu', 'context menu', 'actions'],
    selectors: ['el-menu', 'el-menu-panel', 'el-menu-item'],
    classNames: ['ElMenu', 'ElMenuPanel', 'ElMenuItem', 'ElMenuTrigger'],
    usage: `<el-menu>
  <el-button elMenuTrigger>Actions</el-button>
  <el-menu-panel>
    <el-menu-item>Cut</el-menu-item>
    <el-menu-item>Copy</el-menu-item>
  </el-menu-panel>
</el-menu>`,
    registryDependencies: ['icon', 'kbd', 'motion'],
    npmDependencies: [],
    docsPath: '/components/menu',
    category: 'components',
  },
  {
    name: 'fab',
    kind: 'component',
    title: 'Floating Action Button',
    description:
      'A floating button for the main action of a screen, and el-back-to-top. With el-fab-action children the button is a menu button (aria-haspopup, arrow keys, Home, End, Escape, Tab and outside click close) whose actions open as a list with labels or a fan of icons on a quarter circle. Four corners, extended with a label, fixed or inside a positioned parent, clear of safe-area insets. el-back-to-top appears after a scroll distance and scrolls up, then moves focus. No movement under reduced motion.',
    keywords: ['fab', 'floating action button', 'speed dial', 'fan', 'back to top', 'scroll to top', 'primary action'],
    selectors: ['el-fab', 'el-fab-action', 'el-back-to-top'],
    classNames: ['ElFab', 'ElFabAction', 'ElBackToTop'],
    usage: `<el-fab label="New project" (action)="create()" />
<el-fab label="Create">
  <el-fab-action [icon]="fileIcon" label="New document" (selected)="newDoc()" />
  <el-fab-action [icon]="folderIcon" label="New folder" (selected)="newFolder()" />
</el-fab>
<el-back-to-top [threshold]="600" [focusTarget]="pageTitle" />`,
    registryDependencies: ['icon', 'motion'],
    npmDependencies: [],
    docsPath: '/components/fab',
    category: 'components',
  },
  {
    name: 'menubar',
    kind: 'component',
    title: 'Menubar',
    description: 'Application menu bar that hosts ElMenu children.',
    keywords: ['menubar', 'application menu', 'toolbar menu'],
    selectors: ['el-menubar'],
    classNames: ['ElMenubar'],
    usage: `<el-menubar ariaLabel="Application">
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
    <el-menu-panel>
      <el-menu-item>New</el-menu-item>
    </el-menu-panel>
  </el-menu>
</el-menubar>`,
    registryDependencies: ['menu', 'icon', 'button'],
    npmDependencies: [],
    docsPath: '/components/menubar',
    category: 'components',
  },
  {
    name: 'navigation-menu',
    kind: 'component',
    title: 'Navigation Menu',
    description:
      'Top-bar navigation for marketing sites and large apps: items are links, or buttons that open a flyout panel of titled groups of links with a line of description each. Disclosure navigation pattern, not a menu role: Tab moves through buttons and links, Enter or Space opens, Escape closes and returns focus. One panel open at a time; hover opens after openDelay (150 ms) and passing over another button on the way to the panel does not switch. The panel background animates between panel sizes (none under reduced motion). When the items no longer fit on one row, or below collapseAt pixels of its own width, they stack and panels open in place.',
    keywords: ['navigation menu', 'mega menu', 'flyout', 'top bar', 'header navigation', 'nav', 'site navigation', 'disclosure', 'dropdown navigation'],
    selectors: ['el-navigation-menu', 'el-navigation-menu-item', 'el-navigation-menu-group', '[elNavigationMenuLink]', '[elNavigationMenuDescription]'],
    classNames: ['ElNavigationMenu', 'ElNavigationMenuItem', 'ElNavigationMenuGroup', 'ElNavigationMenuLink', 'ElNavigationMenuDescription'],
    usage: `<el-navigation-menu ariaLabel="Main">
  <el-navigation-menu-item label="Products">
    <el-navigation-menu-group heading="Track">
      <a elNavigationMenuLink href="/shipments">Shipments
        <span elNavigationMenuDescription>Live position and ETA for every order</span></a>
    </el-navigation-menu-group>
  </el-navigation-menu-item>
  <el-navigation-menu-item><a elNavigationMenuLink href="/pricing">Pricing</a></el-navigation-menu-item>
</el-navigation-menu>`,
    registryDependencies: ['icon', 'motion'],
    npmDependencies: [],
    docsPath: '/components/navigation-menu',
    category: 'components',
  },
  {
    name: 'command',
    kind: 'component',
    title: 'Command',
    description:
      'Searchable command list (Ctrl/Cmd+K palette) with groups, shortcuts, and keyboard navigation. Place it inside ElDialog for a modal palette.',
    keywords: [
      'command',
      'command menu',
      'command palette',
      'cmdk',
      'ctrl k',
      'quick open',
      'spotlight',
      'launcher',
    ],
    selectors: ['el-command', 'el-command-group', 'el-command-item'],
    classNames: ['ElCommand', 'ElCommandGroup', 'ElCommandItem', 'ElCommandEmpty', 'ElCommandShortcut'],
    usage: `<el-command ariaLabel="Commands" (selected)="run($event)">
  <el-command-group heading="Project">
    <el-command-item value="new-issue">New issue <span elCommandShortcut>C</span></el-command-item>
    <el-command-item value="settings">Settings</el-command-item>
  </el-command-group>
  <p elCommandEmpty>No matching commands</p>
</el-command>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/command',
    category: 'components',
  },
  {
    name: 'popover',
    kind: 'component',
    title: 'Popover',
    description: 'Positioned overlay for arbitrary content.',
    keywords: ['popover', 'overlay', 'flyout', 'panel'],
    selectors: ['el-popover', 'el-popover-panel'],
    classNames: ['ElPopover', 'ElPopoverPanel', 'ElPopoverTrigger'],
    usage: `<el-popover>
  <el-button elPopoverTrigger>Details</el-button>
  <el-popover-panel>
    <span elPopoverTitle>Assignee</span>
    Ada Lovelace
  </el-popover-panel>
</el-popover>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/popover',
    category: 'components',
  },
  {
    name: 'hover-card',
    kind: 'directive',
    title: 'Hover Card',
    description:
      'Preview card that opens after the pointer rests on a link or keyboard focus reaches it, and stays open while the pointer is over the card.',
    keywords: ['hover card', 'hovercard', 'preview', 'profile card', 'link preview', 'peek'],
    selectors: ['[elHoverCard]'],
    classNames: ['ElHoverCard', 'ElHoverCardPanel'],
    usage: `<a href="/u/priya" [elHoverCard]="profile">@priya</a>
<ng-template #profile>
  <strong>Priya Shah</strong>
  <p>Platform team · Leeds</p>
</ng-template>`,
    registryDependencies: ['popover', 'motion'],
    npmDependencies: [],
    docsPath: '/components/hover-card',
    category: 'components',
  },
  {
    name: 'dialog',
    kind: 'component',
    title: 'Dialog',
    description: 'Native modal dialog with slots, or ElDialogService.open() for a custom component.',
    keywords: ['dialog', 'modal', 'overlay', 'popup', 'confirm', 'service'],
    selectors: ['el-dialog'],
    classNames: ['ElDialog', 'ElDialogClose', 'ElDialogService'],
    usage: `<el-dialog [(open)]="open" title="Edit profile">
  <div elDialogContent>…</div>
  <div elDialogFooter>
    <el-button elDialogClose variant="ghost">Cancel</el-button>
  </div>
</el-dialog>
this.dialog.open(EditUserDialog, { data: { userId: 1 }, title: 'Edit user' });`,
    registryDependencies: ['icon', 'button', 'motion', 'overlay'],
    npmDependencies: [],
    docsPath: '/components/dialog',
    category: 'components',
  },
  {
    name: 'confirm',
    kind: 'service',
    title: 'Confirm',
    description:
      'Asks before something that cannot be undone, such as deleting, discarding or signing out, without writing a dialog each time. ElConfirmService.confirm({ title, message, confirmLabel, tone }) opens an alertdialog and resolves true or false. Focus starts on Cancel, the backdrop does not confirm and Escape cancels; optional "type the name to confirm" and an action that shows a spinner on the confirm button until it is done.',
    keywords: ['confirm', 'confirmation', 'are you sure', 'alertdialog', 'delete dialog', 'discard', 'destructive action', 'type to confirm'],
    selectors: ['el-confirm-dialog'],
    classNames: ['ElConfirmService', 'ElConfirmDialog'],
    usage:
      "const ok = await this.confirm.confirm({ title: 'Delete invoice INV-2041?', confirmLabel: 'Delete invoice', tone: 'danger' });",
    registryDependencies: ['dialog', 'button', 'field', 'input'],
    npmDependencies: [],
    docsPath: '/components/confirm',
    category: 'components',
  },
  {
    name: 'alert',
    kind: 'component',
    title: 'Alert',
    description: 'Inline status banner with optional dismiss.',
    keywords: ['alert', 'banner', 'status', 'inline message'],
    selectors: ['el-alert'],
    classNames: ['ElAlert'],
    usage: `<el-alert color="success" title="Saved" dismissible (dismissed)="show.set(false)">
  Your changes were written.
</el-alert>`,
    registryDependencies: ['icon', 'button'],
    npmDependencies: [],
    docsPath: '/components/alert',
    category: 'components',
  },
  {
    name: 'toast',
    kind: 'component',
    title: 'Toast',
    description: 'Overlay notifications. Place el-toaster once in the shell and call ElToastService.show().',
    keywords: ['toast', 'snackbar', 'notification', 'toaster', 'service'],
    selectors: ['el-toast', 'el-toaster'],
    classNames: ['ElToast', 'ElToaster', 'ElToastService'],
    usage: `import { ElToaster } from './ui/toast/toaster';
<el-toaster />
this.toast.show('Saved', { color: 'success' });`,
    registryDependencies: ['icon', 'button', 'motion'],
    npmDependencies: [],
    docsPath: '/components/toast',
    category: 'components',
  },
  {
    name: 'empty-state',
    kind: 'component',
    title: 'Empty State',
    description: 'Placeholder with icon, copy, and action slots when a view has no data.',
    keywords: ['empty', 'blank', 'placeholder', 'no results', 'zero state'],
    selectors: ['el-empty-state'],
    classNames: ['ElEmptyState'],
    usage: `<el-empty-state icon="folder-open" title="No projects" description="Create a project to get started.">
  <div elEmptyStateActions>
    <el-button>Create project</el-button>
  </div>
</el-empty-state>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/empty-state',
    category: 'components',
  },
  {
    name: 'watermark',
    kind: 'component',
    title: 'Watermark',
    description:
      'Tiles text or an image over the content it wraps, for confidential screens, drafts and screenshots that should carry a name. One or more lines of text, angle, gap, opacity, font size and a colour role; the text is drawn once on a canvas in --el-font-sans and repeated as a mask, so it follows dark mode. The layer ignores the pointer, is aria-hidden, prints with the page, and is put back if it is removed or its style is changed in devtools.',
    keywords: ['watermark', 'confidential', 'draft', 'overlay', 'stamp', 'background', 'print', 'screenshot'],
    selectors: ['el-watermark'],
    classNames: ['ElWatermark'],
    usage: `<el-watermark text="Confidential">
  <app-pricing-review />
</el-watermark>
<el-watermark [text]="[user.name, user.email]" [angle]="-30" [opacity]="0.1">…</el-watermark>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/watermark',
    category: 'components',
  },
  {
    name: 'meter-group',
    kind: 'component',
    title: 'Meter Group',
    description:
      'One bar split into labelled parts, such as storage used by type or hours by activity. Each part has a label, a value and a colour role (primary, info, success, warning, error or chart-1 to chart-8; chart colours in order by default) against a max, or the sum when no max is set. Horizontal or vertical, a legend below, beside or none, three sizes, and an optional row for what is left. The bar is one meter whose aria-valuetext names every part ("Photos 12 GB of 100 GB, …").',
    keywords: ['meter group', 'meter', 'stacked bar', 'storage', 'usage', 'quota', 'progress', 'segments', 'breakdown'],
    selectors: ['el-meter-group'],
    classNames: ['ElMeterGroup'],
    usage: `<el-meter-group
  label="Storage"
  [items]="[{ label: 'Photos', value: 12 }, { label: 'Videos', value: 28 }]"
  [max]="100"
  [valueFormat]="gb"
  remainingLabel="Free"
/>`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/meter-group',
    category: 'components',
  },
  {
    name: 'snackbar',
    kind: 'component',
    title: 'Snackbar',
    description: 'Single action bar with optional projected bulk controls, or ElSnackbarService.open().',
    keywords: ['snackbar', 'action bar', 'undo', 'bulk', 'service'],
    selectors: ['el-snackbar'],
    classNames: ['ElSnackbar', 'ElSnackbarService'],
    usage: `<el-snackbar [(open)]="open" message="File deleted" action="Undo" (actionClick)="undo()" />
this.snackbar.open('File deleted', { action: 'Undo', duration: 4000 });`,
    registryDependencies: ['icon', 'button', 'motion'],
    npmDependencies: [],
    docsPath: '/components/snackbar',
    category: 'components',
  },
  {
    name: 'sheet',
    kind: 'component',
    title: 'Sheet',
    description: 'Edge panel with slots, or ElSheetService.open() for a custom component.',
    keywords: ['sheet', 'bottom sheet', 'panel', 'overlay', 'service'],
    selectors: ['el-sheet'],
    classNames: ['ElSheet', 'ElSheetClose', 'ElSheetService'],
    usage: `<el-sheet [(open)]="open" title="Filters" side="bottom" size="md">
  <div elSheetContent>…</div>
  <div elSheetFooter>
    <el-button elSheetClose variant="ghost">Cancel</el-button>
  </div>
</el-sheet>
this.sheet.open(EditFilters, { data: { userId: 1 }, title: 'Filters', side: 'bottom' });`,
    registryDependencies: ['icon', 'button', 'motion', 'overlay'],
    npmDependencies: [],
    docsPath: '/components/sheet',
    category: 'components',
  },
  {
    name: 'drawer',
    kind: 'component',
    title: 'Drawer',
    description: 'Side panel with slots, focus trap, and ElDrawerService.open() for a custom component.',
    keywords: ['drawer', 'sidebar', 'navigation', 'panel', 'overlay', 'service'],
    selectors: ['el-drawer'],
    classNames: ['ElDrawer', 'ElDrawerClose', 'ElDrawerService'],
    usage: `<el-drawer [(open)]="open" title="Navigation" side="left" size="md">
  <div elDrawerContent>…</div>
</el-drawer>
this.drawer.open(WorkspaceDrawer, { title: 'Navigation', side: 'left' });`,
    registryDependencies: ['icon', 'button', 'motion', 'overlay'],
    npmDependencies: [],
    docsPath: '/components/drawer',
    category: 'components',
  },
  {
    name: 'tabs',
    kind: 'component',
    title: 'Tabs',
    description: 'Tabbed panels with ng-template content and overflow chevrons.',
    keywords: ['tabs', 'tabset', 'panels'],
    selectors: ['el-tabs', 'el-tab'],
    classNames: ['ElTabs', 'ElTab', 'ElTabContent', 'ElTabLabel'],
    usage: `<el-tabs [(value)]="selected" ariaLabel="Account">
      <el-tab value="overview" label="Overview">
        <ng-template elTabContent>
          <p>Any HTML goes here.</p>
        </ng-template>
      </el-tab>
      <el-tab value="billing" label="Billing">
        <ng-template elTabContent>
          <p>Billing details.</p>
        </ng-template>
      </el-tab>
    </el-tabs>`,
    registryDependencies: ['icon', 'motion'],
    npmDependencies: [],
    docsPath: '/components/tabs',
    category: 'components',
  },
  {
    name: 'stepper',
    kind: 'component',
    title: 'Stepper',
    description: 'Multi-step flow with linear mode and next() / previous().',
    keywords: ['stepper', 'wizard', 'steps', 'onboarding'],
    selectors: ['el-stepper', 'el-step'],
    classNames: ['ElStepper', 'ElStep', 'ElStepContent', 'ElStepLabel'],
    usage: `<el-stepper [(value)]="step" ariaLabel="Onboarding">
  <el-step value="account" label="Account">
    <ng-template elStepContent>
      <p>Account fields.</p>
    </ng-template>
  </el-step>
  <el-step value="plan" label="Plan">
    <ng-template elStepContent>
      <p>Plan fields.</p>
    </ng-template>
  </el-step>
</el-stepper>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/stepper',
    category: 'components',
  },
  {
    name: 'accordion',
    kind: 'component',
    title: 'Accordion',
    description: 'Expandable panels with single or multiple open items.',
    keywords: ['accordion', 'collapse', 'expand', 'disclosure'],
    selectors: ['el-accordion', 'el-accordion-item'],
    classNames: ['ElAccordion', 'ElAccordionItem', 'ElAccordionTitle', 'ElAccordionSubtitle', 'ElAccordionContent'],
    usage: `<el-accordion variant="single" [(value)]="open" ariaLabel="Order details">
  <el-accordion-item value="shipping" title="Shipping" subtitle="2–5 business days">
    <ng-template elAccordionContent>
      <p>Any HTML or components.</p>
    </ng-template>
  </el-accordion-item>
  <el-accordion-item value="billing" title="Billing">
    <ng-template elAccordionContent>
      <p>Billing details.</p>
    </ng-template>
  </el-accordion-item>
</el-accordion>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/accordion',
    category: 'components',
  },  {
    name: 'collapsible',
    kind: 'component',
    title: 'Collapsible',
    description:
      'One section that opens and closes, where an accordion is too much: a "Show 3 more" list, advanced settings under a form, or long text with a preview. elCollapsibleTrigger on a button or el-button sets aria-expanded and aria-controls; el-collapsible-content opens with the accordion height motion and is inert while closed. Two-way open, disabled, previewHeight for "Show more" text.',
    keywords: ['collapsible', 'show more', 'expand', 'collapse', 'disclosure', 'advanced settings', 'read more'],
    selectors: ['el-collapsible', 'el-collapsible-content', '[elCollapsibleTrigger]'],
    classNames: ['ElCollapsible', 'ElCollapsibleTrigger', 'ElCollapsibleContent'],
    usage:
      '<el-collapsible [(open)]="open"><el-button elCollapsibleTrigger variant="ghost">Advanced settings</el-button><el-collapsible-content>...</el-collapsible-content></el-collapsible>',
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/components/collapsible',
    category: 'components',
  },

  {
    name: 'segmented-button',
    kind: 'component',
    title: 'Segmented Button',
    description: 'Single-choice segmented control.',
    keywords: ['segmented', 'toggle group', 'segmented control', 'view mode'],
    selectors: ['el-segmented-button', 'el-segmented-button-item'],
    classNames: ['ElSegmentedButton', 'ElSegmentedButtonItem'],
    usage: `<el-segmented-button [(value)]="view" ariaLabel="View mode">
  <el-segmented-button-item value="list">List</el-segmented-button-item>
  <el-segmented-button-item value="grid">Grid</el-segmented-button-item>
</el-segmented-button>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/segmented-button',
    category: 'components',
  },
  {
    name: 'calendar',
    kind: 'component',
    title: 'Calendar',
    description:
      'A calendar on the page for booking and planning screens: one date, several dates or a range, over one or more months. A day template adds prices or event dots under the number; dateDisabled blocks days such as weekends. Month names and the first day of the week follow the locale. Keyboard follows the ARIA grid pattern. The date pickers are built on it.',
    keywords: ['calendar', 'date', 'month', 'booking', 'range', 'multiple dates', 'availability'],
    selectors: ['el-calendar'],
    classNames: ['ElCalendar', 'ElCalendarDay'],
    usage: '<el-calendar [(value)]="day" />',
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/components/calendar',
    category: 'components',
  },
  {
    name: 'scheduler',
    kind: 'component',
    title: 'Scheduler',
    description:
      'Day and week views of timed events for booking screens, rotas and diaries. Overlapping events sit side by side. Drag an event to move it, drag its bottom edge to resize it, drag on empty space to draw a new one; every drag snaps to step minutes (15 by default). With the keyboard, Enter picks an event up, the arrow keys move it, Shift with up or down changes its length, Enter drops it and Escape puts it back. events is an input: eventChange, eventCreate and eventClick report what happened and the app updates its list. Day names, the first day of the week and the clock follow the locale. Built on the calendar date helpers.',
    keywords: ['scheduler', 'schedule', 'calendar', 'week view', 'day view', 'events', 'appointments', 'booking', 'rota', 'drag and drop', 'agenda'],
    selectors: ['el-scheduler'],
    classNames: ['ElScheduler', 'ElSchedulerEventDef'],
    usage: '<el-scheduler [events]="events()" (eventChange)="move($event)" (eventCreate)="create($event)" />',
    registryDependencies: ['calendar', 'icon'],
    npmDependencies: [],
    docsPath: '/components/scheduler',
    category: 'components',
  },
  {
    name: 'datepicker',
    kind: 'component',
    title: 'Date Picker',
    description: 'Date and date-range pickers with calendar, clock, and DD-MM-YYYY fields.',
    keywords: ['date', 'datepicker', 'calendar', 'time', 'range', 'daterange'],
    selectors: ['el-date-picker', 'el-date-range-picker'],
    classNames: ['ElDatePicker', 'ElDateRangePicker'],
    usage: `<el-date-picker [(value)]="when" mode="date" />
<el-date-range-picker [(value)]="range" />`,
    registryDependencies: ['calendar', 'icon', 'input', 'segmented-button'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/components/datepicker',
    category: 'components',
  },
  {
    name: 'color-picker',
    kind: 'component',
    title: 'Color Picker',
    description:
      'Pick a colour from swatches or a saturation and brightness area, with a hue slider, an optional alpha slider, hex and RGB fields and an eyedropper where the browser has one. el-color-picker opens the controls from a button that shows the swatch and value; el-color-area puts them on the page. value is a model() in hex, rgb() or oklch() (format). The area is a 2D slider: arrow keys move 1%, Shift+arrow 10%, and it announces "Saturation 84%, brightness 92%". Works with signal, reactive and template-driven forms.',
    keywords: ['color picker', 'colour picker', 'color', 'colour', 'hex', 'rgb', 'oklch', 'swatch', 'eyedropper', 'hue', 'palette'],
    selectors: ['el-color-picker', 'el-color-area'],
    classNames: ['ElColorPicker', 'ElColorArea'],
    usage: '<el-color-picker ariaLabel="Brand colour" [swatches]="swatches" [(value)]="brand" />',
    registryDependencies: ['field', 'icon', 'popover'],
    npmDependencies: [],
    docsPath: '/components/color-picker',
    category: 'components',
  },
  {
    name: 'time-picker',
    kind: 'component',
    title: 'Time Picker',
    description:
      'A time on its own, or a date and a time together. el-time-picker is a text field that reads 14:30, 2:30 pm or 1430, with arrow keys that change the hour, minute or AM/PM under the caret and a list of times every step minutes (listbox pattern). min and max disable times in the list, and a typed time outside them shows an error. The value is HH:mm (or HH:mm:ss) or null; hourCycle 12 or 24 follows the locale by default. el-date-time-picker puts the calendar and the times side by side and its value is a Date. Both work with signal, reactive and template-driven forms.',
    keywords: ['time', 'time picker', 'timepicker', 'clock', 'hour', 'minute', 'date time', 'datetime', 'appointment', 'schedule'],
    selectors: ['el-time-picker', 'el-date-time-picker', 'el-time-list'],
    classNames: ['ElTimePicker', 'ElDateTimePicker', 'ElTimeList'],
    usage: `<el-time-picker ariaLabel="Pickup time" min="08:00" max="18:00" [(value)]="pickup" />
<el-date-time-picker ariaLabel="Delivery" [(value)]="delivery" />`,
    registryDependencies: ['calendar', 'field', 'icon'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/components/time-picker',
    category: 'components',
  },
  {
    name: 'spotlight',
    kind: 'component',
    title: 'Spotlight',
    description:
      'Attribute directive for cards and other surfaces: a soft light follows the pointer and lights up the nearby border. Put elSpotlightGroup on the grid or masonry so neighbouring cards glow too. Keyboard focus centres the light on the card. Colour from a --el-color-* role, so it works in dark mode. Under reduced motion hover and focus show an even border ring instead; nothing renders on the server.',
    keywords: [
      'spotlight',
      'glow',
      'glowing border',
      'card hover',
      'cursor follow',
      'pointer follow',
      'radial gradient',
      'highlight',
      'hover effect',
      'feature grid',
      'motion',
    ],
    selectors: ['[elSpotlight]', '[elSpotlightGroup]'],
    classNames: ['ElSpotlight', 'ElSpotlightGroup'],
    usage: `<el-grid elSpotlightGroup [columns]="3">
  <el-card elSpotlight>…</el-card>
  <el-card elSpotlight>…</el-card>
  <el-card elSpotlight>…</el-card>
</el-grid>

<el-card elSpotlight spotlightColor="info" [spotlightSize]="240">…</el-card>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/spotlight',
    category: 'motion',
  },
  {
    name: 'tilt',
    kind: 'component',
    title: 'Tilt',
    description:
      'Attribute directive that rotates a card or product image in 3D toward the mouse (tiltMax degrees, capped at 20), with optional scale while hovered and a glare sheen whose bright side faces the pointer. Springs back on leave unless tiltReset is false. Writes an inline transform from --el-tilt-x / --el-tilt-y. Mouse and trackpad only; no tilt or glare on touch, under reduced motion or on the server.',
    keywords: [
      'tilt',
      '3d tilt',
      'parallax card',
      'perspective',
      'rotate',
      'glare',
      'hover effect',
      'product card',
      'pointer follow',
      'motion',
    ],
    selectors: ['[elTilt]'],
    classNames: ['ElTilt'],
    usage: `<el-card elTilt>…</el-card>

<el-image elTilt [tiltMax]="12" [tiltScale]="1.04" tiltGlare src="/shoe.jpg" alt="Trail running shoe" ratio="4/3" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/tilt',
    category: 'motion',
  },
  {
    name: 'overlay',
    kind: 'service',
    title: 'Overlay',
    description:
      'Shared base for modal panels: ElEdgePanel (open state, Escape and backdrop close, focus trap and focus return, leave animation) that el-sheet and el-drawer extend, and one page scroll lock (elLockScroll, elUnlockScroll) used by dialog, sheet and drawer, so stacked panels unlock the page only when the last one closes. Added with dialog, sheet and drawer.',
    keywords: ['overlay', 'scroll lock', 'modal', 'focus trap', 'panel', 'sheet', 'drawer', 'dialog'],
    selectors: [],
    classNames: ['ElEdgePanel', 'elLockScroll', 'elUnlockScroll'],
    usage: `// a full-screen panel of your own that should stop the page scrolling
open(): void {
  elLockScroll();
}

close(): void {
  elUnlockScroll();
}`,
    registryDependencies: ['icon', 'motion'],
    npmDependencies: [],
    docsPath: '/components/sheet',
    category: 'components',
  },
  {
    name: 'motion',
    kind: 'service',
    title: 'Motion',
    description:
      'Shared base for animated components: ElMotion reduced-motion signal (system setting or provideElMotion override, true on the server), elInViewport, a pausing elRafLoop, splitText for grapheme-safe per-letter and per-word animation, and elSelectionIndicator for a marker that slides between selected items. Duration and easing tokens live in theme tokens.scss.',
    keywords: [
      'motion',
      'animation',
      'reduced motion',
      'prefers-reduced-motion',
      'requestAnimationFrame',
      'raf',
      'intersection observer',
      'in viewport',
      'split text',
      'easing',
      'duration',
    ],
    selectors: [],
    classNames: ['ElMotion', 'provideElMotion', 'elInViewport', 'elRafLoop', 'splitText', 'elSelectionIndicator'],
    usage: `// app.config.ts (optional; the default follows the system setting)
provideElMotion({ reducedMotion: 'system' })

// in a component
private readonly motion = inject(ElMotion);
private readonly host = inject(ElementRef);
protected readonly seen = elInViewport(this.host, { once: true });
protected readonly play = computed(() => this.seen() && !this.motion.reduced());
private readonly loop = elRafLoop((dt) => this.step(dt), { host: this.host });`,
    registryDependencies: ['theme'],
    npmDependencies: [],
    docsPath: '/motion',
    category: 'motion',
  },
  {
    name: 'split-text',
    kind: 'component',
    title: 'Split Text',
    description:
      'Heading entrance that splits text into letters, words or wrapped lines and staggers each piece in with CSS keyframes (fade-up, blur-up, slide-left, scale). Plays on mount, when scrolled into view, or from play(); screen readers read the sentence once, and reduced motion shows the final text.',
    keywords: [
      'split text',
      'text animation',
      'letter animation',
      'word animation',
      'staggered text',
      'blur text',
      'heading entrance',
      'text reveal',
      'motion',
    ],
    selectors: ['el-split-text'],
    classNames: ['ElSplitText'],
    usage: `<h1>
  <el-split-text text="Ship forms faster" by="words" preset="blur-up" [stagger]="40" trigger="in-view" />
</h1>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/split-text',
    category: 'motion',
  },
  {
    name: 'marquee',
    kind: 'component',
    title: 'Marquee',
    description:
      'Row or column of items that scrolls in an endless loop: customer logos, testimonials, a notice strip. Repeats its items until they fill the box, keeps the same speed in px per second whatever the number of items, and can move left, right, up or down. Pauses on hover, on focus inside, off-screen and with a built-in pause button; copies are inert and aria-hidden; a wrapped static row under reduced motion.',
    keywords: [
      'marquee',
      'ticker',
      'logo wall',
      'logo strip',
      'infinite scroll row',
      'testimonials',
      'auto scroll',
      'loop',
      'motion',
    ],
    selectors: ['el-marquee', 'ng-template[elMarqueeItem]'],
    classNames: ['ElMarquee', 'ElMarqueeItem'],
    usage: `<el-marquee ariaLabel="Customers" [speed]="40" [gap]="40">
  @for (logo of logos; track logo.name) {
    <img *elMarqueeItem [src]="logo.src" [alt]="logo.name" />
  }
</el-marquee>`,
    registryDependencies: ['motion', 'icon'],
    npmDependencies: [],
    docsPath: '/components/marquee',
    category: 'motion',
  },
  {
    name: 'count-up',
    kind: 'component',
    title: 'Count Up',
    description:
      'Number that counts from a start value to its target when it scrolls into view, formatted with Intl.NumberFormat (locale, currency, percent, compact). Width is reserved so the layout does not shift; a new target counts on from the number on screen. display="roll" rolls each digit in its own fixed-width column like an odometer, with separators and signs still and a new place opening from zero width. Screen readers read the final value once, and reduced motion shows it immediately.',
    keywords: [
      'count up',
      'counter',
      'animated number',
      'number animation',
      'odometer',
      'ticker',
      'kpi',
      'metric',
      'stat',
      'currency',
      'motion',
    ],
    selectors: ['el-count-up'],
    classNames: ['ElCountUp'],
    usage: `<el-count-up [to]="12400" format="compact" trigger="in-view" />
<el-count-up [to]="0.274" format="percent" [formatOptions]="{ maximumFractionDigits: 1 }" />

<el-stat label="Monthly revenue" delta="+12.4%">
  <el-count-up elStatValue [to]="48210" format="currency" [formatOptions]="{ maximumFractionDigits: 0 }" />
</el-stat>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/count-up',
    category: 'motion',
  },
  {
    name: 'animated-list',
    kind: 'component',
    title: 'Animated List',
    description:
      'List whose items animate in and out: a notification feed, an activity stream, a queue. The first items enter one after another, new ones grow into place, and a removed item fades while its height collapses before it leaves the DOM. Caps the number shown, moves focus when the focused item is removed, can announce new items, and switches to instant changes under reduced motion.',
    keywords: [
      'animated list',
      'notification feed',
      'activity stream',
      'enter animation',
      'leave animation',
      'stagger',
      'list transition',
      'insert remove',
      'motion',
    ],
    selectors: ['el-animated-list', 'ng-template[elAnimatedListItem]'],
    classNames: ['ElAnimatedList', 'ElAnimatedListItem'],
    usage: `<el-animated-list ariaLabel="Notifications" [items]="notices()" [trackBy]="byId" [maxVisible]="5">
  <ng-template elAnimatedListItem let-notice>
    <el-card><p elCardContent>{{ notice.title }}</p></el-card>
  </ng-template>
</el-animated-list>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/animated-list',
    category: 'motion',
  },
  {
    name: 'rotating-text',
    kind: 'component',
    title: 'Rotating Text',
    description:
      'Shows one word from a list at a time and swaps to the next on an interval with a slide-up, blur or flip, letter by letter if wanted; the width eases between words. Pauses on hover, on focus, off-screen and in hidden tabs; screen readers read the whole list once, and reduced motion shows the first word or all of them.',
    keywords: [
      'rotating text',
      'word rotator',
      'text rotate',
      'cycling words',
      'changing word',
      'hero headline',
      'text animation',
      'flip words',
      'motion',
    ],
    selectors: ['el-rotating-text'],
    classNames: ['ElRotatingText'],
    usage: `<h1>
  Build <el-rotating-text [words]="['forms', 'tables', 'dashboards']" [interval]="2200" preset="slide-up" />
</h1>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/rotating-text',
    category: 'motion',
  },
  {
    name: 'dock',
    kind: 'component',
    title: 'Dock',
    description:
      'Bar of icon buttons that grow as the pointer comes near, with a label on hover and focus: an app launcher or a floating editor toolbar. A toolbar for assistive tech: one Tab stop, arrow keys, Home and End, and the focused item is the large one. Horizontal or vertical, active dot, badge slot, disabled items. No magnification for touch or under reduced motion.',
    keywords: [
      'dock',
      'macos dock',
      'app launcher',
      'magnify',
      'icon bar',
      'toolbar',
      'floating toolbar',
      'hover scale',
      'motion',
    ],
    selectors: ['el-dock', 'el-dock-item'],
    classNames: ['ElDock', 'ElDockItem'],
    usage: `<el-dock ariaLabel="Apps" [magnification]="1.5" [distance]="120">
  <el-dock-item label="Inbox" icon="inbox" [active]="app() === 'inbox'" (activated)="app.set('inbox')" />
  <el-dock-item label="Calendar" icon="calendar" (activated)="app.set('calendar')" />
</el-dock>`,
    registryDependencies: ['motion', 'icon', 'tooltip'],
    npmDependencies: [],
    docsPath: '/components/dock',
    category: 'motion',
  },
  {
    name: 'text-type',
    kind: 'component',
    title: 'Text Type',
    description:
      'Typewriter that types one or more strings character by character with a bar, block or underscore cursor, then can delete each and type the next, with speed jitter and an optional loop. Grapheme-safe; pauses off-screen. Screen readers read the text once, and reduced motion shows the last string with a still cursor.',
    keywords: [
      'typewriter',
      'typing animation',
      'text type',
      'typed text',
      'cursor',
      'caret',
      'terminal',
      'cli demo',
      'chat',
      'motion',
    ],
    selectors: ['el-text-type'],
    classNames: ['ElTextType'],
    usage: `<el-text-type [strings]="['npx @ng-elemental/cli add button']" [speed]="45" cursor="block" />

<el-text-type [strings]="['Summarise this ticket', 'Draft a reply']" loop cursor="bar" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/text-type',
    category: 'motion',
  },
  {
    name: 'card-stack',
    kind: 'component',
    title: 'Card Stack',
    description:
      'Pile of cards people swipe through: testimonials, onboarding tips, flash cards, a review queue. Drag the top card sideways, or use the buttons or arrow keys, to put it at the back or take it off the pile. Optional auto-advance with a pause button. Announces the position, keeps focus, hides the cards behind from screen readers and Tab, and cross-fades under reduced motion.',
    keywords: [
      'card stack',
      'swipe',
      'swipeable cards',
      'testimonials',
      'flashcards',
      'onboarding tips',
      'card deck',
      'tinder',
      'drag',
      'motion',
    ],
    selectors: ['el-card-stack', 'ng-template[elStackCard]'],
    classNames: ['ElCardStack', 'ElStackCard'],
    usage: `<el-card-stack ariaLabel="Customer notes" mode="cycle" [visible]="3" (swiped)="onSwipe($event)">
  @for (note of notes; track note.id) {
    <el-card *elStackCard><p elCardContent>{{ note.text }}</p></el-card>
  }
</el-card-stack>`,
    registryDependencies: ['motion', 'icon'],
    npmDependencies: [],
    docsPath: '/components/card-stack',
    category: 'motion',
  },
  {
    name: 'decrypt-text',
    kind: 'component',
    title: 'Decrypt Text',
    description:
      'Text that starts as random glyphs and resolves into the real string one character at a time, from the start, the end, the centre or in random order. Runs on mount, when scrolled into view, or again on hover. The real text keeps the layout, so the width never changes; screen readers and reduced motion get the plain text.',
    keywords: [
      'decrypt',
      'scramble',
      'scrambled text',
      'hacker text',
      'glitch text',
      'text reveal',
      'cipher',
      'api key reveal',
      'terminal',
      'motion',
    ],
    selectors: ['el-decrypt-text'],
    classNames: ['ElDecryptText'],
    usage: `<el-decrypt-text text="ACCESS GRANTED" trigger="hover" />

<el-decrypt-text text="key_7f3a91c4e2b8d05f6a1c" order="random" charset="hex" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/decrypt-text',
    category: 'motion',
  },
  {
    name: 'background',
    kind: 'component',
    title: 'Background',
    description:
      'Decorative backdrop that fills its parent and sits behind the content: a dot pattern, a line grid, an aurora of soft colour bands, or drifting particles joined by lines. For hero sections and empty states. Optional highlight around the pointer, fade toward the edges or the bottom, colour role, density and speed. aria-hidden, pauses off-screen, drawn once under reduced motion.',
    keywords: [
      'background',
      'dot pattern',
      'grid pattern',
      'aurora',
      'particles',
      'hero background',
      'backdrop',
      'canvas',
      'gradient',
      'motion',
    ],
    selectors: ['el-background'],
    classNames: ['ElBackground'],
    usage: `<section class="hero">
  <el-background preset="dots" color="info" fade="radial" interactive />
  <h1>Q4 close</h1>
</section>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/background',
    category: 'motion',
  },
  {
    name: 'shiny-text',
    kind: 'component',
    title: 'Shiny Text',
    description:
      'CSS-only text effects: a light band sweeping across muted text (shine) or an animated multi-colour fill from theme colour roles (gradient). thinking adds three dots that appear in turn, for the wait before a streamed reply; they keep their width and are hidden from screen readers. Projected content stays real text. Stops off-screen, when disabled, and under reduced motion, where it shows static colours.',
    keywords: [
      'shiny text',
      'shimmer text',
      'shine',
      'gradient text',
      'animated gradient',
      'text sweep',
      'highlight',
      'new badge',
      'motion',
    ],
    selectors: ['el-shiny-text'],
    classNames: ['ElShinyText'],
    usage: `<el-shiny-text>New in 1.3</el-shiny-text>

<el-shiny-text variant="gradient" [colors]="['info', 'success', 'warning']">Theme anything</el-shiny-text>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/shiny-text',
    category: 'motion',
  },
  {
    name: 'reveal',
    kind: 'component',
    title: 'Reveal',
    description:
      'Attribute directives that animate any element in as it scrolls into view: fade, fade-up, fade-down, slide-left, slide-right, scale or blur. elRevealGroup staggers its children from the start, end or centre. Trigger mode transitions once on screen; scrub mode ties progress to the scroll position with a view timeline and falls back to trigger mode. Content stays visible on the server, under reduced motion, and as soon as focus moves into it.',
    keywords: [
      'reveal',
      'scroll reveal',
      'scroll animation',
      'animate on scroll',
      'fade in',
      'slide in',
      'stagger',
      'entrance',
      'view timeline',
      'scroll driven',
      'motion',
    ],
    selectors: ['[elReveal]', '[elRevealGroup]'],
    classNames: ['ElReveal', 'ElRevealGroup'],
    usage: `<section elRevealGroup [stagger]="60">
  <el-card elReveal="fade-up">…</el-card>
  <el-card elReveal="fade-up">…</el-card>
</section>

<img elReveal="blur" revealMode="scrub" src="chart.png" alt="Revenue by month" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/reveal',
    category: 'motion',
  },
  {
    name: 'magnet',
    kind: 'component',
    title: 'Magnet',
    description:
      'Attribute directive that pulls a button, link or icon a few pixels toward the mouse when the pointer comes within magnetRadius px, and springs it back when it leaves. Writes the CSS translate property (composes with existing transforms), capped at 12px so clicks still land. Fine pointers only; no effect on touch, under reduced motion or on the server.',
    keywords: [
      'magnet',
      'magnetic button',
      'pointer follow',
      'cursor follow',
      'hover effect',
      'attract',
      'spring',
      'cta',
      'micro interaction',
      'motion',
    ],
    selectors: ['[elMagnet]'],
    classNames: ['ElMagnet'],
    usage: `<el-button elMagnet>Start free trial</el-button>

<el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="bold" ariaLabel="Bold" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/magnet',
    category: 'motion',
  },
  {
    name: 'click-spark',
    kind: 'component',
    title: 'Click Spark',
    description:
      'Attribute directive that draws a short burst of lines where the host is clicked, for copy buttons, favourite toggles and save actions. Keyboard activation bursts from the centre. A Canvas 2D overlay is added on the first click and removed when the burst ends; it is aria-hidden and ignores the pointer. Colour from an --el-color-* role or the text colour. No sparks under reduced motion or on the server.',
    keywords: [
      'click spark',
      'spark',
      'burst',
      'click effect',
      'confetti',
      'copy feedback',
      'like button',
      'favourite',
      'micro interaction',
      'canvas',
      'motion',
    ],
    selectors: ['[elClickSpark]'],
    classNames: ['ElClickSpark'],
    usage: `<el-button elClickSpark>Save draft</el-button>

<el-button elClickSpark sparkColor="error" [sparkCount]="12" [sparkRadius]="24" variant="icon" iconStart="heart" ariaLabel="Add to favourites" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/click-spark',
    category: 'motion',
  },
  {
    name: 'border-beam',
    kind: 'directive',
    title: 'Border Beam',
    description:
      'Light that travels around a container\'s rounded border, for a recommended plan, an upload in progress or a focused prompt box. Variants: a short beam with a tail, a turning conic gradient ring, or a pulsing ring. CSS only (a registered --el-beam-angle turns a conic-gradient masked to the border), pauses off-screen, aria-hidden, and a still gradient border under reduced motion.',
    keywords: [
      'border beam',
      'animated border',
      'glowing border',
      'gradient border',
      'border animation',
      'conic gradient',
      'highlight card',
      'pricing highlight',
      'pulse',
      'motion',
    ],
    selectors: ['[elBorderBeam]'],
    classNames: ['ElBorderBeam', 'ElBorderBeamLayer'],
    usage: `<el-card elBorderBeam beamVariant="beam" [beamDuration]="6" [beamColors]="['info']">…</el-card>
<div elBorderBeam beamVariant="conic" [beamColors]="['info', 'success', 'warning']" [beamActive]="uploading()">…</div>`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/border-beam',
    category: 'motion',
  },
  {
    name: 'loader',
    kind: 'component',
    title: 'Loader',
    description:
      'Shows that something is happening when the duration is unknown. Looks: ring (a turning arc with a fading tail), dots (three dots that jump in turn), bars (a wave of rounded bars) and grid (a 5 x 5 grid lighting up from the centre), orbit (two bodies circling a still centre on tilted paths, passing behind it), infinity (a head with a fading tail on a figure of eight), hourglass (sand running into the bottom bulb, then the glass turning over), cradle (five balls on strings whose outer ones swing in turn) cards (a stack of three whose front card moves to the back) and halftone (a drifting blob drawn as a grid of dots of different sizes, on a canvas). state="success" or "error" finishes with a ring and a check or a cross (the ring look morphs, the others cross-fade) and announces successLabel or errorLabel once. Sizes sm (16 px, inline), md (32 px) and lg (56 px), a colour role or currentColor, and a speed multiplier. The host is role="status" with the label as text; decorative drops both for use inside a busy control. CSS only except halftone (canvas with an SVG still frame), pauses off-screen and in hidden tabs, one still frame under reduced motion and on the server.',
    keywords: [
      'loader',
      'spinner',
      'loading',
      'loading indicator',
      'activity indicator',
      'busy',
      'dots',
      'bars',
      'orbit',
      'infinity',
      'hourglass',
      'cradle',
      'cards',
      'halftone',
      'pending',
      'motion',
    ],
    selectors: ['el-loader'],
    classNames: ['ElLoader'],
    usage: `<el-loader label="Loading invoices" />

<el-loader variant="dots" size="sm" color="primary" showLabel label="Saving draft" />`,
    registryDependencies: ['motion'],
    npmDependencies: [],
    docsPath: '/components/loader',
    category: 'motion',
  },
  {
    name: 'block/not-found',
    kind: 'block',
    title: 'Not found page',
    description:
      'The page for an address the app does not know: the message, a link home, Go back (home when there is no history) and three pages the reader may have meant. Shows the requested address when you pass it. Lays out by its own width with container queries, so it fits beside a sidebar.',
    keywords: ['404', 'not found', 'page not found', 'error page', 'missing page', 'block', 'page'],
    selectors: ['el-not-found-block'],
    classNames: ['ElNotFoundBlock'],
    usage: '<el-not-found-block [path]="router.url" homeLink="/dashboard" />',
    registryDependencies: ['button', 'icon'],
    npmDependencies: [],
    docsPath: '/blocks/not-found',
    category: 'blocks',
  },
  {
    name: 'block/sign-in',
    kind: 'block',
    title: 'Sign in page',
    description:
      'Email and password sign-in with signal forms: field messages, Caps Lock hint, keep me signed in, links to reset the password and to sign up, and the service\'s message above the form when it refuses. autocomplete="username" and "current-password" so password managers fill it. Pass signIn to call your auth service.',
    keywords: ['sign in', 'login', 'log in', 'auth', 'authentication', 'password', 'block', 'page'],
    selectors: ['el-sign-in-block'],
    classNames: ['ElSignInBlock'],
    usage: '<el-sign-in-block [signIn]="signIn" (signedIn)="router.navigateByUrl(\'/\')" />',
    registryDependencies: ['alert', 'button', 'checkbox', 'field', 'input', 'password-input'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/sign-in',
    category: 'blocks',
  },
  {
    name: 'block/sign-up',
    kind: 'block',
    title: 'Sign up page',
    description:
      'Account sign-up with signal forms: name, email, a new password with a strength meter (elPasswordScore, replaceable), terms and privacy links. A message the service ties to a field (email taken) shows under that field. autocomplete="new-password" so password managers offer and save a generated password.',
    keywords: ['sign up', 'register', 'registration', 'create account', 'auth', 'password strength', 'block', 'page'],
    selectors: ['el-sign-up-block'],
    classNames: ['ElSignUpBlock', 'elPasswordScore'],
    usage: '<el-sign-up-block [signUp]="signUp" (signedUp)="router.navigateByUrl(\'/welcome\')" />',
    registryDependencies: ['alert', 'button', 'checkbox', 'field', 'input', 'password-input'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/sign-up',
    category: 'blocks',
  },
  {
    name: 'block/reset-password',
    kind: 'block',
    title: 'Reset password page',
    description:
      'Both halves of a password reset with signal forms. Without a token it asks for the email and calls requestReset, then shows "Check your email" with the same words whether or not the address has an account, plus Send again. With the token from the emailed link it asks for the new password twice (autocomplete="new-password", a hidden username for password managers) and calls resetPassword.',
    keywords: ['reset password', 'forgot password', 'password recovery', 'new password', 'auth', 'block', 'page'],
    selectors: ['el-reset-password-block'],
    classNames: ['ElResetPasswordBlock'],
    usage: '<el-reset-password-block [token]="token()" [requestReset]="requestReset" [resetPassword]="resetPassword" />',
    registryDependencies: ['alert', 'button', 'field', 'input', 'password-input'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/reset-password',
    category: 'blocks',
  },
  {
    name: 'block/two-factor',
    kind: 'block',
    title: 'Two-factor page',
    description:
      'The second step of a sign-in: a one-time code in el-otp-input (autocomplete="one-time-code", sent as soon as the last digit is in), trust this device, a recovery code instead, and Send a new code with a wait for codes by SMS or email. A wrong code shows under the field; locked shows above the form and disables it. Pass verify to check the code.',
    keywords: ['two-factor', '2fa', 'mfa', 'two-step verification', 'one-time code', 'otp', 'totp', 'recovery code', 'auth', 'block', 'page'],
    selectors: ['el-two-factor-block'],
    classNames: ['ElTwoFactorBlock'],
    usage: '<el-two-factor-block [verify]="verify" (verified)="router.navigateByUrl(\'/\')" />',
    registryDependencies: ['alert', 'button', 'checkbox', 'field', 'input', 'otp-input'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/two-factor',
    category: 'blocks',
  },
  {
    name: 'block/dashboard',
    kind: 'block',
    title: 'Dashboard page',
    description:
      'An overview page: four el-stat figures with an el-sparkline trend and change against the previous period (invertTrend for figures where down is good, such as churn), a stacked area el-chart of revenue by month, and an el-table of the latest invoices with a status dot and word. Cards stack on a narrow block. loading shows placeholders everywhere. Pass stats, revenue and invoices; the defaults are realistic examples.',
    keywords: ['dashboard', 'overview', 'analytics', 'kpi', 'metrics', 'stats', 'admin', 'chart', 'table', 'block', 'page'],
    selectors: ['el-dashboard-block'],
    classNames: ['ElDashboardBlock'],
    usage: '<el-dashboard-block [stats]="stats()" [revenue]="revenue()" [invoices]="invoices()" [loading]="loading()" />',
    registryDependencies: ['charts/chart', 'charts/sparkline', 'stat', 'table'],
    npmDependencies: [],
    docsPath: '/blocks/dashboard',
    category: 'blocks',
  },
  {
    name: 'block/analytics-overview',
    kind: 'block',
    title: 'Analytics overview',
    description:
      'A traffic overview: four el-stat figures with an el-sparkline and change against the previous period (invertTrend for figures where down is good, such as bounce rate), visitors per day as a two-series area el-chart on a time axis with an el-segmented-button for 7, 30 or 90 days (range, two-way bindable), and visitors by source as labelled horizontal bars. Cards stack on a narrow block. loading shows placeholders in the figures. Pass stats, traffic, ranges and sources; the defaults are sample data.',
    keywords: ['analytics', 'overview', 'dashboard', 'traffic', 'visitors', 'kpi', 'metrics', 'time range', 'chart', 'block', 'page'],
    selectors: ['el-analytics-overview-block'],
    classNames: ['ElAnalyticsOverviewBlock'],
    usage: '<el-analytics-overview-block [stats]="stats()" [traffic]="traffic()" [sources]="sources()" [(range)]="range" />',
    registryDependencies: ['charts/chart', 'charts/sparkline', 'segmented-button', 'stat'],
    npmDependencies: [],
    docsPath: '/blocks/analytics-overview',
    category: 'blocks',
  },
  {
    name: 'block/report-chart-card',
    kind: 'block',
    title: 'Report chart card',
    description:
      'A chart card for a report or dashboard: a title and description, an el-select of periods that each carry their own rows (period, two-way bindable), el-chart-toolbar to download the chart as PNG or SVG and copy its data, an el-chart (bar by default, any type), and the total of every series for the chosen period. Header controls wrap under the title on a narrow card. Pass periods, series, xKey and valueFormat; the defaults are sample data.',
    keywords: ['report', 'chart card', 'card', 'period', 'export', 'download', 'png', 'svg', 'chart', 'dashboard', 'block'],
    selectors: ['el-report-chart-card-block'],
    classNames: ['ElReportChartCardBlock'],
    usage: '<el-report-chart-card-block heading="Orders per week" [periods]="periods()" [series]="series" xKey="week" />',
    registryDependencies: ['charts/chart', 'charts/core', 'select'],
    npmDependencies: [],
    docsPath: '/blocks/report-chart-card',
    category: 'blocks',
  },
  {
    name: 'block/sidebar-shell',
    kind: 'block',
    title: 'App shell with a sidebar',
    description:
      'An app frame around your page: el-sidebar with the app name, groups of router links that mark the current page (routerLinkActive, aria-current="page"), the signed-in person at the foot, and a bar with the trigger and the page title. Closes to icons with the trigger or Ctrl+B, and becomes a sheet when the block itself is narrower than sheetBelow (768 px), so it also works in a column or preview. Project actions with elShellActions.',
    keywords: ['app shell', 'layout', 'sidebar', 'side navigation', 'admin layout', 'frame', 'navigation', 'block'],
    selectors: ['el-sidebar-shell-block'],
    classNames: ['ElSidebarShellBlock'],
    usage: `<el-sidebar-shell-block [nav]="nav" pageTitle="Invoices">
  <router-outlet />
</el-sidebar-shell-block>`,
    registryDependencies: ['sidebar'],
    npmDependencies: [],
    docsPath: '/blocks/sidebar-shell',
    category: 'blocks',
  },
  {
    name: 'block/top-nav-shell',
    kind: 'block',
    title: 'App shell with top navigation',
    description:
      'An app frame with the menu across the top: the app name, router links that mark the current page, the signed-in person, and your page below. On a block narrower than 48rem the links move behind a Menu button (aria-expanded, aria-controls) that opens a list under the bar; a link or Escape closes it and Escape returns focus. Project actions with elShellActions.',
    keywords: ['app shell', 'layout', 'top navigation', 'navbar', 'header', 'frame', 'navigation', 'block'],
    selectors: ['el-top-nav-shell-block'],
    classNames: ['ElTopNavShellBlock'],
    usage: `<el-top-nav-shell-block [links]="links">
  <router-outlet />
</el-top-nav-shell-block>`,
    registryDependencies: ['icon'],
    npmDependencies: [],
    docsPath: '/blocks/top-nav-shell',
    category: 'blocks',
  },
  {
    name: 'block/billing',
    kind: 'block',
    title: 'Billing page',
    description:
      'The billing page behind the profile menu: the current plan with its price, features and renewal date (Change plan, Cancel plan), the card on file by brand and last four digits (Update card), and an el-table of past invoices with a status word and dot and a PDF link per row. plan null shows the free plan with Choose a plan, paymentMethod null shows Add card, and no invoices shows an empty state. loading shows placeholders; error shows a message with Try again (retry). The buttons emit, so open your payment provider from there.',
    keywords: ['billing', 'subscription', 'plan', 'payment method', 'credit card', 'invoices', 'account', 'settings', 'block', 'page'],
    selectors: ['el-billing-block'],
    classNames: ['ElBillingBlock'],
    usage: '<el-billing-block [plan]="plan()" [paymentMethod]="card()" [invoices]="invoices()" [loading]="loading()" (changePlan)="openPlans()" (updatePaymentMethod)="openCardForm()" />',
    registryDependencies: ['alert', 'button', 'empty-state', 'icon', 'skeleton', 'table'],
    npmDependencies: [],
    docsPath: '/blocks/billing',
    category: 'blocks',
  },
  {
    name: 'block/settings',
    kind: 'block',
    title: 'Account settings page',
    description:
      'An account settings page with signal forms: name, email and time zone (el-select), and three email notification switches (billing, security, product updates), saved together with Save changes and undone with Discard. Calls save and shows its message on failure, "Changes saved" on success. A Delete account section emits deleteAccount. loading shows placeholders; error shows a message with Try again (retry). The title and note sit beside the fields from 48rem of the block.',
    keywords: ['settings', 'account settings', 'profile', 'preferences', 'notifications', 'time zone', 'form', 'block', 'page'],
    selectors: ['el-settings-block'],
    classNames: ['ElSettingsBlock'],
    usage: '<el-settings-block [settings]="settings()" [save]="save" [loading]="loading()" (deleteAccount)="confirmDelete()" />',
    registryDependencies: ['alert', 'button', 'field', 'input', 'select', 'skeleton', 'slide-toggle'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/settings',
    category: 'blocks',
  },
  {
    name: 'block/team-members',
    kind: 'block',
    title: 'Team members page',
    description:
      'The team page: an invite form with signal forms (email and role, refuses people already on the team, stops when seats are used), and a list of members with initials, You and Invited tags, a role el-select and a remove button that asks to confirm in the row. Calls invite, changeRole and removeMember, updates the list when they succeed, puts the role back when changeRole fails, and moves focus sensibly after a removal. Says so when you are the only member. loading shows placeholders; error shows a message with Try again (retry).',
    keywords: ['team', 'members', 'users', 'invite', 'roles', 'permissions', 'workspace', 'account', 'block', 'page'],
    selectors: ['el-team-members-block'],
    classNames: ['ElTeamMembersBlock'],
    usage: '<el-team-members-block [members]="members()" [currentUserId]="me.id" [invite]="invite" [changeRole]="changeRole" [removeMember]="remove" />',
    registryDependencies: ['alert', 'avatar', 'button', 'empty-state', 'field', 'input', 'select', 'skeleton'],
    npmDependencies: ['@angular/forms'],
    docsPath: '/blocks/team-members',
    category: 'blocks',
  },
  {
    name: 'block/agent-chat',
    kind: 'block',
    title: 'Agent chat page',
    description:
      'An agent chat page: the list of conversations with New chat, and the thread in el-chat-list with el-chat-marker breaks, markdown replies with [^1] citations and el-sources, el-reasoning, el-trace steps and an el-tool-call that waits for approval, over el-chat-input with suggestions, slash commands, an el-chat-model-picker and a context meter. It shows the turns it is given (user, agent, marker) and emits send, stop, approve, deny and newChat, so your app runs the agent and updates turns as the reply streams. Lays out by its own width with container queries: the history is a row above the thread below 48rem.',
    keywords: ['agent', 'chat', 'assistant', 'ai', 'llm', 'copilot', 'tool call', 'approval', 'reasoning', 'citations', 'block', 'page'],
    selectors: ['el-agent-chat-block'],
    classNames: ['ElAgentChatBlock'],
    usage: '<el-agent-chat-block [turns]="turns()" [busy]="busy()" [conversations]="chats" [(conversation)]="chatId" [models]="models" [(model)]="model" (send)="ask($event)" (approve)="run($event)" (deny)="cancel($event)" />',
    registryDependencies: ['avatar', 'button', 'chat', 'citation', 'code-block', 'icon', 'markdown', 'reasoning', 'sources', 'tool-call', 'trace'],
    npmDependencies: [],
    docsPath: '/blocks/agent-chat',
    category: 'blocks',
  },
  {
    name: 'theme',
    kind: 'theme',
    title: 'Theme',
    description: 'Design tokens, ElThemeService, and provideElTheme() for light and dark mode.',
    keywords: ['theme', 'tokens', 'css variables', 'dark mode', 'brand'],
    selectors: [],
    classNames: ['ElThemeService'],
    usage: `// styles.scss — load Inter, then:
// @use './theme/tokens';
// @use './theme/typography';
// Edit BRAND in tokens.scss; use .el-text-h1 … .el-text-muted for prose
// app.config.ts — provideElTheme({ mode: 'light' })`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/theming',
    category: 'theming',
  },
  {
    name: 'font-inter',
    kind: 'theme',
    title: 'Inter font',
    description:
      'Inter as one self-hosted variable file (weights 100–900, Latin, about 48 KB) with its OFL licence, plus an Inter Fallback face with matched metrics so text does not move while the font loads. No request to another server.',
    keywords: ['font', 'inter', 'typeface', 'self-hosted font', 'woff2', 'font loading', 'typography'],
    selectors: [],
    classNames: [],
    usage: `// styles.scss, next to theme/tokens:
// @use './app/ui/font-inter/inter';`,
    registryDependencies: [],
    npmDependencies: [],
    docsPath: '/typography',
    category: 'theming',
  },
] as const satisfies readonly CatalogEntry[];

const CATALOG_BY_NAME = new Map<AvailableComponent, CatalogEntry>(
  COMPONENT_CATALOG.map((entry) => [entry.name, entry]),
);

export function getCatalogEntry(name: string): CatalogEntry {
  const entry = CATALOG_BY_NAME.get(name as AvailableComponent);
  if (!entry) {
    const suggestions = suggestCatalogNames(name);
    const hint =
      suggestions.length > 0
        ? `Did you mean ${suggestions.map((s) => `"${s}"`).join(', ')}?\n`
        : '';
    throw new Error(
      `${hint}Unknown component "${name}". Available: ${AVAILABLE_COMPONENTS.join(', ')}`,
    );
  }
  return entry;
}

export function suggestCatalogNames(
  rawQuery: string,
  limit = 3,
  options: CatalogQuery = {},
): AvailableComponent[] {
  const needle = rawQuery.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  const maxDistance = Math.max(2, Math.floor(needle.length / 2));
  const typoMatches = listCatalog(options).map((entry) => ({
    name: entry.name,
    distance: levenshteinDistance(needle, entry.name.toLowerCase()),
  }))
    .filter((item) => item.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name))
    .map((item) => item.name);

  const keywordMatches = searchCatalog(needle, options).map((entry) => entry.name);

  const seen = new Set<AvailableComponent>();
  const suggestions: AvailableComponent[] = [];
  for (const candidate of [...typoMatches, ...keywordMatches]) {
    if (!seen.has(candidate)) {
      seen.add(candidate);
      suggestions.push(candidate);
      if (suggestions.length >= limit) {
        break;
      }
    }
  }
  return suggestions;
}

function levenshteinDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  return dp[a.length][b.length];
}

export function listCatalog(query: CatalogQuery = {}): CatalogEntry[] {
  return COMPONENT_CATALOG.filter(
    (entry) =>
      (!query.kind || entry.kind === query.kind) &&
      (!query.category || entry.category === query.category),
  );
}

export function searchCatalog(
  query: string,
  options: CatalogQuery = {},
): CatalogEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  return listCatalog(options)
    .map((entry) => ({ entry, score: scoreCatalogEntry(entry, needle) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .map((row) => row.entry);
}

export function formatCatalogJson(
  entries: readonly CatalogEntry[],
  installed?: ReadonlySet<string>,
): string {
  return JSON.stringify(
    entries.map(({ name, kind, category, docsPath }) => ({
      name,
      kind,
      category,
      docsPath,
      ...(installed ? { installed: installed.has(name) } : {}),
    })),
    null,
    2,
  );
}

export function formatCatalogList(
  entries: readonly CatalogEntry[],
  installed?: ReadonlySet<string>,
): string {
  if (entries.length === 0) {
    return 'No components found.';
  }
  const nameWidth = Math.max(...entries.map((entry) => entry.name.length));
  const titleWidth = Math.max(...entries.map((entry) => entry.title.length));
  const kindWidth = Math.max(...entries.map((entry) => entry.kind.length));
  return entries
    .map(
      (entry) =>
        `${entry.name.padEnd(nameWidth)}  ${entry.title.padEnd(titleWidth)}  ${entry.kind.padEnd(kindWidth)}  ${entry.description}${installed?.has(entry.name) ? ' (installed)' : ''}`,
    )
    .join('\n');
}

function scoreCatalogEntry(entry: CatalogEntry, query: string): number {
  const name = entry.name.toLowerCase();
  const title = entry.title.toLowerCase();
  const description = entry.description.toLowerCase();
  const keywords = entry.keywords.map((keyword) => keyword.toLowerCase());
  const selectors = entry.selectors.map((selector) => selector.toLowerCase());
  const classNames = entry.classNames.map((className) => className.toLowerCase());

  if (name === query) {
    return 100;
  }
  if (keywords.includes(query)) {
    return 90;
  }
  if (name.startsWith(query) || name.includes(query)) {
    return 80;
  }
  if (title.includes(query)) {
    return 70;
  }
  if (keywords.some((keyword) => keyword.includes(query) || query.includes(keyword))) {
    return 65;
  }
  if (selectors.some((selector) => selector.includes(query))) {
    return 50;
  }
  if (classNames.some((className) => className.includes(query))) {
    return 45;
  }
  if (description.includes(query)) {
    return 30;
  }
  return 0;
}
