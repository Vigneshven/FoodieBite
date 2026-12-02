"use client";

import {
  createConversation,
  getConversationMessages,
  getConversations,
  sendAIMessage,
} from "@/api/ai/api";
import type { ConversationSession } from "@/api/ai/types/type";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Bot,
  History,
  MessageSquare,
  Plus,
  Send,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "./types/type";

export default function AIAssistant() {
  const [open, setOpen] = useState(false);

  const [conversations, setConversations] = useState<ConversationSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [creatingConversation, setCreatingConversation] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!open) return;

    async function loadConversations() {
      try {
        setLoadingConversations(true);
        const result = await getConversations();

        setConversations(result.sessions);
      } catch {
        toast.error("Unable to load conversations");
      } finally {
        setLoadingConversations(false);
      }
    }
    loadConversations();
  }, [open]);

  async function handleNewConversation() {
    try {
      setCreatingConversation(true);

      const sessionId = await createConversation();

      setActiveSessionId(sessionId);
      setMessages([]);
      setShowHistory(false);
    } catch {
      toast.error("Unable to create conversation");
    } finally {
      setCreatingConversation(false);
    }
  }

  async function handleSelectConversation(sessionId: string) {
    try {
      setActiveSessionId(sessionId);
      setMessages([]);
      setShowHistory(false);
      setLoadingMessages(true);

      const result = await getConversationMessages(sessionId);

      setMessages(result);
    } catch {
      toast.error("Unable to load conversation messages");
    } finally {
      setLoadingMessages(false);
    }
  }

  async function handleSendMessage() {
    const message = inputMessage.trim();

    if (!message || !activeSessionId || sendingMessage) {
      return;
    }

    const userMessage: ChatMessage = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    try {
      setSendingMessage(true);
      const result = await sendAIMessage(activeSessionId, message);
      const assistentMessage: ChatMessage = {
        role: "assistant",
        content: result.response,
      };

      setMessages((prev) => [...prev, assistentMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Unable to process your message",
        },
      ]);
    } finally {
      setSendingMessage(false);
    }
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="icon"
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg"
        variant="default"
      >
        <Bot className="h-10 w-10" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-150 max-h-screen w-[90vw] max-w-3xl sm:max-w-3xl flex-col gap-0 overflow-hidden p-0">
          {" "}
          <DialogHeader className="border-b bg-primary px-5 py-4 text-primary-foreground">
            <div className="flex items-center gap-3">
              {showHistory ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowHistory(false)}
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <ArrowLeft />
                </Button>
              ) : (
                <div className="rounded-full bg-primary-foreground/15 p-2">
                  <Bot className="h-6 w-6" />
                </div>
              )}
              <div className="flex-1">
                <DialogTitle className="text-left text-base">
                  {showHistory ? "Your Conversations" : "FoodieBite Assistant"}
                </DialogTitle>

                <DialogDescription className="text-left text-xs text-primary-foreground/75">
                  {showHistory
                    ? "Choose a conversation"
                    : "Online · Ready to help"}
                </DialogDescription>
              </div>
              {!showHistory && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowHistory(true)}
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <History />
                </Button>
              )}
            </div>
          </DialogHeader>
          {showHistory ? (
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
              <Button
                className="w-full justify-start gap-2"
                onClick={handleNewConversation}
                disabled={creatingConversation}
              >
                <Plus className="h-4 w-4" />
                New conversation
              </Button>
              <p className="text-xs font-semibold text-muted-foreground">
                RECENT CONVERSATIONS
              </p>
              {loadingConversations ? (
                <p className="text-sm text-muted-foreground">
                  Loading conversations...
                </p>
              ) : conversations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No conversations yet. Start a new conversation!
                </p>
              ) : (
                conversations.map((conver, index) => (
                  <Button
                    key={conver.id}
                    variant={
                      activeSessionId === conver.id ? "secondary" : "ghost"
                    }
                    className="h-auto w-full justify-start gap-3 py-3"
                    onClick={() => handleSelectConversation(conver.id)}
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />

                    <span className="truncate text-sm">
                      Conversation {conversations.length - index}
                    </span>
                  </Button>
                ))
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                {loadingMessages ? (
                  <p>Loading conversations...</p>
                ) : messages.length === 0 ? (
                  <div>
                    <div className="flex items-start gap-2">
                      <div className="rounded-full bg-muted p-2">
                        <Bot className="w-4 h-4" />
                      </div>

                      <div className="max-w-[85%] rounded-xl bg-muted p-3 text-sm font-bold">
                        Hello! 👋 Welcome to FoodieBite.
                        <br />I can help you discover restaurants. What would
                        you like to eat today?
                      </div>
                    </div>
                    <div className="ml-10 flex flex-col items-start gap-2">
                      <p className="text-xs text-muted-foreground font-bold">
                        Try asking me: Show Veg and Non-Veg Restaurants
                      </p>
                    </div>
                  </div>
                ) : null}
                {messages.map((messages, index) => (
                  <div
                    key={index}
                    className={`flex ${messages.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl p-4 text-sm ${messages.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                    >
                      {messages.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none wrap-break-word">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {messages.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        messages.content
                      )}
                    </div>
                  </div>
                ))}
                {sendingMessage && (
                  <p className="text-sm text-muted-foreground">Thinking...</p>
                )}
              </div>
              <div className="border-t p-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Ask me anything..."
                    value={inputMessage}
                    onChange={(event) => setInputMessage(event.target.value)}
                    disabled={!activeSessionId || sendingMessage}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />

                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={
                      !activeSessionId ||
                      !inputMessage ||
                      sendingMessage ||
                      loadingMessages
                    }
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                <p className="mt-2 text-center font-bold text-xs text-muted-foreground">
                  Powered by FoodieBite AI
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
