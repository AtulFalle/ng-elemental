import { InjectionToken } from '@angular/core';

/** What a message needs from the list around it. */
export interface ElChatListContext {
  /** True once the list has rendered its first messages. Later ones are new. */
  rendered(): boolean;
}

export const EL_CHAT_LIST = new InjectionToken<ElChatListContext>(
  'EL_CHAT_LIST',
);
