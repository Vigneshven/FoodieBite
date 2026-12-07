import { prisma } from "@/backend/lib/prisma";

export async function createConversationModel(
  sessionId: string,
  customerId: number,
) {
  return await prisma.ai_conversations.create({
    data: {
      sessionId,
      customerId,
      title: "New Conversations",
    },
  });
}

export async function updateConversationTitleModel(
  sessionId: string,
  title: string,
) {
  return await prisma.ai_conversations.updateMany({
    where: {
      sessionId,
      title: "New Conversations",
    },
    data: {
      title,
    },
  });
}

export async function getConversationsModel(customerId: number) {
  return await prisma.ai_conversations.findMany({
    where: {
      customerId,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function deleteConversationModel(
  sessionId: string,
  customerId: number,
) {
  return await prisma.ai_conversations.deleteMany({
    where: {
      sessionId,
      customerId,
    },
  });
}
