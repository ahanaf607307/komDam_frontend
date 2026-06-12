"use client";

import React from "react";
import { usePathname } from "next/navigation";
import AiChatbot from "./AiChatbot";
import SupportChat from "./SupportChat";

export default function FloatingChats() {
  const pathname = usePathname();

  // Exclude admin management dashboards from rendering customer support chat buttons
  if (pathname?.startsWith("/manager") || pathname?.startsWith("/system-owner")) {
    return null;
  }

  return (
    <>
      <AiChatbot />
      <SupportChat />
    </>
  );
}
