"use client";

import { createContext, useContext, useState } from "react";

export interface EstimateProposalSummary {
  propertyLabel: string;
  bedrooms: number;
  sqft: number;
  styleLabel: string;
  serviceLabels: string[];
  budgetRange: string;
  weeks: number;
}

interface EstimateContextValue {
  proposalSummary: EstimateProposalSummary | null;
  setProposalSummary: (summary: EstimateProposalSummary | null) => void;
}

const EstimateContext = createContext<EstimateContextValue>({
  proposalSummary: null,
  setProposalSummary: () => {},
});

export function EstimateProvider({ children }: { children: React.ReactNode }) {
  const [proposalSummary, setProposalSummary] =
    useState<EstimateProposalSummary | null>(null);

  return (
    <EstimateContext.Provider value={{ proposalSummary, setProposalSummary }}>
      {children}
    </EstimateContext.Provider>
  );
}

export function useEstimateProposal() {
  return useContext(EstimateContext);
}
