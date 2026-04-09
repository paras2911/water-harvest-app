"use client";

import { useState, useRef } from "react";
import AppShell from "@/components/AppShell";
import { useAppStore } from "@/lib/store";
import { Criterion, Alternative, DEFAULT_CRITERIA, SAMPLE_ALTERNATIVES } from "@/lib/mcdm";
import {
  Plus,
  Trash2,
  Upload,
  Download,
  RefreshCw,
  Save,
  MapPin,
  Layers,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

type TabType = "criteria" | "locations";

// ─── Validation helpers ───
interface ImportWarning {
  row: number;
  col: string;
  issue: string;
}

function detectMissingValues(
  rows: string[][],
  headers: string[]
): ImportWarning[] {
  const warnings: ImportWarning[] = [];
  rows.forEach((cols, rIdx) => {
    headers.forEach((h, cIdx) => {
      const val = cols[cIdx]?.trim() ?? "";
      if (val === "" || val === "undefined" || val === "null") {
        warnings.push({ row: rIdx + 2, col: h, issue: "Missing value" });
      } else if (cIdx >= 3 && isNaN(parseFloat(val))) {
        warnings.push({ row: rIdx + 2, col: h, issue: `Non-numeric: "${val}"` });
      }
    });
  });
  return warnings;
}

export default function InputPage() {
  const {
    criteria, setCriteria, addCriterion, updateCriterion, removeCriterion,
    alternatives, setAlternatives, addAlternative, updateAlternative, removeAlternative,
    resetToSampleData,
  } = useAppStore();

  const [tab, setTab] = useState<TabType>("criteria");
  const [importWarnings, setImportWarnings] = useState<ImportWarning[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  // ─── Criterion helpers ───
  const handleAddCriteria = () => {
    const id = `c_${Date.now()}`;
    addCriterion({ id, name: "New Criterion", unit: "unit", type: "benefit" });
    toast.success("Criterion added");
  };

  // ─── Alternative helpers ───
  const handleAddAlternative = () => {
    const id = `a_${Date.now()}`;
    const values: Record<string, number> = {};
    criteria.forEach((c) => { values[c.id] = 0; });
    addAlternative({ id, name: "New Location", latitude: 0, longitude: 0, values });
    toast.success("Location added");
  };

  const handleUpdateValue = (altId: string, critId: string, val: string) => {
    const num = parseFloat(val);
    const alt = alternatives.find((a) => a.id === altId);
    if (!alt) return;
    updateAlternative(altId, {
      values: { ...alt.values, [critId]: isNaN(num) ? 0 : num },
    });
  };

  // ─── CSV Export ───
  const handleExportCSV = () => {
    // Include "Type" column in export so users can reimport with correct types
    const headers = ["Name", "Latitude", "Longitude", ...criteria.map((c) => `${c.name} [${c.type}]`)];
    const rows = alternatives.map((a) => [
      a.name, a.latitude ?? "", a.longitude ?? "", ...criteria.map((c) => a.values[c.id] ?? 0),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "water_harvesting_data.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported — includes type annotations (Benefit/Cost)");
  };

  // ─── Shared parse logic (used by both CSV and XLSX) ───
  const parseRawRows = (headers: string[], dataRows: string[][]) => {
    setImportWarnings([]);

    // Detect missing values
    const warnings = detectMissingValues(dataRows, headers);
    if (warnings.length > 0) {
      setImportWarnings(warnings);
      toast(
        `⚠️ ${warnings.length} data issue(s) detected — cells defaulted to 0. See warnings below.`,
        { duration: 6000 }
      );
    }

    // Column 0 = Name, 1 = Lat, 2 = Lng, 3+ = criteria
    const critHeaders = headers.slice(3);

    // Parse criterion type from header: "Annual Rainfall [benefit]" → type=benefit
    const newCriteria: Criterion[] = critHeaders.map((h, i) => {
      const typeMatch = h.match(/\[(benefit|cost)\]/i);
      const cleanName = h.replace(/\[.*?\]/g, "").trim();
      return {
        id: `csv_c${i}`,
        name: cleanName || `Criterion ${i + 1}`,
        unit: "unit",
        type: typeMatch ? (typeMatch[1].toLowerCase() as "benefit" | "cost") : "benefit",
      };
    });
    setCriteria(newCriteria);

    const newAlts: Alternative[] = dataRows.map((cols, i) => {
      const values: Record<string, number> = {};
      critHeaders.forEach((_, j) => {
        const raw = cols[j + 3]?.trim() ?? "";
        values[`csv_c${j}`] = parseFloat(raw) || 0;
      });
      return {
        id: `csv_a${i}`,
        name: cols[0]?.trim() || `Location ${i + 1}`,
        latitude: parseFloat(cols[1]?.trim()) || 0,
        longitude: parseFloat(cols[2]?.trim()) || 0,
        values,
      };
    });
    setAlternatives(newAlts);

    const warnSuffix = warnings.length > 0 ? ` (${warnings.length} issue(s))` : "";
    toast.success(`Imported ${newAlts.length} locations, ${newCriteria.length} criteria${warnSuffix}`);
  };

  // ─── CSV Import ───
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reject non-CSV
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Invalid file — please upload a .csv file");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const lines = text.trim().split(/\r?\n/);
        if (lines.length < 2) {
          toast.error("CSV has no data rows. Need at least a header + 1 data row.");
          return;
        }
        const headers = lines[0].split(",").map((h) => h.trim());
        if (headers.length < 4) {
          toast.error("CSV must have at least 4 columns: Name, Latitude, Longitude, [Criterion...]");
          return;
        }
        const dataRows = lines.slice(1).map((l) => l.split(","));
        parseRawRows(headers, dataRows);
      } catch {
        toast.error("Failed to parse CSV — check format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ─── Excel Import ───
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx") && !name.endsWith(".xls")) {
      toast.error("Invalid file — please upload a .xlsx or .xls file");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawRows: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" }) as string[][];

        if (rawRows.length < 2) {
          toast.error("Excel sheet has no data rows.");
          return;
        }

        const headers = rawRows[0].map((h) => String(h).trim());
        if (headers.length < 4) {
          toast.error("Excel must have at least 4 columns: Name, Latitude, Longitude, [Criterion...]");
          return;
        }
        const dataRows = rawRows.slice(1).map((row) => row.map((c) => String(c)));
        parseRawRows(headers, dataRows);
      } catch {
        toast.error("Failed to read Excel file — ensure it is a valid .xlsx/.xls file.");
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  return (
    <AppShell>
      {/* ─── Page Header ─── */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>Input Data</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Define evaluation criteria and candidate rainwater harvesting systems
            </p>
          </div>

          {/* ─── Unified header toolbar — always visible regardless of tab ─── */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            {/* Tab-sensitive primary action button */}
            {tab === "criteria" ? (
              <button onClick={handleAddCriteria} className="btn-primary" id="btn-add-criterion">
                <Plus size={16} /> Add Criterion
              </button>
            ) : (
              <button onClick={handleAddAlternative} className="btn-primary" id="btn-add-system">
                <Plus size={16} /> Add RWH System
              </button>
            )}

            <button onClick={handleExportCSV} className="btn-secondary" id="btn-export-csv">
              <Download size={16} /> Export CSV
            </button>

            {/* CSV Import */}
            <button onClick={() => fileRef.current?.click()} className="btn-secondary" id="btn-import-csv">
              <Upload size={16} /> Import CSV
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              style={{ display: "none" }}
              onChange={handleImportCSV}
            />

            {/* Excel Import */}
            <ExcelImportButton onImport={handleImportExcel} />

            <button
              onClick={() => { resetToSampleData(); setImportWarnings([]); toast.success("Sample data loaded!"); }}
              className="btn-secondary"
              id="btn-sample-data"
            >
              <RefreshCw size={16} /> Sample Data
            </button>
          </div>
        </div>

        {/* Import warnings banner */}
        {importWarnings.length > 0 && (
          <div className="alert alert-warning" style={{ marginTop: "16px", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600 }}>
              <AlertTriangle size={16} />
              {importWarnings.length} data issue(s) detected — affected cells set to 0
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "4px" }}>
              {importWarnings.slice(0, 8).map((w, i) => (
                <span key={i} style={{
                  padding: "2px 8px",
                  borderRadius: "6px",
                  background: "rgba(245,158,11,0.15)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  fontSize: "12px",
                  fontFamily: "monospace",
                }}>
                  Row {w.row} · {w.col}: {w.issue}
                </span>
              ))}
              {importWarnings.length > 8 && (
                <span style={{ fontSize: "12px", color: "var(--text-muted)", alignSelf: "center" }}>
                  +{importWarnings.length - 8} more
                </span>
              )}
            </div>
            <button
              onClick={() => setImportWarnings([])}
              style={{ alignSelf: "flex-end", fontSize: "12px", color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer" }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginTop: "20px" }}>
          {(["criteria", "locations"] as TabType[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "8px 20px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                cursor: "pointer",
                fontWeight: 500,
                fontSize: "14px",
                background: tab === t ? "rgba(59,130,246,0.12)" : "transparent",
                color: tab === t ? "var(--accent-blue)" : "var(--text-secondary)",
                borderColor: tab === t ? "rgba(59,130,246,0.3)" : "var(--border)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              {t === "criteria" ? <Layers size={15} /> : <MapPin size={15} />}
              {t === "criteria" ? `Criteria (${criteria.length})` : `RWH Systems (${alternatives.length})`}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content">
        {tab === "criteria" && (
          <CriteriaTab
            criteria={criteria}
            onUpdate={updateCriterion}
            onRemove={removeCriterion}
          />
        )}
        {tab === "locations" && (
          <LocationsTab
            criteria={criteria}
            alternatives={alternatives}
            onUpdate={updateAlternative}
            onRemove={removeAlternative}
            onUpdateValue={handleUpdateValue}
          />
        )}
      </div>
    </AppShell>
  );
}

// ─── Excel import button ───
function ExcelImportButton({ onImport }: { onImport: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button onClick={() => ref.current?.click()} className="btn-secondary" id="btn-import-excel">
        <Upload size={16} /> Import Excel
      </button>
      <input
        ref={ref}
        type="file"
        accept=".xlsx,.xls"
        style={{ display: "none" }}
        onChange={onImport}
      />
    </>
  );
}

// ─────────────────────────────────────────────
// CRITERIA TAB
// ─────────────────────────────────────────────

function CriteriaTab({
  criteria,
  onUpdate,
  onRemove,
}: {
  criteria: Criterion[];
  onUpdate: (id: string, updates: Partial<Criterion>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "4px" }}>Evaluation Criteria</h2>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Define what factors determine a good water harvesting site.{" "}
          <strong>Benefit</strong> = higher is better; <strong>Cost</strong> = lower is better.
        </p>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Criterion Name</th>
              <th>Unit / Scale</th>
              <th>Type</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={c.id}>
                <td style={{ color: "var(--text-muted)", width: 40 }}>{i + 1}</td>
                <td>
                  <input
                    className="input-field"
                    value={c.name}
                    onChange={(e) => onUpdate(c.id, { name: e.target.value })}
                    style={{ minWidth: 160 }}
                  />
                </td>
                <td>
                  <input
                    className="input-field"
                    value={c.unit}
                    onChange={(e) => onUpdate(c.id, { unit: e.target.value })}
                    style={{ minWidth: 120 }}
                    placeholder="e.g. mm/year"
                  />
                </td>
                <td>
                  <select
                    className="input-field"
                    value={c.type}
                    onChange={(e) => onUpdate(c.id, { type: e.target.value as "benefit" | "cost" })}
                    style={{ minWidth: 120 }}
                  >
                    <option value="benefit">Benefit ↑</option>
                    <option value="cost">Cost ↓</option>
                  </select>
                </td>
                <td>
                  <span className={`badge ${c.type === "benefit" ? "badge-green" : "badge-rose"}`}>
                    {c.type === "benefit" ? <CheckCircle size={11} /> : null}
                    {c.type === "benefit" ? "Higher is better" : "Lower is better"}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => { onRemove(c.id); toast.success("Criterion removed"); }}
                    className="btn-danger"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {criteria.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-muted)" }}>
            No criteria defined. Click <strong>Add Criterion</strong> in the toolbar or load sample data.
          </div>
        )}
      </div>

      <div className="alert alert-info" style={{ marginTop: "16px" }}>
        <Save size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Note:</strong> Changing criteria resets the AHP pairwise matrix. Complete all criteria before going to the AHP page.
          When exporting CSV, criterion types are encoded as <code>[benefit]</code> / <code>[cost]</code> in headers for re-import.
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LOCATIONS TAB
// ─────────────────────────────────────────────

function LocationsTab({
  criteria,
  alternatives,
  onUpdate,
  onRemove,
  onUpdateValue,
}: {
  criteria: Criterion[];
  alternatives: Alternative[];
  onUpdate: (id: string, updates: Partial<Alternative>) => void;
  onRemove: (id: string) => void;
  onUpdateValue: (altId: string, critId: string, val: string) => void;
}) {
  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "4px" }}>Candidate RWH Systems</h2>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Enter each candidate rainwater harvesting system with its criterion values. Geographic coordinates are used for map visualization.
          Use the <strong>Add RWH System</strong> button in the toolbar above to add a new row.
        </p>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden", minWidth: "fit-content" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 40 }}>#</th>
                <th style={{ minWidth: 160 }}>Location Name</th>
                <th style={{ minWidth: 100 }}>Latitude</th>
                <th style={{ minWidth: 100 }}>Longitude</th>
                {criteria.map((c) => (
                  <th key={c.id} style={{ minWidth: 120 }}>
                    <div>{c.name}</div>
                    <div style={{ fontSize: "10px", fontWeight: 400, color: "var(--text-muted)", letterSpacing: 0 }}>
                      {c.unit} · {c.type}
                    </div>
                  </th>
                ))}
                <th style={{ minWidth: 70 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {alternatives.map((alt, i) => (
                <tr key={alt.id}>
                  <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                  <td>
                    <input
                      className="input-field"
                      value={alt.name}
                      onChange={(e) => onUpdate(alt.id, { name: e.target.value })}
                      style={{ minWidth: 140 }}
                    />
                  </td>
                  <td>
                    <input
                      className="input-field"
                      type="number"
                      step="0.01"
                      value={alt.latitude ?? 0}
                      onChange={(e) => onUpdate(alt.id, { latitude: parseFloat(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      className="input-field"
                      type="number"
                      step="0.01"
                      value={alt.longitude ?? 0}
                      onChange={(e) => onUpdate(alt.id, { longitude: parseFloat(e.target.value) })}
                    />
                  </td>
                  {criteria.map((c) => {
                    const val = alt.values[c.id] ?? 0;
                    const isMissing = val === 0 && alt.values[c.id] === undefined;
                    return (
                      <td key={c.id}>
                        <input
                          className="input-field"
                          type="number"
                          step="any"
                          value={val}
                          onChange={(e) => onUpdateValue(alt.id, c.id, e.target.value)}
                          style={{
                            width: 100,
                            borderColor: isMissing ? "rgba(245,158,11,0.5)" : undefined,
                          }}
                          title={isMissing ? "Missing value — defaulted to 0" : undefined}
                        />
                      </td>
                    );
                  })}
                  <td>
                    <button
                      onClick={() => { onRemove(alt.id); toast.success("Location removed"); }}
                      className="btn-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {alternatives.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-muted)" }}>
              No RWH systems added. Click <strong>Add RWH System</strong> in the toolbar or load sample data.
            </div>
          )}
        </div>
      </div>

      {criteria.length === 0 && (
        <div className="alert alert-warning" style={{ marginTop: "16px" }}>
          <MapPin size={16} style={{ flexShrink: 0 }} />
          Define at least one criterion first before adding RWH systems.
        </div>
      )}
    </div>
  );
}
