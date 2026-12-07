import { Runner } from "@google/adk";
import "../config/env";
import { rootAgent } from "./agent";
import { initializeSessionService, sessionService } from "./sessionService";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const APP_NAME = "foodiebite";
const USER_ID = "test_user";
const SESSION_ID = "test_session";

async function testAgent() {
  await initializeSessionService();

  const existingSession = await sessionService.getSession({
    appName: APP_NAME,
    userId: USER_ID,
    sessionId: SESSION_ID,
  });

  if (!existingSession) {
    await sessionService.createSession({
      appName: APP_NAME,
      userId: USER_ID,
      sessionId: SESSION_ID,
    });
  }

  const runner = new Runner({
    appName: APP_NAME,
    agent: rootAgent,
    sessionService,
  });

  const terminal = createInterface({
    input: stdin,
    output: stdout,
  });

  try {
    while (true) {
      const question = await terminal.question("\nYou: ");

      if (question.toLowerCase() === "exit") {
        break;
      }

      if (!question.trim()) {
        continue;
      }

      const message = {
        parts: [{ text: question }],
      };

      for await (const event of runner.runAsync({
        userId: USER_ID,
        sessionId: SESSION_ID,
        newMessage: message,
      })) {
        const parts = event.content?.parts || [];

        for (const part of parts) {
          if (part.text) {
            console.log("Agent:", part.text);
          }
        }
      }
    }
  } catch (error) {
    console.error("Error during agent execution:", error);
  } finally {
    await runner.close();
  }
}

testAgent();
