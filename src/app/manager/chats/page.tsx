"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/axios";
import { useAuth } from "@/context/auth-context";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Skeleton from "@/components/ui/skeleton";
import { io, Socket } from "socket.io-client";
import { MessageSquare, Send, User, ShieldAlert, Check } from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function ManagerChatsConsole() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedCustomerName, setSelectedCustomerName] = useState<string>("");
  const [messages, setMessages] = useState<any[]>([]);
  const [typedMessage, setTypedMessage] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Conversations list
  const { data: conversations, isLoading: listLoading, refetch: refetchConversations } = useQuery({
    queryKey: ["manager-conversations"],
    queryFn: async () => {
      const res = await api.get("/messages/conversations");
      return res.data.data;
    }
  });

  // Auto-select customer from query param (e.g. when coming from Orders page via Contact button)
  useEffect(() => {
    const paramCustomerId = searchParams.get("customerId");
    if (paramCustomerId && conversations) {
      const matchedConv = conversations.find((c: any) => c.customerId === paramCustomerId);
      if (matchedConv) {
        setSelectedCustomerId(matchedConv.customerId);
        setSelectedCustomerName(matchedConv.customerName);
      } else {
        // No existing conversation — set ID so manager can initiate first message
        setSelectedCustomerId(paramCustomerId);
        setSelectedCustomerName("New Customer");
      }
    }
  }, [searchParams, conversations]);

  // 2. Fetch Chat History when customer is selected
  useEffect(() => {
    if (!selectedCustomerId) return;

    const fetchHistory = async () => {
      try {
        const res = await api.get(`/messages/history/${selectedCustomerId}`);
        setMessages(res.data.data);
      } catch (err) {
        console.error("Failed to load message history", err);
      }
    };

    fetchHistory();

    // Setup Socket room connection
    if (socketRef.current) {
      socketRef.current.emit("join_room", { customerId: selectedCustomerId });
    }
  }, [selectedCustomerId]);

  // 3. Socket.io Connection Setup
  useEffect(() => {
    // Connect to Backend Socket Server on port 8000
    const socket = io("http://localhost:8000");
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("⚡ Connected to WebSocket chat server!");
      if (selectedCustomerId) {
        socket.emit("join_room", { customerId: selectedCustomerId });
      }
    });

    // Listen for incoming messages
    socket.on("receive_msg", (message: any) => {
      // If the incoming message belongs to the currently active conversation, append it
      if (selectedCustomerId && (message.senderId === selectedCustomerId || message.receiverId === selectedCustomerId)) {
        setMessages((prev) => [...prev, message]);
      }
      // Refresh conversations list to show latest message preview
      refetchConversations();
    });

    return () => {
      socket.disconnect();
    };
  }, [selectedCustomerId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !selectedCustomerId || !user) return;

    const payload = {
      senderId: user.id,
      receiverId: selectedCustomerId,
      content: typedMessage.trim(),
      senderRole: user.role
    };

    // Emit via WebSocket for real-time delivery
    if (socketRef.current) {
      socketRef.current.emit("send_msg", payload);
    }

    setTypedMessage("");
  };

  const selectConversation = (conv: any) => {
    setSelectedCustomerId(conv.customerId);
    setSelectedCustomerName(conv.customerName);
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] flex gap-6 text-left animate-slide-up">
      {/* Left Column: Active Chats Directory */}
      <Card hoverGlow={false} className="w-80 flex flex-col p-4 border-border-color bg-bg-secondary/20 h-full overflow-hidden">
        <h3 className="text-xs font-bold font-title uppercase tracking-wider text-text-primary mb-4 flex items-center gap-1.5 shrink-0">
          <MessageSquare size={16} className="text-accent-secondary" /> Active Chats Thread
        </h3>

        {listLoading ? (
          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        ) : !conversations || conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-text-muted text-xs border border-dashed border-border-color/60 rounded-xl">
            <MessageSquare size={24} className="mb-2 text-text-muted/60" />
            No customer support chat threads active.
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {conversations.map((conv: any) => {
              const isSelected = selectedCustomerId === conv.customerId;
              return (
                <div
                  key={conv.customerId}
                  onClick={() => selectConversation(conv)}
                  className={`p-3 rounded-lg border cursor-pointer text-xs transition-all ${
                    isSelected
                      ? "bg-accent-secondary/10 border-accent-secondary text-text-primary shadow-sm"
                      : "bg-bg-secondary/40 border-border-color/40 hover:border-text-secondary text-text-secondary"
                  }`}
                >
                  <div className="flex justify-between items-baseline gap-2 mb-1.5">
                    <span className="font-bold text-text-primary truncate">{conv.customerName}</span>
                    <span className="text-[9px] text-text-muted shrink-0">
                      {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-text-muted truncate leading-normal">{conv.lastMessage}</p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Right Column: Chat Workspace */}
      <Card hoverGlow={false} className="flex-1 flex flex-col p-0 border-border-color bg-bg-secondary/10 h-full overflow-hidden relative">
        {selectedCustomerId ? (
          <>
            {/* Header info */}
            <div className="h-14 border-b border-border-color px-6 flex items-center justify-between bg-bg-secondary/40 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-accent-secondary/20 text-accent-secondary flex items-center justify-center font-bold text-xs border border-accent-secondary/30">
                  {selectedCustomerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text-primary">{selectedCustomerName}</h4>
                  <span className="text-[9px] text-accent-secondary font-bold uppercase tracking-wider">Customer Support Session</span>
                </div>
              </div>
            </div>

            {/* Messages body panel */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg: any) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[70%] text-xs leading-normal ${
                      isMe ? "ml-auto items-end text-right" : "mr-auto items-start text-left"
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl ${
                        isMe
                          ? "bg-accent-secondary text-white rounded-tr-none shadow-md shadow-accent-secondary/15"
                          : "bg-bg-secondary border border-border-color rounded-tl-none text-text-primary"
                      }`}
                    >
                      <p>{msg.content}</p>
                    </div>
                    <span className="text-[9px] text-text-muted mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input message form panel */}
            <form onSubmit={handleSend} className="h-16 border-t border-border-color px-6 flex items-center gap-3 bg-bg-secondary/20 shrink-0">
              <input
                type="text"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder="Type your response message here..."
                className="flex-1 bg-bg-input border border-border-color rounded-md px-4 py-2.5 text-xs text-text-primary focus:outline-none focus:border-accent-secondary font-semibold"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="rounded-full !py-2 hover:scale-105"
                rightIcon={<Send size={14} />}
              >
                Send
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-text-muted">
            <div className="w-16 h-16 rounded-full bg-bg-secondary flex items-center justify-center border border-border-color mb-4">
              <MessageSquare size={28} className="text-text-muted" />
            </div>
            <h3 className="font-bold text-sm text-text-primary mb-1">Support Workspace Open</h3>
            <p className="text-xs text-text-muted max-w-xs leading-relaxed">
              Select an active customer conversation thread from the list on the left to start real-time messaging.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
