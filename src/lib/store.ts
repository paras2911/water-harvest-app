/**
 * Global application state using Zustand
 * Manages criteria, alternatives, AHP matrix, and results
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Criterion,
  Alternative,
  AHPResult,
  TOPSISResult,
  DEFAULT_CRITERIA,
  SAMPLE_ALTERNATIVES,
  computeAHP,
  computeTOPSIS,
  initPairwiseMatrix,
} from "./mcdm";

interface AnalysisRecord {
  id: string;
  name: string;
  createdAt: string;
  criteria: Criterion[];
  alternatives: Alternative[];
  pairwiseMatrix: number[][];
  ahpResult: AHPResult | null;
  topsisResult: TOPSISResult | null;
}

interface AppState {
  // Theme
  theme: "dark" | "light";
  toggleTheme: () => void;

  // Current project
  projectName: string;
  setProjectName: (name: string) => void;

  // Criteria
  criteria: Criterion[];
  setCriteria: (c: Criterion[]) => void;
  addCriterion: (c: Criterion) => void;
  updateCriterion: (id: string, updates: Partial<Criterion>) => void;
  removeCriterion: (id: string) => void;

  // Alternatives (locations)
  alternatives: Alternative[];
  setAlternatives: (a: Alternative[]) => void;
  addAlternative: (a: Alternative) => void;
  updateAlternative: (id: string, updates: Partial<Alternative>) => void;
  removeAlternative: (id: string) => void;

  // AHP
  pairwiseMatrix: number[][];
  setPairwiseMatrix: (m: number[][]) => void;
  updatePairwiseCell: (i: number, j: number, val: number) => void;
  ahpResult: AHPResult | null;

  // TOPSIS
  topsisResult: TOPSISResult | null;

  // Run computation
  runAnalysis: () => void;

  // Past analyses
  analyses: AnalysisRecord[];
  saveAnalysis: () => void;
  loadAnalysis: (id: string) => void;
  deleteAnalysis: (id: string) => void;

  // Reset
  resetToSampleData: () => void;
}

const defaultMatrix = initPairwiseMatrix(DEFAULT_CRITERIA.length);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme
      theme: "dark",
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      // Project
      projectName: "Rainwater Harvesting System Selection",
      setProjectName: (name) => set({ projectName: name }),

      // Criteria
      criteria: DEFAULT_CRITERIA,
      setCriteria: (criteria) =>
        set({ criteria, pairwiseMatrix: initPairwiseMatrix(criteria.length) }),
      addCriterion: (c) => {
        const { criteria } = get();
        const newCriteria = [...criteria, c];
        set({
          criteria: newCriteria,
          pairwiseMatrix: initPairwiseMatrix(newCriteria.length),
        });
      },
      updateCriterion: (id, updates) =>
        set((s) => ({
          criteria: s.criteria.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      removeCriterion: (id) => {
        const criteria = get().criteria.filter((c) => c.id !== id);
        set({ criteria, pairwiseMatrix: initPairwiseMatrix(criteria.length) });
      },

      // Alternatives
      alternatives: SAMPLE_ALTERNATIVES,
      setAlternatives: (alternatives) => set({ alternatives }),
      addAlternative: (a) =>
        set((s) => ({ alternatives: [...s.alternatives, a] })),
      updateAlternative: (id, updates) =>
        set((s) => ({
          alternatives: s.alternatives.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),
      removeAlternative: (id) =>
        set((s) => ({
          alternatives: s.alternatives.filter((a) => a.id !== id),
        })),

      // AHP
      pairwiseMatrix: defaultMatrix,
      setPairwiseMatrix: (pairwiseMatrix) => set({ pairwiseMatrix }),
      updatePairwiseCell: (i, j, val) => {
        const matrix = get().pairwiseMatrix.map((row) => [...row]);
        matrix[i][j] = val;
        matrix[j][i] = val === 0 ? 0 : 1 / val;
        set({ pairwiseMatrix: matrix });
      },
      ahpResult: null,

      // TOPSIS
      topsisResult: null,

      // Run analysis
      runAnalysis: () => {
        const { criteria, alternatives, pairwiseMatrix } = get();
        if (criteria.length === 0 || alternatives.length === 0) return;

        const ahpResult = computeAHP(
          pairwiseMatrix,
          criteria.map((c) => c.id)
        );
        const topsisResult = computeTOPSIS(
          alternatives,
          criteria,
          ahpResult.weights
        );

        set({ ahpResult, topsisResult });
      },

      // Analyses history
      analyses: [],
      saveAnalysis: () => {
        const {
          projectName,
          criteria,
          alternatives,
          pairwiseMatrix,
          ahpResult,
          topsisResult,
        } = get();
        const record: AnalysisRecord = {
          id: Date.now().toString(),
          name: projectName,
          createdAt: new Date().toISOString(),
          criteria,
          alternatives,
          pairwiseMatrix,
          ahpResult,
          topsisResult,
        };
        set((s) => ({ analyses: [record, ...s.analyses].slice(0, 20) }));
      },
      loadAnalysis: (id) => {
        const record = get().analyses.find((a) => a.id === id);
        if (!record) return;
        set({
          projectName: record.name,
          criteria: record.criteria,
          alternatives: record.alternatives,
          pairwiseMatrix: record.pairwiseMatrix,
          ahpResult: record.ahpResult,
          topsisResult: record.topsisResult,
        });
      },
      deleteAnalysis: (id) =>
        set((s) => ({ analyses: s.analyses.filter((a) => a.id !== id) })),

      // Reset
      resetToSampleData: () =>
        set({
          projectName: "Rainwater Harvesting System Selection",
          criteria: DEFAULT_CRITERIA,
          alternatives: SAMPLE_ALTERNATIVES,
          pairwiseMatrix: initPairwiseMatrix(DEFAULT_CRITERIA.length),
          ahpResult: null,
          topsisResult: null,
        }),
    }),
    {
      name: "water-harvest-store",
    }
  )
);
