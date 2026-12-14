import { Directive } from '@angular/core';

/** Marks the trailing shortcut hint inside an `el-command-item`. */
@Directive({
  selector: '[elCommandShortcut]',
  host: {
    'aria-hidden': 'true',
  },
})
export class ElCommandShortcut {}
