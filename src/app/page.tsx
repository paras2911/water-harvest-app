"use client";

import AppShell from "@/components/AppShell";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import {
  Droplets,
  Map,
  BarChart3,
  Sliders,
  Database,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Play,
  BookOpen,
  Cpu,
  Globe,
  Layers,
} from "lucide-react";
import toast from "react-hot-toast";

const features = [
  {
    icon: Sliders,
    title: "AHP Weight Calculation",
    desc: "Pairwise comparison matrix with consistency ratio check (CR ≤ 0.1) for 4 research paper criteria",
    color: "#3b82f6",
  },
  {
    icon: BarChart3,
    title: "TOPSIS Ranking",
    desc: "Normalized weighted matrix, ideal solutions & Euclidean distance scoring for 5 RWH systems",
    color: "#06b6d4",
  },
  {
    icon: Map,
    title: "Map Visualization",
    desc: "Interactive Leaflet map showing ranked RWH system suitability with popups",
    color: "#10b981",
  },
  {
    icon: Database,
    title: "Dynamic Input",
    desc: "Add/edit criteria & RWH systems; import CSV or use paper's sample data",
    color: "#8b5cf6",
  },
  {
    icon: Layers,
    title: "Step-by-Step Output",
    desc: "Full algorithmic breakdown — every matrix, vector and intermediate result",
    color: "#f59e0b",
  },
  {
    icon: Globe,
    title: "Export Results",
    desc: "Download PDF report or CSV with system rankings and closeness coefficients",
    color: "#f43f5e",
  },
];

const workflow = [
  { step: "01", title: "Define Criteria", desc: "Set evaluation criteria (Cost, Rainfall, Soil Type, Storage Capacity) with benefit/cost classification", href: "/input" },
  { step: "02", title: "Add RWH Systems", desc: "Input candidate systems (Rooftop, Check Dam, etc.) with their criterion values or upload CSV", href: "/input" },
  { step: "03", title: "AHP Weighting", desc: "Fill pairwise comparison matrix; system checks consistency automatically (CR ≤ 0.1)", href: "/ahp" },
  { step: "04", title: "Run TOPSIS", desc: "Click 'Run Analysis' to compute rankings with full algorithmic details", href: "/ahp" },
  { step: "05", title: "View Results", desc: "Explore ranked systems on charts, tables, and closeness coefficient visualization", href: "/results" },
];

export default function HomePage() {
  const { ahpResult, topsisResult, alternatives, criteria, runAnalysis, resetToSampleData } = useAppStore();

  const handleQuickRun = () => {
    resetToSampleData();
    setTimeout(() => {
      runAnalysis();
      toast.success("Sample analysis complete! Check Results page.");
    }, 100);
  };

  return (
    <AppShell>
      {/* Hero */}
      <section style={{
        background: "linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-primary) 100%)",
        borderBottom: "1px solid var(--border)",
        padding: "60px 40px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background decoration */}
        <div style={{
          position: "absolute", top: -80, right: -80, width: 400, height: 400,
          background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", bottom: -60, left: "40%", width: 300, height: 300,
          background: "radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none",
        }} />

        <div style={{ maxWidth: 780, position: "relative" }}>
          <div className="badge badge-blue" style={{ marginBottom: "20px" }}>
            <Cpu size={12} />
            Intelligent Decision Support System
          </div>

          <h1 style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, lineHeight: 1.15, marginBottom: "20px" }}>
            Rainwater Harvesting{" "}
            <span className="gradient-text">System Selection</span>
            <br />
            Using AHP–TOPSIS Method
          </h1>

          <p style={{ fontSize: "17px", color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 600, marginBottom: "32px" }}>
            A production-ready web DSS that ranks the most suitable rainwater harvesting system using{" "}
            <strong style={{ color: "var(--accent-blue)" }}>AHP</strong> for criterion weighting and{" "}
            <strong style={{ color: "var(--accent-cyan)" }}>TOPSIS</strong> for system ranking — with full step-by-step outputs.
          </p>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link href="/input" className="btn-primary" style={{ padding: "12px 28px", fontSize: "15px" }}>
              <Database size={18} />
              Get Started
              <ArrowRight size={18} />
            </Link>
            <button onClick={handleQuickRun} className="btn-secondary" style={{ padding: "12px 24px", fontSize: "15px" }}>
              <Play size={18} />
              Quick Demo
            </button>
          </div>

          {/* Quick status */}
          <div style={{ display: "flex", gap: "16px", marginTop: "32px", flexWrap: "wrap" }}>
            <StatusPill
              ok={criteria.length > 0}
              label={`${criteria.length} Criteria defined`}
            />
            <StatusPill
              ok={alternatives.length > 0}
              label={`${alternatives.length} RWH Systems loaded`}
            />
            <StatusPill
              ok={!!ahpResult?.isConsistent}
              label={ahpResult ? (ahpResult.isConsistent ? "AHP consistent ✓" : "AHP inconsistent!") : "AHP: not run"}
            />
            <StatusPill
              ok={!!topsisResult}
              label={topsisResult ? `TOPSIS: ${topsisResult.ranking.length} systems ranked` : "TOPSIS: not run"}
            />
          </div>
        </div>
      </section>

      <div style={{ padding: "40px 40px 60px" }}>
        {/* Workflow */}
        <section style={{ marginBottom: "56px" }}>
          <SectionTitle title="How It Works" subtitle="Five steps from criteria to selecting the best RWH system" />
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginTop: "24px",
          }}>
            {workflow.map((w, i) => (
              <Link
                key={w.step}
                href={w.href}
                style={{ textDecoration: "none" }}
              >
                <div
                  className="card"
                  style={{
                    cursor: "pointer",
                    animationDelay: `${i * 0.1}s`,
                    height: "100%",
                  }}
                >
                  <div style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    fontFamily: "Space Grotesk, sans-serif",
                    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    marginBottom: "10px",
                  }}>{w.step}</div>
                  <div style={{ fontWeight: 600, fontSize: "14px", color: "var(--text-primary)", marginBottom: "6px" }}>
                    {w.title}
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    {w.desc}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Features */}
        <section style={{ marginBottom: "56px" }}>
          <SectionTitle title="Key Features" subtitle="Everything you need for a complete AHP–TOPSIS analysis" />
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            marginTop: "24px",
          }}>
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card" style={{ display: "flex", gap: "16px", animationDelay: `${i * 0.08}s` }}>
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    background: `${f.color}20`,
                    border: `1px solid ${f.color}30`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <Icon size={20} color={f.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", color: "var(--text-primary)" }}>
                      {f.title}
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                      {f.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why MCDM */}
        <section style={{ marginBottom: "56px" }}>
          <SectionTitle title="Why AHP–TOPSIS?" subtitle="The science behind the decision" />
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "20px",
            marginTop: "24px",
          }}>
            <InfoCard
              title="Multi-Criteria Decision Making"
              color="#3b82f6"
              icon={<BookOpen size={18} />}
              points={[
                "Handles complex decisions with conflicting objectives",
                "Quantifies expert judgment into systematic weights",
                "Transparent, reproducible, and defensible ranking",
                "Widely used in water resource management",
              ]}
            />
            <InfoCard
              title="AHP — Analytic Hierarchy Process"
              color="#06b6d4"
              icon={<Sliders size={18} />}
              points={[
                "Structures complex decisions hierarchically",
                "Pairwise comparisons from Saaty's 1-9 scale",
                "Consistency Ratio (CR) validates expert judgment",
                "Produces normalized criterion weights for TOPSIS",
              ]}
            />
            <InfoCard
              title="TOPSIS Algorithm"
              color="#10b981"
              icon={<BarChart3 size={18} />}
              points={[
                "Ranks RWH systems by closeness to ideal solution",
                "Both ideal best (A⁺) and worst (A⁻) considered",
                "Normalized Euclidean distance scoring (Cᵢ coefficient)",
                "Robust to different scales and units",
              ]}
            />
          </div>
        </section>

        {/* CTA */}
        <section>
          <div style={{
            background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(6,182,212,0.05))",
            border: "1px solid rgba(59,130,246,0.2)",
            borderRadius: "20px",
            padding: "40px",
            textAlign: "center",
          }}>
            <Droplets size={40} color="#3b82f6" style={{ marginBottom: "16px" }} />
            <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "12px" }}>
              Ready to Select the Best Rainwater Harvesting System?
            </h2>
            <p style={{ color: "var(--text-secondary)", maxWidth: "480px", margin: "0 auto 28px", lineHeight: 1.7 }}>
              Start by defining your criteria and candidate systems, or jump straight in with the research paper data.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/input" className="btn-primary" style={{ padding: "12px 28px" }}>
                <Database size={18} />
                Start Analysis
              </Link>
              <button onClick={handleQuickRun} className="btn-secondary" style={{ padding: "12px 24px" }}>
                <Play size={18} />
                Load Sample Data
              </button>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "6px 12px",
      borderRadius: "100px",
      background: "var(--bg-surface)",
      border: "1px solid var(--border)",
      fontSize: "12px",
      color: ok ? "var(--accent-emerald)" : "var(--text-muted)",
    }}>
      {ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
      {label}
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>
        {title}
      </h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>{subtitle}</p>
    </div>
  );
}

function InfoCard({
  title,
  color,
  icon,
  points,
}: {
  title: string;
  color: string;
  icon: React.ReactNode;
  points: string[];
}) {
  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: "10px",
          background: `${color}20`,
          border: `1px solid ${color}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color,
        }}>
          {icon}
        </div>
        <div style={{ fontWeight: 600, fontSize: "15px" }}>{title}</div>
      </div>
      <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
        {points.map((p) => (
          <li key={p} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
            <div style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: color,
              marginTop: "6px",
              flexShrink: 0,
            }} />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
