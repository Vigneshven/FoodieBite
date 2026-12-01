"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Bot, Send } from "lucide-react";
import { useState } from "react";

export default function AIAssistant() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="icon"
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg"
        variant="destructive"
      >
        <Bot className="h-7 w-7" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-150 max-h-screen w-[90vw] max-w-2xl flex-col gap-0 overflow-hidden p-0">
          {" "}
          <DialogHeader className="border-b bg-primary px-5 py-4 text-primary-foreground">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary-foreground/15 p-2">
                <Bot className="h-7 w-7" />
              </div>
              <div>
                <DialogTitle className="text-left text-base">
                  Foodiebite Assistent
                </DialogTitle>
                <DialogDescription className="text-left text-xs text-primary-foreground/75">
                  Online - Ready to help
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
            <div className="flex items-start gap-2">
              <div className="rounded-full bg-muted p-2">
                <Bot className="w-4 h-4" />
              </div>

              <div className="max-w-[85%] rounded-xl bg-muted p-3 text-sm">
                Hello! 👋 Welcome to FoodieBite.
                <br />I can help you discover restaurants. What would you like
                to eat today?
              </div>
            </div>
            <div className="ml-10 flex flex-col items-start gap-2">
              <p className="text-xs text-muted-foreground">Try asking me:</p>

              <Button variant="outline" size="sm" disabled>
                Show me veg restaurants
              </Button>

              <Button variant="outline" size="sm" disabled>
                Find non-veg restaurants
              </Button>
            </div>
          </div>
          <div className="border-t p-4">
            <div className="flex items-center gap-2">
              <Input placeholder="Ask me anything..." disabled />

              <Button size="icon" disabled aria-label="Send message">
                <Send className="h-4 w-4" />
              </Button>
            </div>

            <p className="mt-2 text-center text-xs text-muted-foreground">
              Powered by FoodieBite AI
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
