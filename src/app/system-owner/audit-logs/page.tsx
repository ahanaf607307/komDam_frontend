"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/axios";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import Skeleton from "@/components/ui/skeleton";
import { 
  ClipboardList, Search, RefreshCw, Calendar, 
  Terminal, ShieldCheck, ShieldAlert, User
} from "lucide-react";

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("");

  // 1. Fetch Audit Activity Logs from backend
  const { data: logs, isLoading, refetch } = useQuery({
    queryKey: ["system-owner-audit-logs"],
    queryFn: async () => {
      const res = await api.get("/system-owner/audit-logs");
      return res.data.data;
    }
  });

  // 2. Local filter logic
  const filteredLogs = logs?.filter((log: any) => {
    const search = searchTerm.toLowerCase().trim();
    if (!search) return true;
    
    return (
      log.action?.toLowerCase().includes(search) ||
      log.resource?.toLowerCase().includes(search) ||
      log.details?.toLowerCase().includes(search) ||
      log.role?.toLowerCase().includes(search) ||
      log.user?.name?.toLowerCase().includes(search) ||
      log.user?.email?.toLowerCase().includes(search)
    );
  }) || [];

  // 3. Action Badges Colors helper
  const getActionBadge = (action: string) => {
    const act = action.toUpperCase();
    if (act.includes("BLOCK") || act.includes("DELETE") || act.includes("REMOVE")) {
      return <Badge variant="danger">{action}</Badge>;
    }
    if (act.includes("CREATE") || act.includes("ONBOARD") || act.includes("ADD")) {
      return <Badge variant="success">{action}</Badge>;
    }
    if (act.includes("UPDATE") || act.includes("EDIT") || act.includes("PATCH") || act.includes("TOGGLE")) {
      return <Badge variant="warning">{action}</Badge>;
    }
    return <Badge variant="info">{action}</Badge>;
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            System Audit & IP Logs
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Track administrator panel modifications, category configurations, user status alterations, and security logs.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="p-2 border border-border-color rounded-md hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted shrink-0"
          title="Refresh Logs"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="relative md:col-span-3">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search logs by action, user email, resource, or details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bg-input/60 border border-border-color hover:border-text-muted text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary transition-all duration-300"
          />
        </div>
        
        <Card hoverGlow={false} className="p-3.5 bg-bg-secondary/40 border-border-color text-center md:col-span-1">
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Total Audited Events</span>
          <span className="text-xl font-extrabold text-accent-primary font-title mt-1 block">
            {filteredLogs.length} events
          </span>
        </Card>
      </div>

      {/* Logs Table Card */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <Terminal size={18} className="text-accent-primary" /> Active Platform Operations History
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            {searchTerm ? "No activity logs matching search terms." : "No platform activity logs captured in the database."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Panel Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {filteredLogs.map((log: any) => {
                  const operatorName = log.user?.name || "System Operator";
                  const operatorEmail = log.user?.email || "system@komdam.com";
                  const timestamp = new Date(log.timestamp).toLocaleString();
                  
                  return (
                    <tr key={log.id} className="hover:bg-bg-tertiary/20 transition-all align-top">
                      <td className="py-3.5 px-4 text-text-muted font-medium min-w-[140px]">
                        {timestamp}
                      </td>
                      <td className="py-3.5 px-4 min-w-[150px]">
                        <div className="flex flex-col">
                          <span className="text-text-primary font-bold">{operatorName}</span>
                          <span className="text-[10px] text-text-muted mt-0.5 tracking-mono">{operatorEmail}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={log.role === "SYSTEM_OWNER" ? "danger" : "info"}>
                          {log.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-text-secondary">
                        {log.resource}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary leading-relaxed font-medium min-w-[250px] max-w-sm whitespace-pre-wrap">
                        {log.details}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
