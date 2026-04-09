"use client";

import AppShell from "@/components/AppShell";
import { useAppStore } from "@/lib/store";
import { History, Trash2, FolderOpen, Clock, Trophy, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

export default function HistoryPage() {
  const { analyses, loadAnalysis, deleteAnalysis } = useAppStore();

  return (
    <AppShell>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
          <History size={22} color="var(--accent-blue)" />
          <h1 style={{ fontSize: "22px", fontWeight: 700 }}>Analysis History</h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          Your saved analyses — load any to review or continue
        </p>
      </div>

      <div className="page-content">
        {analyses.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 24px" }}>
            <History size={48} color="var(--text-muted)" style={{ margin: "0 auto 20px" }} />
            <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "10px" }}>No saved analyses</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Run an analysis and click "Save" on the Results page to store it here.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ color: "var(--text-muted)", fontSize: "13px" }}>
              {analyses.length} saved {analyses.length === 1 ? "analysis" : "analyses"}
            </div>
            {analyses.map((a) => (
              <div key={a.id} className="card">
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: 4 }}>{a.name}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-muted)", fontSize: "12px", marginBottom: 14 }}>
                      <Clock size={13} />
                      {format(new Date(a.createdAt), "MMM d, yyyy 'at' h:mm a")}
                    </div>

                    {/* Stats */}
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <Pill label="Criteria" value={String(a.criteria.length)} />
                      <Pill label="Locations" value={String(a.alternatives.length)} />
                      {a.ahpResult && (
                        <Pill
                          label="CR"
                          value={a.ahpResult.consistencyRatio.toFixed(3)}
                          color={a.ahpResult.isConsistent ? "var(--accent-emerald)" : "var(--accent-amber)"}
                        />
                      )}
                      {a.topsisResult && (
                        <Pill
                          label="Top site"
                          value={a.topsisResult.ranking[0]?.alternativeName ?? "—"}
                          icon={<Trophy size={11} />}
                          color="var(--accent-amber)"
                        />
                      )}
                    </div>

                    {/* Ranking preview */}
                    {a.topsisResult && (
                      <div style={{ marginTop: 16 }}>
                        <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>
                          Top Rankings
                        </div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          {a.topsisResult.ranking.slice(0, 5).map((r) => (
                            <div key={r.alternativeId} style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "4px 10px",
                              borderRadius: 8,
                              background: "var(--bg-surface)",
                              border: "1px solid var(--border)",
                              fontSize: 12,
                            }}>
                              <span style={{ fontWeight: 700, color: "var(--accent-blue)", minWidth: 14 }}>#{r.rank}</span>
                              <span style={{ color: "var(--text-secondary)" }}>{r.alternativeName}</span>
                              <span style={{ color: "var(--text-muted)", fontFamily: "monospace" }}>
                                {(r.score * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      onClick={() => {
                        loadAnalysis(a.id);
                        toast.success(`Loaded: ${a.name}`);
                      }}
                      className="btn-secondary"
                    >
                      <FolderOpen size={15} /> Load
                    </button>
                    <button
                      onClick={() => {
                        deleteAnalysis(a.id);
                        toast.success("Analysis deleted");
                      }}
                      className="btn-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Pill({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string;
  color?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 5,
      padding: "3px 10px",
      borderRadius: 6,
      background: "var(--bg-surface)",
      border: "1px solid var(--border)",
      fontSize: 12,
    }}>
      {icon}
      <span style={{ color: "var(--text-muted)" }}>{label}:</span>
      <span style={{ fontWeight: 600, color: color ?? "var(--text-primary)" }}>{value}</span>
    </div>
  );
}
