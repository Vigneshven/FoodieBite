export type ConversationSession = {
  id: number;
  sessionId: string;
  customerId: number;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ConversationListData = ConversationSession[];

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
    response: string;
  };
};

export type AIErrorResponse = {
  message?: string;
  code?: string;
};
