"use client";

import { useAppStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { theme } = useAppStore();

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}
