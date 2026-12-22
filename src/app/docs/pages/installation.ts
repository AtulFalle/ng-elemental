import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../ui/code-block';
import { DocsSnippet } from '../ui/docs-snippet';
import { ScrollFocus } from '../ui/scroll-focus';

@Component({
  selector: 'app-installation-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CodeBlock, DocsSnippet, ScrollFocus],
  templateUrl: './installation.html',
  styleUrls: ['./page.scss', './guide.scss'],
})
export class InstallationPage {
  protected readonly initCode = `npx @ng-elemental/cli init`;

  // Printed by @ng-elemental/cli 1.2.0 in a project with src/styles.scss.
  protected readonly initOutput = `Created elemental.json
Components directory: src/app/ui
Added theme to src/app/ui/theme
Updated src/styles.scss with theme tokens

Next steps:
  1. Edit the BRAND block in src/app/ui/theme/tokens.scss
  2. Optional dark mode: provideElTheme({ mode: 'light' }) in app.config.ts
  3. Add components: npx @ng-elemental/cli add button`;

  protected readonly initPathCode = `npx @ng-elemental/cli init --yes --path libs/ui/src/lib`;

  protected readonly configCode = `{
  "componentsDir": "libs/ui/src/lib"
}`;

  protected readonly fontLinkCode = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
/>`;

  protected readonly fontOverrideCode = `// src/styles.scss
@use './app/ui/theme/tokens';
@use './app/ui/theme/typography';

:root {
  --el-font-sans: 'IBM Plex Sans', system-ui, sans-serif;
}`;

  protected readonly iconCode = `import { ElButton } from './ui/button/button';
import { elIconPlus } from './ui/icon/icons';

@Component({
  selector: 'app-members',
  imports: [ElButton],
  template: \`<el-button [iconStart]="plus">Add member</el-button>\`,
})
export class Members {
  protected readonly plus = elIconPlus;
}`;

  protected readonly fontAwesomeCode = `npm install @fortawesome/fontawesome-free@6`;

  protected readonly fontAwesomeStylesCode = `// src/styles.scss
@use './app/ui/theme/tokens';
@use './app/ui/theme/typography';
@use './app/ui/icon/fontawesome';`;

  protected readonly fontAwesomeProviderCode = `// src/app/app.config.ts
import { provideElFontAwesome } from './ui/icon/font-awesome';

export const appConfig: ApplicationConfig = {
  providers: [provideElFontAwesome()],
};`;

  protected readonly addCode = `npx @ng-elemental/cli add button`;

  // Printed by @ng-elemental/cli 1.2.0 the first time a component needs icon.
  protected readonly addOutput = `Added icon to src/app/ui/icon (needed by button)
Added button to src/app/ui/button

Import it in your component:

  import { ElButton } from './ui/button/button';

Then use:

  <el-button variant="primary" iconStart="plus">Add item</el-button>`;
}
