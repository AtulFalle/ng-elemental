import {
  BootstrapContext,
  bootstrapApplication,
} from '@angular/platform-browser';
import { App } from './app/app';
import { serverConfig } from './app/app.config.server';

// Used only at build time: every page is rendered to HTML once, then the browser takes it over.
const bootstrap = (context: BootstrapContext) =>
  bootstrapApplication(App, serverConfig, context);

export default bootstrap;
