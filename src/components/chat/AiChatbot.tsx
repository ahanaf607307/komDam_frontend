"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Send, X, Bot } from "lucide-react";
import { api } from "@/utils/axios";
import Button from "../ui/button";

interface Message {
  role: "user" | "model";
  content: string;
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Hello! I am your komDam AI Assistant. How can I help you find products, discounts, or navigate our active Eid offers today?"
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userMsg = inputMessage.trim();
    setInputMessage("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      // Build history excluding current user message
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.post("/ai/chat", {
        message: userMsg,
        history
      });

      const responseText = res.data.data.response;
      setMessages((prev) => [...prev, { role: "model", content: responseText }]);
    } catch (err) {
      console.error("AI Chatbot Error", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content: "Sorry, I am facing a temporary network issue. Please try again in a few moments!"
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* 1. Chatbot Window Panel */}
      {isOpen && (
        <div className="w-80 h-96 bg-bg-secondary/95 border border-border-color rounded-2xl flex flex-col overflow-hidden shadow-2xl mb-4 text-left glass animate-scale-up">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-accent-primary to-accent-secondary p-4 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="animate-pulse" />
              <div>
                <h4 className="text-xs font-bold font-title">komDam AI Assistant</h4>
                <span className="text-[9px] text-white/80 font-semibold uppercase tracking-wider">Gemini Live Model</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/10 rounded-full transition-all"
            >
              <X size={14} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg-secondary/20">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[80%] text-xs leading-normal ${
                    isUser ? "ml-auto items-end text-right" : "mr-auto items-start text-left"
                  }`}
                >
                  <div
                    className={`p-2.5 rounded-xl ${
                      isUser
                        ? "bg-accent-primary text-white rounded-tr-none shadow-sm shadow-accent-primary/10"
                        : "bg-bg-tertiary/60 border border-border-color/60 rounded-tl-none text-text-primary"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>
                  </div>
                </div>
              );
            })}
            {isLoading && (
              <div className="mr-auto text-left max-w-[80%]">
                <div className="bg-bg-tertiary/60 border border-border-color/60 p-2.5 rounded-xl rounded-tl-none flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary animate-bounce"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-secondary animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form Panel */}
          <form onSubmit={handleSend} className="p-3 border-t border-border-color flex gap-2 bg-bg-secondary/60 shrink-0">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-bg-input border border-border-color rounded-md px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-primary font-semibold"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="rounded-full !p-2 shrink-0"
              rightIcon={<Send size={12} />}
            />
          </form>
        </div>
      )}

      {/* 2. Floating Action Circle Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary text-white flex items-center justify-center shadow-xl hover:scale-105 transition-all duration-300 relative group border border-white/10"
        title="Chat with AI"
      >
        {isOpen ? <X size={20} /> : <Bot size={20} className="group-hover:rotate-6 transition-all" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-secondary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-accent-secondary border border-white/20"></span>
          </span>
        )}
      </button>
    </div>
  );
}
