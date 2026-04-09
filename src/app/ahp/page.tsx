"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { useAppStore } from "@/lib/store";
import { saatyLabel } from "@/lib/mcdm";
import { Play, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Info } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

const SAATY_OPTIONS = [1 / 9, 1 / 7, 1 / 5, 1 / 3, 1, 3, 5, 7, 9];

export default function AHPPage() {
  const {
    criteria,
    pairwiseMatrix,
    updatePairwiseCell,
    ahpResult,
    runAnalysis,
    topsisResult,
  } = useAppStore();

  const [showSteps, setShowSteps] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const n = criteria.length;

  const handleRun = async () => {
    if (n < 2) {
      toast.error("Need at least 2 criteria.");
      return;
    }
    setIsRunning(true);
    await new Promise((r) => setTimeout(r, 400));
    runAnalysis();
    setIsRunning(false);
    toast.success("Analysis complete! Check the Results page.");
  };

  return (
    <AppShell>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>AHP Pairwise Comparison</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Compare criteria using Saaty&apos;s 1–9 scale to compute weights
            </p>
          </div>
          <button
            onClick={handleRun}
            className="btn-primary"
            disabled={isRunning || n < 2}
            style={{ padding: "12px 24px", opacity: n < 2 ? 0.5 : 1 }}
          >
            {isRunning ? (
              <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                Computing…
              </span>
            ) : (
              <>
                <Play size={18} /> Run AHP + TOPSIS
              </>
            )}
          </button>
        </div>
      </div>

      <div className="page-content">
        {n < 2 ? (
          <div className="alert alert-warning" style={{ marginBottom: 24 }}>
            <AlertTriangle size={18} />
            <div>
              Please define at least 2 criteria in{" "}
              <Link href="/input" style={{ color: "var(--accent-blue)" }}>Input Data</Link>{" "}
              before using the AHP matrix.
            </div>
          </div>
        ) : (
          <>
            {/* Scale legend */}
            <div className="card" style={{ marginBottom: 24, padding: "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <Info size={16} color="var(--accent-blue)" />
                <span style={{ fontWeight: 600, fontSize: "14px" }}>Saaty&apos;s Scale Reference</span>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {[1, 3, 5, 7, 9].map((v) => (
                  <div key={v} style={{
                    padding: "4px 12px",
                    borderRadius: "6px",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                  }}>
                    <span style={{ fontWeight: 700, color: "var(--accent-blue)", marginRight: 6 }}>{v}</span>
                    {saatyLabel(v)}
                  </div>
                ))}
              </div>
            </div>

            {/* Matrix */}
            <div className="card" style={{ marginBottom: 24, padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
                <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Pairwise Comparison Matrix</h2>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: 4 }}>
                  Row criterion vs Column criterion. Diagonal is always 1. Reciprocal filled automatically.
                </p>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "12px 16px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", fontSize: "12px", color: "var(--text-muted)", textAlign: "left", minWidth: 140 }}>
                        Criterion ↓ vs →
                      </th>
                      {criteria.map((c) => (
                        <th key={c.id} style={{ padding: "12px 10px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", fontSize: "12px", color: "var(--text-secondary)", fontWeight: 600, textAlign: "center", minWidth: 120 }}>
                          {c.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {criteria.map((rowC, i) => (
                      <tr key={rowC.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "10px 16px", fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", background: "var(--bg-surface)" }}>
                          {rowC.name}
                        </td>
                        {criteria.map((colC, j) => {
                          const val = pairwiseMatrix[i]?.[j] ?? 1;
                          const isDiag = i === j;
                          const isUpper = i < j;

                          return (
                            <td key={colC.id} style={{
                              padding: "8px 10px",
                              textAlign: "center",
                              background: isDiag ? "rgba(59,130,246,0.05)" : !isUpper ? "rgba(255,255,255,0.02)" : undefined,
                            }}>
                              {isDiag ? (
                                <div style={{
                                  width: 44, height: 34,
                                  background: "rgba(59,130,246,0.1)",
                                  border: "1px solid rgba(59,130,246,0.2)",
                                  borderRadius: "8px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "14px",
                                  fontWeight: 700,
                                  color: "var(--accent-blue)",
                                  margin: "0 auto",
                                }}>
                                  1
                                </div>
                              ) : !isUpper ? (
                                <div style={{
                                  fontSize: "12px",
                                  color: "var(--text-muted)",
                                  fontStyle: "italic",
                                }}>
                                  {val < 1 ? `1/${Math.round(1 / val)}` : val.toFixed(2)}
                                </div>
                              ) : (
                                <select
                                  value={String(val)}
                                  onChange={(e) => updatePairwiseCell(i, j, parseFloat(e.target.value))}
                                  style={{
                                    background: "var(--bg-surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: "8px",
                                    padding: "5px 8px",
                                    color: "var(--text-primary)",
                                    fontSize: "12px",
                                    cursor: "pointer",
                                    outline: "none",
                                    minWidth: 90,
                                  }}
                                >
                                  {SAATY_OPTIONS.map((opt) => (
                                    <option key={opt} value={String(opt)}>
                                      {opt < 1 ? `1/${Math.round(1 / opt)}` : opt} — {saatyLabel(opt)}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AHP Results */}
            {ahpResult && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 24 }}>
                {/* Weights */}
                <div className="card">
                  <h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: 4 }}>Criterion Weights</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 16 }}>
                    Derived from priority vector (normalized)
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {criteria.map((c) => {
                      const w = ahpResult.weights[c.id] ?? 0;
                      return (
                        <div key={c.id}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13 }}>
                            <span style={{ color: "var(--text-secondary)" }}>{c.name}</span>
                            <span style={{ fontWeight: 600, color: "var(--accent-blue)" }}>{(w * 100).toFixed(1)}%</span>
                          </div>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${w * 100}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Consistency */}
                <div className="card">
                  <h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: 4 }}>Consistency Analysis</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 16 }}>
                    CR ≤ 0.10 is acceptable (Saaty's threshold)
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <ConsistencyRow label="λmax (Lambda Max)" value={ahpResult.lambdaMax.toFixed(4)} />
                    <ConsistencyRow label="Consistency Index (CI)" value={ahpResult.consistencyIndex.toFixed(4)} />
                    <ConsistencyRow label="Random Index (RI)" value={criteriaN_RI(criteria.length)} />
                    <ConsistencyRow
                      label="Consistency Ratio (CR)"
                      value={ahpResult.consistencyRatio.toFixed(4)}
                      highlight={true}
                      ok={ahpResult.isConsistent}
                    />
                  </div>
                  <div className={`alert ${ahpResult.isConsistent ? "alert-success" : "alert-warning"}`} style={{ marginTop: 16 }}>
                    {ahpResult.isConsistent ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                    {ahpResult.isConsistent
                      ? "Judgment is acceptably consistent (CR ≤ 0.10)"
                      : "Inconsistency detected! CR > 0.10 — please revise your comparisons."}
                  </div>
                </div>
              </div>
            )}

            {/* Step-by-step breakdown */}
            {ahpResult && (
              <div className="card">
                <button
                  onClick={() => setShowSteps(!showSteps)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  <h3 style={{ fontSize: "15px", fontWeight: 600, color: "var(--text-primary)" }}>
                    Step-by-Step AHP Calculation
                  </h3>
                  {showSteps ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                </button>
                {showSteps && (
                  <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 20 }}>
                    {ahpResult.steps.map((step, si) => (
                      <div key={si}>
                        <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: 4 }}>{step.title}</div>
                        <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: 12, lineHeight: 1.6 }}>
                          {step.description}
                        </div>
                        {step.data && (
                          <div style={{ overflowX: "auto" }}>
                            <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
                              <thead>
                                <tr>
                                  <th style={{ padding: "6px 12px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", color: "var(--text-muted)" }}>
                                    Criterion
                                  </th>
                                  {criteria.map((c) => (
                                    <th key={c.id} style={{ padding: "6px 12px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                                      {c.name}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {step.data.map((row, ri) => (
                                  <tr key={ri}>
                                    <td style={{ padding: "6px 12px", fontWeight: 500, color: "var(--text-secondary)", borderBottom: "1px solid var(--border)" }}>
                                      {criteria[ri]?.name ?? ri}
                                    </td>
                                    {row.map((val, ci) => (
                                      <td key={ci} style={{ padding: "6px 12px", textAlign: "center", fontFamily: "monospace", color: "var(--text-primary)", borderBottom: "1px solid var(--border)" }}>
                                        {val.toFixed(4)}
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
                                  {criteria[vi]?.name ?? `#${vi + 1}`}
                                </div>
                                <div style={{ fontWeight: 600, fontFamily: "monospace", color: "var(--accent-blue)" }}>
                                  {v.toFixed(4)}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {si < ahpResult.steps.length - 1 && <div className="divider" />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {topsisResult && !ahpResult?.isConsistent && (
              <div className="alert alert-warning" style={{ marginTop: 16 }}>
                <AlertTriangle size={16} />
                TOPSIS results were computed but AHP consistency is poor. Review your pairwise comparisons.
              </div>
            )}

            {topsisResult && (
              <div className="alert alert-success" style={{ marginTop: 16 }}>
                <CheckCircle2 size={16} />
                Analysis complete! View full rankings on the{" "}
                <Link href="/results" style={{ color: "var(--accent-emerald)", fontWeight: 600 }}>
                  Results page →
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

function criteriaN_RI(n: number): string {
  const RI: Record<number, number> = { 1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49 };
  return String(RI[n] ?? 1.49);
}

function ConsistencyRow({
  label,
  value,
  highlight,
  ok,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  ok?: boolean;
}) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "8px 12px",
      background: highlight ? (ok ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)") : "var(--bg-surface)",
      borderRadius: 8,
      border: `1px solid ${highlight ? (ok ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)") : "var(--border)"}`,
    }}>
      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{label}</span>
      <span style={{
        fontFamily: "monospace",
        fontWeight: 700,
        fontSize: 14,
        color: highlight ? (ok ? "var(--accent-emerald)" : "var(--accent-amber)") : "var(--text-primary)",
      }}>
        {value}
      </span>
    </div>
  );
}
