import { InjectionToken } from '@angular/core';

/** What a message needs from the list around it. */
export interface ElChatListContext {
  /** True once the list has rendered its first messages. Later ones are new. */
  rendered(): boolean;
  /** Reads a line out once through the list's polite live region. */
  announceLine(text: string): void;
}

export const EL_CHAT_LIST = new InjectionToken<ElChatListContext>(
  'EL_CHAT_LIST',
);
