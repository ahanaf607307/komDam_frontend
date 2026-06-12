"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, AlertCircle } from "lucide-react";
import { api } from "@/utils/axios";
import { useAuth } from "@/context/auth-context";
import Button from "../ui/button";
import Link from "next/link";
import { io, Socket } from "socket.io-client";

export default function SupportChat() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history when opened and authenticated
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !user) return;

    const fetchHistory = async () => {
      try {
        const res = await api.get("/messages/history");
        setMessages(res.data.data);
      } catch (err) {
        console.error("Failed to load message history", err);
      }
    };

    fetchHistory();

    // Establish WebSocket Connection
    const socket = io("http://localhost:8000");
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("⚡ Customer socket connected!");
      socket.emit("join_room", { customerId: user.id });
    });

    socket.on("receive_msg", (message: any) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [isOpen, isAuthenticated, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !user || !socketRef.current) return;

    const payload = {
      senderId: user.id,
      receiverId: "SUPPORT_TEAM", // Managers listen in this customer's room
      content: inputMessage.trim(),
      senderRole: user.role
    };

    socketRef.current.emit("send_msg", payload);
    setInputMessage("");
  };

  return (
    <div className="fixed bottom-6 right-22 z-50 flex flex-col items-end">
      {/* 1. Chat Window Panel */}
      {isOpen && (
        <div className="w-80 h-96 bg-bg-secondary/95 border border-border-color rounded-2xl flex flex-col overflow-hidden shadow-2xl mb-4 text-left glass animate-scale-up">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-accent-secondary to-accent-secondary-hover p-4 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="animate-pulse" />
              <div>
                <h4 className="text-xs font-bold font-title">Live support chat</h4>
                <span className="text-[9px] text-white/80 font-semibold uppercase tracking-wider">Manager Desk Chat</span>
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
            {!isAuthenticated ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-3">
                <AlertCircle size={24} className="text-accent-primary" />
                <h5 className="text-xs font-bold text-text-primary">Sign In Required</h5>
                <p className="text-[10px] text-text-muted leading-relaxed">
                  Please log in to initiate a secure support session with department managers.
                </p>
                <Link href="/auth/login?redirect=/">
                  <Button variant="primary" size="sm" className="rounded-full !py-1.5 font-bold">
                    Login
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4 text-[10px] text-text-muted leading-normal">
                    Write a message below to start a live support thread. Our managers will reply in real-time.
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMe = msg.senderId === user?.id;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col max-w-[80%] text-xs leading-normal ${
                          isMe ? "ml-auto items-end text-right" : "mr-auto items-start text-left"
                        }`}
                      >
                        <div
                          className={`p-2.5 rounded-xl ${
                            isMe
                              ? "bg-accent-secondary text-white rounded-tr-none shadow-sm shadow-accent-secondary/10"
                              : "bg-bg-tertiary border border-border-color/60 rounded-tl-none text-text-primary"
                          }`}
                        >
                          <p>{msg.content}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Form Panel (Only for authenticated users) */}
          {isAuthenticated && (
            <form onSubmit={handleSend} className="p-3 border-t border-border-color flex gap-2 bg-bg-secondary/60 shrink-0">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type message..."
                className="flex-1 bg-bg-input border border-border-color rounded-md px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-secondary font-semibold"
              />
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                className="rounded-full !p-2 shrink-0"
                rightIcon={<Send size={12} />}
              />
            </form>
          )}
        </div>
      )}

      {/* 2. Floating Action Circle Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-gradient-to-r from-accent-secondary to-accent-secondary-hover text-white flex items-center justify-center shadow-xl hover:scale-105 transition-all duration-300 relative group border border-white/10"
        title="Live Support Chat"
      >
        {isOpen ? <X size={20} /> : <MessageSquare size={20} className="group-hover:rotate-6 transition-all" />}
      </button>
    </div>
  );
}
