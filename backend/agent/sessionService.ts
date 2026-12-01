import { DatabaseSessionService } from "@google/adk";

export const sessionService = new DatabaseSessionService(process.env.DB_URL!);

export async function initializeSessionService() {
  await sessionService.init();

  console.log("Session service initialized successfully.");
}
