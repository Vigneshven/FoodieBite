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

export type AIErrorResponse = {
  message?: string;
  code?: string;
};

// restaurant cards and menu cards for displaying restaurant with images

export type RestaurantCard = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  rating: number;
  cuisines: string | null;
  city: string;
  streetAddress: string | null;
  image: string | null;
};

export type MenuItemCards = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  foodType: string;
  category: {
    id: number;
    name: string;
  } | null;
};

export type AICards = {
  restaurants: RestaurantCard[];
  menuItems: MenuItemCards[];
};

// ai response message type
export type SendMessageResponse = {
  message?: string;
  data: {
    sessionId: string;
    response: string;
    cards: AICards;
  };
};
