export type EvidenceStatus = "Verified Live" | "Doc-Backed" | "Unverified";

export interface OAuthStep {
  stepNumber: number;
  title: string;
  actor: "Agent" | "Developer";
  instruction: string;
  portalUrl?: string;
  usesRedirectUri?: boolean;
  gotcha?: string;
}

export interface EvidenceItem {
  claim: string;
  status: EvidenceStatus;
  sourceUrl?: string;
  note?: string;
}

export interface OAuthGuideData {
  appName: string;
  slug: string;
  website: string;
  summary: string;
  difficulty: "Instant" | "Moderate" | "High Friction";
  activeSetupTime: string;
  approvalWaitTime: string;
  developerPortalUrl: string;
  portalReachability: {
    url: string;
    httpStatus: number | null;
    requiresLogin: boolean;
    checkedAt: string;
    note: string;
  };
  hardBlockers: string[];
  agentCanDo: string[];
  humanMustDo: string[];
  steps: OAuthStep[];
  troubleshooting: { blocker: string; workaround: string }[];
  evidenceLedger: EvidenceItem[];
  optionalArtifact?: {
    title: string;
    language: string;
    content: string;
  };
}