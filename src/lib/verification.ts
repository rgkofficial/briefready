import type { Item } from "./schemas";

const VAGUE = /\b(modern|simple|fast|quick(ly)?|soon|asap|nice|good|better|clean|user[- ]friendly|some|few|etc|affordable|attractive|easy|scalable)\b/i;

/** Position of a quote in the source, ignoring case and spacing. */
export function findQuote(source: string, quote: string): [number, number] | null {
  const words = quote.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const pattern = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  const m = new RegExp(pattern, "i").exec(source);
  return m ? [m.index, m.index + m[0].length] : null;
}

export function verify(request: string, items: Item[]): Item[] {
  return items.map((item, i) => {
    const found = findQuote(request, item.evidence);
    const next = { ...item, id: `R${i + 1}`, evidence: found ? item.evidence : "" };
    if (next.status !== "Confirmed") return next;
    const vague = item.evidence.match(VAGUE)?.[0];
    if (found && !vague) return next;
    return {
      ...next, status: "Unclear" as const,
      question: next.question || (vague ? `What exactly do you mean by “${vague}”?` : `Can you confirm: ${item.title}?`),
    };
  });
}
