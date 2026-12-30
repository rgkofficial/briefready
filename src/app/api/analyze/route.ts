import { askAI } from "@/lib/ai";
import { analyzePrompt } from "@/lib/prompts";
import { Analysis, AnalyzeInput } from "@/lib/schemas";
import { verify } from "@/lib/verification";

export async function POST(req: Request) {
  const input = AnalyzeInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Paste a request of 10 to 6000 characters." }, { status: 400 });
  try {
    const result = await askAI(analyzePrompt(input.data.request), Analysis);
    return Response.json({ ...result, items: verify(input.data.request, result.items) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
