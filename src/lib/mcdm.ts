/**
 * MCDM Algorithms: AHP (Analytic Hierarchy Process) + TOPSIS
 * Water Harvesting Site Selection Decision Support System
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export interface Criterion {
  id: string;
  name: string;
  unit: string;
  type: "benefit" | "cost"; // benefit = higher is better, cost = lower is better
  weight?: number;
}

export interface Alternative {
  id: string;
  name: string;
  latitude?: number;
  longitude?: number;
  values: Record<string, number>; // criterionId -> value
}

export interface AHPResult {
  weights: Record<string, number>;
  consistencyRatio: number;
  consistencyIndex: number;
  lambdaMax: number;
  isConsistent: boolean;
  pairwiseMatrix: number[][];
  normalizedMatrix: number[][];
  priorityVector: number[];
  steps: AHPStep[];
}

export interface AHPStep {
  title: string;
  description: string;
  data?: number[][];
  vector?: number[];
}

export interface TOPSISResult {
  ranking: TOPSISRank[];
  normalizedMatrix: number[][];
  weightedMatrix: number[][];
  idealBest: number[];
  idealWorst: number[];
  distanceToBest: number[];
  distanceToWorst: number[];
  steps: TOPSISStep[];
}

export interface TOPSISRank {
  alternativeId: string;
  alternativeName: string;
  score: number;
  rank: number;
  distanceToBest: number;
  distanceToWorst: number;
}

export interface TOPSISStep {
  title: string;
  description: string;
  data?: number[][];
  vector?: number[];
}

// ─────────────────────────────────────────────
// AHP - RANDOM CONSISTENCY INDEX TABLE
// ─────────────────────────────────────────────

const RI_TABLE: Record<number, number> = {
  1: 0.0,
  2: 0.0,
  3: 0.58,
  4: 0.90,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
};

// ─────────────────────────────────────────────
// AHP ALGORITHM
// ─────────────────────────────────────────────

/**
 * Computes AHP weights from a pairwise comparison matrix.
 * @param matrix - n×n pairwise comparison matrix (aij = importance of i over j)
 * @param criteriaIds - array of criterion IDs in the same order as matrix rows/columns
 */
export function computeAHP(
  matrix: number[][],
  criteriaIds: string[]
): AHPResult {
  const n = matrix.length;
  const steps: AHPStep[] = [];

  // Step 1: Record original pairwise matrix
  steps.push({
    title: "Step 1: Pairwise Comparison Matrix",
    description:
      "Each entry aij represents how much more important criterion i is compared to criterion j (Saaty's 1–9 scale).",
    data: matrix,
  });

  // Step 2: Compute column sums for normalization
  const colSums = Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      colSums[j] += matrix[i][j];
    }
  }

  // Step 3: Normalize the matrix (divide each element by its column sum)
  const normalizedMatrix: number[][] = matrix.map((row, i) =>
    row.map((val, j) => val / colSums[j])
  );

  steps.push({
    title: "Step 2: Normalized Pairwise Matrix",
    description:
      "Each column is divided by its column sum to normalize the values.",
    data: normalizedMatrix,
  });

  // Step 4: Priority vector = row averages of normalized matrix
  const priorityVector = normalizedMatrix.map(
    (row) => row.reduce((a, b) => a + b, 0) / n
  );

  steps.push({
    title: "Step 3: Priority Vector (Weights)",
    description:
      "The priority vector is the average of each row in the normalized matrix.",
    vector: priorityVector,
  });

  // Step 5: Weighted sum vector = matrix × priority vector
  const weightedSum = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      weightedSum[i] += matrix[i][j] * priorityVector[j];
    }
  }

  // Step 6: Lambda max = average of (weightedSum[i] / priorityVector[i])
  let lambdaMax = 0;
  for (let i = 0; i < n; i++) {
    lambdaMax += weightedSum[i] / priorityVector[i];
  }
  lambdaMax /= n;

  // Step 7: Consistency Index CI = (lambdaMax - n) / (n - 1)
  const consistencyIndex = n > 1 ? (lambdaMax - n) / (n - 1) : 0;

  // Step 8: Consistency Ratio CR = CI / RI
  const ri = RI_TABLE[n] ?? 1.49;
  const consistencyRatio = ri > 0 ? consistencyIndex / ri : 0;

  // Build weights record
  const weights: Record<string, number> = {};
  criteriaIds.forEach((id, i) => {
    weights[id] = priorityVector[i];
  });

  steps.push({
    title: "Step 4: Consistency Check",
    description: `λmax = ${lambdaMax.toFixed(4)}, CI = ${consistencyIndex.toFixed(4)}, RI = ${ri}, CR = ${consistencyRatio.toFixed(4)}. CR < 0.10 indicates acceptable consistency.`,
  });

  return {
    weights,
    consistencyRatio,
    consistencyIndex,
    lambdaMax,
    isConsistent: consistencyRatio <= 0.1,
    pairwiseMatrix: matrix,
    normalizedMatrix,
    priorityVector,
    steps,
  };
}

// ─────────────────────────────────────────────
// TOPSIS ALGORITHM
// ─────────────────────────────────────────────

/**
 * Computes TOPSIS ranking for alternatives based on criteria weights.
 * @param alternatives - list of alternatives with their criterion values
 * @param criteria - list of criteria with type (benefit/cost) and weight
 */
export function computeTOPSIS(
  alternatives: Alternative[],
  criteria: Criterion[],
  weights: Record<string, number>
): TOPSISResult {
  const m = alternatives.length; // number of alternatives
  const n = criteria.length; // number of criteria
  const steps: TOPSISStep[] = [];

  // Build raw decision matrix [m x n]
  const rawMatrix: number[][] = alternatives.map((alt) =>
    criteria.map((c) => alt.values[c.id] ?? 0)
  );

  steps.push({
    title: "Step 1: Decision Matrix",
    description: "Raw values for each alternative across all criteria.",
    data: rawMatrix,
  });

  // Step 1: Normalize decision matrix using vector normalization
  // rij = xij / sqrt(sum of xij^2 for all i)
  const colNorms = criteria.map((_, j) =>
    Math.sqrt(rawMatrix.reduce((sum, row) => sum + row[j] ** 2, 0))
  );

  const normalizedMatrix: number[][] = rawMatrix.map((row) =>
    row.map((val, j) => (colNorms[j] !== 0 ? val / colNorms[j] : 0))
  );

  steps.push({
    title: "Step 2: Normalized Decision Matrix",
    description:
      "Each value divided by the Euclidean norm of its column: rij = xij / √Σxij²",
    data: normalizedMatrix,
  });

  // Step 2: Weighted normalized matrix
  // vij = wj × rij
  const criteriaWeights = criteria.map((c) => weights[c.id] ?? 1 / n);
  const weightedMatrix: number[][] = normalizedMatrix.map((row) =>
    row.map((val, j) => val * criteriaWeights[j])
  );

  steps.push({
    title: "Step 3: Weighted Normalized Matrix",
    description:
      "Multiply each normalized value by the corresponding criterion weight: vij = wj × rij",
    data: weightedMatrix,
  });

  // Step 3: Determine ideal best (A+) and ideal worst (A-)
  const idealBest: number[] = criteria.map((c, j) => {
    const colVals = weightedMatrix.map((row) => row[j]);
    return c.type === "benefit" ? Math.max(...colVals) : Math.min(...colVals);
  });

  const idealWorst: number[] = criteria.map((c, j) => {
    const colVals = weightedMatrix.map((row) => row[j]);
    return c.type === "benefit" ? Math.min(...colVals) : Math.max(...colVals);
  });

  steps.push({
    title: "Step 4: Ideal Best (A⁺) and Ideal Worst (A⁻)",
    description:
      "A⁺ = max for benefit criteria, min for cost criteria. A⁻ = opposite.",
    vector: idealBest,
  });

  // Step 4: Calculate Euclidean distance from ideal best and worst
  const distanceToBest: number[] = weightedMatrix.map((row) =>
    Math.sqrt(row.reduce((sum, val, j) => sum + (val - idealBest[j]) ** 2, 0))
  );

  const distanceToWorst: number[] = weightedMatrix.map((row) =>
    Math.sqrt(row.reduce((sum, val, j) => sum + (val - idealWorst[j]) ** 2, 0))
  );

  steps.push({
    title: "Step 5: Distance to Ideal Best and Worst",
    description:
      "Euclidean distance: Si⁺ = √Σ(vij - Aj⁺)², Si⁻ = √Σ(vij - Aj⁻)²",
    vector: distanceToBest,
  });

  // Step 5: Performance score = Si- / (Si+ + Si-)
  const scores: number[] = distanceToBest.map((d_plus, i) => {
    const d_minus = distanceToWorst[i];
    const denom = d_plus + d_minus;
    return denom === 0 ? 0 : d_minus / denom;
  });

  // Step 6: Rank alternatives (descending score)
  const ranking: TOPSISRank[] = alternatives
    .map((alt, i) => ({
      alternativeId: alt.id,
      alternativeName: alt.name,
      score: scores[i],
      rank: 0, // placeholder
      distanceToBest: distanceToBest[i],
      distanceToWorst: distanceToWorst[i],
    }))
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  steps.push({
    title: "Step 6: TOPSIS Performance Score & Final Ranking",
    description:
      "Ci = Si⁻ / (Si⁺ + Si⁻). Higher score → closer to ideal best → higher rank.",
    vector: scores,
  });

  return {
    ranking,
    normalizedMatrix,
    weightedMatrix,
    idealBest,
    idealWorst,
    distanceToBest,
    distanceToWorst,
    steps,
  };
}

// ─────────────────────────────────────────────
// AHP DEFAULT PAIRWISE MATRIX HELPERS
// ─────────────────────────────────────────────

/** Initialize an identity pairwise matrix for n criteria (all 1 = equal importance → CR = 0) */
export function initPairwiseMatrix(n: number): number[][] {
  return Array.from({ length: n }, () =>
    Array.from({ length: n }, () => 1)
  );
}

/**
 * Returns a suitability label and colour class based on TOPSIS score.
 * Thresholds: Highly Suitable ≥ 0.65 | Suitable 0.40–0.65 | Marginal < 0.40
 */
export function getSuitabilityLabel(score: number): {
  label: string;
  color: string;
  bg: string;
} {
  if (score >= 0.65) return { label: "Highly Suitable", color: "#10b981", bg: "rgba(16,185,129,0.12)" };
  if (score >= 0.40) return { label: "Suitable",        color: "#3b82f6", bg: "rgba(59,130,246,0.12)"  };
  if (score >  0)    return { label: "Marginal",         color: "#f59e0b", bg: "rgba(245,158,11,0.12)" };
  return               { label: "Ideal Worst",            color: "#f43f5e", bg: "rgba(244,63,94,0.12)"  };
}

/** Saaty's scale label for a given value */
export function saatyLabel(value: number): string {
  const labels: Record<number, string> = {
    1: "Equal",
    2: "Weak",
    3: "Moderate",
    4: "Moderate-Strong",
    5: "Strong",
    6: "Strong-Very Strong",
    7: "Very Strong",
    8: "Very-Extremely Strong",
    9: "Extreme",
  };
  if (value >= 1) return labels[Math.round(value)] ?? String(value);
  const inv = Math.round(1 / value);
  return `1/${inv} (${labels[inv] ?? inv})`;
}

// ─────────────────────────────────────────────
// PRESET CRITERIA FOR WATER HARVESTING
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
// RESEARCH PAPER CRITERIA (Fixed as per AHP-TOPSIS paper)
// Criteria: Cost, Rainfall, Soil Type, Storage Capacity
// ─────────────────────────────────────────────

export const DEFAULT_CRITERIA: Criterion[] = [
  {
    id: "cost",
    name: "Cost",
    unit: "INR (Lakhs)",
    type: "cost",   // lower cost = better
  },
  {
    id: "rainfall",
    name: "Rainfall",
    unit: "mm/year",
    type: "benefit", // higher rainfall suitability = better
  },
  {
    id: "soil",
    name: "Soil Type",
    unit: "score (1-5)",
    type: "benefit", // higher soil suitability = better
  },
  {
    id: "storage",
    name: "Storage Capacity",
    unit: "m³",
    type: "benefit", // higher storage = better
  },
];

// ─────────────────────────────────────────────
// RESEARCH PAPER ALTERNATIVES (RWH Systems)
// Alternatives: Rooftop Harvesting, Check Dam, Percolation Pit,
//               Contour Bunding, Recharge Well
// ─────────────────────────────────────────────

export const SAMPLE_ALTERNATIVES: Alternative[] = [
  {
    id: "rwh1",
    name: "Rooftop Harvesting",
    // Lat/Lng placeholders — not used for system-type comparison
    latitude: 20.5,
    longitude: 78.9,
    values: {
      cost: 50,        // INR Lakhs (low cost)
      rainfall: 1200,  // mm/year (suitable for rooftop)
      soil: 3,         // score 1-5
      storage: 500,    // m³
    },
  },
  {
    id: "rwh2",
    name: "Check Dam",
    latitude: 20.7,
    longitude: 79.1,
    values: {
      cost: 250,
      rainfall: 800,
      soil: 4,
      storage: 50000,
    },
  },
  {
    id: "rwh3",
    name: "Percolation Pit",
    latitude: 20.3,
    longitude: 78.7,
    values: {
      cost: 30,
      rainfall: 600,
      soil: 5,
      storage: 200,
    },
  },
  {
    id: "rwh4",
    name: "Contour Bunding",
    latitude: 20.9,
    longitude: 79.3,
    values: {
      cost: 180,
      rainfall: 700,
      soil: 3,
      storage: 15000,
    },
  },
  {
    id: "rwh5",
    name: "Recharge Well",
    latitude: 20.6,
    longitude: 79.0,
    values: {
      cost: 120,
      rainfall: 900,
      soil: 4,
      storage: 2000,
    },
  },
];
