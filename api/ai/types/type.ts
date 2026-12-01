export type ConversationSession = {
  id: string;
  appName: string;
  userId: string;
  state: Record<string, unknown>;
  events: unknown[];
  lastUpdateTime: number;
};

export type ConversationListData = {
  sessions: ConversationSession[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type CreateConversationResponse = {
  message: string;
  data: string;
};

export type GetConversationsResponse = {
  message: string;
  data: ConversationListData;
};

export type SendMessageResponse = {
  message?: string;
  data: {
    sessionId: string;
    responseParts: string;
  };
};
