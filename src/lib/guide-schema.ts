import { z } from "zod";

/** What the model fills in. The server adds slug and portalReachability. */
export const GuideSchema = z.object({
  appName: z.string(),
  website: z.string().describe("Official homepage URL"),
  summary: z.string().describe("2 concise sentences on what to expect"),
  difficulty: z.enum(["Instant", "Moderate", "High Friction"]),
  activeSetupTime: z.string().describe("e.g. '10–15 mins'"),
  approvalWaitTime: z
    .string()
    .describe("e.g. 'None (Instant)' or '1–3 weeks for public review'"),
  developerPortalUrl: z.string().describe("Exact URL to create the OAuth app"),
  hardBlockers: z.array(z.string()),
  agentCanDo: z.array(z.string()),
  humanMustDo: z.array(z.string()),
  steps: z.array(
    z.object({
      stepNumber: z.number().int(),
      title: z.string(),
      actor: z.enum(["Agent", "Developer"]),
      instruction: z.string(),
      portalUrl: z.string().optional(),
      usesRedirectUri: z.boolean(),
      gotcha: z.string().optional(),
    })
  ),
  troubleshooting: z.array(z.object({ blocker: z.string(), workaround: z.string() })),
  evidenceLedger: z.array(
    z.object({
      claim: z.string(),
      status: z.enum(["Doc-Backed", "Unverified"]),
      sourceUrl: z.string().optional(),
      note: z.string().optional(),
    })
  ),
});

/** A complete guide as stored. Rows are checked against this before they are shown. */
export const StoredGuideSchema = GuideSchema.extend({
  slug: z.string(),
  portalReachability: z.object({
    url: z.string(),
    httpStatus: z.number().nullable(),
    requiresLogin: z.boolean(),
    checkedAt: z.string(),
    note: z.string(),
  }),
  evidenceLedger: z.array(
    z.object({
      claim: z.string(),
      status: z.enum(["Verified Live", "Doc-Backed", "Unverified"]),
      sourceUrl: z.string().optional(),
      note: z.string().optional(),
    })
  ),
});
