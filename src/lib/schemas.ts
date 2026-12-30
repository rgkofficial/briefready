import { z } from "zod";

export const Status = z.enum(["Confirmed", "Unclear", "Missing"]);
export const Item = z.object({
  id: z.string(), title: z.string(), detail: z.string(), status: Status,
  evidence: z.string().default(""), question: z.string().default(""),
});
export const Analysis = z.object({ summary: z.string(), items: z.array(Item).min(1), deliverables: z.array(z.string()).default([]) });
export const Change = z.object({
  type: z.enum(["New", "Changed", "Conflict", "Resolved"]),
  itemId: z.string().default(""), note: z.string(), quote: z.string(),
});
export const Changes = z.object({ changes: z.array(Change) });
const text = z.string().trim().min(10).max(6000);
export const AnalyzeInput = z.object({ request: text });
export const ReplyInput = z.object({ request: text, reply: text, items: z.array(Item).max(60) });
export type Item = z.infer<typeof Item>;
export type Analysis = z.infer<typeof Analysis>;
export type Change = z.infer<typeof Change>;
