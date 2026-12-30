import { askAI } from "@/lib/ai";
import { replyPrompt } from "@/lib/prompts";
import { Changes, ReplyInput } from "@/lib/schemas";
import { findQuote } from "@/lib/verification";

export async function POST(req: Request) {
  const input = ReplyInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Paste a reply of 10 to 6000 characters." }, { status: 400 });
  const { request, reply, items } = input.data;
  try {
    const { changes } = await askAI(replyPrompt(request, items, reply), Changes);
    return Response.json({ changes: changes.filter((c) => findQuote(reply, c.quote)) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
