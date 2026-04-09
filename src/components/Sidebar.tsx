"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import {
  Home,
  Database,
  Sliders,
  BarChart3,
  Info,
  Droplets,
  Sun,
  Moon,
  History,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home, desc: "Overview" },
  { href: "/input", label: "Input Data", icon: Database, desc: "Systems & Criteria" },
  { href: "/ahp", label: "AHP Weights", icon: Sliders, desc: "Pairwise Comparison" },
  { href: "/results", label: "Results", icon: BarChart3, desc: "Rankings & Analysis" },
  { href: "/history", label: "History", icon: History, desc: "Past Analyses" },
  { href: "/about", label: "About", icon: Info, desc: "Project Info" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme, projectName, ahpResult, topsisResult } = useAppStore();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: "10px",
            background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <Droplets size={20} color="white" />
          </div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-primary)", fontFamily: "Space Grotesk, sans-serif" }}>
              RWH–DSS
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.5px" }}>
              AHP–TOPSIS · Decision Support
            </div>
          </div>
        </div>
        <div style={{
          background: "var(--bg-surface)",
          borderRadius: "8px",
          padding: "8px 10px",
          fontSize: "12px",
          color: "var(--text-secondary)",
          border: "1px solid var(--border)",
          marginTop: "8px",
        }}>
          <div style={{ fontSize: "10px", color: "var(--text-muted)", marginBottom: "2px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Project</div>
          <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {projectName}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "12px 0", overflowY: "auto" }}>
        <div style={{ padding: "4px 16px 8px", fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", letterSpacing: "1px", textTransform: "uppercase" }}>
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: "11px", color: isActive ? "rgba(59,130,246,0.7)" : "var(--text-muted)", marginTop: "1px" }}>
                  {item.desc}
                </div>
              </div>
              {isActive && <ChevronRight size={14} style={{ flexShrink: 0 }} />}
            </Link>
          );
        })}
      </nav>

      {/* Status panel */}
      <div style={{ padding: "12px", borderTop: "1px solid var(--border)" }}>
        <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "8px", letterSpacing: "1px", textTransform: "uppercase" }}>
          Analysis Status
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <StatusRow
            label="AHP Weights"
            active={!!ahpResult}
            ok={!!ahpResult?.isConsistent}
            detail={ahpResult ? (ahpResult.isConsistent ? `CR=${ahpResult.consistencyRatio.toFixed(3)}` : "Inconsistent!") : "Not run"}
          />
          <StatusRow
            label="TOPSIS Rank"
            active={!!topsisResult}
            ok={!!topsisResult}
            detail={topsisResult ? `${topsisResult.ranking.length} alternatives` : "Not run"}
          />
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="btn-secondary"
          style={{ width: "100%", marginTop: "12px", justifyContent: "center" }}
          title="Toggle theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
    </aside>
  );
}

function StatusRow({
  label,
  active,
  ok,
  detail,
}: {
  label: string;
  active: boolean;
  ok: boolean;
  detail: string;
}) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "var(--bg-surface)",
      borderRadius: "8px",
      padding: "7px 10px",
      border: "1px solid var(--border)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: !active ? "var(--text-muted)" : ok ? "var(--accent-emerald)" : "var(--accent-amber)",
          flexShrink: 0,
        }} />
        <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
      </div>
      <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{detail}</span>
    </div>
  );
}
