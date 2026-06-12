"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, BACKEND_URL } from "@/utils/axios";
import { useAuth } from "@/context/auth-context";
import { Bell, Check, CheckSquare, Trash2, Info, ShoppingCart, Tag, CheckCircle2, Ticket, ArrowRight } from "lucide-react";
import { toast } from "react-hot-toast";
import { io, Socket } from "socket.io-client";
import Badge from "../ui/badge";
import { useRouter } from "next/navigation";

export default function NotificationDropdown() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Resolve navigation URL based on notification type and user role
  const getNotificationLink = (notif: any): string | null => {
    const isManager = user?.role === "MANAGER";
    switch (notif.type) {
      case "ORDER_STATUS":
      case "PAYMENT_COMPLETE":
        return isManager ? "/manager/orders" : "/dashboard/orders";
      case "NEW_ORDER":
        return "/manager/orders";
      case "NEW_DISCOUNT":
        return isManager ? "/manager/discounts" : "/deals";
      case "NEW_OFFER":
        return isManager ? "/manager/offers" : "/deals";
      default:
        return null;
    }
  };

  // 1. Query notifications
  const { data: notifications = [] } = useQuery<any[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications");
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role !== "SYSTEM_OWNER",
    refetchOnWindowFocus: true
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // 2. Mutations to update read status
  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read!");
    }
  });

  // 3. Connect Socket.io for Real-Time notifications
  useEffect(() => {
    if (!isAuthenticated || !user || user.role === "SYSTEM_OWNER") return;

    // Connect to websocket backend
    const socketUrl = BACKEND_URL ? new URL(BACKEND_URL).origin : "http://localhost:8000";
    const socket = io(socketUrl);
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("⚡ Notification socket connected!");
      socket.emit("join_notifications", { userId: user.id, role: user.role });
    });

    socket.on("receive_notification", (notification: any) => {
      // Invalidate query to update notifications list
      queryClient.invalidateQueries({ queryKey: ["notifications"] });

      // Trigger hot toast alert
      toast((t) => (
        <div className="flex gap-2.5 items-start text-xs font-semibold text-text-primary">
          <div className="p-1.5 bg-accent-secondary/15 text-accent-secondary rounded-full">
            <Bell size={16} />
          </div>
          <div>
            <p className="font-bold text-text-primary text-[11px] uppercase tracking-wide">
              {notification.title}
            </p>
            <p className="text-[10px] text-text-secondary mt-0.5 leading-normal">
              {notification.message}
            </p>
          </div>
        </div>
      ), {
        duration: 5000,
        position: "top-right",
        style: {
          background: "#14161b",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          padding: "12px",
          color: "#f8fafc",
          borderRadius: "12px",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)"
        }
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user, queryClient]);

  // 4. Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isAuthenticated || user?.role === "SYSTEM_OWNER") return null;

  // Helper to choose background classes based on type
  const getTypeMeta = (type: string) => {
    switch (type) {
      case "ORDER_STATUS":
        return { icon: <ShoppingCart size={14} />, color: "text-accent-secondary bg-accent-secondary/10" };
      case "NEW_DISCOUNT":
        return { icon: <PercentIcon size={14} />, color: "text-accent-primary bg-accent-primary/10" };
      case "NEW_OFFER":
        return { icon: <Ticket size={14} />, color: "text-accent-secondary bg-accent-secondary/10" };
      case "PAYMENT_COMPLETE":
        return { icon: <CheckCircle2 size={14} />, color: "text-emerald-500 bg-emerald-500/10" };
      case "NEW_ORDER":
        return { icon: <ShoppingCart size={14} />, color: "text-amber-500 bg-amber-500/10" };
      default:
        return { icon: <Info size={14} />, color: "text-text-muted bg-bg-tertiary" };
    }
  };

  const PercentIcon = ({ size }: { size: number }) => (
    <span className="font-bold text-[10px]">%</span>
  );

  return (
    <div ref={dropdownRef} className="relative z-30">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 text-text-secondary hover:text-text-primary rounded-full hover:bg-bg-tertiary/40 hover:scale-105 transition-all duration-300 cursor-pointer"
        title="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-accent-secondary text-[8px] font-bold text-white shadow-md animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 max-h-[480px] bg-bg-secondary/95 border border-border-color rounded-2xl flex flex-col overflow-hidden shadow-2xl glass text-left animate-slide-up">
          {/* Header */}
          <div className="p-4 border-b border-border-color flex justify-between items-center bg-bg-secondary/40">
            <div>
              <h4 className="text-xs font-bold font-title uppercase tracking-wider text-text-primary flex items-center gap-1.5">
                <Bell size={14} className="text-accent-secondary" /> Activity Feed
              </h4>
              <p className="text-[10px] text-text-muted mt-0.5 font-medium">
                You have {unreadCount} unread notification(s)
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllAsReadMutation.mutate()}
                disabled={markAllAsReadMutation.isPending}
                className="text-[9px] font-bold uppercase tracking-wider text-accent-secondary hover:text-accent-secondary-hover transition-all flex items-center gap-1 cursor-pointer bg-accent-secondary/5 py-1 px-2.5 rounded-full border border-accent-secondary/10"
              >
                <CheckSquare size={10} /> Read All
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto divide-y divide-border-color/40 max-h-[380px] scrollbar-thin">
            {notifications.length === 0 ? (
              <div className="p-12 text-center text-text-muted text-[10px] font-semibold italic">
                No activity alerts logged in database.
              </div>
            ) : (
              notifications.map((notif) => {
                const { icon, color } = getTypeMeta(notif.type);
                return (
                  <div
                    key={notif.id}
                    className={`p-4 flex gap-3 transition-all hover:bg-bg-tertiary/20 cursor-pointer relative group ${
                      !notif.isRead ? "bg-accent-secondary/[0.02]" : ""
                    } ${getNotificationLink(notif) ? "hover:border-l-2 hover:border-accent-secondary/40" : ""}`}
                    onClick={() => {
                      if (!notif.isRead) markAsReadMutation.mutate(notif.id);
                      const link = getNotificationLink(notif);
                      if (link) {
                        setIsOpen(false);
                        router.push(link);
                      }
                    }}
                  >
                    {/* Unread indicator dot */}
                    {!notif.isRead && (
                      <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-accent-secondary shadow-md shadow-accent-secondary/40"></span>
                    )}

                    {/* Icon indicator */}
                    <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 ${color}`}>
                      {icon}
                    </div>

                    {/* Text block */}
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-[11px] font-bold text-text-primary leading-tight uppercase tracking-wider flex items-center gap-1.5">
                        {notif.title}
                      </p>
                      <p className="text-[10px] text-text-secondary mt-1 leading-normal font-medium">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-[8px] text-text-muted font-mono">
                          {new Date(notif.createdAt).toLocaleString()}
                        </span>
                        {getNotificationLink(notif) && (
                          <span className="text-[9px] text-accent-secondary font-bold flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                            View details <ArrowRight size={9} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
