"use client";

import AppShell from "@/components/AppShell";
import {
  BookOpen, Cpu, Globe, Lightbulb, AlertTriangle,
  Rocket, CheckCircle, Users, Droplets, Award,
} from "lucide-react";

export default function AboutPage() {
  return (
    <AppShell>
      <div className="page-header">
        <h1 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>About This Project</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          Documentation, methodology, and academic context
        </p>
      </div>

      <div className="page-content" style={{ maxWidth: 900 }}>
        {/* Project info */}
        <Section icon={<Droplets size={18} />} color="#3b82f6" title="Project Overview">
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 16 }}>
            <strong style={{ color: "var(--text-primary)" }}>Rainwater Harvesting System Selection DSS</strong> is an intelligent web-based Decision Support System
            for selecting the most suitable rainwater harvesting (RWH) system using Multi-Criteria Decision Making (MCDM).
            It integrates the <strong style={{ color: "var(--accent-blue)" }}>Analytic Hierarchy Process (AHP)</strong> for criterion
            weighting and <strong style={{ color: "var(--accent-cyan)" }}>TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution)</strong> for
            system ranking. Based strictly on the AHP–TOPSIS research paper methodology.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            {[
              { label: "Domain", value: "Water Resources Management" },
              { label: "Methods", value: "AHP + TOPSIS (MCDM)" },
              { label: "Criteria", value: "Cost, Rainfall, Soil, Storage" },
              { label: "Alternatives", value: "5 RWH System Types" },
              { label: "Frontend", value: "Next.js + Tailwind CSS" },
              { label: "Charts", value: "Recharts" },
            ].map((info) => (
              <div key={info.label} style={{
                padding: "10px 14px",
                background: "var(--bg-surface)",
                borderRadius: 10,
                border: "1px solid var(--border)",
              }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 3 }}>{info.label}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{info.value}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Why MCDM */}
        <Section icon={<Lightbulb size={18} />} color="#f59e0b" title="Why AHP–TOPSIS for Rainwater Harvesting?">
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 16 }}>
            Selecting the right RWH system involves evaluating multiple conflicting criteria simultaneously.
            Traditional single-criterion methods fail to capture the trade-offs between:
          </p>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Economic factors — implementation and maintenance cost",
              "Hydrological factors — annual rainfall suitability",
              "Pedological factors — soil type and permeability",
              "Infrastructure factors — water storage capacity",
            ].map((pt) => (
              <li key={pt} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--text-secondary)", fontSize: 14 }}>
                <CheckCircle size={16} color="var(--accent-emerald)" style={{ marginTop: 2, flexShrink: 0 }} />
                {pt}
              </li>
            ))}
          </ul>
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginTop: 16 }}>
            AHP–TOPSIS provides a <em>structured, transparent, and defensible</em> framework to integrate these conflicting
            objectives into a single composite ranking of RWH systems.
          </p>
        </Section>

        {/* AHP */}
        <Section icon={<Cpu size={18} />} color="#06b6d4" title="AHP — Analytic Hierarchy Process">
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 16 }}>
            Developed by Thomas L. Saaty (1980), AHP decomposes complex decisions into a hierarchy of criteria and uses
            pairwise comparisons to derive weights. Each criterion is compared against every other using Saaty&apos;s 1–9 scale.
          </p>
          <div className="card" style={{ background: "var(--bg-surface)", marginBottom: 16 }}>
            <div style={{ fontFamily: "monospace", fontSize: 13, lineHeight: 2, color: "var(--text-secondary)" }}>
              <div>1. Build pairwise comparison matrix A (n×n)</div>
              <div>2. Normalize: rᵢⱼ = aᵢⱼ / Σaᵢⱼ (column sum)</div>
              <div>3. Priority vector: wᵢ = row_avg(normalized matrix)</div>
              <div>4. λmax = average of (weighted sum / priority vector)</div>
              <div>5. CI = (λmax - n) / (n - 1)</div>
              <div>6. CR = CI / RI → acceptable if CR ≤ 0.10</div>
            </div>
          </div>
          <div className="alert alert-info">
            <BookOpen size={15} />
            <div>The Consistency Ratio (CR) validates expert judgment. CR &gt; 0.10 indicates inconsistency requiring revision.</div>
          </div>
        </Section>

        {/* TOPSIS */}
        <Section icon={<Award size={18} />} color="#10b981" title="TOPSIS Algorithm">
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 16 }}>
            TOPSIS (Chen & Hwang, 1992) ranks alternatives by their geometric distance from the ideal best (A⁺) and
            ideal worst (A⁻) solutions. A site closest to A⁺ and farthest from A⁻ gets the highest score.
          </p>
          <div className="card" style={{ background: "var(--bg-surface)", marginBottom: 16 }}>
            <div style={{ fontFamily: "monospace", fontSize: 13, lineHeight: 2, color: "var(--text-secondary)" }}>
              <div>1. Normalize: rᵢⱼ = xᵢⱼ / √Σxᵢⱼ² (vector normalization)</div>
              <div>2. Weight: vᵢⱼ = wⱼ × rᵢⱼ</div>
              <div>3. A⁺ = max(benefit cols), min(cost cols)</div>
              <div>4. A⁻ = min(benefit cols), max(cost cols)</div>
              <div>5. Sᵢ⁺ = √Σ(vᵢⱼ - Aⱼ⁺)²</div>
              <div>6. Sᵢ⁻ = √Σ(vᵢⱼ - Aⱼ⁻)²</div>
              <div>7. Cᵢ = Sᵢ⁻ / (Sᵢ⁺ + Sᵢ⁻)  → rank descending</div>
            </div>
          </div>
        </Section>

        {/* Advantages */}
        <Section icon={<CheckCircle size={18} />} color="#8b5cf6" title="Advantages over Traditional Methods">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
            {[
              { title: "Multi-dimensional", desc: "Considers all criteria simultaneously rather than single-variable analysis" },
              { title: "Transparent", desc: "Every step is mathematically documented and auditable" },
              { title: "Flexible", desc: "Works with any criteria — hydrological, economic, or environmental" },
              { title: "Expert Integration", desc: "Formalizes expert knowledge without requiring consensus" },
              { title: "Scale Independence", desc: "TOPSIS normalization handles criteria of different units" },
              { title: "Consistency Validation", desc: "AHP CR check flags contradictory expert judgments" },
            ].map((a) => (
              <div key={a.title} style={{ padding: "12px 16px", background: "var(--bg-surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: "var(--accent-purple)" }}>✦ {a.title}</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{a.desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Real-world applications */}
        <Section icon={<Globe size={18} />} color="#06b6d4" title="Real-World Applications">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Selecting optimal RWH system for rural and semi-arid communities (India, Kenya, Ethiopia)",
              "Rooftop harvesting for urban water supply in water-scarce regions",
              "Check dam and percolation tank selection for agricultural water security",
              "Contour bunding and bund placement for watershed management",
              "Recharge well selection for groundwater replenishment in over-exploited aquifers",
            ].map((app) => (
              <div key={app} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--text-secondary)", fontSize: 14 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-cyan)", marginTop: 7, flexShrink: 0 }} />
                {app}
              </div>
            ))}
          </div>
        </Section>

        {/* Limitations */}
        <Section icon={<AlertTriangle size={18} />} color="#f43f5e" title="Limitations">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Expert bias: weights depend on expert opinion which may be subjective",
              "AHP becomes complex (n² comparisons) when criteria count exceeds 9",
              "TOPSIS assumes equal importance of d+ and d- unless explicitly weighted",
              "Does not inherently handle uncertainty or fuzzy inputs (extensions needed)",
              "Results are only as good as input data quality",
            ].map((lim) => (
              <div key={lim} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--text-secondary)", fontSize: 14 }}>
                <AlertTriangle size={14} color="var(--accent-amber)" style={{ marginTop: 3, flexShrink: 0 }} />
                {lim}
              </div>
            ))}
          </div>
        </Section>

        {/* Future scope */}
        <Section icon={<Rocket size={18} />} color="#8b5cf6" title="Future Scope">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Fuzzy AHP/TOPSIS to handle vague expert judgments with linguistic variables",
              "GIS integration with real satellite data (DEM, NDVI, rainfall rasters) for spatial RWH planning",
              "Machine learning-based weight suggestion from historical RWH performance data",
              "IoT sensor integration for real-time rainfall and storage monitoring",
              "REST API backend (FastAPI/Node.js) for multi-user collaborative decision making",
              "AI-driven recommendation system for context-aware RWH system selection",
            ].map((f) => (
              <div key={f} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--text-secondary)", fontSize: 14 }}>
                <Rocket size={14} color="var(--accent-purple)" style={{ marginTop: 3, flexShrink: 0 }} />
                {f}
              </div>
            ))}
          </div>
        </Section>

        {/* References */}
        <Section icon={<BookOpen size={18} />} color="#94a3b8" title="References">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "Saaty, T.L. (1980). The Analytic Hierarchy Process. McGraw-Hill, New York.",
              "Hwang, C.L. & Yoon, K. (1981). Multiple Attribute Decision Making. Springer-Verlag.",
              "Chen, S.J. & Hwang, C.L. (1992). Fuzzy Multiple Attribute Decision Making. Springer.",
              "Malczewski, J. (1999). GIS and Multicriteria Decision Analysis. John Wiley & Sons.",
              "Raju, K.S. & Kumar, D.N. (2020). Multicriterion Analysis in Engineering. Springer.",
            ].map((ref, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.6 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600, flexShrink: 0 }}>[{i + 1}]</span>
                {ref}
              </div>
            ))}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}

function Section({
  icon,
  color,
  title,
  children,
}: {
  icon: React.ReactNode;
  color: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: `${color}20`,
          border: `1px solid ${color}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color,
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <h2 style={{ fontSize: "17px", fontWeight: 700 }}>{title}</h2>
      </div>
      {children}
    </div>
  );
}
