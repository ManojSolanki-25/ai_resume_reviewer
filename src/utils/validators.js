import { z } from 'zod'

export const inputSchema = z.object({
  resume: z.string().trim().min(80, 'Resume looks too short – paste at least ~80 characters.'),
  jd: z.string().trim().min(40, 'Job description looks too short – paste at least ~40 characters.'),
})

export const snapshotSchema = z.object({
  name: z.string().trim().min(3, 'Give the snapshot a name (3+ characters).').max(60, 'Keep it under 60 characters.'),
})

const keyword = z.object({
  label: z.string(),
  aliases: z.array(z.string()),
  found: z.boolean(),
  impact: z.number(),
})

// Shape every "AI" response must satisfy – same contract a real backend would honour.
export const analysisSchema = z.object({
  score: z.number().min(0).max(100),
  keywords: z.object({ must: z.array(keyword), nice: z.array(keyword), soft: z.array(keyword) }),
  sections: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      score: z.number().min(0).max(100),
      status: z.enum(['good', 'okay', 'weak']),
      tips: z.array(z.string()),
    }),
  ),
  stats: z.object({ words: z.number(), bullets: z.number(), weakBullets: z.number() }),
})

export const rewriteSchema = z.object({
  id: z.string(),
  original: z.string(),
  suggested: z.string(),
  reasons: z.array(z.string()),
  hint: z.string().nullable(),
  status: z.enum(['pending', 'accepted', 'rejected']),
  edited: z.string().nullable(),
  applied: z.boolean(),
})

export const analysisResponseSchema = z.object({
  analysis: analysisSchema,
  rewrites: z.array(rewriteSchema),
})
