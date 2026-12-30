import type { ZodType } from "zod";

export async function askAI<T>(prompt: string, schema: ZodType<T>): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set on the server.");
  const models = new Set([process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
  let status = 0;

  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    });

    if (!res.ok) {
      status = res.status;
      console.error("MODEL FAILED:", model, status);
      continue;
    }

    const data = await res.json();
    const out: string = data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    try {
      return schema.parse(JSON.parse(out));
    } catch {
      throw new Error("The AI returned an unreadable answer. Please try again.");
    }
  }

  throw new Error(`AI request failed (${status}). Please try again.`);
}
