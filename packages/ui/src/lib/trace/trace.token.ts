import { InjectionToken } from '@angular/core';

/** The statuses a trace step can have. */
export type ElTraceStatus = 'pending' | 'running' | 'done' | 'error';

/** What a step needs from the trace around it. */
export interface ElTraceContext {
  /** Reads a status change out once, through the outermost trace's live region. */
  announce(message: string): void;
  /** The words used for each status, in the announcement and the hidden label. */
  statusLabel(status: ElTraceStatus): string;
}

/** Words for each status. Pass your own to translate them. */
export type ElTraceStatusLabels = Readonly<Record<ElTraceStatus, string>>;

export const EL_TRACE_STATUS_LABELS: ElTraceStatusLabels = {
  pending: 'Pending',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
};

export const EL_TRACE = new InjectionToken<ElTraceContext>('EL_TRACE');
