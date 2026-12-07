"use client";

import {
  createConversation,
  deleteConversation,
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
  Bot,
  FilePenLine,
  MessageSquare,
  MoreHorizontal,
  Send,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "./types/type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AIRequestError } from "@/utils/AIRequestError";
import Image from "next/image";

export default function AIAssistant() {
  const [open, setOpen] = useState(false);

  const [conversations, setConversations] = useState<ConversationSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [creatingConversation, setCreatingConversation] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [deletingConversation, setDeletingConversation] = useState(false);
  const [aiProgress, setAiProgress] = useState("Understanding your request...");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    async function loadConversations() {
      try {
        setLoadingConversations(true);
        const result = await getConversations();

        const conversationsWithMessages = result.filter(
          (conversation) => conversation.title !== "New conversation",
        );

        setConversations(conversationsWithMessages);

        if (conversationsWithMessages.length > 0) {
          const latestConversation = conversationsWithMessages[0];

          setActiveSessionId(latestConversation.sessionId);

          const messages = await getConversationMessages(
            latestConversation.sessionId,
          );
          setMessages(messages);
        } else {
          const sessionId = await createConversation();

          setActiveSessionId(sessionId);
          setMessages([]);
        }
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

    if (!message || sendingMessage || loadingMessages) {
      return;
    }

    try {
      setSendingMessage(true);
      setAiProgress("Understanding your request...");
      const sessionId = activeSessionId || (await createConversation());

      if (!activeSessionId) {
        setActiveSessionId(sessionId);
      }

      const userMessage: ChatMessage = {
        role: "user",
        content: message,
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputMessage("");

      const result = await sendAIMessage(sessionId, message, (progress) => {
        setAiProgress(progress);
      });

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: result.response,
        cards: result.cards,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const updatedConversations = await getConversations();

      setConversations(
        updatedConversations.filter(
          (conversation) => conversation.title !== "New conversation",
        ),
      );
    } catch (error) {
      const errorMessage =
        error instanceof AIRequestError && error.status === 429
          ? error.message
          : "Sorry! Something went wrong. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    } finally {
      setSendingMessage(false);
      setAiProgress("");
    }
  }

  async function handleDeleteConversation(sessionId: string) {
    try {
      setDeletingConversation(true);

      await deleteConversation(sessionId);

      const updatedConversations = await getConversations();

      const filteredConversations = updatedConversations.filter(
        (conversation) => conversation.title !== "New conversation",
      );

      setConversations(filteredConversations);

      if (activeSessionId === sessionId) {
        if (filteredConversations.length > 0) {
          const latestConversation = filteredConversations[0];

          setActiveSessionId(latestConversation.sessionId);
          setLoadingMessages(true);

          const messages = await getConversationMessages(
            latestConversation.sessionId,
          );

          setMessages(messages);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      }
      toast.success("Conversation deleted successfully");
    } catch {
      toast.error("Unable to delete conversation");
    } finally {
      setDeletingConversation(false);
      setLoadingMessages(false);
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sendingMessage]);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="icon"
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg bg-orange-600 hover:text-orange-600"
        variant="default"
      >
        <Bot className="h-10 w-10" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-150 max-h-screen w-[90vw] max-w-3xl sm:max-w-5xl flex-col gap-0 overflow-hidden p-0">
          {" "}
          <DialogHeader className="border-b bg-orange-600 px-5 py-4 text-primary-foreground">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary-foreground/15 p-2">
                <Bot className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <DialogTitle className="font-bold text-left">
                  Foodiebite Assistant
                </DialogTitle>
                <DialogDescription className="text-left text-xs text-primary-foreground/90 font-bold">
                  Online - Ready to help
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex min-h-0 flex-1">
            <aside className="flex w-65 shrink-0 flex-col gap-4 border-r bg-muted/30 p-3">
              <Button
                className="w-full justify-start gap-2"
                onClick={handleNewConversation}
                disabled={creatingConversation}
              >
                <FilePenLine className="h-4 w-4" />
                New Chat
              </Button>
              <p className="text-xs font-semibold text-muted-foreground">
                RECENT CHAT
              </p>
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                {loadingConversations ? (
                  <p className="text-sm text-muted-foreground">
                    Loading conversations...
                  </p>
                ) : conversations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No conversations yet. Start a new conversation!
                  </p>
                ) : (
                  conversations.map((conver) => (
                    <div
                      key={conver.id}
                      className={`group w-full flex items-center gap-1 rounded-md ${
                        activeSessionId === conver.sessionId
                          ? "bg-accent"
                          : "hover:bg-accent"
                      }`}
                    >
                      <Button
                        variant="ghost"
                        className="h-auto min-w-0 flex-1 justify-start gap-3 bg-transparent py-3 hover:bg-transparent"
                        onClick={() =>
                          handleSelectConversation(conver.sessionId)
                        }
                      >
                        <MessageSquare className="h-4 w-4 shrink-0" />
                        <span className="truncate text-sm">{conver.title}</span>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() =>
                              handleDeleteConversation(conver.sessionId)
                            }
                            disabled={deletingConversation}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))
                )}
              </div>
            </aside>
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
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
                        Try asking me: Show Restaurant or Recommend Restaurant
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
                      className={`max-w-[85%] rounded-xl p-4 text-sm ${messages.role === "user" ? "bg-gray-200 font-bold" : "bg-orange-500 text-orange-50 font-bold"}`}
                    >
                      {messages.role === "assistant" ? (
                        <>
                          <div className="prose prose-sm max-w-none wrap-break-word">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {messages.content}
                            </ReactMarkdown>
                          </div>
                          {messages.cards?.restaurants &&
                            messages.cards.restaurants.length > 0 && (
                              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {messages.cards.restaurants.map(
                                  (restaurant) => (
                                    <div
                                      key={restaurant.id}
                                      className="min-w-0 overflow-hidden rounded-lg border bg-white p-2 text-gray-900 transition-transform duration-300 hover:scale-110"
                                    >
                                      {restaurant.image && (
                                        <Image
                                          src={`${process.env.NEXT_PUBLIC_API_URL}${restaurant.image}`}
                                          alt={restaurant.name}
                                          width={90}
                                          height={70}
                                          className="h-20 w-full rounded-md object-cover"
                                        />
                                      )}

                                      <h3 className="mt-2 text-sm font-semibold">
                                        {restaurant.name}
                                      </h3>

                                      <p className="text-xs text-gray-600">
                                        {restaurant.cuisines} -{" "}
                                        {restaurant.city}
                                      </p>

                                      <p className="mt-1 line-clamp-2 text-xs">
                                        {restaurant.description}
                                      </p>

                                      <p className="mt-2 text-xs text-gray-500">
                                        {restaurant.streetAddress}
                                      </p>

                                      <p className="mt-1 text-xs">
                                        {restaurant.rating > 0
                                          ? `Rating: ${restaurant.rating}`
                                          : "Not rated yet"}
                                      </p>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          {messages.cards?.menuItems &&
                            messages.cards.menuItems.length > 0 && (
                              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {messages.cards.menuItems.map((menuItem) => (
                                  <div
                                    key={menuItem.id}
                                    className="min-w-0 overflow-hidden rounded-lg border bg-white p-2 text-gray-900
                                    transition-transform duration-300 hover:scale-110"
                                  >
                                    {menuItem.image && (
                                      <Image
                                        src={`${process.env.NEXT_PUBLIC_API_URL}${menuItem.image}`}
                                        alt={menuItem.name}
                                        width={90}
                                        height={90}
                                        className="h-20 w-full rounded-md object-cover"
                                      />
                                    )}

                                    <h3 className="mt-2 text-sm font-semibold">
                                      {menuItem.name}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                      {menuItem.category?.name} -{" "}
                                      {menuItem.foodType}
                                    </p>
                                    <p className="mt-1 line-clamp-2 text-xs">
                                      {menuItem.description}
                                    </p>
                                    <p className="mt-1 text-xs">
                                      {menuItem.price}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                        </>
                      ) : (
                        messages.content
                      )}
                    </div>
                  </div>
                ))}
                {sendingMessage && (
                  <div className="text-sm font-bold">
                    <span key={aiProgress} className="ai-thinking-text">
                      {Array.from(aiProgress).map((letter, index) => (
                        <span
                          key={index}
                          style={{ animationDelay: `${index * 0.12}s` }}
                        >
                          {letter === " " ? "\u00A0" : letter}
                        </span>
                      ))}
                    </span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="border-t p-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Ask me anything..."
                    value={inputMessage}
                    onChange={(event) => setInputMessage(event.target.value)}
                    disabled={sendingMessage || loadingMessages}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="p-5 outline-none bg-card placeholder:font-bold border-gray-400"
                  />

                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={
                      !inputMessage.trim() || sendingMessage || loadingMessages
                    }
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                <p className="mt-2 text-center font-bold text-xs text-muted-foreground">
                  Powered by FoodieBite AI
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
