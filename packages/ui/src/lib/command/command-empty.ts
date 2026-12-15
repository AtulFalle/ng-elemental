import { Directive } from '@angular/core';

/** Marks content shown by `el-command` when no item matches the query. */
@Directive({
  selector: '[elCommandEmpty]',
})
export class ElCommandEmpty {}
