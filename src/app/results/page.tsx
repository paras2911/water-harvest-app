"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import AppShell from "@/components/AppShell";
import { useAppStore } from "@/lib/store";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import {
  Trophy, Download, Save, AlertCircle, Map as MapIcon,
  BarChart3, Activity, TableProperties, Info,
} from "lucide-react";
import { getSuitabilityLabel } from "@/lib/mcdm";
import Link from "next/link";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Dynamic import for Leaflet map (no SSR)
const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const COLORS = ["#3b82f6", "#06b6d4", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e", "#ec4899", "#14b8a6"];
const RANK_COLORS = ["#f59e0b", "#94a3b8", "#b45309", "#64748b", "#475569"];

type ViewTab = "ranking" | "charts" | "map" | "topsis-steps";

export default function ResultsPage() {
  const { criteria, alternatives, ahpResult, topsisResult, saveAnalysis } = useAppStore();
  const [tab, setTab] = useState<ViewTab>("ranking");
  const [showTopsisDetails, setShowTopsisDetails] = useState(false);

  if (!topsisResult || !ahpResult) {
    return (
      <AppShell>
        <div className="page-header">
          <h1 style={{ fontSize: "22px", fontWeight: 700 }}>Results Dashboard</h1>
        </div>
        <div className="page-content">
          <div style={{ textAlign: "center", padding: "80px 24px" }}>
            <AlertCircle size={48} color="var(--text-muted)" style={{ margin: "0 auto 20px" }} />
            <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>No Analysis Run Yet</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
              Go to the AHP page and click &quot;Run AHP + TOPSIS&quot; to generate rankings.
            </p>
            <Link href="/ahp" className="btn-primary">Run Analysis →</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  // ─── Chart data preparation ───
  const rankingChartData = topsisResult.ranking.map((r) => ({
    name: r.alternativeName.split(" ").slice(0, 2).join(" "),
    score: parseFloat((r.score * 100).toFixed(2)),
    rank: r.rank,
  }));

  const weightPieData = criteria.map((c) => ({
    name: c.name,
    value: parseFloat(((ahpResult.weights[c.id] ?? 0) * 100).toFixed(2)),
  }));

  const radarData = criteria.map((c) => {
    const entry: Record<string, string | number> = { criterion: c.name.split(" ")[0] };
    topsisResult.ranking.slice(0, 4).forEach((r) => {
      const alt = alternatives.find((a) => a.id === r.alternativeId);
      entry[r.alternativeName.split(" ")[0]] = alt?.values[c.id] ?? 0;
    });
    return entry;
  });

  const top3 = topsisResult.ranking.slice(0, 3);

  // ─── BUG-03 FIX: immutable sort (do NOT mutate criteria array in JSX) ───
  const sortedCriteria = [...criteria].sort(
    (a, b) => (ahpResult.weights[b.id] ?? 0) - (ahpResult.weights[a.id] ?? 0)
  );
  const topCriterion = sortedCriteria[0];

  // ─── PDF Export ───
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(59, 130, 246);
    doc.text("Rainwater Harvesting System Selection — AHP-TOPSIS Report", 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(120, 140, 170);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.setTextColor(0, 0, 0);

    doc.setFontSize(13);
    doc.text("AHP Consistency Analysis", 14, 44);
    autoTable(doc, {
      startY: 48,
      head: [["Metric", "Value"]],
      body: [
        ["λmax", ahpResult.lambdaMax.toFixed(4)],
        ["CI", ahpResult.consistencyIndex.toFixed(4)],
        ["CR", ahpResult.consistencyRatio.toFixed(4)],
        ["Consistent?", ahpResult.isConsistent ? "Yes (CR ≤ 0.10)" : "No (CR > 0.10)"],
      ],
      theme: "grid",
      headStyles: { fillColor: [59, 130, 246] },
    });

    const afterTable1 = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(13);
    doc.text("Criterion Weights (AHP)", 14, afterTable1);
    autoTable(doc, {
      startY: afterTable1 + 4,
      head: [["Criterion", "Unit", "Type", "Weight (%)"]],
      body: criteria.map((c) => [
        c.name,
        c.unit,
        c.type,
        ((ahpResult.weights[c.id] ?? 0) * 100).toFixed(2) + "%",
      ]),
      theme: "grid",
      headStyles: { fillColor: [6, 182, 212] },
    });

    const afterTable2 = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(13);
    doc.text("TOPSIS Final Ranking — RWH Systems", 14, afterTable2);
    autoTable(doc, {
      startY: afterTable2 + 4,
      head: [["Rank", "RWH System", "TOPSIS Score (Ci)", "d+ (to ideal best)", "d- (to ideal worst)"]],
      body: topsisResult.ranking.map((r) => [
        r.rank,
        r.alternativeName,
        (r.score * 100).toFixed(2) + "%",
        r.distanceToBest.toFixed(4),
        r.distanceToWorst.toFixed(4),
      ]),
      theme: "grid",
      headStyles: { fillColor: [16, 185, 129] },
    });

    doc.save("water_harvesting_mcdm_report.pdf");
    toast.success("PDF report downloaded!");
  };

  // ─── CSV Export ───
  const handleExportCSV = () => {
    const header = ["Rank", "Location", "TOPSIS Score", "Distance to Best", "Distance to Worst"];
    const rows = topsisResult.ranking.map((r) => [
      r.rank, r.alternativeName,
      r.score.toFixed(4),
      r.distanceToBest.toFixed(4),
      r.distanceToWorst.toFixed(4),
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "topsis_ranking.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  return (
    <AppShell>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>Results Dashboard</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              AHP + TOPSIS analysis — {topsisResult.ranking.length} RWH systems ranked across {criteria.length} criteria
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={() => { saveAnalysis(); toast.success("Analysis saved!"); }} className="btn-secondary">
              <Save size={16} /> Save
            </button>
            <button onClick={handleExportCSV} className="btn-secondary">
              <Download size={16} /> CSV
            </button>
            <button onClick={handleExportPDF} className="btn-primary">
              <Download size={16} /> PDF Report
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <div style={{ display: "flex", gap: "4px", marginTop: "20px", flexWrap: "wrap" }}>
          {([
            { id: "ranking", label: "Ranking", icon: TableProperties },
            { id: "charts", label: "Charts", icon: BarChart3 },
            { id: "map", label: "Map View", icon: MapIcon },
            { id: "topsis-steps", label: "TOPSIS Steps", icon: Activity },
          ] as { id: ViewTab; label: string; icon: any }[]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                padding: "8px 20px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                cursor: "pointer",
                fontWeight: 500,
                fontSize: "14px",
                background: tab === id ? "rgba(59,130,246,0.12)" : "transparent",
                color: tab === id ? "var(--accent-blue)" : "var(--text-secondary)",
                borderColor: tab === id ? "rgba(59,130,246,0.3)" : "var(--border)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content">
        {/* Summary stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
          <StatCard
            label="Top System"
            value={topsisResult.ranking[0]?.alternativeName.split(" ")[0] ?? "—"}
            sub={`Score: ${(topsisResult.ranking[0]?.score * 100).toFixed(1)}%`}
            color="#f59e0b"
          />
          <StatCard
            label="Systems Ranked"
            value={String(topsisResult.ranking.length)}
            sub={`${criteria.length} criteria used`}
            color="#3b82f6"
          />
          <StatCard
            label="AHP Consistency"
            value={`CR = ${ahpResult.consistencyRatio.toFixed(3)}`}
            sub={ahpResult.isConsistent ? "Acceptable ✓" : "Review needed ⚠"}
            color={ahpResult.isConsistent ? "#10b981" : "#f59e0b"}
          />
          <StatCard
            label="Top Weight"
            value={topCriterion?.name.split(" ")[0] ?? "—"}
            sub={`${((ahpResult.weights[topCriterion?.id ?? ""] ?? 0) * 100).toFixed(1)}% weight`}
            color="#8b5cf6"
          />
        </div>

        {/* ── RANKING TAB ── */}
        {tab === "ranking" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Top 3 podium */}
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 600, marginBottom: "16px" }}>🏆 Top Rankings</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
                {top3.map((r) => {
                  const suit = getSuitabilityLabel(r.score);
                  return (
                    <div key={r.alternativeId} className="card" style={{
                      border: r.rank === 1 ? "1px solid rgba(245,158,11,0.4)" : "1px solid var(--border)",
                      background: r.rank === 1 ? "rgba(245,158,11,0.05)" : undefined,
                    }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: "10px",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "16px", fontWeight: 800,
                          background: r.rank === 1 ? "#f59e0b" : r.rank === 2 ? "#94a3b8" : "#b45309",
                          color: "white",
                        }}>
                          {r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : "🥉"}
                        </div>
                        <Trophy size={18} color={r.rank === 1 ? "#f59e0b" : "var(--text-muted)"} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: 4, color: "black" }}>{r.alternativeName}</div>
                      <div style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: 8 }}>Rank #{r.rank}</div>
                      {/* Suitability label */}
                      <div style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 10px", borderRadius: 6, marginBottom: 12,
                        background: suit.bg, color: suit.color,
                        fontSize: 12, fontWeight: 600,
                      }}>
                        {suit.label}
                      </div>
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                          <span style={{ color: "var(--text-secondary)" }}>TOPSIS Score</span>
                          <span style={{ fontWeight: 700, color: "var(--accent-blue)" }}>
                            {(r.score * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${r.score * 100}%` }} />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <InfoPill label="d+" value={r.distanceToBest.toFixed(4)} />
                        <InfoPill label="d-" value={r.distanceToWorst.toFixed(4)} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Full ranking table */}
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
                <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Full Ranking Table</h2>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>RWH System</th>
                    <th>TOPSIS Score (Cᵢ)</th>
                    <th>Suitability</th>
                    <th>d⁺ (to ideal best)</th>
                    <th>d⁻ (to ideal worst)</th>
                    <th>Score Bar</th>
                  </tr>
                </thead>
                <tbody>
                  {topsisResult.ranking.map((r) => {
                    const suit = getSuitabilityLabel(r.score);
                    const isIdealWorst = r.score === 0;
                    return (
                      <tr key={r.alternativeId}>
                        <td>
                          <div style={{
                            width: 28, height: 28, borderRadius: 8,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: 13,
                            background: r.rank <= 3 ? RANK_COLORS[r.rank - 1] : "var(--bg-surface)",
                            color: r.rank <= 3 ? "white" : "var(--text-secondary)",
                          }}>
                            {r.rank}
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: "black" }}>{r.alternativeName}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontWeight: 700, color: "var(--accent-blue)", fontFamily: "monospace" }}>
                              {(r.score * 100).toFixed(3)}%
                            </span>
                            {isIdealWorst && (
                              <span
                                title="This site is the TOPSIS ideal worst alternative (d⁻ = 0). It scores the lowest on all weighted criteria."
                                style={{ cursor: "help", color: "var(--accent-rose)", display: "flex" }}
                              >
                                <Info size={13} />
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span style={{
                            display: "inline-block",
                            padding: "2px 10px",
                            borderRadius: 6,
                            background: suit.bg,
                            color: suit.color,
                            fontSize: 12,
                            fontWeight: 600,
                          }}>
                            {suit.label}
                          </span>
                        </td>
                        <td style={{ fontFamily: "monospace", color: "var(--text-secondary)" }}>
                          {r.distanceToBest.toFixed(5)}
                        </td>
                        <td style={{ fontFamily: "monospace", color: "var(--text-secondary)" }}>
                          {r.distanceToWorst.toFixed(5)}
                        </td>
                        <td style={{ minWidth: 140 }}>
                          <div className="score-bar-wrap">
                            <div className="score-bar-track">
                              <div className="score-bar-fill" style={{ width: `${r.score * 100}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── CHARTS TAB ── */}
        {tab === "charts" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Bar chart */}
            <div className="card">
              <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: 4 }}>TOPSIS Ranking Scores</h3>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: 20 }}>
                Higher score = closer to ideal solution
              </p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={rankingChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 13 }}
                    formatter={(val: unknown) => [`${Number(val).toFixed(2)}%`, "TOPSIS Score"]}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {rankingChartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
              {/* Pie chart */}
              <div className="card">
                <h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: 4 }}>Criterion Weights (AHP)</h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 16 }}>Weight distribution across all criteria</p>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={weightPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, value }) => `${value}%`}
                      labelLine={false}
                    >
                      {weightPieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }}
                      formatter={(v: unknown) => [`${Number(v).toFixed(2)}%`, "Weight"]}
                    />
                    <Legend
                      formatter={(val) => <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{val}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Distance comparison */}
              <div className="card">
                <h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: 4 }}>Distance Comparison</h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 16 }}>d⁺ vs d⁻ for each alternative</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={topsisResult.ranking.map((r) => ({
                      name: r.alternativeName.split(" ")[0],
                      "d+": parseFloat(r.distanceToBest.toFixed(4)),
                      "d-": parseFloat(r.distanceToWorst.toFixed(4)),
                    }))}
                    margin={{ top: 5, right: 10, bottom: 5, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} />
                    <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Legend formatter={(val) => <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{val}</span>} />
                    <Bar dataKey="d+" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="d-" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar chart */}
            <div className="card">
              <h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: 4 }}>Multi-Criteria Radar Chart</h3>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 16 }}>
                Comparing top 4 alternatives across all criteria (raw values)
              </p>
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="criterion" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
                  {topsisResult.ranking.slice(0, 4).map((r, i) => (
                    <Radar
                      key={r.alternativeId}
                      name={r.alternativeName.split(" ")[0]}
                      dataKey={r.alternativeName.split(" ")[0]}
                      stroke={COLORS[i]}
                      fill={COLORS[i]}
                      fillOpacity={0.1}
                    />
                  ))}
                  <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Legend formatter={(val) => <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{val}</span>} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── MAP TAB ── */}
        {tab === "map" && (
          <div>
            <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <MapIcon size={18} color="var(--accent-blue)" />
              <h2 style={{ fontSize: "17px", fontWeight: 600 }}>Geographic Visualization</h2>
            </div>
            <MapView
              alternatives={alternatives}
              ranking={topsisResult.ranking}
            />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginTop: 16 }}>
              {topsisResult.ranking.map((r) => {
                const alt = alternatives.find((a) => a.id === r.alternativeId);
                return (
                  <div key={r.alternativeId} className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: COLORS[r.rank - 1] ?? "var(--bg-surface)",
                      color: "white", fontWeight: 700, fontSize: 13, flexShrink: 0,
                    }}>
                      {r.rank}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{r.alternativeName}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        {alt?.latitude?.toFixed(2)}, {alt?.longitude?.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TOPSIS STEPS TAB ── */}
        {tab === "topsis-steps" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <h2 style={{ fontSize: "17px", fontWeight: 600 }}>TOPSIS Step-by-Step Computation</h2>
            {topsisResult.steps.map((step, si) => (
              <div key={si} className="card">
                <div style={{ fontWeight: 600, fontSize: "15px", marginBottom: 4 }}>{step.title}</div>
                <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: 16, lineHeight: 1.6 }}>
                  {step.description}
                </div>
                {step.data && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ borderCollapse: "collapse", fontSize: 12, width: "100%" }}>
                      <thead>
                        <tr>
                          <th style={{ padding: "6px 12px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", color: "var(--text-secondary)", textAlign: "left" }}>
                            Alternative
                          </th>
                          {criteria.map((c) => (
                            <th key={c.id} style={{ padding: "6px 12px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", color: "var(--text-muted)", textAlign: "center" }}>
                              {c.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {step.data.map((row, ri) => (
                          <tr key={ri}>
                            <td style={{ padding: "6px 12px", fontWeight: 500, color: "var(--text-secondary)", borderBottom: "1px solid var(--border)" }}>
                              {alternatives[ri]?.name ?? `Alt ${ri + 1}`}
                            </td>
                            {row.map((val, ci) => (
                              <td key={ci} style={{ padding: "6px 12px", textAlign: "center", fontFamily: "monospace", color: "var(--text-primary)", borderBottom: "1px solid var(--border)" }}>
                                {val.toFixed(5)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {step.vector && (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {step.vector.map((v, vi) => (
                      <div key={vi} style={{
                        padding: "6px 14px",
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}>
                        <div style={{ color: "var(--text-muted)", fontSize: 10, marginBottom: 2 }}>
                          {alternatives[vi]?.name ?? criteria[vi]?.name ?? `#${vi + 1}`}
                        </div>
                        <div style={{ fontWeight: 600, fontFamily: "monospace", color: "var(--accent-cyan)" }}>
                          {v.toFixed(5)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="stat-card">
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{sub}</div>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      padding: "3px 10px",
      borderRadius: 6,
      background: "var(--bg-surface)",
      border: "1px solid var(--border)",
      fontSize: 11,
      color: "var(--text-secondary)",
    }}>
      <span style={{ color: "var(--text-muted)", marginRight: 4 }}>{label}:</span>
      <span style={{ fontFamily: "monospace", fontWeight: 600, color: "var(--text-primary)" }}>{value}</span>
    </div>
  );
}
